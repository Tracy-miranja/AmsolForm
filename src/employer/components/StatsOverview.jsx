import React from "react";
import {
  FaBriefcase, FaUserPlus, FaUserCheck, FaCalendarCheck,
  FaFileAlt, FaClipboardCheck, FaComments, FaHandshake,
} from "react-icons/fa";

const StatsOverview = ({ stats = {}, pipeline = {}, loading }) => {
  const items = [
    { label: "Active jobs", value: stats.activeJobs, icon: FaBriefcase, tone: "#1F5BFF", bg: "#E6EFFC" },
    { label: "New applicants", value: stats.newApplicants, icon: FaUserPlus, tone: "#7C5CD6", bg: "#EEE9FB" },
    { label: "Shortlisted", value: stats.shortlisted, icon: FaUserCheck, tone: "#16A34A", bg: "#DDF4E6" },
    { label: "Interviews this week", value: stats.interviewsThisWeek, icon: FaCalendarCheck, tone: "#F2A93B", bg: "#FDF0DA" },
    { label: "Applied", value: pipeline.applied, icon: FaFileAlt, tone: "#1F5BFF", bg: "#E6EFFC" },
    { label: "Reviewed", value: pipeline.reviewed, icon: FaClipboardCheck, tone: "#7C5CD6", bg: "#EEE9FB" },
    { label: "Interviewed", value: pipeline.interview, icon: FaComments, tone: "#F2A93B", bg: "#FDF0DA" },
    { label: "Hired", value: pipeline.hired, icon: FaHandshake, tone: "#16A34A", bg: "#DDF4E6" },
  ];

  return (
    <section>
      <div className="ed-kpis">
        {items.map(({ label, value, icon: Icon, tone, bg }) => (
          <div key={label} className="ed-kpi">
            <i style={{ background: bg, color: tone }}><Icon /></i>
            <div>
              <b>{loading ? "—" : value ?? 0}</b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StatsOverview;