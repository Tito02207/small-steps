'use strict';
let S = Store.load();
let ui = { calMonth: null, noteFilter: 'All', noteQuery: '', vision: 'Photos', breathMin: 3, review: { easier: '', stage: 'review' }, showNight: false, ripple: null };

/* ---------- small helpers ---------- */
const $ = (q, el = document) => el.querySelector(q);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICONS = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  insights: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>', calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  pray: '<path d="M20 14.5A8.5 8.5 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/>', quran: '<path d="M12 6C9.500 4 6 4 3 5v14c3-1 6.500-1 9 1 2.500-2 6-2 9-1V5c-3-1-6.500-1-9 1zM12 6v14"/>',
  gym: '<path d="M6 7v10M3 9.500v5M18 7v10M21 9.500v5M6 12h12"/>', book: '<path d="M6 3h12v18l-6-4-6 4z"/>', study: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',
  call: '<path d="M5 3h4l2 5-3 2c1.500 3 3 4.500 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z"/>', give: '<path d="M12 20S3 15 3 8.500C3 5.500 5 4 7.500 4c2 0 3.500 1 4.500 3 1-2 2.500-3 4.500-3C19 4 21 5.500 21 8.500 21 15 12 20 12 20z"/>',
  water: '<path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z"/>', sleep: '<path d="M4 6h7l-7 9h7M14 4h6l-6 7h6"/>',
  books: '<path d="M4 4h5v16H4zM9 4h5v16H9zM15.500 5l4.500-1 3 15-4.500 1z"/>', goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01"/>',
  notes: '<path d="M5 3h14v18H5zM8.500 8h7M8.500 12h7M8.500 16h4"/>', journal: '<path d="M6 3h13v18H6a2 2 0 01-2-2V5a2 2 0 012-2zM4 19a2 2 0 012-2h13"/>',
  vision: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.500" cy="9" r="1.500"/><path d="M4 18l6-6 4 4 3-3 4 4"/>', breath: '<circle cx="12" cy="12" r="3.500"/><circle cx="12" cy="12" r="9"/>',
  money: '<path d="M3 7h16v13H3zM3 7l13-4v4M15 13.500h.01"/>', review: '<path d="M20 12a8 8 0 11-2.500-5.800M20 4v4h-4M9 12l2 2 4-4"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7"/>', next: '<path d="M9 5l7 7-7 7"/>', prev: '<path d="M15 5l-7 7 7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', pin: '<path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7"/>', drag: '<path d="M8 6h.01M8 12h.01M8 18h.01M16 6h.01M16 12h.01M16 18h.01"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', save: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', load: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>'
};
const ic = (n, s = 22, w = 1.6) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.check}</svg>`;
const btn = (label, act, cls = 'btn', data = '') => `<button class="${cls}" data-a="${act}" ${data}>${label}</button>`;
const bar = p => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const tick = (on, act, label, data = '', cls = '') => `<button class="tick ${cls}" data-a="${act}" ${data} aria-pressed="${!!on}" aria-label="${esc(label)}">${ic('check', 24, 2.6)}</button>`;
const empty = (icon, head, msg, label, act, data = '') => `<div class="card empty"><div class="ic">${ic(icon, 30)}</div><h2>${head}</h2><p class="m">${msg}</p>${btn(label, act, 'btn', data)}</div>`;
const title = (a, b, back) => `<div>${back ? `<a class="back" href="#more">${ic('prev', 16)}More</a>` : ''}<h1>${a}</h1>${b ? `<div class="m">${b}</div>` : ''}</div>`;
const euro = v => '€' + (+v).toFixed(2);

function save() {
  if (!Store.save(S)) toast(Store.locked ? 'Not saved: old data is being protected. Restore a backup from More.' : 'Could not save. The phone storage may be full.', true);
}
function commit() { save(); render(); }
let toastTimer;
function toast(msg, warn) {
  $('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast' + (warn ? ' warn' : ''); t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), warn ? 6000 : 2600);
}

/* ---------- sheets and forms ---------- */
function openSheet(html, onClick) {
  closeSheet();
  const w = document.createElement('div'); w.className = 'scrim';
  w.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  w.addEventListener('click', e => {
    if (e.target === w) return closeSheet();
    const b = e.target.closest('[data-s]'); if (b && onClick) onClick(b.dataset.s, b, w);
  });
  document.body.append(w); document.body.style.overflow = 'hidden';
}
function closeSheet() { $('.scrim')?.remove(); document.body.style.overflow = ''; }
function field(f) {
  const v = esc(f.value ?? '');
  if (f.type === 'check') return `<label class="check"><input type="checkbox" name="${f.k}" ${f.value ? 'checked' : ''}>${f.label}</label>`;
  let input;
  if (f.type === 'textarea') input = `<textarea name="${f.k}" maxlength="${f.max || 2000}">${v}</textarea>`;
  else if (f.type === 'select') input = `<select name="${f.k}">${f.options.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(f.value) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
  else input = `<input name="${f.k}" type="${f.type || 'text'}" value="${v}" ${f.required ? 'required' : ''} ${f.type === 'number' ? `step="${f.step || 1}" min="0" ${f.maxNum ? `max="${f.maxNum}"` : ''} inputmode="decimal"` : `maxlength="${f.max || 120}"`}>`;
  return `<label class="field"><span>${f.label}</span>${input}</label>`;
}
function form({ head, fields, onSave, saveLabel = 'Save', extra = [], intro = '' }) {
  openSheet(`<h2>${head}</h2>${intro}<form>${fields.map(field).join('')}<div class="col tight" style="margin-top:18px"><button class="btn wide" type="submit">${saveLabel}</button>${extra.map((x, i) => `<button type="button" class="ghost wide" data-s="x${i}">${x[0]}</button>`).join('')}<button type="button" class="ghost wide" data-s="cancel">Cancel</button></div></form>`,
    a => { if (a === 'cancel') closeSheet(); else if (a[0] === 'x') extra[+a.slice(1)][1](); });
  $('.sheet form').addEventListener('submit', e => {
    e.preventDefault(); const out = {};
    for (const f of fields) { const el = e.target.elements[f.k]; out[f.k] = f.type === 'check' ? el.checked : el.value.trim(); }
    const need = fields.find(f => f.required && !out[f.k]);
    if (need) return toast(`Please fill in “${need.label}”.`);
    closeSheet(); onSave(out);
  });
}
function confirmBox(head, msg, yes, fn) {
  openSheet(`<h2>${head}</h2><p class="m" style="margin:8px 0 18px">${msg}</p><div class="col tight">${`<button class="btn wide" data-s="yes">${yes}</button>`}<button class="ghost wide" data-s="no">Cancel</button></div>`,
    a => { closeSheet(); if (a === 'yes') fn(); });
}
const remove = (list, id) => list.splice(list.findIndex(x => x.id === id), 1);
/* Add or edit one item in a list. */
function editItem(list, id, head, fields, extraProps = {}, after) {
  const it = list.find(x => x.id === id);
  form({
    head: (it ? 'Edit ' : 'Add ') + head,
    fields: fields.map(f => ({ ...f, value: it ? it[f.k] : f.value })),
    extra: it ? [['Delete', () => confirmBox('Delete this?', 'This cannot be undone.', 'Delete', () => { remove(list, id); after?.(it, true); commit(); })]] : [],
    onSave: v => {
      const target = it || { id: uid(), ...extraProps };
      Object.assign(target, v); if (!it) list.push(target);
      after?.(target, false); S = normalize(S); commit();
    }
  });
}

/* ---------- habits ---------- */
const SUGGEST = [['pray', 'Pray on time', 'Each prayer time', '', 'daily'], ['quran', 'Read Quran', 'Before sleeping', 'Read one line', 'daily'], ['gym', 'Gym or walk', 'After work or study', 'Walk 5 minutes', 'daily'],
  ['book', 'Read a book', 'On the commute', 'Read one page', 'daily'], ['study', 'Study session', 'When home', 'Study 10 minutes', 'daily'], ['call', 'Call family', '', '', 'weekly'], ['give', 'Volunteering', '', 'Do one kind thing', 'weekly']];
