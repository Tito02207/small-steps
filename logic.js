/* Dates, streaks and patterns, all worked out from real check-ins. */
'use strict';
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const today = () => iso(new Date());
const weekday = s => (toDate(s).getDay() + 6) % 7; // Monday = 0
const weekStart = s => addDays(s, -weekday(s));
const WN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const fmt = (s, o) => toDate(s).toLocaleDateString('en-GB', o);
const longDay = s => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
const shortDay = s => fmt(s, { day: 'numeric', month: 'short' });

const tickOf = (S, h, d) => (S.ticks[h.id] || {})[d] || 0;
const pausedOn = (h, d) => h.pauses.some(([a, b]) => d >= a && (!b || d < b));
/* A day counts for a habit if it existed and was not paused, or was ticked anyway. */
const activeOn = (S, h, d) => !!tickOf(S, h, d) || (d >= h.created && !pausedOn(h, d));
const firstDay = (S, h) => Object.keys(S.ticks[h.id] || {}).reduce((a, d) => d < a ? d : a, h.created);
const weekTick = (S, h, ws) => { for (let i = 0; i < 7; i++) { const v = tickOf(S, h, addDays(ws, i)); if (v) return v; } return 0; };
const weekPaused = (h, ws) => [0, 1, 2, 3, 4, 5, 6].every(i => pausedOn(h, addDays(ws, i)));

function streak(S, h, now = today()) {
  const first = firstDay(S, h); let n = 0;
  if (h.type === 'weekly') {
    let ws = weekStart(now);
    if (!weekTick(S, h, ws)) ws = addDays(ws, -7);
    for (; ws >= weekStart(first); ws = addDays(ws, -7)) {
      if (weekTick(S, h, ws)) n++; else if (!weekPaused(h, ws)) break;
    }
    return n;
  }
  let d = tickOf(S, h, now) ? now : addDays(now, -1);
  for (; d >= first; d = addDays(d, -1)) {
    if (tickOf(S, h, d)) n++; else if (!pausedOn(h, d)) break;
  }
  return n;
}

/* Last 28 days. Today only counts once it is ticked, so an open day is never a miss. */
function rate(S, h, now = today()) {
  let done = 0, all = 0;
  const first = firstDay(S, h);
  for (let i = 0; i < 28; i++) {
    const d = addDays(now, -i);
    if (d < first) break;
    const t = tickOf(S, h, d);
    if (t) { done++; all++; } else if (i && activeOn(S, h, d)) all++;
  }
  return { done, all, pct: all ? Math.round(100 * done / all) : null };
}
function weekdayRates(S, habits, now = today()) {
  const done = Array(7).fill(0), all = Array(7).fill(0);
  for (const h of habits) {
    const first = firstDay(S, h);
    for (let i = 0; i < 28; i++) {
      const d = addDays(now, -i), w = weekday(d), t = tickOf(S, h, d);
      if (d < first) break;
      if (t) { done[w]++; all[w]++; } else if (i && activeOn(S, h, d)) all[w]++;
    }
  }
  return all.map((a, i) => a ? Math.round(100 * done[i] / a) : null);
}
function journeyStart(S) {
  return S.habits.reduce((a, h) => { const f = firstDay(S, h); return f < a ? f : a; }, today());
}
function points(S) {
  return S.habits.reduce((n, h) => n + Object.keys(S.ticks[h.id] || {}).length * 10, 0);
}
