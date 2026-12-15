import "dotenv/config";
import express from "express";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(__dirname, "data");
fs.mkdirSync(dataDirectory, { recursive: true });
const database = new Database(path.join(dataDirectory, "quick-gold.sqlite"));
database.pragma("journal_mode = WAL");
database.exec(`
  CREATE TABLE IF NOT EXISTS gold_rates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider_timestamp TEXT NOT NULL,
    fetched_at TEXT NOT NULL,
    currency TEXT NOT NULL,
    rate_22k REAL NOT NULL,
    rate_24k REAL NOT NULL,
    source TEXT NOT NULL,
    market_date TEXT NOT NULL DEFAULT '',
    requested_city TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    rate_level TEXT NOT NULL DEFAULT '',
    base_22k REAL NOT NULL DEFAULT 0,
    gst_22k REAL NOT NULL DEFAULT 0,
    base_24k REAL NOT NULL DEFAULT 0,
    gst_24k REAL NOT NULL DEFAULT 0,
    gst_included INTEGER NOT NULL DEFAULT 0,
    confidence TEXT NOT NULL DEFAULT 'unknown',
    provider_stale INTEGER NOT NULL DEFAULT 0,
    price_basis TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS gold_rates_provider_timestamp ON gold_rates(provider_timestamp);
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

const rateColumnDefinitions = {
  market_date: "TEXT NOT NULL DEFAULT ''",
  requested_city: "TEXT NOT NULL DEFAULT ''",
  city: "TEXT NOT NULL DEFAULT ''",
  rate_level: "TEXT NOT NULL DEFAULT ''",
  base_22k: 'REAL NOT NULL DEFAULT 0',
  gst_22k: 'REAL NOT NULL DEFAULT 0',
  base_24k: 'REAL NOT NULL DEFAULT 0',
  gst_24k: 'REAL NOT NULL DEFAULT 0',
  gst_included: 'INTEGER NOT NULL DEFAULT 0',
  confidence: "TEXT NOT NULL DEFAULT 'unknown'",
  provider_stale: 'INTEGER NOT NULL DEFAULT 0',
  price_basis: "TEXT NOT NULL DEFAULT ''",
};
const existingRateColumns = new Set(
  database.pragma('table_info(gold_rates)').map((column) => column.name),
);
for (const [column, definition] of Object.entries(rateColumnDefinitions)) {
  if (!existingRateColumns.has(column)) {
    database.exec(`ALTER TABLE gold_rates ADD COLUMN ${column} ${definition}`);
  }
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "12kb" }));

function readRateAdjustment(name) {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return 0;
  const value = Number(raw);
  if (!Number.isFinite(value))
    throw new Error(`${name} must be a finite INR-per-gram amount.`);
  return value;
}

const refreshMinutes = Math.max(
  10,
  Number(process.env.GOLD_RATE_REFRESH_MINUTES) || 10,
);
const adjustments = {
  22: readRateAdjustment("BUSINESS_RATE_ADJUSTMENT_22K"),
  24: readRateAdjustment("BUSINESS_RATE_ADJUSTMENT_24K"),
};
const latestRate = database.prepare(
  `SELECT * FROM gold_rates
   WHERE source = 'Nebula Metals' AND requested_city = 'Nagercoil' AND rate_level = 'retail'
   ORDER BY fetched_at DESC LIMIT 1`,
);
const previousRate = database.prepare(`
  SELECT * FROM gold_rates
  WHERE source = 'Nebula Metals' AND requested_city = 'Nagercoil' AND rate_level = 'retail'
    AND market_date < ?
  ORDER BY market_date DESC, provider_timestamp DESC
  LIMIT 1
`);
const recentRates = database.prepare(`
  SELECT rate.market_date, rate.base_22k, rate.base_24k
  FROM gold_rates AS rate
  WHERE rate.source = 'Nebula Metals'
    AND rate.requested_city = 'Nagercoil'
    AND rate.rate_level = 'retail'
    AND rate.market_date >= date('now', '-6 days')
    AND rate.market_date <= date('now')
    AND rate.market_date != ''
    AND rate.provider_timestamp = (
      SELECT MAX(history.provider_timestamp)
      FROM gold_rates AS history
      WHERE history.source = rate.source
        AND history.requested_city = rate.requested_city
        AND history.rate_level = rate.rate_level
        AND history.market_date = rate.market_date
    )
  ORDER BY rate.market_date DESC
  LIMIT 7
`);
const saveRate = database.prepare(`
  INSERT INTO gold_rates (
    provider_timestamp, fetched_at, currency, rate_22k, rate_24k, source,
    market_date, requested_city, city, rate_level, base_22k, gst_22k,
    base_24k, gst_24k, gst_included, confidence, provider_stale, price_basis
  )
  VALUES (
    @provider_timestamp, @fetched_at, @currency, @rate_22k, @rate_24k, @source,
    @market_date, @requested_city, @city, @rate_level, @base_22k, @gst_22k,
    @base_24k, @gst_24k, @gst_included, @confidence, @provider_stale, @price_basis
  )
`);
const refreshExistingRate = database.prepare(`
  UPDATE gold_rates SET
    fetched_at = @fetched_at, currency = @currency, rate_22k = @rate_22k,
    rate_24k = @rate_24k, market_date = @market_date, city = @city,
    base_22k = @base_22k, gst_22k = @gst_22k, base_24k = @base_24k,
    gst_24k = @gst_24k, gst_included = @gst_included,
    confidence = @confidence, provider_stale = @provider_stale, price_basis = @price_basis
  WHERE id = @id
`);

let lastRefreshError = "";
let lastAttemptAt = 0;
let refreshInProgress = null;

async function refreshMarketRate() {
  const apiKey = process.env.NEBULA_API_KEY || process.env.GOLD_API_KEY;
  if (!apiKey) {
    lastRefreshError =
      "Nebula Metals is not configured. Add NEBULA_API_KEY on the server; GOLD_API_KEY is supported for existing setups.";
    return;
  }
  const endpoint = new URL("https://workspace.nebulaapi.com/gold_price");
  endpoint.searchParams.set("level", "retail");
  endpoint.searchParams.set("city", "Nagercoil");
  const response = await fetch(endpoint, {
    headers: {
      "x-api-key": apiKey,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(`Nebula Metals returned HTTP ${response.status}.`);
  }

  const payload = await response.json();
  const price22 = payload?.prices?.gold22k;
  const price24 = payload?.prices?.gold24k;
  const rate22 = Number(price22?.pricePerGram);
  const rate24 = Number(price24?.pricePerGram);
  const base22 = Number(price22?.basePricePerGram);
  const base24 = Number(price24?.basePricePerGram);
  const gst22 = Number(price22?.gstAmountPerGram);
  const gst24 = Number(price24?.gstAmountPerGram);
  const verifiedAt =
    payload?.metadata?.last_verified_against_market_iso || payload?.timestamp;
  const providerDate = new Date(verifiedAt);

  if (
    payload?.success !== true ||
    payload?.level !== "retail" ||
    typeof payload?.city !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(payload?.date || "") ||
    payload?.metadata?.gst_included !== true ||
    price22?.currency !== "INR" ||
    price24?.currency !== "INR" ||
    !Number.isFinite(rate22) ||
    !Number.isFinite(rate24) ||
    !Number.isFinite(base22) ||
    !Number.isFinite(base24) ||
    !Number.isFinite(gst22) ||
    !Number.isFinite(gst24) ||
    rate22 <= 0 ||
    rate24 <= 0 ||
    Number.isNaN(providerDate.getTime())
  ) {
    throw new Error("Nebula Metals returned an invalid Nagercoil retail-rate payload.");
  }
  const providerTimestamp = providerDate.toISOString();
  const mostRecent = latestRate.get();
  const fetchedAt = new Date().toISOString();
  const verifiedAtMs = payload?.metadata?.last_verified_against_market
    ? Number(payload.metadata.last_verified_against_market)
    : providerDate.getTime();
  const providerStale =
    payload?.metadata?.source_details?.engine?.stale === true ||
    payload?.metadata?.confidence === "low" ||
    payload?.metadata?.validation_passed === false ||
    !payload?.metadata?.last_verified_against_market_iso ||
    !Number.isFinite(verifiedAtMs) ||
    Date.now() - verifiedAtMs > 30 * 60 * 1000;
  const rateRecord = {
    provider_timestamp: providerTimestamp,
    fetched_at: fetchedAt,
    currency: "INR",
    rate_22k: rate22,
    rate_24k: rate24,
    source: "Nebula Metals",
    market_date: payload.date,
    requested_city: "Nagercoil",
    city: payload.city,
    rate_level: payload.level,
    base_22k: base22,
    gst_22k: gst22,
    base_24k: base24,
    gst_24k: gst24,
    gst_included: 1,
    confidence: payload?.metadata?.confidence || "unknown",
    provider_stale: Number(providerStale),
    price_basis: payload?.metadata?.price_basis || "",
  };
  if (!mostRecent || mostRecent.provider_timestamp !== providerTimestamp) {
    saveRate.run(rateRecord);
  } else {
    refreshExistingRate.run({ ...rateRecord, id: mostRecent.id });
  }
  lastRefreshError = "";
}

function startRefreshIfDue() {
  const now = Date.now();
  if (now - lastAttemptAt < refreshMinutes * 60 * 1000)
    return refreshInProgress;
  if (refreshInProgress) return refreshInProgress;
  lastAttemptAt = now;
  refreshInProgress = refreshMarketRate()
    .catch((error) => {
      lastRefreshError = error.message || "Gold rate provider request failed.";
    })
    .finally(() => {
      refreshInProgress = null;
    });
  return refreshInProgress;
}

function serializeRates(row) {
  if (!row) return null;
  const prior = previousRate.get(row.market_date);
  const businessAdjusted = adjustments[22] !== 0 || adjustments[24] !== 0;
  const rate22 = row.base_22k + adjustments[22];
  const rate24 = row.base_24k + adjustments[24];
  return {
    updatedAt: row.provider_timestamp,
    fetchedAt: row.fetched_at,
    marketUpdatedAt: row.provider_timestamp,
    date: row.market_date,
    requestedCity: row.requested_city,
    city: row.city,
    level: row.rate_level,
    source: row.source,
    currency: row.currency,
    gstIncluded: false,
    priceBasis: row.price_basis,
    confidence: row.confidence,
    providerStale: Boolean(row.provider_stale),
    refreshFailed: Boolean(lastRefreshError),
    stale: Boolean(lastRefreshError) || Boolean(row.provider_stale),
    rateType: businessAdjusted ? "business_adjusted" : "reference_market",
    twentyTwo: {
      rate: rate22,
      marketRate: row.base_22k,
      baseRate: row.base_22k,
      gstAmount: row.gst_22k,
      previous: prior ? prior.base_22k + adjustments[22] : null,
      change: prior ? rate22 - (prior.base_22k + adjustments[22]) : null,
      adjustment: adjustments[22],
    },
    twentyFour: {
      rate: rate24,
      marketRate: row.base_24k,
      baseRate: row.base_24k,
      gstAmount: row.gst_24k,
      previous: prior ? prior.base_24k + adjustments[24] : null,
      change: prior ? rate24 - (prior.base_24k + adjustments[24]) : null,
      adjustment: adjustments[24],
    },
  };
}

function serializeRateHistory() {
  return recentRates.all().map((row) => ({
    date: row.market_date,
    rate22: row.base_22k,
    rate24: row.base_24k,
  }));
}

app.get("/api/gold-rate", async (request, response) => {
  await startRefreshIfDue();
  const rate = serializeRates(latestRate.get());
  if (!rate) {
    return response.status(503).json({
      rates: null,
      error: lastRefreshError || "No verified gold rate has been saved yet.",
    });
  }
  return response.json({
    rates: rate,
    history: serializeRateHistory(),
    ...(lastRefreshError ? { error: lastRefreshError } : {}),
  });
});

app.get("/api/config", (request, response) => {
  let paymentMethods = ["UPI payments", "Bank transfers", "Other options"];
  if (process.env.PAYMENT_METHODS) {
    try {
      const configured = JSON.parse(process.env.PAYMENT_METHODS);
      if (
        Array.isArray(configured) &&
        configured.every((item) => typeof item === "string")
      )
        paymentMethods = configured;
    } catch {
      console.error("PAYMENT_METHODS must be a JSON array of strings.");
    }
  }
  response.json({ paymentMethods });
});

app.post("/api/enquiries", (request, response) => {
  const { name, phone, message, website } = request.body || {};
  if (website) return response.status(200).json({ ok: true });
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 100) {
    return response
      .status(400)
      .json({ error: "Please enter a name between 2 and 100 characters." });
  }
  if (typeof phone !== "string" || !/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
    return response
      .status(400)
      .json({ error: "Please enter a valid phone number." });
  }
  if (
    typeof message !== "string" ||
    message.trim().length < 3 ||
    message.length > 2000
  ) {
    return response.status(400).json({
      error: "Please enter a message between 3 and 2,000 characters.",
    });
  }
  database
    .prepare(
      "INSERT INTO enquiries (name, phone, message, created_at) VALUES (?, ?, ?, ?)",
    )
    .run(name.trim(), phone.trim(), message.trim(), new Date().toISOString());
  response.status(201).json({ ok: true });
});

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return response
      .status(400)
      .json({ error: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "Request body is too large." });
  }
  return next(error);
});

app.use(express.static(path.join(__dirname, "..", "dist")));
app.get("*", (request, response, next) => {
  if (request.path.startsWith("/api/")) return next();
  response.sendFile(path.join(__dirname, "..", "dist", "index.html"));
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`Quick Gold server listening on http://localhost:${port}`);
  startRefreshIfDue();
  setInterval(
    () => startRefreshIfDue(),
    refreshMinutes * 60 * 1000,
  ).unref();
});
