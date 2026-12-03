import React from "react";

const STAGES = [
  ["applied", "Applied"],
  ["reviewed", "Reviewed"],
  ["shortlisted", "Shortlisted"],
  ["interview", "Interview"],
  ["hired", "Hired"],
];

const PipelineStrip = ({ pipeline = {}, loading }) => (
  <section className="ed-card ed-pipe">
    <h2 className="ed-sec">Hiring pipeline</h2>
    <div className="ed-stages">
      {STAGES.map(([key, label]) => {
        const n = pipeline[key] ?? 0;
        return (
          <div key={key} className={`ed-stage ${n > 0 ? "on" : ""}`}>
            <b>{loading ? "—" : n}</b>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  </section>
);

export default PipelineStrip;