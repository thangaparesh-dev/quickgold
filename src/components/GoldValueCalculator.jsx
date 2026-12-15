import { useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight } from 'lucide-react';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const wholeRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const shortDate = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
});
const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });

function getRateForPurity(purity, rates) {
  const rate22 = rates?.twentyTwo?.marketRate;
  const rate24 = rates?.twentyFour?.marketRate;
  if (!Number.isFinite(rate22) || !Number.isFinite(rate24)) return null;
  if (purity <= 22) return rate22 * (purity / 22);
  return rate22 + ((rate24 - rate22) * (purity - 22)) / 2;
}

function formatHistoryDate(value, formatter) {
  return formatter.format(new Date(`${value}T12:00:00`));
}

function RateChange({ value }) {
  if (value == null) return null;
  const positive = value > 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`calculator-change${positive ? ' is-up' : ' is-down'}`}>
      <Icon size={13} /> {wholeRupees.format(Math.abs(value))}
    </span>
  );
}

export default function GoldValueCalculator({ rates, history = [], historyError = '' }) {
  const [weight, setWeight] = useState('');
  const [purity, setPurity] = useState('22');
  const weightValue = weight === '' ? 0 : Number(weight);
  const purityValue = Number(purity);
  const invalidWeight = weight !== '' && (
    !Number.isFinite(weightValue)
    || weightValue <= 0
    || weightValue > 10000
    || Number(weightValue.toFixed(2)) !== weightValue
  );
  const invalidPurity = purity === ''
    || !Number.isFinite(purityValue)
    || purityValue < 0.01
    || purityValue > 24
    || Number(purityValue.toFixed(2)) !== purityValue;
  const ratePerGram = invalidPurity ? null : getRateForPurity(purityValue, rates);
  const marketValue = ratePerGram == null || invalidWeight
    ? null
    : ratePerGram * weightValue;

  return (
    <div className="gold-calculator" data-aos="fade-up">
      <p className="calculator-intro">Enter the weight and purity to see its value at today’s market rate.</p>
      <div className="calculator-layout">
        <section className="calculator-panel" aria-label="Gold value estimate">
          <div className="calculator-fields">
            <label>
              <span>Weight (grams)</span>
              <input
                type="number"
                min="0.01"
                max="10000"
                step="0.01"
                inputMode="decimal"
                placeholder="e.g. 8"
                value={weight}
                aria-invalid={invalidWeight}
                onChange={(event) => setWeight(event.target.value)}
              />
              {invalidWeight && <small className="calculator-error">Enter a weight from 0.01 to 10,000 grams, up to 2 decimal places.</small>}
            </label>
            <label>
              <span>Gold purity (karat)</span>
              <input
                type="number"
                min="0.01"
                max="24"
                step="0.01"
                inputMode="decimal"
                value={purity}
                aria-invalid={invalidPurity}
                onChange={(event) => setPurity(event.target.value)}
              />
              <small className={invalidPurity ? 'calculator-error' : ''}>
                {invalidPurity ? 'Enter a value from 0.01 to 24 with up to 2 decimal places.' : '0.01–24K, up to 2 decimal places.'}
              </small>
            </label>
          </div>

          <div className="calculator-result">
            <span className="calculator-label">Value at today’s market rate</span>
            <strong className="calculator-total">
              {marketValue == null ? '—' : currency.format(marketValue)}
            </strong>
            <p className="calculator-rate">
              Market rate: <b>{ratePerGram == null ? '—' : currency.format(ratePerGram)}</b> / g
            </p>
            <div className="calculator-divider" />
            <span className="calculator-label">Our buying price</span>
            <strong className="calculator-buying-status">Rate not available</strong>
            <p className="calculator-disclaimer">
              Contact our team for a buying quote. Final value depends on purity testing and any stone or wastage deductions.
            </p>
            <a className="calculator-contact" href="#contact">Ask for a buying quote <span aria-hidden="true">→</span></a>
            <p className="calculator-footnote">Indicative market estimate only. GST excluded.</p>
          </div>
        </section>

        <section className="calculator-panel history-panel" aria-labelledby="rate-history-title">
          <h3 id="rate-history-title"><Activity size={19} /> Last 7 days rate <small>(per gram)</small></h3>
          {historyError ? (
            <p className="history-message" role="status">{historyError}</p>
          ) : history.length ? (
            <div className="history-table-wrap">
              <table className="history-table">
                <thead>
                  <tr><th scope="col">Date</th><th scope="col">22K</th><th scope="col">24K</th><th scope="col">Buy 22K</th></tr>
                </thead>
                <tbody>
                  {history.map((item, index) => {
                    const older = history[index + 1];
                    const rate22Change = older ? item.rate22 - older.rate22 : null;
                    const rate24Change = older ? item.rate24 - older.rate24 : null;
                    return (
                      <tr key={item.date}>
                        <th scope="row">
                          <span>{formatHistoryDate(item.date, shortDate)}</span>
                          <small>{formatHistoryDate(item.date, weekday)}</small>
                        </th>
                        <td>{wholeRupees.format(item.rate22)}<RateChange value={rate22Change} /></td>
                        <td>{wholeRupees.format(item.rate24)}<RateChange value={rate24Change} /></td>
                        <td className="history-buy-rate">—</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="history-message" role="status">No verified rate history is available yet.</p>
          )}
          <p className="history-note">Historical buying quotes are not available. Please contact us for a current quote.</p>
        </section>
      </div>
    </div>
  );
}