const ICON_NAMES = [['check', 'Tick'], ['pray', 'Moon'], ['quran', 'Open book'], ['gym', 'Exercise'], ['book', 'Bookmark'], ['study', 'Pencil'], ['call', 'Phone'], ['give', 'Heart'], ['water', 'Water'], ['sleep', 'Sleep']];
const daily = () => S.habits.filter(h => h.type === 'daily' && !h.paused);
const weekly = () => S.habits.filter(h => h.type === 'weekly' && !h.paused);

function habitForm(id, preset) {
  const h = S.habits.find(x => x.id === id);
  const v = h || preset || { type: 'daily', icon: 'check', name: '', sub: '', tiny: '' };
  form({
    head: h ? 'Edit habit' : 'Add a habit',
    intro: h || preset ? '' : `<p class="m s" style="margin:10px 0 8px">Pick one, or write your own below.</p><div class="chips">${SUGGEST.filter(s => !S.habits.some(x => x.name === s[1])).map(s => `<button type="button" class="chip" data-s="p${SUGGEST.indexOf(s)}">${s[1]}</button>`).join('')}</div>`,
    fields: [{ k: 'name', label: 'Name', value: v.name, required: true, max: 40 }, { k: 'sub', label: 'When (optional)', value: v.sub, max: 40 },
      { k: 'type', label: 'How often', type: 'select', options: [['daily', 'Every day'], ['weekly', 'Once a week']], value: v.type },
      { k: 'tiny', label: 'Smaller version for low-energy days (optional)', value: v.tiny, max: 40 },
      { k: 'icon', label: 'Icon', type: 'select', options: ICON_NAMES, value: v.icon }],
    extra: h ? [
      [h.paused ? 'Resume habit' : 'Pause habit', () => {
        h.paused = !h.paused;
        if (h.paused) h.pauses.push([today(), null]);
        else h.pauses = h.pauses.map(p => p[1] ? p : [p[0], today()]);
        closeSheet(); commit(); toast(h.paused ? 'Paused. Your streak will wait.' : 'Welcome back.');
      }],
      ['Delete habit', () => confirmBox('Delete this habit?', 'Its check-ins are removed too. Pause it instead if you may come back.', 'Delete', () => { remove(S.habits, h.id); delete S.ticks[h.id]; commit(); })]
    ] : [],
    onSave: val => {
      if (h) Object.assign(h, val); else S.habits.push({ id: uid(), ...val, paused: false, pauses: [], created: today() });
      commit();
    }
  });
  if (!h && !preset) $('.sheet .chips').addEventListener('click', e => {
    const b = e.target.closest('[data-s^=p]'); if (!b) return;
    const [icon, name, sub, tiny, type] = SUGGEST[+b.dataset.s.slice(1)], f = $('.sheet form').elements;
    Object.entries({ icon, name, sub, tiny, type }).forEach(([k, x]) => f[k].value = x);
  });
}
function toggleTick(id, date) {
  const h = S.habits.find(x => x.id === id); if (!h) return;
  const t = S.ticks[id] || (S.ticks[id] = {});
  let on;
  if (h.type === 'weekly' && weekTick(S, h, weekStart(date))) {
    for (let i = 0; i < 7; i++) delete t[addDays(weekStart(date), i)];
    on = false;
  } else if (t[date]) { delete t[date]; on = false; }
  else { t[date] = S.low[date] && h.tiny ? 2 : 1; on = true; }
  if (on) { ui.ripple = id; navigator.vibrate?.(15); }
  commit();
}
function habitRow(h) {
  const d = today(), low = !!S.low[d], wk = h.type === 'weekly';
  const v = wk ? weekTick(S, h, weekStart(d)) : tickOf(S, h, d), n = streak(S, h);
  const sub = wk && v ? 'Done this week' : low && h.tiny ? h.tiny : h.sub || (wk ? 'This week' : 'Every day');
  const num = n ? `<b>${n}</b><small>${wk ? 'week' : 'day'}${n === 1 ? '' : 's'}</small>` : '<b class="word">Start</b><small>fresh</small>';
  return `<div class="card habit ${v ? 'on' : ''}"><button class="open" data-a="habit" data-id="${h.id}" aria-label="Edit ${esc(h.name)}">${ic(h.icon, 24)}<span class="grow"><h3>${esc(h.name)}${v === 2 ? '<i class="dot" title="Done the small way"></i>' : ''}</h3><span class="m s">${esc(sub)}</span></span><span class="num">${num}</span></button>${tick(v, 'tick', (v ? 'Untick ' : 'Tick ') + h.name, `data-id="${h.id}"`, ui.ripple === h.id ? 'ripple' : '')}</div>`;
}

/* ---------- time of day ---------- */
const period = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'night'; };
const GREET = { morning: ['Good morning', 'A new day. Start small.'], afternoon: ['Good afternoon', 'One thing at a time.'], evening: ['Good evening', 'Keep it steady.'], night: ['Time to rest', 'The day is done. Rest well.'] };
const SKY = {
  dark: { morning: ['#1B4A52', '#0C2430', '#BDF3EC'], afternoon: ['#0F5560', '#0A2A3A', '#2EE0EE'], evening: ['#14264A', '#0A1426', '#F5C47C'], night: ['#060C17', '#02050A', '#7F93AA'], low: ['#1B2233', '#111826', '#D5BC9A'] },
  light: { morning: ['#F1FAF5', '#CDEBE5', '#0A7180'], afternoon: ['#D3F6F8', '#A5E4EA', '#08606D'], evening: ['#E2E7F6', '#F6E6D8', '#8A5510'], night: ['#DCE3EC', '#C6D0DE', '#3D5470'], low: ['#ECECF1', '#F4EFE9', '#7A5D36'] }
};
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const themeName = () => S.settings.theme === 'dark' || S.settings.theme === 'light' ? S.settings.theme : darkQuery.matches ? 'dark' : 'light';
function applyTheme() {
  const th = themeName(), low = !!S.low[today()], root = document.documentElement;
  root.dataset.theme = th; root.classList.toggle('low', low);
  const [a, b, g] = SKY[th][low ? 'low' : period()];
  root.style.setProperty('--sky1', a); root.style.setProperty('--sky2', b); root.style.setProperty('--glow', g);
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}

