import { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Clock3, RefreshCw, ShieldCheck } from 'lucide-react';
import GoldValueCalculator from './GoldValueCalculator.jsx';

const currency = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

function formatTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(value));
}

function PriceCard({ purity, rate, previous, change, adjustment, rateType, retailCity = 'Nagercoil', gstIncluded = false }) {
  const positive = change >= 0;
  const rateLabel = rateType === 'business_adjusted'
    ? 'QUICK GOLD ADJUSTED · GST EXCL.'
    : `${retailCity || 'CITY'} RETAIL · GST ${gstIncluded ? 'INCL.' : 'EXCL.'}`;
  return (
    <article className="rate-card">
      <div className="rate-card-top">
        <span className="purity-chip">{purity}</span>
        <span className="rate-spot"><i /> {rateLabel}</span>
      </div>
      <p className="rate-card-label">{purity === '22K' ? '22 CARAT GOLD' : '24 CARAT GOLD'}</p>
      {rate == null ? (
        <p className="rate-pending">Waiting for verified rate</p>
      ) : (
        <p className="rate-value"><span>₹</span>{currency.format(rate)}<small> / gram</small></p>
      )}
      <div className="rate-card-rule" />
      <div className="rate-card-meta">
        <div><span>Previous rate</span><strong>{previous == null ? '—' : `₹${currency.format(previous)}`}</strong></div>
        <div className={`rate-change ${positive ? 'is-up' : 'is-down'}`}>
          {positive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          <span>{change == null ? '—' : `${positive ? '+' : ''}₹${currency.format(Math.abs(change))}`}</span>
        </div>
      </div>
      {adjustment !== 0 && <p className="adjustment-note">Includes a business adjustment of {adjustment > 0 ? '+' : '−'}₹{currency.format(Math.abs(adjustment))}/g</p>}
    </article>
  );
}

export default function RateDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/gold-rate');
      const result = await response.json();
      if (!response.ok && !result.rates) throw new Error(result.error || 'Gold rates are temporarily unavailable.');
      setData(result);
      setError(result.error || '');
      setHistoryError(result.historyError || '');
    } catch (requestError) {
      setError(requestError.message || 'Could not load gold rates.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const rates = data?.rates;
  const dateLabel = rates?.updatedAt ? formatTime(rates.updatedAt) : null;

  return (
    <section className="rate-section section-pad" id="rates">
      <div className="section-shell">
        <div className="section-heading centered" data-aos="fade-up">
          <span className="eyebrow"><span /> GOLD VALUE CALCULATOR <span /></span>
          <h2>What Is Your Gold <em>Worth?</em></h2>
          <p>Clear numbers. No guesswork. Check our latest verified market reference.</p>
        </div>
        <div className="rate-intro" data-aos="fade-up" data-aos-delay="100">
          <div className="rate-date"><span className="date-icon"><Activity size={18} /></span><span><b>Nagercoil retail reference</b><small>{rates?.city && rates.city !== rates.requestedCity ? `Nebula city: ${rates.city} · ` : ''}INR per gram · GST excluded</small></span></div>
          <button type="button" className="refresh-button" onClick={refresh} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> {loading ? 'Updating' : 'Refresh rates'}
          </button>
        </div>
        <div className="rates-grid">
          <PriceCard purity="22K" rate={rates?.twentyTwo?.rate} previous={rates?.twentyTwo?.previous} change={rates?.twentyTwo?.change} adjustment={rates?.twentyTwo?.adjustment ?? 0} rateType={rates?.rateType} retailCity={rates?.requestedCity || 'Nagercoil'} gstIncluded={rates?.gstIncluded ?? false} />
          <PriceCard purity="24K" rate={rates?.twentyFour?.rate} previous={rates?.twentyFour?.previous} change={rates?.twentyFour?.change} adjustment={rates?.twentyFour?.adjustment ?? 0} rateType={rates?.rateType} retailCity={rates?.requestedCity || 'Nagercoil'} gstIncluded={rates?.gstIncluded ?? false} />
        </div>
        <div className={`rate-footnote${rates?.stale ? ' is-warning' : ''}`} role="status">
          <span className="footnote-icon">{rates?.stale ? <Clock3 size={16} /> : <ShieldCheck size={16} />}</span>
          <p>
            {rates?.stale
              ? `${rates.refreshFailed ? 'The last provider refresh failed; showing the saved rate' : 'Nebula Metals marks this rate stale or low-confidence'}${dateLabel ? ` calculated ${dateLabel}` : ''}. Please confirm today's quote with our team.`
              : rates
                ? `${rates.source || 'Verified provider'} retail quote for ${rates.requestedCity}${rates.city && rates.city !== rates.requestedCity ? ` (matched to ${rates.city})` : ''}${dateLabel ? ` · Calculated ${dateLabel}` : ''}. GST excluded; this is the provider's base per-gram rate. Indicative retail reference only; Quick Gold buying/selling quotes may differ.`
                : loading
                  ? 'Connecting to Nebula Metals for the Nagercoil retail rate…'
                  : error || 'No verified rate is available right now. Please contact us for today’s quote.'}
          </p>
          {rates?.rateType === 'business_adjusted' && <span className="adjusted-label">QUICK GOLD ADJUSTED</span>}
        </div>
        <GoldValueCalculator rates={rates} history={data?.history} historyError={historyError} />
      </div>
    </section>
  );
}
