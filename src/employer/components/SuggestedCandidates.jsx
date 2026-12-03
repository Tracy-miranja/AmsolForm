import React from "react";
import { useNavigate } from "react-router-dom";
import { initials } from "../employerUtils";

const SuggestedCandidates = ({ candidates = [], jobTitle }) => {
  const navigate = useNavigate();
  if (!candidates.length) return null;

  return (
    <section className="ed-box">
      <h2 className="ed-sec">Suggested candidates{jobTitle ? ` for ${jobTitle}` : ""}</h2>
      <div className="ed-sugs">
        {candidates.slice(0, 4).map((c) => (
          <div key={c.id || c._id} className="ed-sug">
            <span className="ed-av">{initials(c.name)}</span>
            <div>
              <b>{c.name}</b>
              <small>{c.headline}{c.match ? ` · ${c.match}% match` : ""}</small>
            </div>
            {/* TODO: point at your real talent profile route */}
            <button onClick={() => navigate(`/employer/talent/${c.id || c._id}`)}>View</button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SuggestedCandidates;