function ring(n, total) {
  const L = 2 * Math.PI * 36;
  return `<svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label="${n} of ${total} done today"><circle cx="42" cy="42" r="36" fill="none" style="stroke:var(--ctl)" stroke-opacity=".35" stroke-width="6"/>${n ? `<circle cx="42" cy="42" r="36" fill="none" style="stroke:var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${L * n / total} ${L}" transform="rotate(-90 42 42)"/>` : ''}<text x="42" y="49" text-anchor="middle" font-family="Outfit" font-weight="600" font-size="22" style="fill:var(--ink)">${n}/${total}</text></svg>`;
}
function scene(n, all) {
  const w = 356, h = 96; let s = `<svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">`;
  [[34, .35], [56, .25], [78, .16]].forEach(([y, op], k) => {
    let d = `M0 ${y}`; for (let i = 0; i < 4; i++) { const x = w / 4 * i; d += ` Q${x + w / 8} ${y + ((i + k) % 2 ? -9 : 9)} ${x + w / 4} ${y}`; }
    s += `<path d="${d}" fill="none" style="stroke:var(--glow)" stroke-opacity="${op}" stroke-width="1.2"/>`;
  });
  const POS = [[.14, .46], [.33, .70], [.50, .34], [.68, .64], [.86, .40], [.23, .24], [.42, .82], [.59, .20], [.77, .80], [.93, .66], [.07, .78], [.95, .18]];
  for (let i = 0; i < Math.min(n, POS.length); i++) {
    const x = POS[i][0] * w, y = POS[i][1] * h;
    s += `<g style="fill:var(--glow)"><circle cx="${x}" cy="${y}" r="17" opacity=".10"/><circle cx="${x}" cy="${y}" r="9" opacity=".24"/><circle cx="${x}" cy="${y}" r="3.5"/></g>`;
    if (all) s += `<circle cx="${x}" cy="${y}" r="23" fill="none" style="stroke:var(--glow)" stroke-opacity=".3"/>`;
  }
  return s + '</svg>';
}
function hero() {
  const d = today(), list = daily(), n = list.filter(h => tickOf(S, h, d)).length, all = list.length > 0 && n === list.length;
  let [g, msg] = GREET[period()];
  const weeks = S.habits.length ? Math.floor((diff(journeyStart(S), d) + 1) / 7) : 0;
  if (!S.habits.length) msg = 'Your sea is ready when you are.';
  else if (S.low[d]) msg = 'A small step still counts.';
  else if (all) msg = 'All done today. A good day’s work.';
  else if (period() === 'evening') msg = weeks ? `${['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][weeks - 1] || weeks} week${weeks > 1 ? 's' : ''} in. Keep it steady.` : 'Keep it steady.';
  return `<div class="hero"><div class="top"><div><div class="s">${longDay(d)}</div><h1 style="margin:2px 0 4px">${g}</h1><div class="s">${msg}</div></div>${list.length ? ring(n, list.length) : ''}</div>${scene(n, all)}</div>`;
}

/* ---------- Today cards ---------- */
const TAGS = { Study: '#8E86E8', Appointment: '#D7A548', Health: '#35B59B', Work: '#4C9BE0', Volunteering: '#DD8F82', Event: '#35B59B' };
function planForm(id, date = today()) {
  editItem(S.plans, id, 'to your day', [{ k: 'title', label: 'What', required: true }, { k: 'date', label: 'Date', type: 'date', value: date, required: true },
    { k: 'time', label: 'Time', type: 'time', value: '09:00', required: true }, { k: 'tag', label: 'Type', type: 'select', options: Object.keys(TAGS), value: 'Event' }], { done: false });
}
function planRows(date) {
  return S.plans.filter(p => p.date === date).sort((a, b) => a.time.localeCompare(b.time));
}
function planRow(p) {
  return `<div class="plan"><span class="d m time">${p.time}</span><span class="tag" style="background:${TAGS[p.tag] || TAGS.Event}"></span><button class="grow" data-a="plan" data-id="${p.id}"><b style="font-weight:600">${esc(p.title)}</b><span class="m s" style="display:block">${esc(p.tag)}</span></button>${tick(p.done, 'plan-tick', (p.done ? 'Untick ' : 'Tick ') + p.title, `data-id="${p.id}"`)}</div>`;
}
function timeline() {
  const list = planRows(today()), t = new Date(), now = `${pad(t.getHours())}:${pad(t.getMinutes())}`;
  const rows = list.map(p => [p.time, planRow(p)]);
  rows.push([now, `<div class="now"><span>${now}</span><i></i><hr>Now</div>`]);
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  return `<div class="card"><div class="btw"><h3>Your day</h3>${btn('+ Add', 'plan-add', 'ghost')}</div><div style="margin-top:8px">${list.length ? rows.map(r => r[1]).join('') : '<p class="m" style="padding:8px 0">Nothing planned. A free day is fine.</p>'}</div></div>`;
}
function journey() {
  const day = S.habits.length ? diff(journeyStart(S), today()) + 1 : 0, shown = day ? (day - 1) % 90 + 1 : 0;
  const p = points(S), level = Math.floor(p / 100) + 1, left = 100 - p % 100;
  return `<div class="card"><div class="btw"><h3>Journey</h3><span class="d" style="font-size:22px;font-weight:600">${shown} <span class="m" style="font-size:16px">of 90 days</span></span></div><div style="margin:12px 0 18px">${bar(shown / 90 * 100)}</div><div class="btw s"><b>Level ${level}</b><span class="m">${left} points to the next</span></div><div style="margin-top:8px">${bar(p % 100)}</div></div>`;
}
function water() {
  const n = S.water[today()] || 0;
  return `<div class="card"><div class="btw"><h3>Water</h3><span class="d" style="font-size:20px;font-weight:600">${n} <span class="m" style="font-size:15px">of 8 glasses</span></span></div><div class="glasses">${Array.from({ length: 8 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div><div class="row" style="justify-content:flex-end">${btn(ic('minus'), 'water', 'iconbtn', 'data-d="-1" aria-label="One glass less"')}${btn(ic('plus'), 'water', 'iconbtn', 'data-d="1" aria-label="One glass more"')}</div></div>`;
}
function mood() {
  const m = S.mood[today()] || {};
  return `<div class="card"><h3>Mood</h3><div class="moods">${['Drained', 'Low', 'Okay', 'Good', 'Great'].map(x => `<button data-a="mood" data-v="${x}" aria-pressed="${m.m === x}">${x}</button>`).join('')}</div><div class="btw s"><span>Energy</span><span class="m" id="energy-v">${m.e ? m.e + ' of 10' : 'Not set'}</span></div><input type="range" min="1" max="10" value="${num(m.e, 5)}" id="energy" aria-label="Energy"></div>`;
}
const breathLink = () => `<a class="card linkrow" href="#breathing">${ic('breath', 26)}<span class="grow"><h3>Breathing</h3><span class="m s">1, 3 or 5 minutes</span></span>${ic('next', 20)}</a>`;

/* ---------- screens ---------- */
const V = {};
V.today = () => {
  const d = today(), low = !!S.low[d], dl = daily(), wl = weekly(), paused = S.habits.filter(h => h.paused);
  if (!S.habits.length) return hero() + empty('today', 'Start with one habit', 'Pick something small. You can add more whenever you like.', 'Add a habit', 'habit-add') + installCard() + timeline() + water() + mood() + breathLink();
  const lowRow = `<button class="card lowrow" data-a="low" role="switch" aria-checked="${low}"><span class="grow"><h3>Low-energy day</h3><span class="m s">${low ? 'On · smaller steps today' : 'Off'}</span></span><span class="switch"><i></i></span></button>`;
  if (period() === 'night' && !ui.showNight) {
    const n = S.habits.filter(h => !h.paused && (h.type === 'daily' ? tickOf(S, h, d) : 0)).length;
    return hero() + `<div class="card center"><h3>Your day is saved</h3><p class="m" style="margin:8px 0 18px">${n ? `${n} habit${n > 1 ? 's' : ''} done. That’s enough for tonight.` : 'Tomorrow is a fresh start.'}</p><div class="col tight">${btn('Say goodnight', 'goodnight', 'ghost')}${btn('Show my habits', 'show-night', 'ghost')}</div></div>`;
  }
  const dotKey = [...dl, ...wl].some(h => (h.type === 'daily' ? tickOf(S, h, d) : weekTick(S, h, weekStart(d))) === 2) ? '<div class="row s m" style="gap:8px"><i class="dot" style="margin:0"></i>Done the small way. Your streak carries on.</div>' : '';
  const main = lowRow + hero() +
    (dl.length ? `<h2>Today</h2><div class="grid2">${dl.map(habitRow).join('')}</div>` : '') + dotKey +
    (wl.length ? `<h2>This week</h2><div class="grid2">${wl.map(habitRow).join('')}</div>` : '') +
    btn('+ Add a habit', 'habit-add', 'ghost wide') +
    (paused.length ? `<h3 class="m">Paused</h3><div class="card list">${paused.map(h => `<button class="linkrow" data-a="habit" data-id="${h.id}">${ic(h.icon)}<span class="grow">${esc(h.name)}</span><span class="m s">Edit or resume</span></button>`).join('')}</div>` : '');
  return `<div class="cols"><div class="col">${main}<div class="grid2">${water()}${mood()}</div></div><div class="col">${journey()}${timeline()}${breathLink()}</div></div>`;
};

