import React, { useEffect, useRef, useState } from "react";

// Photon (OpenStreetMap) geocoder: free, no API key. For heavy production traffic,
// proxy this through your own backend or swap in Google Places / Mapbox.
const ENDPOINT = "https://photon.komoot.io/api/";
const BIAS = { lat: "-1.286", lon: "36.817" }; // nudges results toward Nairobi

const toLabel = (p) =>
  [p.name, p.city, p.state, p.country]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .join(", ");

async function searchPlaces(q, signal) {
  const url = new URL(ENDPOINT);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "6");
  url.searchParams.set("lang", "en");
  url.searchParams.set("osm_tag", "place");
  url.searchParams.set("lat", BIAS.lat);
  url.searchParams.set("lon", BIAS.lon);

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Location search failed");
  const { features = [] } = await res.json();

  const seen = new Set();
  return features
    .map((f) => ({ label: toLabel(f.properties || {}), coords: f.geometry?.coordinates }))
    .filter((o) => o.label && !seen.has(o.label) && seen.add(o.label));
}

const LocationInput = ({
  value,
  onChange,
  onSelect,
  placeholder = "e.g. Nairobi, Kenya",
  className = "ep-in",
  ariaLabel = "Location",
}) => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hi, setHi] = useState(-1);
  const box = useRef(null);

  useEffect(() => {
    const q = (value || "").trim();
    if (!open || q.length < 2) {
      setOptions([]);
      setLoading(false);
      return undefined;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setFailed(false);
      try {
        const res = await searchPlaces(q, ctrl.signal);
        setOptions(res);
        setHi(-1);
      } catch (e) {
        if (e.name !== "AbortError") setFailed(true);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value, open]);

  useEffect(() => {
    const away = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const pick = (o) => {
    onChange(o.label);
    onSelect?.(o);
    setOpen(false);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHi((h) => Math.min(h + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && open && hi >= 0 && options[hi]) {
      e.preventDefault();
      pick(options[hi]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const typed = (value || "").trim().length >= 2;
  const showList = open && typed;

  return (
    <div className="ep-loc" ref={box}>
      <input
        className={className}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={showList}
        aria-autocomplete="list"
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
      />

      {showList && (
        <ul className="ep-loc-list" role="listbox">
          {loading && <li className="ep-loc-note">Searching…</li>}
          {!loading && failed && (
            <li className="ep-loc-note">Suggestions unavailable. You can still type a location.</li>
          )}
          {!loading && !failed && options.length === 0 && (
            <li className="ep-loc-note">No matches. Your typed location will be used.</li>
          )}
          {options.map((o, i) => (
            <li
              key={o.label}
              role="option"
              aria-selected={i === hi}
              className={`ep-loc-item ${i === hi ? "on" : ""}`}
              onMouseEnter={() => setHi(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(o);
              }}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationInput;