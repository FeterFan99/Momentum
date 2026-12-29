// Calendar keys are local dates; only arithmetic on civil dates uses UTC.
export const pad = n => String(n).padStart(2, '0');
export const local = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const serial = k => Date.parse(k + 'T00:00:00Z') / 86400000;
const key = n => new Date(n * 86400000).toISOString().slice(0, 10);
export const validDate = k => typeof k === 'string' && /^(19|20|21)\d\d-\d\d-\d\d$/.test(k) && Number.isInteger(serial(k)) && key(serial(k)) === k;
export const add = (k, n) => key(serial(k) + n);
export const distance = (a, b) => serial(b) - serial(a);
export const dow = k => ((serial(k) + 3) % 7 + 7) % 7;
export const monday = k => add(k, -dow(k));

export function iso(k) {
    const m = monday(k), y = add(m, 3).slice(0, 4);
    return { year: +y, week: 1 + distance(monday(y + '-01-04'), m) / 7 };
}
export const times = ['Jederzeit', 'Morgens', 'Nachmittags', 'Abends'];
export const cats = ['Bewegung', 'Mobilität', 'Kraft', 'Achtsamkeit', 'Cardio', 'Alltag'];
const starter = [
    ['7. Stock Treppe hochgehen', 0, 2, 'Beim Heimkommen die Treppe statt des Aufzugs nehmen.', 25],
    ['2 Minuten dehnen', 1, 0, 'Schultern, Rücken und Beine kurz lösen.', 10],
    ['Spazieren gehen', 0, 0, 'Eine kleine Runde von 10 bis 15 Minuten.', 20],
    ['Kniebeugen', 2, 0, '15 ruhige Wiederholungen.', 15],
    ['Liegestütz', 2, 3, '10 Stück, gern auch auf den Knien.', 15],
    ['Unterarmstütz (Plank)', 2, 3, '45 bis 60 Sekunden halten.', 15],
    ['Schultern & Nacken lockern', 1, 2, 'Nach dem Sitzen zwei Minuten lockern.', 10],
    ['Wandsitzen (Wall-Sit)', 2, 0, 'Etwa 45 Sekunden halten.', 15],
    ['Wadenheben beim Zähneputzen', 2, 3, '20 langsame Wiederholungen.', 10],
    ['Kurze Atemübung (z. B. Box-Breathing)', 3, 3, 'Zwei Minuten in einem angenehmen Rhythmus atmen.', 10],
    ['Kleine Besorgung zu Fuß', 0, 2, 'Für 5 bis 15 Minuten das Auto stehen lassen.', 20],
    ['Hampelmänner (Energie-Kick)', 4, 1, '30 Sekunden in deinem Tempo.', 15],
    ['Einbeinstand (Balance)', 1, 1, 'Eine Minute je Seite, bei Bedarf mit Halt.', 10]
];
export const empty = () => ({ gym: 0, head: 0, steps: null, done: [], sweets: [], sessions: [] });
export const defaults = () => ({ gym: 1, ideal: 2, head: 2, steps: 9000 });

export function fresh(today = local()) {
    return { version: 3, sweetCost: 5, start: monday(today), goals: { [monday(today)]: defaults() }, days: {}, catalog: starter.map(([title, c, t, note, xp], i) => ({ id: 'base' + i, title, cat: cats[c], time: times[t], note, xp, kind: i < 5 ? 'Kern' : 'Extra', active: true })), created: false, nudge: null, backup: null, theme: 'auto', reminders: [] };
}

export function goal(s, k) {
    let best = '';
    const m = monday(k);
    for (const date of Object.keys(s.goals))
        if (date <= m && date > best)
            best = date;
    return s.goals[best] || s.goals[s.start];
}

export function setDay(s, k, entry, today) {
    if (!validDate(k) || distance(k, today) < 0 || distance(k, today) > 14)
        throw Error('Datum außerhalb des Bearbeitungszeitraums.');
    if (!entry.gym && !entry.head && entry.steps === null && !entry.done.length && !entry.sweets.length && !entry.sessions.length) {
        delete s.days[k];
        return;
    }
    const m = monday(k);
    if (m < s.start) {
        s.goals[m] = { ...s.goals[s.start] };
        s.start = m;
    }
    s.days[k] = entry;
}

export function toggle(d, c) {
    const i = d.done.findIndex(a => a.id === c.id);
    if (i < 0)
        d.done.push({ id: c.id, title: c.title, xp: c.xp });
    else
        d.done.splice(i, 1);
}

// One snapshot per report: later price changes do not alter earlier days.
export const sweetTotal = d => d.sweets.reduce((sum, value) => sum + value, 0);

export function reportSweet(s, date, today, undo = false) {
    const day = s.days[date] || empty();
    const sweets = day.sweets.slice();
    if (undo) {
        if (!sweets.length) return;
        sweets.pop();
    } else {
        if (sweets.length >= 200) throw Error('Maximal 200 Meldungen am Tag.');
        sweets.push(s.sweetCost);
    }
    setDay(s, date, { ...day, sweets }, today);
}

