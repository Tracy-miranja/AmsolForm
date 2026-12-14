import { MdCreditCard, MdOutlinePhoneIphone, MdAddCard } from "react-icons/md";
import { cardExpiry, cardLabel, isExpired } from "./useSavedCards";
import { validPhone } from "./paymentChoice";

const PayMethods = ({ value, onChange, cards = [], disabled = false }) => {
  const set = (patch) => onChange({ ...value, ...patch });
  const usable = cards.filter((c) => !isExpired(c));
  return (
    <div className="pm-list" role="radiogroup" aria-label="Payment method">
      <label className={`pm-opt ${value.kind === "mpesa" ? "on" : ""}`}>
        <input type="radio" name="pay-method" checked={value.kind === "mpesa"} disabled={disabled} onChange={() => set({ kind: "mpesa" })} />
        <MdOutlinePhoneIphone className="pm-ico" />
        <span className="pm-txt">
          <b>M-Pesa</b>
          <small>We send a prompt to your phone. Enter your M-Pesa PIN to pay.</small>
        </span>
      </label>
      {value.kind === "mpesa" && (
        <div className="pm-extra">
          <label className="ep-field">
            M-Pesa phone number
            <input
              className="ep-in" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={value.phone}
              disabled={disabled} onChange={(e) => set({ phone: e.target.value })}
            />
            {value.phone && !validPhone(value.phone) && <small className="pm-err">Enter a Safaricom number like 0712 345 678.</small>}
          </label>
        </div>
      )}

      {usable.map((card) => (
        <label key={card.id} className={`pm-opt ${value.kind === "saved" && value.cardId === card.id ? "on" : ""}`}>
          <input
            type="radio" name="pay-method" disabled={disabled}
            checked={value.kind === "saved" && value.cardId === card.id} onChange={() => set({ kind: "saved", cardId: card.id })}
          />
          <MdCreditCard className="pm-ico" />
          <span className="pm-txt">
            <b>{cardLabel(card)}</b>
            <small>Saved card, expires {cardExpiry(card)}. Charged straight away, no redirect.</small>
          </span>
        </label>
      ))}

      <label className={`pm-opt ${value.kind === "card" ? "on" : ""}`}>
        <input type="radio" name="pay-method" checked={value.kind === "card"} disabled={disabled} onChange={() => set({ kind: "card" })} />
        <MdAddCard className="pm-ico" />
        <span className="pm-txt">
          <b>{usable.length ? "Another card" : "Debit or credit card"}</b>
          <small>You finish on a secure card page, then come back here.</small>
        </span>
      </label>
      {value.kind === "card" && (
        <div className="pm-extra">
          <label className="ep-check">
            <input type="checkbox" checked={!!value.saveCard} disabled={disabled} onChange={(e) => set({ saveCard: e.target.checked })} />
            Save this card for next time
          </label>
        </div>
      )}
    </div>
  );
};

export default PayMethods;
