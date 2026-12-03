import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosInstance";
import { normJob } from "./employerUtils";
import { isOpen, isExpired, isDone, weekRange } from "./dashboardUtils";

const EMPTY = {
  stats: {},
  pipeline: {},
  jobs: [],
  interviews: [],
  suggestions: [],
  expiredJobs: [],
};

const sum = (arr, pick) => arr.reduce((s, x) => s + (Number(pick(x)) || 0), 0);

export default function useEmployerDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const { data: d } = await api.get("/api/employer/dashboard");
        if (off) return;

        const jobs = (d.jobs || []).map(normJob);
        const interviews = d.interviews || [];
        const live = jobs.filter((j) => isOpen(j) && !isExpired(j));
        const expiredJobs = jobs.filter((j) => isOpen(j) && isExpired(j));

        const { start, end } = weekRange();
        const interviewsThisWeek = interviews.filter((i) => {
          const t = new Date(i.date);
          return !isDone(i) && t >= start && t < end;
        }).length;

        const shortlisted =
          d.stats?.candidatesShortlisted ?? d.stats?.shortlisted ?? 0;

        setData({
          jobs,
          interviews,
          expiredJobs,
          suggestions: d.suggestions || [],
          stats: {
            activeJobs: live.length,
            newApplicants: d.stats?.newApplicants ?? sum(jobs, (j) => j.fresh),
            shortlisted,
            interviewsThisWeek,
          },
          pipeline: d.pipeline ?? {
            applied: sum(jobs, (j) => j.total ?? j.applicants),
            reviewed: sum(jobs, (j) => j.reviewed),
            shortlisted,
            interview: interviews.length,
            hired: sum(jobs, (j) => j.hired),
          },
        });
      } catch (e) {
        if (e.response?.status === 401) {
          navigate("/auth", { replace: true });
          return;
        }
        if (!off) setError(e.response?.data?.message || "Could not load your dashboard.");
      } finally {
        if (!off) setLoading(false);
      }
    })();
    return () => {
      off = true;
    };
  }, [navigate]);

  return { ...data, loading, error };
}