// Rates use integer tenths of an XP per minute. Round only the daily total
// of each sport, so a split ride never earns extra points through rounding.
export const sports = Object.freeze({
    run:  { label: 'Joggen', perTen: 12 },
    ride: { label: 'Radfahren · sportlich', perTen: 10 },
    city: { label: 'Radfahren · in der Stadt', perTen: 5 },
    swim: { label: 'Schwimmen', perTen: 14 }
});
export function trainingSummary(sessions = []) {
    const byType = Object.fromEntries(Object.keys(sports).map(k => [k, {minutes: 0, xp: 0}]));
    let minutes = 0, xp = 0;
    for (const item of sessions) {
        byType[item.type].minutes += item.minutes;
        minutes += item.minutes;
    }
    for (const [type, totals] of Object.entries(byType)) {
        totals.xp = Math.round(totals.minutes * sports[type].perTen / 10);
        xp += totals.xp;
    }
    return {minutes, xp, byType};
}
function checkSessions(items) {
    check(Array.isArray(items) && items.length <= 1440);
    let total = 0;
    for (const item of items) {
        shape(item, 'type minutes');
        check(typeof item.type === 'string' && Object.hasOwn(sports, item.type));
        check(int(item.minutes, 1, 1440));
        total += item.minutes;
    }
    if (total > 1440) throw Error('An einem Tag sind insgesamt maximal 1.440 Trainingsminuten möglich.');
}
// Preview and save use the same function. Index -1 adds, null removes.
export function reviseSession(items, index, item) {
    if (!Number.isInteger(index) || index < -1 || index >= items.length || (index === -1 && item === null))
        throw Error('Einheit nicht gefunden.');
    const next = items.slice();
    if (index === -1) next.push(item);
    else if (item === null) next.splice(index, 1);
    else next[index] = item;
    checkSessions(next);
    return next;
}

export function week(s, k, today) {
    const start = monday(k), g = goal(s, start), target = g.steps * 7;
    const training = trainingSummary();
    let gym = 0, head = 0, steps = 0, count = 0, minis = 0, xp = 0, sweets = 0, sweetLoss = 0;
    for (let i = 0; i < 7; i++) {
        const date = add(start, i), d = s.days[date];
        if (!d || date > today)
            continue;
        gym += d.gym;
        head += d.head;
        steps += d.steps ?? 0;
        count += Number(d.steps !== null);
        minis += d.done.length;
        sweets += d.sweets.length;
        sweetLoss += sweetTotal(d);
        if (d.sessions.length) {
            const daily = trainingSummary(d.sessions);
            training.minutes += daily.minutes;
            training.xp += daily.xp;
            for (const type of Object.keys(sports)) {
                training.byType[type].minutes += daily.byType[type].minutes;
                training.byType[type].xp += daily.byType[type].xp;
            }
        }
        xp += 40 * d.gym + 25 * d.head + (d.steps > 0 ? 5 : 0) + (d.steps >= g.steps ? 10 : 0) + d.done.reduce((a, c) => a + c.xp, 0);
    }
    const gaps = [gym < g.gym, head < g.head, steps < target].filter(Boolean).length;
    const close = gaps === 1 && gym >= g.gym - 1 && head >= g.head - 1 && steps * 5 >= target * 4;
    const status = !gaps ? (gym >= g.ideal ? 'Perfekt' : 'Erreicht') : close && minis >= 3 ? 'Gerettet' : start < monday(today) ? 'Verpasst' : 'Offen';
    const bonus = { Perfekt: 120, Erreicht: 75, Gerettet: 30, Offen: 0, Verpasst: 0 }[status];
    return { start, g, target, gym, head, steps, count, minis, close, gaps, status, bonus, sweets, sweetLoss, training, xp: xp + bonus - sweetLoss + training.xp, ok: bonus > 0 };
}

export function stats(s, today) {
    const weeks = [];
    let xp = s.created ? 30 : 0, streak = 0, best = 0;
    const end = monday(today);
    for (let k = s.start; k <= end; k = add(k, 7)) {
        const w = week(s, k, today);
        weeks.push(w);
        xp += w.xp;
        if (w.ok)
            streak++;
        else if (k < end)
            streak = 0;
        best = Math.max(streak, best);
    }
    let level = 1, rest = xp;
    while (rest >= 150 + level * 50) {
        rest -= 150 + level * 50;
        level++;
    }
    return { level, rest, next: 150 + level * 50, xp, streak, best, weeks, now: weeks.at(-1) || week(s, today, today) };
}

export function suggestions(s, date, hour, offset = 0) {
    const time = hour < 12 ? times[1] : hour < 18 ? times[2] : times[3];
    const done = s.days[date]?.done || [];
    const pool = s.catalog.filter(c => c.active && !done.some(d => d.id === c.id));
    const n = pool.length;
    if (!n)
        return [];
    const score = c => c.time === time ? 0 : c.time === times[0] ? 1 : 2;
    const j = serial(date) % n, sorted = [...pool.slice(j), ...pool.slice(0, j)].sort((a, b) => score(a) - score(b));
    return Array.from({ length: Math.min(3, n) }, (_, i) => sorted[(offset + i) % n]);
}
// Strict schema: reject unknown keys, impossible dates, duplicate ids and unsafe numbers.
export const LIMIT = 4000000;

