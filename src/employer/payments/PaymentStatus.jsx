import { useEffect, useState } from "react";
import { MdCheckCircle, MdErrorOutline, MdOutlinePhoneIphone, MdHourglassTop, MdInfoOutline } from "react-icons/md";

const seconds = (since) => Math.max(0, Math.round((Date.now() - since) / 1000));

function Elapsed() {
  const [since] = useState(() => Date.now());
  const [now, setNow] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setNow(seconds(since)), 1000);
    return () => clearInterval(id);
  }, [since]);
  return <span className="pm-elapsed">{now}s</span>;
}

const PaymentStatus = ({ state, phone, success, onCheck, onRetry, onClose }) => {
  const { phase, method, data = {}, error, message } = state;
  if (phase === "idle") return null;

  if (phase === "starting" || phase === "redirecting") {
    return (
      <div className="pm-status info" role="status">
        <MdHourglassTop className="pm-status-ico" />
        <div>
          <b>{phase === "redirecting" ? "Opening the secure card page" : method === "mpesa" ? "Sending the M-Pesa prompt" : "Starting your payment"}</b>
          <p>{phase === "redirecting" ? "If nothing happens in a few seconds, check that pop-ups are allowed." : "This takes a moment."}</p>
        </div>
      </div>
    );
  }

  if (phase === "waiting" || phase === "slow") {
    const mpesa = method === "mpesa";
    return (
      <div className={`pm-status ${phase === "slow" ? "warn" : "info"}`} role="status" aria-live="polite">
        {mpesa ? <MdOutlinePhoneIphone className="pm-status-ico" /> : <MdHourglassTop className="pm-status-ico" />}
        <div>
          {phase === "waiting" && mpesa && (
            <>
              <b>Check your phone{phone ? ` (${phone})` : ""}</b>
              <p>{message || "An M-Pesa prompt is on its way."} Enter your M-Pesa PIN to confirm. This page updates by itself once the payment goes through. <Elapsed /></p>
            </>
          )}
          {phase === "waiting" && !mpesa && (
            <>
              <b>Confirming your payment</b>
              <p>Waiting for the bank to confirm. This usually takes a few seconds. <Elapsed /></p>
            </>
          )}
          {phase === "slow" && (
            <>
              <b>We have not heard back yet</b>
              <p>{mpesa
                ? "If you entered your PIN and received an M-Pesa message, check again. If the prompt never arrived or you cancelled it, try again."
                : "If your bank confirmed the payment, check again. Otherwise try again or use another method."}</p>
            </>
          )}
          {error && <p className="pm-err">{error}</p>}
          <div className="ep-actions">
            <button type="button" className="ep-btn sm" onClick={onCheck}>I have paid, check now</button>
            <button type="button" className="ep-btn sm ghost" onClick={onRetry}>Use another method</button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "success") {
    return (
      <div className="pm-status ok" role="status">
        <MdCheckCircle className="pm-status-ico" />
        <div>
          {success(data)}
          {onClose && <div className="ep-actions"><button type="button" className="ep-btn sm ghost" onClick={onClose}>Done</button></div>}
        </div>
      </div>
    );
  }

  if (phase === "review") {
    return (
      <div className="pm-status warn" role="status">
        <MdInfoOutline className="pm-status-ico" />
        <div>
          <b>We received your payment but the amount did not match</b>
          <p>Our team will check it and update your account. You do not need to pay again.</p>
          {onClose && <div className="ep-actions"><button type="button" className="ep-btn sm ghost" onClick={onClose}>Close</button></div>}
        </div>
      </div>
    );
  }

  const reason = data.failureReason || "";
  const cancelled = /cancel/i.test(reason);
  return (
    <div className="pm-status bad" role="alert">
      <MdErrorOutline className="pm-status-ico" />
      <div>
        <b>{cancelled ? "The M-Pesa request was cancelled" : "That payment did not go through"}</b>
        <p>{reason && !cancelled ? `${reason}. ` : ""}You have not been charged. Try again or choose another method.</p>
        <div className="ep-actions">
          <button type="button" className="ep-btn sm" onClick={onRetry}>Try again</button>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;
