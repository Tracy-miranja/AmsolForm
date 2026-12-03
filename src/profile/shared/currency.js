// Currencies offered wherever an applicant enters a salary. Add more here if you need them.
export const CURRENCIES = [
  { code: "KES", symbol: "KSh", name: "Kenyan Shilling" },
  { code: "UGX", symbol: "USh", name: "Ugandan Shilling" },
  { code: "TZS", symbol: "TSh", name: "Tanzanian Shilling" },
  { code: "RWF", symbol: "FRw", name: "Rwandan Franc" },
  { code: "ETB", symbol: "Br", name: "Ethiopian Birr" },
  { code: "GHS", symbol: "GH₵", name: "Ghanaian Cedi" },
  { code: "NGN", symbol: "₦", name: "Nigerian Naira" },
  { code: "ZAR", symbol: "R", name: "South African Rand" },
  { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AED", symbol: "AED", name: "UAE Dirham" },
  { code: "SAR", symbol: "SAR", name: "Saudi Riyal" },
];

export const DEFAULT_CURRENCY = "KES";
const CODES = new Set(CURRENCIES.map((c) => c.code));
export const isCurrency = (c) => CODES.has(c);

const BY_COUNTRY = {
  Kenya: "KES", Uganda: "UGX", Tanzania: "TZS", Rwanda: "RWF", Ethiopia: "ETB", Ghana: "GHS", Nigeria: "NGN",
  "South Africa": "ZAR", Zambia: "ZMW", "United States": "USD", "United Kingdom": "GBP",
  "United Arab Emirates": "AED", "Saudi Arabia": "SAR",
};
// Sensible starting currency from the applicant's nationality
export const defaultCurrencyFor = (nationality) => BY_COUNTRY[nationality] || DEFAULT_CURRENCY;

export function formatMoney(amount, currency) {
  if (amount === undefined || amount === null || String(amount).trim() === "") return "";
  const n = Number(String(amount).replace(/,/g, ""));
  const num = Number.isFinite(n) ? n.toLocaleString("en-US") : String(amount);
  return currency ? `${currency} ${num}` : num;
}

const ALIASES = { KSH: "KES", USH: "UGX", TSH: "TZS", "$": "USD", "£": "GBP", "€": "EUR", "₦": "NGN" };
// Old work-experience salaries were free text like "KES 80,000". Split them into currency + amount.
export function splitLegacySalary(text) {
  const s = String(text ?? "").trim();
  if (!s) return { currency: "", amount: "" };
  const m = s.match(/^([A-Za-z]{2,4}|[$£€₦])\s*[:\-]?\s*([\d][\d,.\s]*)$/);
  if (m) {
    const raw = m[1].toUpperCase();
    const code = ALIASES[raw] || raw;
    return { currency: isCurrency(code) ? code : "", amount: m[2].replace(/[,\s]/g, "") };
  }
  return { currency: "", amount: /^[\d,.\s]+$/.test(s) ? s.replace(/[,\s]/g, "") : s };
}