function check(ok) { if (!ok)
    throw Error('Ungültige oder unvollständige Daten. Der bisherige Stand bleibt erhalten.'); }

function obj(o) { return !!o && typeof o === 'object' && !Array.isArray(o) && Object.getPrototypeOf(o) === Object.prototype; }

function shape(o, fields) {
    check(obj(o) && Object.keys(o).sort().join(' ') === fields.split(' ').sort().join(' ') && fields.split(' ').every(f => Object.hasOwn(o, f)));
}
const int = (x, min, max) => Number.isSafeInteger(x) && x >= min && x <= max;
const text = (x, max, allow = false) => typeof x === 'string' && x.length <= max && (allow || x.trim().length > 0) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(x);
const ident = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(id);

function list(l, max) {
    check(Array.isArray(l) && l.length <= max && l.every(x => obj(x) && ident(x.id)) && new Set(l.map(x => x.id)).size === l.length);
}

export function validate(s) {
    if (s?.version !== 3)
        throw Error('Unbekannte Backup-Version. Bitte ein Momentum-Backup der Version 1, 2 oder 3 wählen.');
    shape(s, 'version sweetCost start goals days catalog created nudge backup theme reminders');
    check(int(s.sweetCost, 0, 100));
    check(validDate(s.start) && dow(s.start) === 0 && obj(s.goals) && Object.hasOwn(s.goals, s.start) && obj(s.days));
    check(['auto', 'light', 'dark'].includes(s.theme) && typeof s.created === 'boolean' && (s.nudge === null || validDate(s.nudge)) && (s.backup === null || validDate(s.backup)));
    for (const [k, g] of Object.entries(s.goals)) {
        shape(g, 'gym ideal head steps');
        check(validDate(k) && k >= s.start && dow(k) === 0 && int(g.gym, 1, 21) && int(g.ideal, g.gym, 21) && int(g.head, 1, 21) && int(g.steps, 1, 100000));
    }
    list(s.catalog, 500);
    for (const c of s.catalog) {
        shape(c, 'id title cat time note xp kind active');
        check(text(c.title, 100) && cats.includes(c.cat) && times.includes(c.time) && text(c.note, 300, true) && int(c.xp, 1, 250) && ['Kern', 'Extra', 'Eigen'].includes(c.kind) && typeof c.active === 'boolean' && (c.kind !== 'Eigen' || s.created));
    }
    for (const [k, d] of Object.entries(s.days)) {
        shape(d, 'gym head steps done sweets sessions');
        checkSessions(d.sessions);
        check(Array.isArray(d.sweets) && d.sweets.length <= 200 && d.sweets.every(cost => int(cost, 0, 100)));
        check(validDate(k) && k >= s.start && int(d.gym, 0, 30) && int(d.head, 0, 30) && (d.steps === null || int(d.steps, 0, 250000)));
        list(d.done, 1000);
        for (const c of d.done) {
            shape(c, 'id title xp');
            check(text(c.title, 100) && int(c.xp, 1, 250));
        }
    }
    list(s.reminders, 100);
    for (const r of s.reminders) {
        shape(r, 'id title time days');
        check(text(r.title, 120) && typeof r.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time) && Array.isArray(r.days) && r.days.length > 0 && r.days.length <= 7 && r.days.every(d => int(d, 0, 6)) && new Set(r.days).size === r.days.length);
    }
    check(new TextEncoder().encode(JSON.stringify(s)).length <= LIMIT);
    return s;
}

export function parse(raw) {
    check(typeof raw === 'string' && raw.length <= LIMIT);
    let data;
    try {
        data = JSON.parse(raw);
    }
    catch {
        throw Error('Keine gültige JSON-Datei. Es wurde nichts geändert.');
    }
    // Upgrade existing local installations and imported v1 backups in memory.
    if (data?.version === 1) {
        shape(data, 'version start goals days catalog created nudge backup theme reminders');
        check(obj(data.days));
        for (const d of Object.values(data.days)) {
            shape(d, 'gym head steps done');
            d.sweets = [];
        }
        data.sweetCost = 5;
        data.version = 2;
    }
    if (data?.version === 2) {
        shape(data, 'version sweetCost start goals days catalog created nudge backup theme reminders');
        check(obj(data.days));
        for (const d of Object.values(data.days)) {
            shape(d, 'gym head steps done sweets');
            d.sessions = [];
        }
        data.version = 3;
    }
    return validate(data);
}

export function repository(storage, key) {
    let last;
    return { load(today) {
            last = storage.getItem(key);
            return last === null ? fresh(today) : parse(last);
        }, save(data) {
            const raw = JSON.stringify(validate(data));
            if (storage.getItem(key) !== last)
                throw Error('Der Stand wurde in einem anderen Fenster geändert. Bitte neu laden.');
            storage.setItem(key, raw);
            last = raw;
        } };
}
