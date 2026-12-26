/* Saving. Rules that keep data safe across updates:
   1. The key below never changes.
   2. Loading only fills in missing fields; unknown fields are kept.
   3. Unreadable data is set aside, never overwritten. */
'use strict';
const KEY = 'smallsteps.data';
const SCHEMA = 1;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, d = '') => typeof v === 'string' ? v : d;
const num = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d;
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
const items = v => (Array.isArray(v) ? v : []).filter(isObj).map(x => ({ ...x, id: okId(x.id) ? x.id : uid() }));
const map = v => isObj(v) ? v : {};

function normalize(raw) {
  const s = isObj(raw) ? { ...raw } : {};
  s.v = Math.max(SCHEMA, num(s.v, SCHEMA));
  s.habits = items(s.habits).map(h => ({ ...h, name: str(h.name, 'Habit'), sub: str(h.sub), tiny: str(h.tiny), icon: str(h.icon, 'check'),
    type: h.type === 'weekly' ? 'weekly' : 'daily', paused: !!h.paused, created: isDate(h.created) ? h.created : '2000-01-01',
    pauses: (Array.isArray(h.pauses) ? h.pauses : []).filter(p => Array.isArray(p) && isDate(p[0])) }));
  s.ticks = map(s.ticks); s.low = map(s.low); s.water = map(s.water); s.mood = map(s.mood); s.journal = map(s.journal); s.reviews = map(s.reviews);
  s.plans = items(s.plans).filter(p => isDate(p.date)).map(p => ({ ...p, title: str(p.title), time: /^\d\d:\d\d$/.test(p.time) ? p.time : '09:00', tag: str(p.tag, 'Event'), done: !!p.done }));
  s.books = items(s.books).map(b => ({ ...b, title: str(b.title), progress: Math.min(100, Math.max(0, num(b.progress))), finished: str(b.finished) }));
  s.bookGoal = Math.max(1, num(s.bookGoal, 12));
  s.goals = items(s.goals).map(g => ({ ...g, name: str(g.name), pct: Math.min(100, Math.max(0, num(g.pct))), by: str(g.by), next: str(g.next) }));
  s.notes = items(s.notes).map(n => ({ ...n, title: str(n.title), body: str(n.body), tag: str(n.tag, 'Ideas'), pinned: !!n.pinned }));
  s.vision = items(s.vision).map(v => ({ ...v, words: str(v.words), theme: str(v.theme, 'Travel'), photo: !!v.photo }));
  const m = map(s.money), g = map(m.goal);
  s.money = { ...m, budget: num(m.budget), spend: items(m.spend).map(x => ({ ...x, what: str(x.what), amount: num(x.amount), date: str(x.date) })),
    goal: { ...g, name: str(g.name), target: num(g.target), saved: num(g.saved), by: str(g.by) } };
  s.settings = { theme: 'auto', ...map(s.settings) };
  return s;
}

const Store = {
  problem: '',
  load() {
    let text = null;
    try { text = localStorage.getItem(KEY); } catch (e) { this.problem = 'This browser is blocking storage, so nothing can be saved. Turn off private browsing.'; }
    if (text === null) return normalize({});
    try {
      const raw = JSON.parse(text);
      if (!isObj(raw)) throw new Error('not data');
      if (num(raw.v, 1) < SCHEMA) localStorage.setItem(KEY + '.before-update', text);
      return normalize(raw);
    } catch (e) {
      try { localStorage.setItem(KEY + '.unreadable.' + Date.now(), text); }
      catch (_) { this.locked = true; }
      this.problem = 'Saved data could not be read. A copy was set aside. Restore a backup from More.';
      return normalize({});
    }
  },
  save(state) {
    if (this.locked) return false;
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }
};

/* Photos are larger, so they live in IndexedDB. */
const Photos = {
  db: null,
  open() {
    return this.db || (this.db = new Promise((res, rej) => {
      const r = indexedDB.open('smallsteps-photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('p');
      r.onsuccess = () => res(r.result); r.onerror = () => { this.db = null; rej(r.error); };
    }));
  },
  async run(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('p', mode), r = fn(t.objectStore('p'));
      t.oncomplete = () => res(r.result); t.onerror = t.onabort = () => rej(t.error);
    });
  },
  get(id) { return this.run('readonly', s => s.get(id)); },
  put(id, v) { return this.run('readwrite', s => s.put(v, id)); },
  del(id) { return this.run('readwrite', s => s.delete(id)); }
};
