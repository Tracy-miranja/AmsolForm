import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../api/axiosInstance";
import { kes } from "./employerShared";
import PayMethods from "./payments/PayMethods";
import { choiceReady, paymentPayload, rememberPhone, rememberedPhone } from "./payments/paymentChoice";
import PaymentStatus from "./payments/PaymentStatus";
import { usePayment } from "./payments/usePayment";
import { useSavedCards } from "./payments/useSavedCards";
import "./payments/payments.css";

const Checkout = () => {
  const [p] = useSearchParams();
  const navigate = useNavigate();
  const ids = (p.get("ids") || "").split(",").filter(Boolean);
  const searchId = p.get("search") || "";
  const ret = p.get("return") || "/employer/applicants";
  const [w, setW] = useState(null);
  const [unlocking, setUnlocking] = useState(false);
  const [mode, setMode] = useState("");
  const [choice, setChoice] = useState(() => ({ kind: "mpesa", phone: rememberedPhone(), cardId: "", saveCard: true }));
  const { cards } = useSavedCards();
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const unlockFromWallet = async () => {
    setUnlocking(true);
    try {
      const { data } = await api.post("/api/employer/billing/unlock", { profileIds: ids, searchId });
      toast.success(data.alreadyUnlocked ? "These candidates are already unlocked." : "Candidates unlocked.");
      navigate(ret, { replace: true });
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not unlock the candidates.");
      setUnlocking(false);
      api.get("/api/employer/billing/wallet").then(({ data }) => setW(data)).catch(() => {});
    }
  };

  const pay = usePayment((data) => {
    if (data.status !== "success" && !data.alreadyUnlocked) return;
    if (modeRef.current === "topup") unlockFromWallet();
    else {
      toast.success("Payment received. Candidates unlocked.");
      navigate(ret, { replace: true });
    }
  });

  useEffect(() => {
    api.get("/api/employer/billing/wallet").then(({ data }) => setW(data)).catch(() => toast.error("Could not load your wallet."));
  }, []);

  if (!ids.length) {
    return <div className="ep-card ep-center"><p className="ep-sub">No candidates selected.</p><Link to="/employer/find-talent" className="ep-btn amber">Find talent</Link></div>;
  }
  if (!w) return <div className="ed-empty">Loading…</div>;

  const total = ids.length * w.unlockPrice;
  const short = Math.max(0, total - Math.max(0, w.balance));
  const topupAmount = Math.min(w.maxTopup, Math.ceil(Math.max(short, w.minTopup) / 100) * 100);
  const activeMode = mode || (short > 0 ? "topup" : "wallet");
  const payAmount = activeMode === "topup" ? topupAmount : total;
  const locked = pay.busy || unlocking;

  const remember = () => sessionStorage.setItem("employerCheckout", JSON.stringify({ resume: window.location.pathname + window.location.search, ret }));

  const submit = (event) => {
    event.preventDefault();
    if (activeMode === "wallet") return unlockFromWallet();
    if (choice.kind === "mpesa") rememberPhone(choice.phone);
    if (choice.kind === "card") remember();
    setMode(activeMode);
    const payment = paymentPayload(choice);
    if (activeMode === "topup") pay.start("/api/employer/billing/topup", { amount: topupAmount, ...payment });
    else pay.start("/api/employer/checkout", { profileIds: ids, searchId, ...payment });
  };

  const success = () => (
    <>
      <b>{activeMode === "topup" ? "Top-up received. Unlocking your candidates…" : "Payment received. Opening your candidates…"}</b>
    </>
  );

  const modes = [
    ...(short === 0 ? [["wallet", "Pay from wallet", `${kes(total)} is deducted. ${kes(w.balance - total)} stays in your wallet.`]] : []),
    ...(short > 0 ? [["topup", `Top up ${kes(topupAmount)} and continue`, "Adds to your wallet, unlocks these candidates, and keeps the rest for next time."]] : []),
    ["direct", `Pay ${kes(total)} for these candidates only`, "One-off payment. Your wallet balance is not touched."],
  ];

  return (
    <>
      <div className="ep-head"><div><h2>Unlock {ids.length} candidate{ids.length === 1 ? "" : "s"}</h2><p>You&apos;ll see their names, contact details and CVs, and can screen, message and interview them.</p></div></div>

      <div className="ep-card">
        <div className="ep-split"><span>{ids.length} × {kes(w.unlockPrice)}</span><b>{kes(total)}</b></div>
        <div className="ep-split ep-sub"><span>Your wallet balance</span><b>{kes(w.balance)}</b></div>
        {short > 0 && <div className="ep-split ep-sub"><span>Still needed</span><b>{kes(short)}</b></div>}
      </div>

      <form className="ep-card" onSubmit={submit}>
        <h4 style={{ margin: "0 0 8px" }}>How do you want to pay?</h4>
        <div className="pm-mode" role="radiogroup" aria-label="Payment option">
          {modes.map(([key, title, note]) => (
            <button key={key} type="button" role="radio" aria-checked={activeMode === key} disabled={locked} className={activeMode === key ? "on" : ""} onClick={() => setMode(key)}>
              {title}
              <small>{note}</small>
            </button>
          ))}
        </div>

        {activeMode !== "wallet" && <PayMethods value={choice} onChange={setChoice} cards={cards} disabled={locked} />}

        <PaymentStatus
          state={pay.state}
          phone={choice.kind === "mpesa" ? choice.phone : ""}
          success={success}
          onCheck={pay.checkNow}
          onRetry={pay.reset}
        />

        {!["waiting", "slow", "success", "review", "failed"].includes(pay.state.phase) && (
          <button className="ep-btn amber" disabled={locked || (activeMode !== "wallet" && !choiceReady(choice))}>
            {unlocking ? "Unlocking…"
              : pay.state.phase === "starting" || pay.state.phase === "redirecting" ? "Starting…"
                : activeMode === "wallet" ? `Unlock for ${kes(total)}`
                  : choice.kind === "mpesa" ? `Send M-Pesa prompt for ${kes(payAmount)}` : `Pay ${kes(payAmount)}`}
          </button>
        )}
      </form>

      <Link to={ret} className="ep-sub">Cancel and go back</Link>
    </>
  );
};

export default Checkout;
