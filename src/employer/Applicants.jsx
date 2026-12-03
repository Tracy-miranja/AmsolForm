import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaLock, FaUser, FaBriefcase, FaCalendarAlt, FaGlobe, FaSearch } from "react-icons/fa";
import { toast } from "react-hot-toast";
import api from "../../api/axiosInstance";
import ApplicantDrawer from "./components/ApplicantDrawer";
import { kes, startCheckout } from "./employerShared";
import { fmtDate } from "./employerUtils";

const TABS = [["", "All"], ["applied", "New"], ["shortlisted", "Shortlisted"], ["interview", "Interview"], ["offer", "Offer"], ["hired", "Hired"], ["rejected", "Rejected"]];
const PAGE = 48;

const Avatar = ({ c }) => {
  const [broken, setBroken] = useState(false);
  const src = !c.locked && !broken ? c.photo || c.avatar || c.picture : null;
  return (
    <span className="ap-av">
      {src ? <img src={src} alt="" onError={() => setBroken(true)} /> : <FaUser aria-hidden="true" />}
      {c.locked && <i className="ap-lock" aria-label="Locked"><FaLock /></i>}
    </span>
  );
};

const Applicants = () => {
  const [params, setParams] = useSearchParams();
  const job = params.get("job") || "";
  const [jobs, setJobs] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState("");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState(null);
  const [price, setPrice] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    api.get("/api/employer/applicants", { params: job ? { jobId: job } : {} })
      .then(({ data }) => setItems(data.items))
      .catch(() => toast.error("Could not load applicants."))
      .finally(() => setLoading(false));
  }, [job]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.get("/api/employer/jobs").then(({ data }) => setJobs(data)).catch(() => {});
    api.get("/api/employer/pricing").then(({ data }) => setPrice(data.unlockPrice)).catch(() => {});
  }, []);
  useEffect(() => { setLimit(PAGE); }, [stage, q, job]);

  const term = q.trim().toLowerCase();
  const shown = items.filter((i) => {
    if (stage && i.stage !== stage) return false;
    if (!term) return true;
    const c = i.candidate;
    return [c.locked ? c.label : c.name, i.jobTitle, c.nationality].some((v) => String(v || "").toLowerCase().includes(term));
  });
  const visible = shown.slice(0, limit);
  const lockedIds = [...new Set(shown.filter((i) => i.candidate.locked).map((i) => i.candidate.id))];
  const open = items.find((i) => i.id === openId);
  const replace = (next) => setItems((list) => list.map((i) => (i.id === next.id ? next : i)));

  return (
    <>
      <div className="ep-head">
        <div>
          <h2>Applicants</h2>
          <p>People who applied and candidates you added from Find Talent.</p>
        </div>
        <div className="ap-tools">
          <label className="ap-search">
            <FaSearch aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, position, nationality" aria-label="Search applicants" />
          </label>
          <select className="ep-in" value={job} onChange={(e) => setParams(e.target.value ? { job: e.target.value } : {})} aria-label="Filter by job">
            <option value="">All jobs</option>
            <option value="none">Talent pool (no job)</option>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </div>
      </div>

      <div className="ep-tabs">
        {TABS.map(([k, l]) => (
          <button key={k} className={`ed-tab ${stage === k ? "on" : ""}`} onClick={() => setStage(k)}>
            {l} {k ? items.filter((i) => i.stage === k).length : items.length}
          </button>
        ))}
      </div>

      {lockedIds.length > 0 && (
        <div className="ep-bar-top">
          <span>{lockedIds.length} locked candidate{lockedIds.length === 1 ? "" : "s"} in this view</span>
          <button className="ep-btn amber" onClick={() => startCheckout(lockedIds)}>Unlock all · {kes(lockedIds.length * price)}</button>
        </div>
      )}

      {loading && <div className="ed-empty">Loading…</div>}
      {!loading && shown.length === 0 && <div className="ep-card ep-center"><p className="ep-sub">No applicants here yet.</p></div>}

      <div className="ap-grid">
        {visible.map((i) => {
          const c = i.candidate;
          const date = i.appliedAt || i.createdAt;
          return (
            <article
              key={i.id}
              className="ap-card"
              role="button"
              tabIndex={0}
              onClick={() => setOpenId(i.id)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenId(i.id); } }}
            >
              <Avatar c={c} />
              <div className="ap-info">
                <b className="ap-name" title={c.locked ? c.label : c.name}>{c.locked ? c.label : c.name}</b>
                <span className="ap-line" title={i.jobTitle}><FaBriefcase aria-hidden="true" />{i.jobTitle || "Talent pool"}</span>
                <span className="ap-line"><FaCalendarAlt aria-hidden="true" />{i.jobTitle ? "Applied" : "Added"} {date ? fmtDate(date) : "—"}</span>
                <span className="ap-line"><FaGlobe aria-hidden="true" />{c.nationality || "Not specified"}</span>
              </div>
            </article>
          );
        })}
      </div>

      {shown.length > visible.length && (
        <div className="ap-more">
          <button className="ep-btn ghost" onClick={() => setLimit((n) => n + PAGE)}>
            Show more ({shown.length - visible.length} left)
          </button>
        </div>
      )}

      {open && <ApplicantDrawer item={open} price={price} onClose={() => setOpenId(null)} onItem={replace} />}
    </>
  );
};

export default Applicants;