function suggestions(dl, rates, wd) {
  const out = [], ranked = dl.filter(h => rates.get(h.id).pct !== null).sort((a, b) => rates.get(a.id).pct - rates.get(b.id).pct);
  const weak = ranked[0], strong = ranked[ranked.length - 1];
  if (weak && rates.get(weak.id).pct < 100) out.push([weak.icon, weak.tiny ? `On busy days, try the small version of ${weak.name}: ${weak.tiny}.` : `Choose a set time for ${weak.name}, so it is easier to start.`]);
  const second = ranked[1];
  if (second && second !== strong && rates.get(second.id).pct < 100) out.push([second.icon, `Try ${second.name} right after ${strong.name}.`]);
  const days = wd.map((v, i) => [v, i]).filter(x => x[0] !== null).sort((a, b) => a[0] - b[0]);
  if (days.length === 7 && days[0][0] < days[6][0]) out.push(['calendar', `Plan one small habit for ${fullDay(days[0][1])} and ${fullDay(days[1][1])}.`]);
  return out;
}
const fullDay = i => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i];

function threeMonths() {
  const start = journeyStart(S), now = today(), day = diff(start, now);
  const from = addDays(start, Math.floor(day / 90) * 90);
  const weeks = []; for (let w = weekStart(from); w <= addDays(from, 89); w = addDays(w, 7)) weeks.push(w);
  const cls = (h, d) => d < from || d > addDays(from, 89) ? 'off' : tickOf(S, h, d) ? 'done' : d > now ? 'ahead' : activeOn(S, h, d) ? '' : 'off';
  let out = `<div class="card"><h3>Three months</h3><div class="m s" style="margin-bottom:12px">${shortDay(from)} to ${shortDay(addDays(from, 89))} · day ${day % 90 + 1} of 90</div>`;
  for (const h of S.habits.filter(h => !h.paused)) {
    if (h.type === 'daily') out += `<div style="margin:12px 0 6px">${esc(h.name)}</div><div class="months">${weeks.map(w => `<div>${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="cell ${cls(h, addDays(w, i))}"></i>`).join('')}</div>`).join('')}</div>`;
    else out += `<div style="margin:14px 0 6px">${esc(h.name)} <span class="m s">· weekly</span></div><div class="months wk">${weeks.map(w => `<div><i class="cell ${weekTick(S, h, w) ? 'done' : w > now ? 'ahead' : weekPaused(h, w) || addDays(w, 6) < h.created ? 'off' : ''}"></i></div>`).join('')}</div>`;
  }
  return out + '<div class="row s m" style="margin-top:14px;gap:8px;flex-wrap:wrap"><i class="cell done key"></i>Done<i class="cell key"></i>Not ticked<i class="cell ahead key"></i>Ahead</div></div>';
}

V.insights = () => {
  const dl = daily(), rates = new Map(dl.map(h => [h.id, rate(S, h)]));
  const total = S.habits.reduce((n, h) => n + Object.keys(S.ticks[h.id] || {}).length, 0);
  if (!total) return title('Insights') + empty('insights', 'Patterns take a few days', 'Tick a habit or two and your first picture appears here.', 'Go to Today', 'go', 'data-to="today"');
  const ranked = dl.filter(h => rates.get(h.id).pct !== null).sort((a, b) => rates.get(b.id).pct - rates.get(a.id).pct);
  const top = ranked.slice(0, Math.min(2, Math.ceil(ranked.length / 2))).filter(h => rates.get(h.id).done);
  const low = ranked.slice(top.length).reverse().filter(h => rates.get(h.id).pct < 100).slice(0, 2);
  const stat = (label, list, coral, none) => `<div class="card"><h3>${label}</h3>${list.length ? list.map(h => `<div style="margin-top:16px"><div class="btw"><span class="grow">${esc(h.name)}</span><span class="pct">${rates.get(h.id).pct}%</span></div><div class="bar"><i style="width:${rates.get(h.id).pct}%;${coral ? 'background:var(--coral)' : ''}"></i></div></div>`).join('') : `<p class="m" style="margin-top:10px">${none}</p>`}</div>`;
  const wd = weekdayRates(S, dl);
  const known = wd.filter(v => v !== null);
  const weakDays = known.length === 7 && Math.min(...known) < Math.max(...known) ? wd.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]) : [];
  const week = `<div class="card"><h3>By weekday</h3><div class="m s">Daily habits ticked, percent</div><div class="weekbars">${wd.map((v, i) => `<div class="${weakDays.includes(i) ? 'weak' : ''}">${v === null ? '–' : v}<i style="height:${(v || 0) * 1.3}px"></i><span class="m">${WN[i]}</span></div>`).join('')}</div></div>`;
  const sug = suggestions(dl, rates, wd);
  return title('Insights', 'Last 28 days') +
    `<div class="grid3">${stat('Most consistent', top, false, 'Your first ticks will show here.')}${stat('Most missed', low, true, 'Nothing missed. Lovely.')}${week}</div>` + threeMonths() +
    (sug.length ? `<h2>Suggestions</h2><div class="grid3">${sug.map(([i, t]) => `<div class="card row" style="gap:14px"><span style="color:var(--accent)">${ic(i)}</span><p class="grow">${esc(t)}</p></div>`).join('')}</div>` : '');
};

V.calendar = () => {
  const [y, m] = (ui.calMonth || today().slice(0, 7)).split('-').map(Number);
  const first = `${y}-${pad(m)}-01`, days = new Date(y, m, 0).getDate();
  let cells = WN.map(d => `<div class="s m" style="padding-bottom:6px">${d}</div>`).join('') + '<div></div>'.repeat(weekday(first));
  for (let i = 1; i <= days; i++) {
    const d = `${y}-${pad(m)}-${pad(i)}`, pl = planRows(d);
    cells += `<button class="${d === today() ? 'today' : ''}" data-a="day" data-v="${d}" aria-label="${longDay(d)}, ${pl.length} plans"><span class="d">${i}</span><span class="dots">${pl.slice(0, 3).map(p => `<i style="background:${TAGS[p.tag] || TAGS.Event}"></i>`).join('')}</span></button>`;
  }
  return title('Calendar', 'Tap a day to open it') + `<div class="card" style="padding:14px 8px"><div class="btw" style="padding:0 4px 12px">${btn(ic('prev'), 'month', 'iconbtn', 'data-d="-1" aria-label="Previous month"')}<h2>${fmt(first, { month: 'long', year: 'numeric' })}</h2>${btn(ic('next'), 'month', 'iconbtn', 'data-d="1" aria-label="Next month"')}</div><div class="cal">${cells}</div></div><div class="center">${btn('+ Add event', 'plan-add')}</div>`;
};
function openDay(d) {
  const pl = planRows(d), now = today();
  const hs = d <= now ? S.habits.filter(h => h.type === 'daily' && (tickOf(S, h, d) || (!h.paused && d >= addDays(now, -6)))) : [];
  openSheet(`<h2>${longDay(d)}</h2><div style="margin-top:10px">${pl.length ? pl.map(planRow).join('') : '<p class="m">Nothing planned.</p>'}</div>${hs.length ? `<h3 style="margin-top:14px">Habits</h3>${hs.map(h => `<div class="plan"><span class="grow">${esc(h.name)}</span>${tick(tickOf(S, h, d), 'day-tick', 'Tick ' + h.name, `data-id="${h.id}" data-s="t"`)}</div>`).join('')}` : ''}<div class="col tight" style="margin-top:16px"><button class="btn wide" data-s="add">Add to this day</button><button class="ghost wide" data-s="close">Close</button></div>`,
    (a, b, w) => {
      if (a === 'add') { closeSheet(); planForm(null, d); }
      else if (a === 'close') closeSheet();
      else if (a === 't') { toggleTick(b.dataset.id, d); openDay(d); }
    });
  $('.sheet').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'plan-tick') { const p = S.plans.find(x => x.id === b.dataset.id); p.done = !p.done; commit(); openDay(d); }
    if (b.dataset.a === 'plan') { closeSheet(); planForm(b.dataset.id); }
  });
}

const MORE = [['review', 'Weekly review', () => 'About a minute'], ['books', 'Books', () => S.books.length ? `${finishedThisYear().length} of ${S.bookGoal} this year` : 'Nothing yet'],
  ['goals', 'Goals', () => S.goals.length ? `${S.goals.filter(g => g.pct < 100).length} in progress` : 'Nothing yet'], ['notes', 'Notes', () => S.notes.length ? `${S.notes.length} note${S.notes.length > 1 ? 's' : ''}` : 'Nothing yet'],
  ['journal', 'Journal', () => 'One good thing today'], ['vision', 'Vision board', () => S.vision.length ? 'Photos and words' : 'Nothing yet'], ['breathing', 'Breathing', () => '1, 3 or 5 minutes'], ['money', 'Money', () => 'Optional']];
const iconFor = k => k === 'breathing' ? 'breath' : k;

const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installPrompt = null;
function installCard() {
  if (isStandalone()) return '';
  return `<button class="card linkrow" data-a="install">${ic('phone', 24)}<span class="grow"><h3>Add to Home Screen</h3><span class="m s">Do this first, then add your habits</span></span>${ic('next', 20)}</button>`;
}
V.more = () => title('More') +
  `<div class="card list">${MORE.map(([k, n, sub]) => `<a class="linkrow" href="#${k}">${ic(iconFor(k), 24)}<span class="grow"><h3>${n}</h3><span class="m s">${sub()}</span></span>${ic('next', 18)}</a>`).join('')}</div>` + settingsCard();
function settingsCard() {
  const th = S.settings.theme;
  return `<h2>Your data</h2><div class="card col tight"><p class="m s">Saved only on this device. No account. Make a backup now and then.</p>${btn(ic('save', 20) + '&nbsp; Backup', 'backup', 'btn wide')}${btn(ic('load', 20) + '&nbsp; Restore', 'restore', 'ghost wide')}<input type="file" id="restore-file" accept=".json,application/json" hidden><p class="m s">${S.settings.lastBackup ? 'Last backup: ' + shortDay(S.settings.lastBackup) : 'No backup yet.'}</p></div>
  <h2>Appearance</h2><div class="seg">${[['auto', 'Auto'], ['dark', 'Dark'], ['light', 'Light']].map(([v, l]) => `<button data-a="theme" data-v="${v}" aria-pressed="${th === v}">${l}</button>`).join('')}</div>${installCard()}`;
}

/* ---------- weekly review ---------- */
V.review = () => {
  const now = today(), ws = weekStart(now), elapsed = weekday(now) + 1, saved = S.reviews[ws];
  const head = title('Weekly review', `${shortDay(ws)} to ${shortDay(addDays(ws, 6))} · under a minute`, true);
  const data = daily().map(h => { let done = 0, all = 0; for (let i = 0; i < elapsed; i++) { const d = addDays(ws, i), t = tickOf(S, h, d); if (t) { done++; all++; } else if (d < now && activeOn(S, h, d)) all++; } return { h, done, all }; });
  const tracked = S.habits.length && diff(journeyStart(S), now) >= 2 && points(S) > 0;
  if (!tracked) return title('Weekly review', '', true) + empty('review', 'Your first review is coming', 'After a few days of habits, a short look back appears here.', 'Go to Today', 'go', 'data-to="today"');
  if (saved && ui.review.stage !== 'edit') return head + `<div class="card empty"><div class="ic" style="background:var(--fill);color:var(--on)">${ic('check', 34, 2.4)}</div><h2>Your focus is set</h2><p class="d" style="font-size:24px;font-weight:600;margin:10px 0 4px">${esc(saved.focus)}</p><p class="m">${saved.easier ? 'To make it easier: ' + esc(saved.easier) : 'One small thing this week'}</p><div class="col tight">${btn('Done', 'go', 'btn', 'data-to="today"')}${btn('Change', 'review-edit', 'ghost')}</div></div>`;
  const ratio = x => x.all ? x.done / x.all : 0;
  const top = data.filter(x => x.done).sort((a, b) => ratio(b) - ratio(a) || b.done - a.done).slice(0, 2);
  const again = data.filter(x => x.all && x.done < x.all && !top.includes(x)).sort((a, b) => ratio(a) - ratio(b))[0];
  return head + `<div class="grid2"><div class="col"><div class="card"><h3>What went well</h3>${top.length ? top.map(x => `<div class="row" style="margin-top:12px"><span style="color:var(--accent)">${ic(x.h.icon)}</span><span class="grow">${esc(x.h.name)}</span><span class="d" style="font-size:24px;font-weight:600">${x.done}</span><span class="m s">of ${x.all} day${x.all > 1 ? 's' : ''}</span></div>`).join('') : '<p class="m" style="margin-top:10px">You came back to look. That counts.</p>'}</div>
  ${again ? `<div class="card"><h3>One to try again</h3><div class="row" style="margin-top:12px;align-items:flex-start"><span style="color:var(--accent)">${ic(again.h.icon)}</span><div class="grow"><b style="font-weight:600">${esc(again.h.name)}</b><p class="m">Busy weeks happen. ${again.h.tiny ? esc(again.h.tiny) + ' is' : 'One small try is'} a fine way back in.</p></div></div></div>` : ''}</div>
  <div class="col"><div class="card"><h3>What will make next week easier?</h3><div class="chips" style="margin:12px 0 10px">${['Start earlier', 'Plan Friday', 'Sleep on time'].map(x => `<button class="chip" data-a="easier" data-v="${x}" aria-pressed="${ui.review.easier === x}">${x}</button>`).join('')}</div><input type="text" id="easier" maxlength="120" placeholder="Or write a few words" aria-label="What will make next week easier?" value="${esc(ui.review.easier)}"></div>${btn('Choose one focus for the week', 'focus', 'btn wide')}</div></div>`;
};
function chooseFocus() {
  const ranked = daily().sort((a, b) => (rate(S, a).pct ?? 101) - (rate(S, b).pct ?? 101)).slice(0, 3);
  const opts = ranked.length ? ranked.map(h => [h.icon, h.tiny || h.name, h.tiny ? h.name : h.sub || 'Every day']) : weekly().slice(0, 3).map(h => [h.icon, h.name, 'This week']);
  if (!opts.length) return toast('Add a habit first.');
  let pick = 0;
  openSheet(`<h2 style="margin-bottom:12px">Pick just one</h2><div class="col tight">${opts.map(([i, n, w], j) => `<button class="card row" data-s="${j}" aria-pressed="${!j}" style="${!j ? 'border-color:var(--accent);background:var(--done)' : ''}"><span style="color:var(--accent)">${ic(i)}</span><span class="grow"><b style="font-weight:600">${esc(n)}</b><span class="m s" style="display:block">${esc(w)}</span></span></button>`).join('')}<button class="btn wide" data-s="set">Set this focus</button></div>`,
    (a, b, w) => {
      if (a === 'set') { S.reviews[weekStart(today())] = { focus: opts[pick][1], easier: ui.review.easier }; ui.review.stage = 'review'; closeSheet(); commit(); return; }
      pick = +a; w.querySelectorAll('button[aria-pressed]').forEach((x, i) => { x.setAttribute('aria-pressed', i === pick); x.style.borderColor = i === pick ? 'var(--accent)' : ''; x.style.background = i === pick ? 'var(--done)' : ''; });
    });
}

/* ---------- books, goals, notes ---------- */
const COVERS = ['#14506A', '#0F6169', '#353C6B', '#5B3E3A', '#173B4F', '#4A2F4C', '#234539'];
const coverColour = b => COVERS[[...b.id].reduce((n, c) => n + c.charCodeAt(0), 0) % COVERS.length];
const finishedThisYear = () => S.books.filter(b => b.finished.startsWith(today().slice(0, 4)));
function bookForm(id) {
  editItem(S.books, id, 'a book', [{ k: 'title', label: 'Title', required: true, max: 60 }, { k: 'progress', label: 'Read so far, percent (100 means finished)', type: 'number', maxNum: 100, value: 0 }], {},
    (b, gone) => { if (!gone) b.finished = +b.progress >= 100 ? b.finished || today() : ''; });
}
V.books = () => {
  if (!S.books.length) return title('Books', '', true) + empty('books', 'An open shelf', 'Add what you’re reading now. A few pages count.', 'Add a book', 'book');
  const done = finishedThisYear().length, reading = S.books.filter(b => !b.finished), fin = S.books.filter(b => b.finished);
  const cover = b => `<button class="cover" style="background:${coverColour(b)}" data-a="book" data-id="${b.id}">${esc(b.title)}</button>`;
  return title('Books', 'Your shelf', true) + `<button class="card" data-a="book-goal" style="width:100%"><span class="btw"><h3>This year</h3><span class="d" style="font-size:28px;font-weight:600">${done} <span class="m" style="font-size:16px">of ${S.bookGoal}</span></span></span>${bar(done / S.bookGoal * 100)}</button>` +
    (reading.length ? `<h2>Reading now</h2><div class="books">${reading.map(b => `<div>${cover(b)}<div style="margin:10px 0 4px">${bar(b.progress)}</div><span class="s m">${b.progress}%</span></div>`).join('')}</div>` : '') +
    (fin.length ? `<h2>Finished</h2><div class="books small">${fin.map(cover).join('')}</div>` : '') + `<div class="center">${btn('Add a book', 'book')}</div>`;
};
function goalForm(id) {
  editItem(S.goals, id, 'a goal', [{ k: 'name', label: 'Goal', required: true }, { k: 'pct', label: 'Progress, percent', type: 'number', maxNum: 100, value: 0 }, { k: 'by', label: 'Target date', type: 'date' }, { k: 'next', label: 'Next small step' }]);
}
V.goals = () => {
  if (!S.goals.length) return title('Goals', '', true) + empty('goals', 'Choose a direction', 'One goal is plenty. Then find the next small step.', 'Add a goal', 'goal');
  return title('Goals', 'One step at a time', true) + `<div class="grid3">${S.goals.map(g => `<button class="card" data-a="goal" data-id="${g.id}" style="width:100%"><span class="btw"><h3 class="grow">${esc(g.name)}</h3><span class="d" style="font-size:24px;font-weight:600">${g.pct}%</span></span><span class="m s" style="display:block;margin-bottom:10px">${isDate(g.by) ? 'By ' + fmt(g.by, { day: 'numeric', month: 'long', year: 'numeric' }) : 'No target date'}</span>${bar(g.pct)}${g.next ? `<span style="display:block;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><span class="s" style="color:var(--accent);display:block">Next step</span>${esc(g.next)}</span>` : ''}</button>`).join('')}</div><div class="center">${btn('Add a goal', 'goal')}</div>`;
};
function noteForm(id) {
  editItem(S.notes, id, 'a note', [{ k: 'title', label: 'Title', required: true }, { k: 'body', label: 'Note', type: 'textarea', max: 5000 }, { k: 'tag', label: 'Filter', type: 'select', options: ['Study', 'Health', 'Ideas'], value: 'Ideas' }, { k: 'pinned', label: 'Pin to the top', type: 'check' }]);
}
function noteList() {
  const q = ui.noteQuery.toLowerCase(), f = ui.noteFilter;
  const list = S.notes.filter(n => (f === 'All' || (f === 'Pinned' ? n.pinned : n.tag === f)) && (n.title + ' ' + n.body).toLowerCase().includes(q)).sort((a, b) => b.pinned - a.pinned);
  return list.length ? list.map(n => `<button class="card" data-a="note" data-id="${n.id}" style="width:100%"><span class="btw"><h3 class="grow">${esc(n.title)}</h3>${n.pinned ? `<span style="color:var(--accent)">${ic('pin', 18)}</span>` : ''}</span><span class="m grow" style="display:block;margin:6px 0 10px;white-space:pre-wrap">${esc(n.body.slice(0, 240))}</span><span class="s" style="color:var(--accent)">${esc(n.tag)}</span></button>`).join('') : '<p class="m">No notes match. Try another word or filter.</p>';
}
V.notes = () => {
  if (!S.notes.length) return title('Notes', '', true) + empty('notes', 'A fresh page', 'Keep a plan or an idea where you can find it.', 'Write a note', 'note');
  return title('Notes', 'Worth keeping', true) + `<input type="search" id="search" placeholder="Search notes" aria-label="Search notes" value="${esc(ui.noteQuery)}"><div class="chips">${['All', 'Pinned', 'Study', 'Health', 'Ideas'].map(x => `<button class="chip" data-a="filter" data-v="${x}" aria-pressed="${ui.noteFilter === x}">${x}</button>`).join('')}</div><div class="grid3" id="notes">${noteList()}</div><div class="center">${btn('New note', 'note')}</div>`;
};

/* ---------- journal, vision ---------- */
V.journal = () => {
  const d = today(), past = Object.keys(S.journal).filter(k => k !== d && S.journal[k]).sort().reverse();
  return title('Journal', 'A quiet place', true) + `<div class="grid2"><div class="card"><h2>One good thing today</h2><textarea id="journal" maxlength="2000" aria-label="One good thing today" placeholder="It can be very small. A line is enough." style="margin:14px 0">${esc(S.journal[d] || '')}</textarea>${btn('Save', 'journal-save')}</div>
  <div class="col">${past.length ? '<h2>Past entries</h2>' + past.slice(0, 60).map(k => `<div class="card"><div class="s m">${isDate(k) ? longDay(k) : ''}</div><p class="grow" style="margin-top:4px;white-space:pre-wrap">${esc(S.journal[k])}</p></div>`).join('') : '<p class="m">Past entries will appear here.</p>'}</div></div>`;
};
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
    img.src = url;
  });
}
function visionForm(id) {
  const it = S.vision.find(x => x.id === id);
  form({
    head: it ? 'Edit card' : 'Add a card',
    intro: `<label class="field"><span>Photo (optional)</span><input type="file" id="photo" accept="image/*"></label>`,
    fields: [{ k: 'words', label: 'A few words', value: it?.words, max: 80 }, { k: 'theme', label: 'Theme', type: 'select', options: ['Travel', 'Fitness', 'Study', 'Family'], value: it?.theme || 'Travel' }],
    extra: it ? [['Delete', () => confirmBox('Delete this card?', 'This cannot be undone.', 'Delete', () => { remove(S.vision, id); Photos.del(id).catch(() => {}); commit(); })]] : [],
    onSave: async v => {
      const file = pending; const card = it || { id: uid(), photo: false };
      if (file) {
        try { await Photos.put(card.id, await shrink(file)); card.photo = true; }
        catch (e) { toast('That photo could not be saved.', true); }
      }
      if (!card.photo && !v.words) return toast('Add a photo or a few words.');
      Object.assign(card, v); if (!it) S.vision.push(card);
      ui.vision = card.photo ? 'Photos' : 'Words'; commit();
    }
  });
  let pending = null;
  $('#photo').addEventListener('change', e => pending = e.target.files[0]);
}
V.vision = () => {
  if (!S.vision.length) return title('Vision board', '', true) + empty('vision', 'Picture what matters', 'Start with one photo or a few words.', 'Add a card', 'vision');
  const photos = ui.vision === 'Photos', list = S.vision.filter(v => photos ? v.photo : v.words);
  return title('Vision board', 'Hold the dots and drag to rearrange', true) + `<div class="seg">${['Photos', 'Words'].map(x => `<button data-a="vmode" data-v="${x}" aria-pressed="${ui.vision === x}">${x}</button>`).join('')}</div>` +
    (list.length ? `<div class="vgrid">${list.map(v => `<div class="card vtile ${photos ? 'photo' : ''}" data-id="${v.id}">${photos ? `<img data-photo="${v.id}" alt="${esc(v.words || v.theme)}">` : ''}<button class="open" data-a="vision" data-id="${v.id}">${photos ? `<b>${esc(v.theme)}</b>` : `<span class="d" style="font-size:22px;font-weight:500;overflow-wrap:anywhere">${esc(v.words)}</span><span class="s m">${esc(v.theme)}</span>`}</button><span class="grip" aria-hidden="true">${ic('drag', 18, 3)}</span></div>`).join('')}</div>` : `<p class="m center">No ${photos ? 'photos' : 'words'} yet.</p>`) + `<div class="center">${btn('Add a card', 'vision')}</div>`;
};
function loadPhotos() {
  document.querySelectorAll('img[data-photo]').forEach(img => Photos.get(img.dataset.photo).then(d => { if (d) img.src = d; }).catch(() => {}));
}
let drag = null;
addEventListener('pointerdown', e => {
  const g = e.target.closest('.grip'); if (!g) return;
  e.preventDefault(); drag = g.closest('.vtile'); drag.classList.add('drag');
});
addEventListener('pointerup', e => {
  if (!drag) return;
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.vtile'), from = S.vision.findIndex(v => v.id === drag.dataset.id);
  drag.classList.remove('drag');
  if (over && over !== drag) {
    const to = S.vision.findIndex(v => v.id === over.dataset.id);
    S.vision.splice(to, 0, S.vision.splice(from, 1)[0]); drag = null; return commit();
  }
  drag = null;
});
addEventListener('pointercancel', () => { drag?.classList.remove('drag'); drag = null; });

