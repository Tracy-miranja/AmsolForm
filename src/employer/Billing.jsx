import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MdCheckCircle, MdRadioButtonUnchecked, MdCreditCard } from "react-icons/md";
import { toast } from "react-hot-toast";
import api from "../../api/axiosInstance";
import { kes } from "./employerShared";
import { fmtDate, fmtTime } from "./employerUtils";
import PayMethods from "./payments/PayMethods";
import { choiceReady, paymentPayload, rememberPhone, rememberedPhone } from "./payments/paymentChoice";
import PaymentStatus from "./payments/PaymentStatus";
import { usePayment } from "./payments/usePayment";
import { cardExpiry, cardLabel, isExpired, useSavedCards } from "./payments/useSavedCards";
import "./payments/payments.css";

const METHOD_LABEL = { mpesa: "M-Pesa", card: "card", saved_card: "saved card" };
const readCheckout = () => {
  try { return JSON.parse(sessionStorage.getItem("employerCheckout") || "null"); } catch { return null; }
};

const Billing = () => {
  const [params, setParams] = useSearchParams();
  const [w, setW] = useState(null);
  const [act, setAct] = useState({ transactions: [], openTopups: [] });
  const [direct, setDirect] = useState([]);
  const [amount, setAmount] = useState("");
  const [choice, setChoice] = useState(() => ({ kind: "mpesa", phone: rememberedPhone(), cardId: "", saveCard: true }));
  const [removing, setRemoving] = useState("");
  const { cards, reload: reloadCards, remove } = useSavedCards();
  const saved = readCheckout();

  const load = useCallback(() => Promise.all([
    api.get("/api/employer/billing/wallet").then(({ data }) => setW(data)),
    api.get("/api/employer/billing/activity").then(({ data }) => setAct(data)),
    api.get("/api/employer/payments").then(({ data }) => setDirect(data.filter((d) => ["success", "refunded"].includes(d.status)))),
  ]).catch(() => toast.error("Could not load billing.")), []);

  const pay = usePayment(() => { load(); reloadCards(); });

  useEffect(() => {
    const ref = params.get("reference");
    load();
    if (ref) {
      pay.track(ref, "card");
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const topUp = (event) => {
    event.preventDefault();
    const n = Math.round(Number(amount));
    if (!n || n < w.minTopup || n > w.maxTopup) return toast.error(`Enter an amount between ${kes(w.minTopup)} and ${kes(w.maxTopup)}.`);
    if (choice.kind === "mpesa") rememberPhone(choice.phone);
    pay.start("/api/employer/billing/topup", { amount: n, ...paymentPayload(choice) });
  };

  const success = (data) => {
    if ((pay.state.reference || "").startsWith("AMS-")) {
      return (
        <>
          <b>Payment received. {data.count} candidate{data.count === 1 ? "" : "s"} unlocked.</b>
          <p><Link to={saved?.ret || (data.searchId ? `/employer/find-talent?search=${data.searchId}` : "/employer/applicants")}>See your candidates</Link></p>
        </>
      );
    }
    return (
      <>
        <b>Top-up received. Your balance is {kes(data.balance ?? w?.balance)}.</b>
        <p>{saved?.resume ? <Link to={saved.resume}>Continue to checkout</Link> : <Link to="/employer/find-talent">Find talent to unlock</Link>}</p>
      </>
    );
  };

  const rows = [
    ...act.transactions.map((t) => ({ key: t.id, at: t.createdAt, label: t.description, sign: t.type === "credit" ? 1 : -1, amount: t.amount, after: t.balanceAfter })),
    ...direct.map((d) => ({
      key: d.reference, at: d.paidAt || d.createdAt, sign: 0, amount: d.amount, method: d.method,
      refunded: d.status === "refunded" || d.refundedAmount > 0,
      label: `Direct payment: ${d.count} candidate${d.count === 1 ? "" : "s"}`,
    })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at));

  if (!w) return <div className="ed-empty">Loading…</div>;
  const funded = w.balance > 0 || act.transactions.some((t) => t.type === "credit");
  const ready = !!amount && choiceReady(choice) && !pay.busy;
  const n = Math.round(Number(amount) || 0);
  const unlocks = Math.floor(Math.max(0, w.balance) / w.unlockPrice);

  return (
    <>
      <div className="ep-head"><div><h2>Billing</h2><p>Top up your wallet once, then unlock candidates whenever you need them. Each unlock costs {kes(w.unlockPrice)} and stays unlocked for you.</p></div></div>

      <div className="ep-wallet">
        <small>Wallet balance</small>
        <b>{kes(w.balance)}</b>
        <span>
          {w.balance < 0
            ? "Your balance is below zero after a refund. Top up to keep unlocking."
            : unlocks ? `Enough for ${unlocks} unlock${unlocks === 1 ? "" : "s"}` : "Top up to start unlocking candidates"}
        </span>
      </div>

      <div className="ep-steps">
        <div className={`ep-step ${w.billingDetailsComplete ? "done" : ""}`}>
          {w.billingDetailsComplete ? <MdCheckCircle /> : <MdRadioButtonUnchecked />}
          <div><b>1. Billing details</b><p>{w.billingDetailsComplete ? "Saved." : <>Add your company name and billing email in <Link to="/employer/profile">My Profile</Link>.</>}</p></div>
        </div>
        <div className={`ep-step ${funded ? "done" : ""}`}>
          {funded ? <MdCheckCircle /> : <MdRadioButtonUnchecked />}
          <div><b>2. Fund your wallet</b><p>{funded ? "Done. Top up any time below." : "Pay by M-Pesa or card below."}</p></div>
        </div>
        <div className="ep-step">
          <MdRadioButtonUnchecked />
          <div><b>3. Unlock candidates</b><p><Link to="/employer/find-talent">Find talent</Link> or open your <Link to="/employer/applicants">applicants</Link>.</p></div>
        </div>
      </div>

      <form className="ep-card" onSubmit={topUp}>
        <h4 style={{ margin: "0 0 10px" }}>Top up your wallet</h4>
        <div className="ep-presets">
          {w.presets.map((p) => (
            <button key={p} type="button" disabled={pay.busy} className={Number(amount) === p ? "on" : ""} onClick={() => setAmount(String(p))}>{kes(p)}</button>
          ))}
        </div>
        <div className="ep-actions">
          <input
            className="ep-in" style={{ maxWidth: 220 }} type="number" min={w.minTopup} max={w.maxTopup} value={amount}
            disabled={pay.busy} onChange={(e) => setAmount(e.target.value)} placeholder="Other amount (KES)" aria-label="Top-up amount in KES"
          />
        </div>
        <p className="ep-sub">Minimum {kes(w.minTopup)}, maximum {kes(w.maxTopup)} per top-up.</p>

        <h4 className="ep-h4" style={{ marginTop: 16 }}>How would you like to pay?</h4>
        <PayMethods value={choice} onChange={setChoice} cards={cards} disabled={pay.busy} />

        <PaymentStatus
          state={pay.state}
          phone={choice.kind === "mpesa" ? choice.phone : ""}
          success={success}
          onCheck={pay.checkNow}
          onRetry={pay.reset}
          onClose={pay.reset}
        />

        {!["waiting", "slow", "success", "review", "failed"].includes(pay.state.phase) && (
          <button className="ep-btn amber" disabled={!ready}>
            {pay.state.phase === "starting" || pay.state.phase === "redirecting"
              ? "Starting…"
              : n ? `${choice.kind === "mpesa" ? "Send M-Pesa prompt for" : "Pay"} ${kes(n)}` : "Choose an amount"}
          </button>
        )}
      </form>

      <div className="ep-card">
        <h4 style={{ margin: "0 0 4px" }}>Saved cards</h4>
        <p className="ep-sub" style={{ marginBottom: 12 }}>Cards you chose to keep for faster payment. We only keep the brand, last four digits and expiry date.</p>
        {cards.length === 0 && <p className="ep-sub">No saved cards yet. Tick &ldquo;Save this card for next time&rdquo; when you pay by card.</p>}
        <div className="pm-cards">
          {cards.map((card) => (
            <div key={card.id} className="pm-card">
              <MdCreditCard className="pm-ico" />
              <div>
                <b>{cardLabel(card)}</b>
                {isExpired(card) && <span className="pm-tag bad">Expired</span>}
                <small>{[card.bank, card.expMonth && `expires ${cardExpiry(card)}`, card.lastUsedAt && `last used ${fmtDate(card.lastUsedAt)}`].filter(Boolean).join(" · ")}</small>
              </div>
              {removing === card.id ? (
                <span className="ep-actions" style={{ margin: 0 }}>
                  <button type="button" className="ep-btn sm" onClick={async () => { if (await remove(card.id)) setRemoving(""); }}>Remove card</button>
                  <button type="button" className="ep-btn sm ghost" onClick={() => setRemoving("")}>Keep</button>
                </span>
              ) : (
                <button type="button" className="ep-btn sm ghost" onClick={() => setRemoving(card.id)}>Remove</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {act.openTopups.length > 0 && (
        <div className="ep-card">
          <h4 style={{ margin: "0 0 8px" }}>Unfinished top-ups</h4>
          {act.openTopups.map((t) => (
            <div key={t.reference} className="ep-split" style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <span>
                {kes(t.amount)} by {METHOD_LABEL[t.method] || "card"} · {fmtDate(t.createdAt)}{" "}
                <span className={`ep-chip ${t.status === "pending" ? "info" : "bad"}`}>{t.status === "review" ? "being reviewed" : t.status}</span>
                {t.failureReason && t.status !== "pending" && <small className="ep-sub" style={{ display: "block" }}>{t.failureReason}</small>}
              </span>
              {t.status === "pending" && (
                <button type="button" className="ep-btn sm ghost" disabled={pay.busy} onClick={() => pay.track(t.reference, t.method)}>Check status</button>
              )}
            </div>
          ))}
        </div>
      )}

      <h4 className="ep-h4">Activity</h4>
      {rows.length === 0 && <div className="ep-card ep-center"><p className="ep-sub">No activity yet.</p></div>}
      {rows.map((r) => (
        <article key={r.key} className="ep-row ep-act">
          <div><b>{r.label}</b><p className="ep-sub">{fmtDate(r.at)}, {fmtTime(r.at)}{r.refunded && <span className="pm-tag">Refunded</span>}</p></div>
          <b className={`ep-amt ${r.sign > 0 ? "plus" : r.sign < 0 ? "minus" : ""}`}>{r.sign > 0 ? "+" : r.sign < 0 ? "−" : ""}{kes(r.amount)}</b>
          <span className="ep-sub">{r.after != null ? `Balance ${kes(r.after)}` : `Paid by ${METHOD_LABEL[r.method] || "card"}`}</span>
        </article>
      ))}
    </>
  );
};

export default Billing;
