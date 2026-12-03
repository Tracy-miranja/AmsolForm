import { CURRENCIES, DEFAULT_CURRENCY } from "./currency";
import { inputCls } from "./ui";

/** Currency dropdown + amount box, side by side. */
export default function CurrencyAmountInput({ currency, amount, onCurrency, onAmount, placeholder, numeric = false }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <select value={currency || DEFAULT_CURRENCY} onChange={(e) => onCurrency(e.target.value)} aria-label="Currency"
        className={inputCls + " cursor-pointer"} style={{ width: 118, flexShrink: 0 }}>
        {CURRENCIES.map((c) => <option key={c.code} value={c.code} title={c.name}>{c.code} ({c.symbol})</option>)}
      </select>
      {numeric ? (
        <input type="number" min="0" placeholder={placeholder} value={amount ?? ""} onChange={(e) => onAmount(e.target.value)} className={inputCls} style={{ flex: 1, minWidth: 0 }} />
      ) : (
        <input type="text" inputMode="decimal" placeholder={placeholder} value={amount ?? ""}
          onChange={(e) => onAmount(e.target.value.replace(/[^\d.,]/g, ""))} className={inputCls} style={{ flex: 1, minWidth: 0 }} />
      )}
    </div>
  );
}