/* ---------- breathing ---------- */
let breath = null;
function stopBreath() { if (breath) { clearInterval(breath.timer); breath.lock?.release().catch(() => {}); breath = null; } }
V.breathing = () => {
  const run = !!breath;
  return title('Breathing', 'Take a moment', true) + `<div class="card center" style="max-width:520px;width:100%;align-self:center"><div class="breath"><i id="orb"></i><b id="phase" aria-live="polite">Ready</b></div>${run ? `<div class="m" id="left"></div><div style="margin-top:20px">${btn('Stop', 'breath-stop', 'ghost')}</div>` : `<div class="seg">${[1, 3, 5].map(n => `<button data-a="mins" data-v="${n}" aria-pressed="${ui.breathMin === n}">${n} min</button>`).join('')}</div><div style="margin-top:20px">${btn('Start', 'breath-start')}</div>`}</div>`;
};
function startBreath() {
  stopBreath();
  breath = { end: Date.now() + ui.breathMin * 60000, start: Date.now() };
  navigator.wakeLock?.request('screen').then(l => { if (breath) breath.lock = l; else l.release(); }).catch(() => {});
  render();
  const step = () => {
    const left = Math.ceil((breath.end - Date.now()) / 1000), orb = $('#orb');
    if (!orb) return stopBreath();
    if (left <= 0) { stopBreath(); render(); $('#phase').textContent = 'Well done'; return; }
    const inhale = Math.floor((Date.now() - breath.start) / 4000) % 2 === 0;
    orb.style.transform = `scale(${inhale ? 1.5 : .8})`; $('#phase').textContent = inhale ? 'Breathe in' : 'Out';
    $('#left').textContent = `${Math.floor(left / 60)}:${pad(left % 60)} left`;
  };
  breath.timer = setInterval(step, 250); requestAnimationFrame(() => requestAnimationFrame(step));
}

