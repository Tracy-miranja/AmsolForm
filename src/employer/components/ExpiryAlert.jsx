import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaExclamationTriangle, FaTimes } from "react-icons/fa";
import { fmtDate } from "../employerUtils";

const KEY = "amsol_expiry_dismissed";
const keyOf = (j) => `${j.id || j._id}:${j.expiresAt || j.expires}`;
const loadDismissed = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};

const ExpiryAlert = ({ jobs = [] }) => {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(loadDismissed);

  const visible = jobs.filter((j) => !dismissed.includes(keyOf(j)));
  if (!visible.length) return null;

  const dismiss = () => {
    const next = [...new Set([...dismissed, ...visible.map(keyOf)])];
    setDismissed(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  const first = visible[0];
  const extra = visible.length - 1;

  return (
    <div className="ed-alert" role="alert">
      <FaExclamationTriangle aria-hidden="true" />
      <span>
        <b>{first.title}</b> expired on {fmtDate(first.expiresAt || first.expires)}
        {extra > 0 ? ` (and ${extra} more)` : ""}. Renew it to keep receiving applicants.
      </span>
      {/* TODO: point at your real renew/edit route */}
      <button onClick={() => navigate(`/employer/jobs/${first.id || first._id}/edit`)}>
        Renew job
      </button>
      <button className="ed-alert-x" aria-label="Dismiss alert" onClick={dismiss}>
        <FaTimes />
      </button>
    </div>
  );
};

export default ExpiryAlert;