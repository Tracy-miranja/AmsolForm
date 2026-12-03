import useEmployerDashboard from "./useEmployerDashboard";
import ExpiryAlert from "./components/ExpiryAlert";
import StatsOverview from "./components/StatsOverview";
import CalendarPanel from "./components/CalendarPanel";
import RecentJobs from "./components/RecentJobs";
import SuggestedCandidates from "./components/SuggestedCandidates";

const EmployerDashboard = () => {
  const { stats, pipeline, jobs, interviews, suggestions, expiredJobs, loading, error } =
    useEmployerDashboard();

  return (
    <>
      {error && <div className="ed-err">{error}</div>}

      <ExpiryAlert jobs={expiredJobs} />
      <StatsOverview stats={stats} pipeline={pipeline} loading={loading} />
      <CalendarPanel interviews={interviews} />
      <RecentJobs jobs={jobs} loading={loading} />
      <SuggestedCandidates candidates={suggestions} jobTitle={jobs[0]?.title} />
    </>
  );
};

export default EmployerDashboard;