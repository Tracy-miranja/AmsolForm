import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { fmtTime, initials } from "../employerUtils";
import { dayKey, isDone, monthCells } from "../dashboardUtils";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];
const monthLabel = (d) => d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
const longDay = (d) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

const CalendarPanel = ({ interviews = [] }) => {
  const navigate = useNavigate();
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);

  const active = useMemo(
    () => interviews.filter((i) => !isDone(i)).sort((a, b) => new Date(a.date) - new Date(b.date)),
    [interviews]
  );

  const marked = useMemo(() => new Set(active.map((i) => dayKey(i.date))), [active]);
  const onSelected = active.filter((i) => dayKey(i.date) === dayKey(selected));
  const comingUp = active.filter((i) => new Date(i.date) > today && dayKey(i.date) !== dayKey(selected)).slice(0, 3);

  const shift = (n) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1));

  const row = (i) => {
    const name = i.candidateName || i.name;
    return (
      <div key={i.id || i._id} className="ed-int">
        {i.avatar ? <img className="ed-av" src={i.avatar} alt="" /> : <span className="ed-av">{initials(name)}</span>}
        <div>
          <b>{name}</b>
          <small>{i.jobTitle || i.job}</small>
        </div>
        <time>{longDay(new Date(i.date))}, {fmtTime(i.date)}</time>
      </div>
    );
  };

  return (
    <div className="ed-two">
      <section className="ed-box">
        <div className="ed-calhead">
          <h2 className="ed-sec">{monthLabel(cursor)}</h2>
          <div>
            <button aria-label="Previous month" onClick={() => shift(-1)}><FaChevronLeft /></button>
            <button aria-label="Next month" onClick={() => shift(1)}><FaChevronRight /></button>
          </div>
        </div>

        <div className="ed-cal">
          {WEEK.map((w, i) => <span key={i} className="ed-wk">{w}</span>)}
          {monthCells(cursor).map((d, i) =>
            d ? (
              <button
                key={i}
                aria-label={longDay(d)}
                className={[
                  "ed-day",
                  dayKey(d) === dayKey(today) ? "today" : "",
                  dayKey(d) === dayKey(selected) ? "sel" : "",
                  marked.has(dayKey(d)) ? "has" : "",
                ].join(" ")}
                onClick={() => setSelected(d)}
              >
                {d.getDate()}
              </button>
            ) : <span key={i} />
          )}
        </div>

        <div className="ed-legend">
          <span><i className="dot" /> Interview</span>
          <span><i className="sq" /> Today</span>
        </div>
      </section>

      <section className="ed-box">
        <h2 className="ed-sec">Agenda</h2>
        <p className="ed-sub">{dayKey(selected) === dayKey(today) ? "Today, " : ""}{longDay(selected)}</p>

        {onSelected.length === 0
          ? <div className="ed-empty">No interviews on this day.</div>
          : onSelected.map(row)}

        {comingUp.length > 0 && (
          <>
            <p className="ed-sub">Coming up</p>
            {comingUp.map(row)}
          </>
        )}

        {/* TODO: point at your real interviews route */}
        <button className="ed-btn-wide" onClick={() => navigate("/employer/interviews")}>
          Schedule interview
        </button>
      </section>
    </div>
  );
};

export default CalendarPanel;