export const isOpen = (j) => String(j.status).toLowerCase() === "open";

export const isExpired = (j) => {
  const e = j.expiresAt || j.expires;
  if (!e) return false;
  const end = new Date(e);
  end.setHours(23, 59, 59, 999);
  return end < new Date();
};

export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`;
};

export const isDone = (i) => String(i.status || "").toLowerCase() === "completed";

export const weekRange = (now = new Date()) => {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { start, end };
};

export const monthCells = (cursor) => {
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  return [
    ...Array(offset).fill(null),
    ...Array.from({ length: days }, (_, i) => new Date(y, m, i + 1)),
  ];
};