/* ---------- money ---------- */
function spendForm(id) {
  editItem(S.money.spend, id, 'spending', [{ k: 'what', label: 'What', required: true, max: 40 }, { k: 'amount', label: 'Amount in euros', type: 'number', step: '0.01', required: true }, { k: 'date', label: 'Date', type: 'date', value: today(), required: true }]);
}
function budgetForm() { form({ head: 'Monthly budget', fields: [{ k: 'budget', label: 'Budget in euros', type: 'number', step: '0.01', value: S.money.budget || '' }], onSave: v => { S.money.budget = num(v.budget); commit(); } }); }
function savingsForm() {
  const g = S.money.goal;
  form({ head: 'Savings goal', fields: [{ k: 'name', label: 'Saving for', value: g.name, required: true }, { k: 'target', label: 'Target in euros', type: 'number', step: '0.01', value: g.target || '' }, { k: 'saved', label: 'Saved so far', type: 'number', step: '0.01', value: g.saved || '' }, { k: 'by', label: 'By (optional)', type: 'date', value: g.by }],
    onSave: v => { S.money.goal = { ...g, name: v.name, target: num(v.target), saved: num(v.saved), by: v.by }; commit(); } });
}
V.money = () => {
  const m = S.money, g = m.goal;
  if (!m.budget && !m.spend.length && !g.name) return title('Money', '', true) + empty('money', 'Money is optional', 'Set a budget only if it helps. There’s no bank link.', 'Set a budget', 'budget');
  const month = today().slice(0, 7), spent = m.spend.filter(x => x.date.startsWith(month)).reduce((n, x) => n + x.amount, 0), left = m.budget - spent;
  const list = [...m.spend].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  return title('Money', 'Optional · typed in by you, no bank link', true) + `<div class="grid2"><div class="col">
  <button class="card" data-a="budget" style="width:100%">${m.budget ? `<span class="m s">${left >= 0 ? 'Left' : 'Over'} in ${fmt(today(), { month: 'long' })}</span><span class="big" style="display:block">${euro(Math.abs(left))}</span><span style="display:block;margin:8px 0">${bar(spent / m.budget * 100)}</span><span class="btw s m"><span>Spent ${euro(spent)}</span><span>Budget ${euro(m.budget)}</span></span>` : '<h3>Set a monthly budget</h3>'}</button>
  <button class="card" data-a="savings" style="width:100%">${g.name ? `<span class="btw"><h3 class="grow">${esc(g.name)}</h3><span class="s m">${isDate(g.by) ? 'by ' + fmt(g.by, { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</span></span><span style="display:block;margin:6px 0 10px">€${g.saved} of €${g.target}</span>${bar(g.target ? g.saved / g.target * 100 : 0)}` : '<h3>Add a savings goal</h3>'}</button>
  ${btn('+ Add spending', 'spend', 'btn wide')}</div>
  <div class="card"><h3>Recent spending</h3>${list.length ? list.map(x => `<button class="btw" data-a="spend" data-id="${x.id}" style="width:100%;padding:10px 0;border-bottom:1px solid var(--line)"><span class="grow">${esc(x.what)}<span class="s m" style="display:block">${isDate(x.date) ? shortDay(x.date) : ''}</span></span><b class="d" style="font-size:17px">${euro(x.amount)}</b></button>`).join('') : '<p class="m" style="margin-top:10px">Nothing yet.</p>'}</div></div>`;
};

/* ---------- backup and restore ---------- */
async function backup() {
  const photos = {};
  for (const v of S.vision.filter(v => v.photo)) { try { const d = await Photos.get(v.id); if (d) photos[v.id] = d; } catch (e) { /* skip */ } }
  const before = S.settings.lastBackup;
  S.settings.lastBackup = today(); save();
  const name = `small-steps-backup-${today()}.json`;
  const text = JSON.stringify({ app: 'small-steps', version: SCHEMA, exported: new Date().toISOString(), data: S, photos });
  const file = new File([text], name, { type: 'application/json' });
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Small Steps backup' }); render(); return toast('Backup ready.'); }
    catch (e) { if (e.name === 'AbortError') { S.settings.lastBackup = before; save(); return; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); render(); toast('Backup saved to your downloads.');
}
async function restore(file) {
  let b;
  try {
    b = JSON.parse(await file.text());
    if (b?.app !== 'small-steps' || !isObj(b.data) || !Array.isArray(b.data.habits)) throw new Error('wrong file');
  } catch (e) { return toast('That is not a Small Steps backup. Nothing was changed.', true); }
  const n = b.data.habits.length;
  confirmBox('Restore this backup?', `It has ${n} habit${n === 1 ? '' : 's'}${b.exported ? ', saved on ' + esc(String(b.exported).slice(0, 10)) : ''}. It replaces what is on this device now.`, 'Restore', async () => {
    try { localStorage.setItem(KEY + '.before-restore', JSON.stringify(S)); } catch (e) { /* not essential */ }
    for (const [id, d] of Object.entries(isObj(b.photos) ? b.photos : {})) {
      if (okId(id) && typeof d === 'string' && d.startsWith('data:image/')) { try { await Photos.put(id, d); } catch (e) { toast('Some photos could not be restored.', true); } }
    }
    const next = normalize(b.data);
    Store.locked = false;
    if (!Store.save(next)) return toast('Could not restore: storage is full. Nothing was changed.', true);
    S = next; location.hash = 'today'; render(); toast('Restored.');
  });
}
function installHelp() {
  if (installPrompt) { installPrompt.prompt(); installPrompt = null; return; }
  openSheet(`<h2>Add to Home Screen</h2><p style="margin:14px 0 4px"><b>iPhone (Safari)</b></p><p class="m">Tap the Share button, then “Add to Home Screen”, then “Add”.</p><p style="margin:14px 0 4px"><b>Android (Chrome)</b></p><p class="m">Tap the ⋮ menu, then “Add to Home screen” or “Install app”.</p><p class="m" style="margin:14px 0 18px">On iPhone the home screen app keeps its own data. Add it first. If you already have habits here, make a Backup and Restore it inside the app.</p><button class="btn wide" data-s="ok">OK</button>`, () => closeSheet());
}

/* ---------- render and events ---------- */
const NAV = [['today', 'Today'], ['insights', 'Insights'], ['calendar', 'Calendar'], ['more', 'More']];
const SIDE = [['today', 'Today'], ['insights', 'Insights'], ['calendar', 'Calendar'], ['review', 'Weekly review'], ['books', 'Books'], ['goals', 'Goals'], ['notes', 'Notes'], ['journal', 'Journal'], ['vision', 'Vision board'], ['breathing', 'Breathing'], ['money', 'Money'], ['more', 'Backup & settings']];
const BRAND = `<div class="brand"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" style="stroke:var(--accent)" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="2.5" style="fill:var(--accent)"/><circle cx="12" cy="12" r="6.5" stroke-opacity=".6"/><circle cx="12" cy="12" r="10.5" stroke-opacity=".3"/></svg>Small Steps</div>`;
const route = () => { const r = location.hash.slice(1); return V[r] ? r : 'today'; };
let seenDay = today();
function render() {
  const r = route(), app = $('#app');
  applyTheme();
  app.className = ['today', 'insights', 'calendar', 'goals', 'notes', 'vision'].includes(r) ? '' : 'narrow';
  app.innerHTML = BRAND + (Store.problem ? `<div class="card warn" style="margin-bottom:16px">${esc(Store.problem)}</div>` : '') + `<div class="col">${V[r]()}</div>`;
  const tab = NAV.some(n => n[0] === r) ? r : 'more';
  $('.nav').innerHTML = NAV.map(([k, n]) => `<a href="#${k}" ${tab === k ? 'aria-current="page"' : ''}>${ic(iconFor(k), 24)}${n}</a>`).join('');
  $('.side').innerHTML = BRAND + SIDE.map(([k, n]) => `<a href="#${k}" ${r === k ? 'aria-current="page"' : ''}>${ic(iconFor(k), 20)}${n}</a>`).join('');
  ui.ripple = null;
  loadPhotos();
}
const ACT = {
  tick: b => toggleTick(b.dataset.id, today()),
  habit: b => habitForm(b.dataset.id), 'habit-add': () => habitForm(),
  low: () => { const d = today(); if (S.low[d]) delete S.low[d]; else S.low[d] = true; commit(); },
  goodnight: () => toast('Goodnight. Rest well.'), 'show-night': () => { ui.showNight = true; render(); },
  'plan-add': () => planForm(), plan: b => planForm(b.dataset.id), 'plan-tick': b => { const p = S.plans.find(x => x.id === b.dataset.id); p.done = !p.done; commit(); },
  water: b => { const d = today(); S.water[d] = Math.max(0, Math.min(8, (S.water[d] || 0) + +b.dataset.d)); commit(); },
  mood: b => { const d = today(); S.mood[d] = { ...S.mood[d], m: b.dataset.v }; commit(); },
  go: b => { location.hash = b.dataset.to; },
  month: b => { const [y, m] = (ui.calMonth || today().slice(0, 7)).split('-').map(Number); ui.calMonth = iso(new Date(y, m - 1 + +b.dataset.d, 1, 12)).slice(0, 7); render(); },
  day: b => openDay(b.dataset.v),
  easier: b => { ui.review.easier = b.dataset.v; render(); }, focus: chooseFocus, 'review-edit': () => { ui.review = { easier: S.reviews[weekStart(today())]?.easier || '', stage: 'edit' }; render(); },
  book: b => bookForm(b.dataset.id), 'book-goal': () => form({ head: 'Books this year', fields: [{ k: 'n', label: 'Goal', type: 'number', value: S.bookGoal }], onSave: v => { S.bookGoal = Math.max(1, num(v.n, 12)); commit(); } }),
  goal: b => goalForm(b.dataset.id), note: b => noteForm(b.dataset.id), filter: b => { ui.noteFilter = b.dataset.v; render(); },
  'journal-save': () => { const d = today(), v = $('#journal').value.trim(); if (v) S.journal[d] = v; else delete S.journal[d]; save(); toast('Saved.'); },
  vision: b => visionForm(b.dataset.id), vmode: b => { ui.vision = b.dataset.v; render(); },
  mins: b => { ui.breathMin = +b.dataset.v; render(); }, 'breath-start': startBreath, 'breath-stop': () => { stopBreath(); render(); },
  budget: budgetForm, savings: savingsForm, spend: b => spendForm(b.dataset.id),
  backup, restore: () => $('#restore-file').click(), theme: b => { S.settings.theme = b.dataset.v; commit(); }, install: installHelp
};
$('#app').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a]?.(b); });
$('#app').addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'energy') { const d = today(); S.mood[d] = { ...S.mood[d], e: +el.value }; $('#energy-v').textContent = el.value + ' of 10'; save(); }
  if (el.id === 'search') { ui.noteQuery = el.value; $('#notes').innerHTML = noteList(); }
  if (el.id === 'easier') ui.review.easier = el.value;
  if (el.id === 'journal') { const d = today(); if (el.value.trim()) S.journal[d] = el.value; else delete S.journal[d]; save(); }
});
$('#app').addEventListener('change', e => { if (e.target.id === 'restore-file' && e.target.files[0]) { restore(e.target.files[0]); e.target.value = ''; } });

addEventListener('hashchange', () => { closeSheet(); stopBreath(); ui.showNight = false; ui.review.stage = 'review'; render(); scrollTo(0, 0); });
/* Another open tab saved: load its data so we never write over it. */
addEventListener('storage', e => { if (e.key === KEY) { S = Store.load(); render(); } });
/* Keep the date, greeting and "now" line fresh, without interrupting typing. */
function refresh() {
  if (today() !== seenDay) { seenDay = today(); ui.showNight = false; ui.calMonth = null; closeSheet(); }
  else if ($('.scrim') || drag || breath || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  render();
}
setInterval(refresh, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
darkQuery.addEventListener('change', render);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

render();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
