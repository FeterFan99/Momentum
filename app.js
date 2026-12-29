import { local, add, distance, dow, monday, iso, empty, fresh, setDay, toggle, stats, week, suggestions, cats, times, parse, repository, LIMIT, reportSweet, sweetTotal, sports, trainingSummary, reviseSession } from './core.js';
import { calendar } from './calendar.js';
import { icon, landscape } from './art.js';
const $ = id => document.getElementById(id), main = $('main'), sheet = $('sheet');
const safe = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => n.toLocaleString('de-DE'), short = k => k.slice(8) + '.' + k.slice(5, 7) + '.';
const dayNames = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const dateLabel = k => new Date(k + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, '0')).join('');
const copy = o => JSON.parse(JSON.stringify(o));
const range = m => short(m) + ' – ' + short(add(m, 6));
const fmt = k => 'KW ' + iso(k).week + ' · ' + range(monday(k));
const pct = (a, b) => Math.max(0, Math.min(100, 100 * a / b));
const badge = status => `<span class="badge ${status}">${status}</span>`;
const progress = (a, b) => `<div class="meter"><i style="width:${pct(a, b)}%"></i></div>`;
const btn = (action, contents, cl = '', label = '', value = '', disabled = false) => `<button type="button" data-do="${action}" data-v="${safe(value)}" class="${cl}" ${label ? `aria-label="${safe(label)}" title="${safe(label)}"` : ''} ${disabled ? 'disabled' : ''}>${contents}</button>`;
const navs = [['Heute', 'home'], ['Challenges', 'bolt'], ['Verlauf', 'chart'], ['Einstellungen', 'settings']];
const scope = new URL('./', location.href).pathname, storeKey = 'momentum.v1:' + scope;
let today = local(), sel = today, tab = 0, offset = 0, archive = false, yearOffset = 0, focusWeek = monday(today), state, store, S, pending = null, offline = false, showTip = false, timer, loaded = false;
const day = () => state.days[sel] || empty();
const dayTitle = () => sel === today ? 'Heute' : dateLabel(sel);
const themeMatch = matchMedia('(prefers-color-scheme: dark)');

function theme() {
    const dark = state.theme === 'auto' ? themeMatch.matches : state.theme === 'dark';
    document.documentElement.dataset.mode = dark ? 'dark' : 'light';
    $('theme').content = dark ? '#101d19' : '#f5f6ef';
}

function toast(text) {
    const t = $('toast');
    clearTimeout(timer);
    t.textContent = text;
    t.classList.add('on');
    timer = setTimeout(() => t.classList.remove('on'), 2700);
}

function open(title, body) {
    sheet.innerHTML = `<div class="row sheethead"><h2 id="dialogTitle">${safe(title)}</h2>${btn('close', icon('close'), 'plain', 'Schließen')}</div><div id="body">${body}<div role="alert" id="err"></div></div>`;
    if (!sheet.open)
        sheet.showModal();
    sheet.scrollTop = 0;
}

function fail(e) {
    const msg = e.name === 'QuotaExceededError' ? 'Gerätespeicher voll. Bitte sichere deine Daten und schaffe Platz.' : e.message || 'Speichern nicht möglich.';
    if (sheet.open && $('err'))
        $('err').textContent = msg;
    else
        open('Nicht gespeichert', `<p>${safe(msg)}</p>`);
}
// Save a validated copy first, then update the displayed results.

function change(fn, msg = '', celebrate = false) {
    const next = copy(state);
    fn(next);
    store.save(next);
    const prev = S;
    state = next;
    S = stats(state, today);
    sheet.close();
    render();
    const diff = S.xp - prev.xp;
    if (celebrate && S.level > prev.level)
        msg = 'Level ' + S.level + ' erreicht!';
    else if (celebrate && S.now.ok && S.now.status !== prev.now.status)
        msg = 'Woche ' + S.now.status.toLowerCase() + '!';
    if (msg)
        toast(msg + (diff && celebrate ? ` · ${diff > 0 ? '+' : ''}${num(diff)} XP` : ''));
}

function record(fn, msg) {
    change(s => {
        const d = s.days[sel] || empty();
        fn(d);
        setDay(s, sel, d, today);
    }, msg, true);
}

function levelInfo() {
    open('Dein Fortschritt', `<div class="statblock"><b>Level ${S.level} · ${num(S.xp)} XP</b>${progress(S.rest, S.next)}<p>Noch ${num(S.next - S.rest)} XP bis Level ${S.level + 1}.</p></div><h3>So sammelst du XP</h3>${[['Gym', 40], ['Headspace', 25], ...Object.values(sports).map(x => [x.label+' (10 Min.)', x.perTen]), ['Schritte eingetragen (> 0)', 5], ['Tagesziel Schritte', 10], ['Erste eigene Challenge', 30], ['Woche gerettet', 30], ['Woche erreicht', 75], ['Woche perfekt', 120]].map(([a, b]) => `<div class="line row"><span>${a}</span><b>+${b}</b></div>`).join('')}<div class="line row"><span>Süßigkeiten pro Meldung</span><b>${loss(state.sweetCost)}</b></div><p>Der XP-Stand kann unter null sinken. Dein Level ist mindestens 1. Meldungen beeinflussen weder Ziele noch Streak.</p><p>Challenges zählen einmal pro Tag mit dem damaligen XP-Wert. Pro Woche zählt nur der beste erreichte Wochenbonus. Korrekturen berechnen alles neu.</p>`);
}

function rules() {
    open('So zählt deine Woche', `<p>Montag bis Sonntag, nach lokaler Gerätezeit. Eine offene Woche unterbricht deinen Streak nicht. Sobald sie erfolgreich ist, zählt sie mit.</p><p>${badge('Perfekt')} Alle Ziele inklusive Gym-Ideal.</p><p>${badge('Erreicht')} Gym-Minimum, Headspace und die volle Schrittzahl.</p><p>${badge('Gerettet')} Genau ein Ziel fehlt knapp: höchstens eine Gym- oder Headspace-Einheit oder maximal 20 % der Wochenschritte. Drei abgehakte Mini-Challenges in derselben Woche erhalten dann den Streak. Auch früher in der Woche erledigte Minis zählen.</p><p>${badge('Verpasst')} Erst nach Sonntag ohne Ziel oder Rettung. Du kannst bis zu 14 Tage nachtragen.</p><h3>Schritte</h3><p>Die Summe zählt: siebenmal das Tagesziel. Fehlende Tage geben keine Schritte, jeder eingetragene Tag kann andere ausgleichen. Ein neuer Tageswert ersetzt den vorherigen.</p>`);
}

function dateChoose() {
    open('Tag auswählen', `<p>Du kannst heute und die letzten 14 Tage bearbeiten.</p>${Array.from({ length: 15 }, (_, i) => {
        const k = add(today, -i), d = state.days[k];
        return btn('choose', `<strong>${!i ? 'Heute' : dateLabel(k)}</strong><small>${d ? `${d.gym} Gym · ${d.head} HS · ${d.steps === null ? '–' : num(d.steps)} · ${d.done.length} Minis · ${d.sweets.length}× genascht${d.sessions.length ? ' · ' + trainingSummary(d.sessions).minutes + ' Min. Sport' : ''}` : 'Kein Eintrag'}</small>`, 'pick row ' + (k === sel ? 'selected' : ''), '', k);
    }).join('')}`);
}

function dateStrip() {
    const m = monday(sel);
    return `<div class="row datebar">${btn('prev', icon('left'), 'plain', 'Vorige Woche', '', add(m, -1) < add(today, -14))}${btn('dates', `${icon('calendar', 17)} ${fmt(sel)}`, 'text', 'Tag wählen')}${btn('next', icon('right'), 'plain', 'Nächste Woche', '', m === monday(today))}</div><div class="strip">${dayNames.map((name, i) => {
        const k = add(m, i), d = state.days[k];
        return btn('choose', `<span>${name}</span><b>${Number(k.slice(8))}</b><i></i>`, `${sel === k ? 'selected ' : ''}${k === today ? 'today ' : ''}${d ? 'logged' : ''}`, dateLabel(k) + (k === today ? ', heute' : '') + (d ? ', eingetragen' : ''), k, k > today || k < add(today, -14));
    }).join('')}</div>`;
}

function goalRow(key, name, value, limit, caption, color, ok) {
    const step = key === 'steps';
    return `<div class="goal ${color}"><span class="glyph">${icon(key, 23)}</span><div class="grow"><div class="row"><strong>${name} ${ok ? icon('check', 16) : ''}</strong><span class="score">${num(value)} <small>/ ${num(limit)}</small></span></div>${progress(value, limit)}<small>${caption}</small></div>${btn(step ? 'steps' : 'plus', icon(step ? 'edit' : 'plus', 22), 'add', step ? 'Schritte eintragen' : name + ' hinzufügen', key, !step && day()[key] >= 30)}</div>`;
}

function rescue(w) {
    if (w.ok)
        return '';
    if (w.close)
        return `<div class="notice"><b>Noch ${3 - w.minis} ${3 - w.minis === 1 ? 'Challenge' : 'Challenges'} zur Rettung</b><p>Nur ein Ziel fehlt knapp. Hake unten eine Mini-Challenge ab oder erreiche das reguläre Ziel.</p></div>`;
    if (dow(today) < 4 && w.start === monday(today))
        return '';
    const gaps = [w.gym < w.g.gym ? 'Gym' : '', w.head < w.g.head ? 'Headspace' : '', w.steps < w.target ? 'Schritte' : ''].filter(Boolean);
    return `<div class="notice"><b>Noch offen: ${gaps.join(', ')}</b><p>Wenn nur ein Ziel knapp fehlt, retten drei Minis die Woche. Schon erledigt: ${w.minis}.</p>${btn('rules', 'Rettung erklärt', 'link')}</div>`;
}

function challengeRow(c, done = false, manage = false) {
    const ico = ({ Kraft: 'gym', Achtsamkeit: 'head', Bewegung: 'steps', Alltag: 'sun', Cardio: 'bolt' })[c.cat] || 'sun';
    return `<div class="challenge ${done ? 'done' : ''}">${btn('toggle', icon('check', 18), 'tick', done ? 'Zurücknehmen: ' + c.title : 'Abhaken: ' + c.title, c.id, !done && !c.active)}<div class="grow"><strong>${safe(c.title)}</strong>${c.note ? `<small>${safe(c.note)}</small>` : ''}<div class="tags"><span class="points">+${done ? (day().done.find(x => x.id === c.id)?.xp ?? c.xp) : c.xp} XP</span>${c.cat ? `<span>${icon(ico, 14)}${safe(c.cat)}</span><span>${safe(c.time)}</span>` : ''}${manage ? `<span>${safe(c.kind)}</span>` : ''}</div></div>${manage ? btn('edit', icon('edit', 18), 'plain', 'Bearbeiten: ' + c.title, c.id) : ''}</div>`;
}

const loss = value => value ? `−${num(value)} XP` : '0 XP';
function sweetsCard(d, w) {
    const candy = `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-35 12 12)"><circle cx="12" cy="12" r="5.6"/><path d="M6.4 12 1 8v8zM17.6 12 23 8v8zM10 7q-2 5 0 10M14 7q-2 5 0 10"/></g></svg>`;
    const undo = d.sweets.length ? btn('undoSweet', 'Rückgängig', 'link', 'Letzte Meldung für ' + dayTitle() + ' zurücknehmen') : '';
    return `<div class="card sweets">
      ${btn('sweet', `${candy}<strong>Süßigkeiten melden</strong><span>${loss(state.sweetCost)}</span>`, 'sweetAction')}
      <div class="row"><small>${dayTitle()}: <b>${d.sweets.length}×</b> · ${sel===today?'Diese Woche':'Woche'}: <b>${w.sweets}×</b> (${loss(w.sweetLoss)})</small>${undo}</div>
    </div>`;
}

const sportArt = {
    run: '<circle cx="15.8" cy="4" r="1.8"/><path d="m5 11 3-4 5 1 3.5 4H21m-8-4-3 6 5 2 1 5M3 19l4-1 3-4"/>',
    bike: '<circle cx="5.5" cy="16" r="4"/><circle cx="18.5" cy="16" r="4"/><path d="m5.5 16 4-8h6l3 8M9.5 8l3 8h-7m7 0 3-8-1-3H18M7 6h3"/>',
    swim: '<circle cx="17.5" cy="9.5" r="2"/><path d="m3.5 14 8-6-3-3 5-2m-2 5 4 5M2 15q2.5 2.5 5 0 2.5-2.5 5 0t5 0 5 0M2 20q2.5 2.5 5 0 2.5-2.5 5 0t5 0 5 0"/>'
};
const sportIcon = kind => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sportArt[kind === 'ride' || kind === 'city' ? 'bike' : kind]}</svg>`;
const sportName = type => type === 'city' || type === 'ride' ? 'Radfahren' : sports[type].label;
const xpText = n => (n > 0 ? '+' : '') + num(n) + ' XP';
const sportLabels = t => Object.entries(t.byType).filter(([,v])=>v.minutes).map(([k,v])=>sports[k].label + ': ' + v.minutes + ' Min.');

function sportCard(d, w) {
    const daily = trainingSummary(d.sessions);
    const actions = [['run','Joggen'],['bike','Radfahren'],['swim','Schwimmen']];
    return `<div class="card sportCard">
        <div class="row"><h2>Ausdauer</h2><small>Woche: ${num(w.training.minutes)} Min. · ${xpText(w.training.xp)}</small></div>
        <div class="sportPick">${actions.map(([k,label]) => btn('addSport', sportIcon(k) + label, 'sport-'+k, label+' eintragen', k)).join('')}</div>
        ${d.sessions.length ? `<div class="row sportDay"><small>${dayTitle()} · ${daily.minutes} Min.</small><b>${xpText(daily.xp)}</b></div>` : ''}
        ${d.sessions.map((x,i) => btn('editSport', `<span>${sports[x.type].label}</span><b>${x.minutes} Min.</b>${icon('edit',16)}`, 'sportEntry', sports[x.type].label+' '+x.minutes+' Minuten bearbeiten', i)).join('')}
    </div>`;
}
function historySports(t) {
    if (!t.minutes) return '';
    return `<div class="sportWeek"><div class="row"><strong>Ausdauer</strong><b>${num(t.minutes)} Min. · ${xpText(t.xp)}</b></div>${Object.entries(t.byType).filter(([,v])=>v.minutes).map(([k,v])=>`<div class="row"><small>${sports[k].label}</small><small>${num(v.minutes)} Min. · ${xpText(v.xp)}</small></div>`).join('')}</div>`;
}
function sportEditor(type, index = -1) {
    const prior = day().sessions[index];
    const cycling = type === 'ride' || type === 'city';
    const modes = cycling ? `<fieldset class="rideMode"><legend>Wie bist du gefahren?</legend><div class="seg">${['ride','city'].map(k => btn('rideMode', k==='ride'?'Sportlich':'In der Stadt', '', '', k)).join('')}</div></fieldset>` : '';
    open(sportName(type) + ' · ' + dayTitle(), `<form id="sessionForm" data-sport="${type}" data-index="${index}">
        ${modes}
        <label for="sportMinutes">Dauer in Minuten</label>
        <input type="number" inputmode="numeric" name="minutes" id="sportMinutes" required min="1" max="1440" step="1" value="${prior?.minutes ?? 30}">
        <div class="minutePick">${[15,30,45,60].map(n => btn('duration', n+' Min.', '', n+' Minuten', n)).join('')}</div>
        <div class="sportPreview" aria-live="polite"><div class="row"><span id="sportRate"></span><b id="sportAward"></b></div><small id="sportNote"></small></div>
        <small>Je Sportart und Tag werden die Minuten zusammengezählt und die XP auf ganze Punkte gerundet. Die Wochenziele bleiben gleich.</small>
        ${saveButton(prior ? 'Änderung speichern' : 'Einheit speichern')}
        ${prior ? btn('removeSport','Einheit löschen','danger full','',index) : ''}
    </form>`);
    previewSession();
}
function draftSessions() {
    const form = $('sessionForm');
    const minutes = Number($('sportMinutes').value);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) throw Error('Bitte 1 bis 1.440 ganze Minuten eingeben.');
    return reviseSession(day().sessions, Number(form.dataset.index), {type: form.dataset.sport, minutes});
}
function previewSession() {
    const form = $('sessionForm'), type = form.dataset.sport;
    const editing = Number(form.dataset.index) !== -1;
    for (const b of form.querySelectorAll('[data-do="rideMode"], [data-do="duration"]')) {
        const selected = b.dataset.do === 'rideMode' ? b.dataset.v === type : Number(b.dataset.v) === Number($('sportMinutes').value);
        b.classList.toggle('chosen', selected);
        b.setAttribute('aria-pressed', String(selected));
    }
    $('sportRate').textContent = sports[type].perTen + ' XP je 10 Min.';
    const submit = form.querySelector('button[type="submit"]');
    try {
        const preview = trainingSummary(draftSessions());
        const delta = preview.xp - trainingSummary(day().sessions).xp;
        $('sportAward').textContent = (editing ? 'Änderung: ' : '') + xpText(delta);
        $('sportNote').textContent = `Danach am ${short(sel)}: ${num(preview.minutes)} Min. Ausdauer · ${xpText(preview.xp)}`;
        submit.disabled = false;
    } catch (e) {
        $('sportAward').textContent = '';
        $('sportNote').textContent = e.message;
        submit.disabled = true;
    }
}
document.addEventListener('input', e => { if (e.target.id === 'sportMinutes') previewSession(); });

function home() {
    const d = day(), m = monday(sel), w = S.weeks.find(v => v.start === m) || week(state, sel, today), g = w.g, missing = Math.max(0, w.target - w.steps);
    const pool = suggestions(state, sel, new Date().getHours(), offset);
    const available = state.catalog.filter(c => c.active && !d.done.some(x => x.id === c.id)).length;
    return `<section class="hero">${landscape}<div class="over"><span class="eyebrow">${icon('fire', 17)} Wochen-Streak</span><h1>${S.streak} <span>${S.streak === 1 ? 'Woche' : 'Wochen'}</span></h1><p>${S.streak ? 'Dein Rekord: ' + S.best + (S.best === 1 ? ' Woche' : ' Wochen') : S.best ? 'Eine neue Serie beginnt.' : 'Deine erste Woche beginnt jetzt.'}</p></div></section>
 ${dateStrip()}${sel !== today ? `<div class="row backdate"><b>Nachtrag: ${dateLabel(sel)}</b>${btn('today', 'Zu heute', 'link')}</div>` : ''}
 <div class="columns"><section><div class="row heading"><h2>Wochenziele</h2>${btn('rules', badge(w.status) + icon('info', 18), 'text', 'Wochenregeln: ' + w.status)}</div><div class="card goals">
 ${goalRow('gym', 'Gym', w.gym, g.ideal, `Mind. ${g.gym} · ${dayTitle()}: ${d.gym}`, 'mint', w.gym >= g.gym)}
 ${goalRow('head', 'Headspace', w.head, g.head, `${dayTitle()}: ${d.head}`, 'lilac', w.head >= g.head)}
 ${goalRow('steps', 'Schritte', w.steps, w.target, `${dayTitle()}: ${d.steps === null ? '–' : num(d.steps)} · ${w.count}/7 Tage`, 'peach', !missing)}
 <div class="row foot"><small>${missing ? 'Noch ' + num(missing) + ' Schritte' : 'Schrittziel erreicht'} · Ø ${num(Math.round(w.steps / 7))}/${num(g.steps)} pro Tag</small>${btn('log', 'Korrigieren', 'link')}</div></div>${sportCard(d, w)}${sweetsCard(d, w)}${rescue(w)}</section>
 <section><div class="row heading"><h2>Mini-Challenges</h2>${available > 3 ? btn('swap', icon('swap', 18) + ' Tauschen', 'link') : ''}</div>
 <div class="card">${pool.map(c => challengeRow(c)).join('') || `<div class="empty"><b>${d.done.length ? 'Alles abgehakt!' : 'Zeit für deine eigene Idee.'}</b>${btn('new', 'Challenge anlegen', 'link')}</div>`}${btn('catalog', 'Alle Challenges ' + icon('right', 17), 'all')}</div>
 ${d.done.length ? `<details class="card"><summary>Erledigt · ${d.done.length}</summary>${d.done.map(c => challengeRow(c, true)).join('')}</details>` : ''}
 ${showTip && sel === today && !w.ok ? `<aside class="notice row"><div><b>Was passt zu deinem Alltag?</b><p>Wenn der Kaffee läuft, dann dehne ich mich. ${!state.created ? 'Deine erste eigene Idee gibt 30 XP.' : ''}</p>${btn('new', 'Eigene Idee anlegen', 'link')}</div>${btn('dismiss', icon('close'), 'plain', 'Hinweis schließen')}</aside>` : ''}</section></div>`;
}

function catalog() {
    const d = day(), list = state.catalog.filter(c => c.active !== archive);
    return `<div class="row title"><h1>Challenges</h1>${btn('new', icon('plus') + ' Neu', 'primary')}</div>${btn('dates', icon('calendar', 17) + ' ' + dayTitle() + ' · Tag wechseln', 'link')}
 <div class="seg">${[false, true].map(v => btn('archive', `${v ? 'Archiv' : 'Aktiv'} (${state.catalog.filter(c => c.active !== v).length})`, archive === v ? 'chosen' : '', '', Number(v))).join('')}</div>
 ${!state.created ? `<div class="notice"><strong>Deine erste eigene Routine gibt 30 XP</strong><p>Verbinde eine kleine Bewegung mit etwas, das du ohnehin machst.</p>${btn('new', 'Ideen entdecken ' + icon('right', 17), 'link')}</div>` : ''}
 <div class="card">${list.map(c => challengeRow(c, d.done.some(x => x.id === c.id), true)).join('') || '<div class="empty">Hier sind noch keine Challenges.</div>'}</div>
 <div class="row wrapline">${btn('new', icon('plus') + ' Eigene Challenge', 'link')}${btn('prompt', icon('copy', 17) + ' Ideen-Prompt', 'link')}</div><small>Der Prompt enthält nur die Challenge-Namen. Du entscheidest, wo du ihn einfügst.</small>`;
}
const ideas = [['Wohnung & Alltag', 'Küchenpause', 'Alltag', 'Morgens', 'Wenn der Kaffee läuft, dann mache ich zehn Fersenhebungen.'], ['Schreibtisch & Pause', 'Blick in die Ferne', 'Achtsamkeit', 'Nachmittags', 'Wenn ich einen Termin beende, dann schaue ich 30 Sekunden aus dem Fenster.'], ['Unterwegs & Feierabend', 'Eine Ecke weiter', 'Bewegung', 'Abends', 'Wenn ich nach Hause komme, dann gehe ich vor der Haustür noch fünf Minuten weiter.']];
const options = (list, sel) => list.map(t => `<option ${t === sel ? 'selected' : ''}>${safe(t)}</option>`).join('');
const field = (id, title, v, min, max, required = true) => `<label>${title}<input name="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" ${required ? 'required' : ''} value="${v ?? ''}"></label>`;
const saveButton = (t = 'Speichern') => `<button class="primary full" type="submit">${t}</button>`;

function editor(c) {
    open(c ? 'Challenge bearbeiten' : 'Neue Challenge', `<form id="editor" data-id="${c?.id || ''}">${!c ? `<b>Wenn …, dann …</b><div class="chips">${ideas.map((a, i) => btn('idea', a[0], 'chip', '', i)).join('')}</div>` : ''}
 <label>Name<input name="title" maxlength="100" required value="${safe(c?.title || '')}" placeholder="z. B. Küchenpause"></label>
 <label>Aufwand & Auslöser<textarea name="note" maxlength="300" placeholder="Wenn ich …, dann …">${safe(c?.note || '')}</textarea></label>
 <label>Kategorie<select name="cat">${options(cats, c?.cat)}</select></label>
 <label>Zeitfenster<select name="time">${options(times, c?.time)}</select></label>${field('xp', 'XP pro Abschluss', c?.xp ?? 15, 1, 250)}
 ${c ? `<label class="box"><input type="checkbox" name="active" ${c.active ? 'checked' : ''}>Aktiv (sonst im Archiv)</label><small>Deine bisherigen Abschlüsse und Punkte bleiben erhalten.</small>` : ''}${saveButton()}${c ? btn('delete', 'Challenge löschen', 'danger full', '', c.id) : ''}</form>`);
}
// One page holds up to 52 weeks, independent of ISO year boundaries.

function history() {
    const all = S.weeks, cut = all.length - yearOffset * 52, block = all.slice(Math.max(0, cut - 52), cut);
    if (!block.length)
        return '<p>Der erste Eintrag liegt in der Zukunft. Prüfe das Gerätedatum.</p>';
    const w = block.find(x => x.start === focusWeek) || block.at(-1), bars = block.slice(-12), max = Math.max(...bars.map(x => Math.max(x.target, x.steps)));
    return `<div class="title row"><h1>Verlauf</h1>${btn('rules', icon('info'), 'plain', 'Wochenregeln')}</div>
 <div class="metrics">${[['Rekord', S.best], ['Erfolgreich', all.filter(x => x.ok).length], ['Perfekt', all.filter(x => x.status === 'Perfekt').length]].map(([t, n]) => `<div><b>${n}</b><small>${t}</small></div>`).join('')}</div>
 <div class="card inset"><div class="row">${btn('older', icon('left'), 'plain', 'Ältere Wochen', '', cut <= 52)}<strong>${block[0].start.split('-').reverse().join('.')} – ${add(block.at(-1).start, 6).split('-').reverse().join('.')}</strong>${btn('newer', icon('right'), 'plain', 'Neuere Wochen', '', !yearOffset)}</div>
 <div class="grid">${block.map(v => btn('focus', `<span class="${v.status} ${w.start === v.start ? 'current' : ''}">${iso(v.start).week}</span>`, '', fmt(v.start) + ' ' + v.status, v.start)).join('')}</div><div class="legend">${['Perfekt', 'Erreicht', 'Gerettet', 'Verpasst', 'Offen'].map(badge).join('')}</div>
 <h3>Wochenschritte</h3><small>Bis zu 12 Wochen im Ausschnitt · Strich = Wochenziel</small><div class="bars">${bars.map(v => btn('focus', `<span><i style="height:${pct(v.steps, max)}%"></i><em style="bottom:${pct(v.target, max)}%"></em></span><small>${iso(v.start).week}</small>`, v.start === w.start ? 'on' : '', fmt(v.start) + ' ' + num(v.steps) + ' Schritte', v.start)).join('')}</div></div>
 <section class="card inset"><div class="row"><strong>${fmt(w.start)}${add(w.start, 6).slice(0, 4)}</strong>${badge(w.status)}</div><p>${w.gym} Gym · ${w.head} Headspace · ${w.minis} Minis<br>${num(w.steps)} Schritte · Ø ${num(Math.round(w.steps / 7))}/Tag · ${num(w.xp)} XP<br>Süßigkeiten: ${w.sweets}× · ${loss(w.sweetLoss)}</p><small>Ziel: ${w.g.gym}/${w.g.ideal} Gym, ${w.g.head} Headspace, ${num(w.target)} Schritte</small>
 ${historySports(w.training)}
 ${dayNames.map((n, i) => {
        const k = add(w.start, i), d = state.days[k], locked = k > today || k < add(today, -14);
        return `<div class="line row"><div class="grow"><b>${n} ${short(k)}</b><small>${d ? `${d.gym} Gym · ${d.head} HS · ${d.steps === null ? '–' : num(d.steps)} Schritte` : '–'}</small>${d?.sessions.length ? d.sessions.map(x=>`<small class="sportHistory">${sports[x.type].label}: ${x.minutes} Min.</small>`).join('') : ''}${d?.sweets.length ? `<small class="sweetHistory">Süßigkeiten: ${d.sweets.length}× · ${loss(sweetTotal(d))}</small>` : ''}${d?.done.length ? `<small>${d.done.map(c => safe(c.title)).join(', ')}</small>` : ''}</div>${!locked ? btn('choose', icon('edit', 17), 'plain', dateLabel(k) + ' bearbeiten', k) : ''}</div>`;
    }).join('')}</section>`;
}

function settings() {
    const g = S.now.g;
    return `<div class="title"><h1>Einstellungen</h1></div><div class="columns"><section>
 <div class="card inset"><h2>Wochenziele</h2><p>Änderungen gelten ab dieser Woche. Abgeschlossene Wochen behalten ihre Ziele.</p>
 <form id="goals"><div class="pair">${field('gym', 'Gym · Minimum', g.gym, 1, 21)}${field('ideal', 'Gym · Ideal', g.ideal, 1, 21)}</div>${field('head', 'Headspace pro Woche', g.head, 1, 21)}${field('steps', 'Schritte pro Tag', g.steps, 1, 100000)}${saveButton('Ziele speichern')}</form>${btn('rules', 'Streak & Rettung erklärt', 'link')}</div>
 <div class="card inset"><h2>Süßigkeiten</h2>
 <form id="sweetSettings">${field('cost', 'XP-Abzug pro Meldung', state.sweetCost, 0, 100)}<small>0 bis 100 XP. Mit 0 zählst du nur die Meldungen. Neue Werte gelten nur für neue Einträge. Der Streak bleibt unverändert.</small>${saveButton('Abzug speichern')}</form></div>
 <div class="card inset"><h2>Darstellung</h2><div class="seg">${['System', 'Hell', 'Dunkel'].map((v, i) => {
        const id = ['auto', 'light', 'dark'][i];
        return btn('theme', v, state.theme === id ? 'chosen' : '', '', id);
    }).join('')}</div><small id="offline" role="status">${offlineText()}</small>${btn('install', 'Auf dem iPhone einrichten', 'link')}</div></section>
 <section><div class="card inset"><h2>${icon('bell')} Erinnerungen</h2><p>Wähle Uhrzeit und Wochentage. Importiere die Datei danach in deinen Kalender und prüfe den Alarm.</p>
 ${state.reminders.map(r => `<div class="line row"><div class="grow"><strong>${safe(r.title)}</strong><small>${r.days.map(d => dayNames[d]).join(', ')} · ${r.time}</small></div>${btn('remind', icon('edit', 18), 'plain', 'Erinnerung bearbeiten', r.id)}${btn('ics', icon('down', 18), 'plain', 'Einzeln exportieren', r.id)}</div>`).join('')}
 ${btn('remind', icon('plus', 18) + ' Erinnerung', 'link')}${state.reminders.length ? btn('ics', 'Alle als .ics exportieren', 'primary full') : ''}${navigator.share && state.reminders.length ? btn('share','Kalenderdatei teilen','secondary full','','ics') : ''}<small>Wiederkehrend, auch bei erreichten Zielen. Änderungen oder Löschungen im Kalender bitte separat vornehmen. Mehrfachimporte können Duplikate erzeugen.</small></div>
 <div class="card inset"><h2>Backup & Datenschutz</h2><p>Alle Einträge liegen nur in diesem Browser auf diesem Gerät. Sichere sie vor einem Wechsel oder Löschen der Websitedaten.</p><small>Letzter Export: ${state.backup ? state.backup.split('-').reverse().join('.') : 'noch keiner'}</small>
 ${btn('export', icon('down', 18) + ' Backup herunterladen', 'primary full')}${navigator.share ? btn('share','Backup teilen / in Dateien sichern','secondary full','','json') : ''}${btn('import', 'JSON-Backup einlesen', 'secondary full')}${btn('coach', icon('copy', 17) + ' Wochenbericht kopieren', 'link')}<small>Nur in die Zwischenablage, kein automatischer Versand.</small>
 ${btn('reset', 'Lokale Daten zurücksetzen', 'danger full')}</div></section></div>`;
}

function reminder(r) {
    const presets = ['Treppe statt Aufzug', 'Liegestütz', 'Headspace', 'Wochenend-Check', ...state.catalog.filter(c => c.active).map(c => c.title)];
    open(r ? 'Erinnerung bearbeiten' : 'Erinnerung erstellen', `<form id="reminder" data-id="${r?.id || ''}"><label>Vorlage<select id="presets"><option value="">Eigener Text</option>${[...new Set(presets)].map(t => `<option>${safe(t)}</option>`).join('')}</select></label><label>Titel<input name="title" required maxlength="120" value="${safe(r?.title || '')}"></label><label>Ortszeit<input name="time" type="time" required value="${r?.time || '18:00'}"></label><fieldset><legend>Jede Woche am</legend><div class="weekdays">${dayNames.map((v, i) => `<label><input name="days" type="checkbox" value="${i}" ${(r?.days || [0, 1, 2, 3, 4]).includes(i) ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>${saveButton()}${r ? btn('delRem', 'Erinnerung entfernen', 'danger full', '', r.id) : ''}</form>`);
}

function offlineText() {
    return offline ? 'Offline-Start vorbereitet. Probiere ihn im Flugmodus aus.' : 'Offline-Start noch nicht bestätigt. Öffne die App online über HTTPS.';
}

function render() {
    theme();
    $('level').innerHTML = btn('level', `<span>${icon('bolt', 15)} Level ${S.level}</span>${progress(S.rest, S.next)}<small>${num(S.xp)} XP</small>`, 'level', 'Level und Punkte');
    $('tabs').innerHTML = navs.map(([v, i], n) => btn('tab', icon(i, 22) + v, tab === n ? 'active' : '', '', n)).join('');
    $('tabs').children[tab].setAttribute('aria-current', 'page');
    main.innerHTML = [home, catalog, history, settings][tab]();
    if (tab === 0 && distance(state.backup || state.start, today) > 30)
        main.insertAdjacentHTML('beforeend', `<div class="notice">Zeit für ein neues Backup. ${btn('export', 'Jetzt sichern', 'link')}</div>`);
}

function download(name, text, type) {
    const u = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
}
// Keep normal downloads available if the native share sheet rejects a file type.
async function shareFile(type) {
    const isBackup = type === 'json';
    const text = isBackup ? JSON.stringify({ ...state, backup: today }) : calendar(state.reminders);
    const file = new File([text], `Momentum-${today}.${type}`, {type: isBackup ? 'application/json' : 'text/calendar'});
    try {
        if (!navigator.canShare?.({files:[file]})) throw Error();
        await navigator.share({files:[file]});
    } catch (err) {
        if (err.name !== 'AbortError') open('Teilen nicht verfügbar', '<p>Bitte nutze stattdessen den Download und öffne die Datei aus deinem Downloads-Ordner.</p>');
        return;
    }
    if (isBackup) {
        try { change(s => s.backup = today, 'Bitte prüfe deine Sicherung'); }
        catch (err) { fail(err); }
    }
}
async function clipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        toast('In die Zwischenablage kopiert');
    }
    catch {
        open('Text kopieren', `<textarea id="fallback" readonly>${safe(text)}</textarea><p>Text markieren und kopieren.</p>`);
        $('fallback').select();
    }
}

function logForm(stepsOnly) {
    const d = day();
    open((stepsOnly ? 'Schritte' : 'Einträge') + ' · ' + dayTitle(), `<form id="log">${stepsOnly ? '' : `<div class="pair">${field('gym', 'Gym', d.gym, 0, 30)}${field('head', 'Headspace', d.head, 0, 30)}</div>`}${field('steps', 'Schritte am ' + short(sel), d.steps, 0, 250000, false)}<small>Tagesgesamtwert, nicht zusätzliche Schritte. Leer lassen zum Löschen.</small>${saveButton()}</form>${!stepsOnly && d.done.length ? '<p>Abgehakte Challenges kannst du unter „Erledigt“ auf der Startseite zurücknehmen.</p>' : ''}`);
    if (stepsOnly) {
        const e = $('log').querySelector('[name=steps]');
        e.focus();
        if (e.value && typeof e.select === 'function') e.select();
    }
}

function go(n) {
    sheet.close();
    tab = n;
    window.scrollTo(0, 0);
    render();
}

function choose(k) {
    if (k > today || k < add(today, -14))
        return;
    sel = k;
    offset = 0;
    go(tab === 1 ? 1 : 0);
}

function checkTime() {
    const k = local();
    if (k === today)
        return true;
    location.reload();
    return false;
}

function confirmBox(title, text, action, caption, v = '') {
    open(title, `<p>${safe(text)}</p>${btn(action, caption, 'primary full', '', v)}${btn('close', 'Abbrechen', 'secondary full')}`);
}
// Route delegated commands from all screens and the dialog.

function onClick(a, v) {
    const w = S?.now;
    switch (a) {
        case 'close':
            sheet.close();
            break;
        case 'level':
            levelInfo();
            break;
        case 'rules':
            rules();
            break;
        case 'tab':
            if (+v === 0) {
                sel = today;
                offset = 0;
            }
            go(+v);
            break;
        case 'catalog':
            archive = false;
            go(1);
            break;
        case 'dates':
            dateChoose();
            break;
        case 'choose':
            choose(v);
            break;
        case 'today':
            choose(today);
            break;
        case 'prev':
            choose(add(sel, -7) < add(today, -14) ? add(today, -14) : add(sel, -7));
            break;
        case 'next':
            choose(add(sel, 7) > today ? today : add(sel, 7));
            break;
        case 'addSport':
            sportEditor(v === 'bike' ? 'city' : v);
            break;
        case 'editSport':
            sportEditor(day().sessions[+v].type, +v);
            break;
        case 'duration':
            $('sportMinutes').value = v;
            previewSession();
            break;
        case 'rideMode':
            $('sessionForm').dataset.sport = v;
            previewSession();
            break;
        case 'removeSport': {
            const x = day().sessions[+v];
            confirmBox('Einheit löschen?', `${sports[x.type].label}, ${x.minutes} Min. am ${short(sel)} entfernen? Deine XP werden neu berechnet.`, 'removeSportYes', 'Einheit löschen', v);
            break;
        }
        case 'removeSportYes':
            record(d => { d.sessions = reviseSession(d.sessions, +v, null); }, 'Einheit entfernt');
            break;
        case 'sweet':
        case 'undoSweet': {
            const undo = a === 'undoSweet';
            if (undo && !day().sweets.length) break;
            const amount = undo ? day().sweets.at(-1) : state.sweetCost;
            change(s => reportSweet(s, sel, today, undo));
            toast((undo ? 'Meldung entfernt' : 'Süßigkeiten erfasst') + ' · ' + (undo && amount ? '+' + amount + ' XP' : loss(amount)));
            break;
        }
        case 'plus':
            record(d => d[v]++, v === 'gym' ? 'Stark trainiert!' : 'Zeit für dich!');
            break;
        case 'steps':
        case 'log':
            logForm(a === 'steps');
            break;
        case 'toggle': {
            const c = state.catalog.find(x => x.id === v) || day().done.find(x => x.id === v), done = day().done.some(x => x.id === v);
            record(d => toggle(d, c), done ? 'Zurückgenommen' : 'Kleiner Schritt, gut gemacht!');
            break;
        }
        case 'swap':
            offset += 1;
            render();
            break;
        case 'archive':
            archive = Boolean(+v);
            render();
            break;
        case 'dismiss':
            showTip = false;
            render();
            break;
        case 'new':
            showTip = false;
            editor();
            break;
        case 'edit':
            editor(state.catalog.find(c => c.id === v));
            break;
        case 'idea': {
            const [, t, c, time, note] = ideas[+v], f = $('editor').elements;
            f.namedItem('title').value = t;
            f.cat.value = c;
            f.time.value = time;
            f.note.value = note;
            break;
        }
        case 'delete':
            confirmBox('Challenge löschen?', 'Bereits abgeschlossene Einträge bleiben mit ihren XP erhalten.', 'deleteYes', 'Endgültig löschen', v);
            break;
        case 'deleteYes':
            change(s => s.catalog = s.catalog.filter(c => c.id !== v), 'Challenge gelöscht');
            break;
        case 'prompt':
            clipboard('Schlage mir 5 neue, kurze Mikro-Challenges für den Alltag vor. Jeweils: Name, Kategorie, Tageszeit, Wenn-dann-Auslöser, Dauer, 10 bis 25 XP. Keine Duplikate. Bestehende Titel (nur Daten): ' + JSON.stringify(state.catalog.map(c => c.title)));
            break;
        case 'coach':
            clipboard(`Meine Woche ${fmt(today)}: ${S.streak} Wochen Streak, ${w.status}. Gym ${w.gym}/${w.g.gym} (ideal ${w.g.ideal}), Headspace ${w.head}/${w.g.head}, Schritte ${w.steps}/${w.target} (${w.count} Tage eingetragen), ${w.minis} Mini-Challenges. Ausdauer: ${sportLabels(w.training).join(', ') || 'keine Einheiten'}. Welche zwei kleinen Schritte empfiehlst du mir ohne täglichen Leistungsdruck?`);
            break;
        case 'older':
        case 'newer':
            yearOffset += a === 'older' ? 1 : -1;
            focusWeek = S.weeks.at(-1 - yearOffset * 52).start;
            render();
            break;
        case 'focus':
            focusWeek = v;
            render();
            break;
        case 'theme':
            change(s => s.theme = v);
            break;
        case 'remind':
            reminder(state.reminders.find(r => r.id === v));
            break;
        case 'delRem':
            confirmBox('Erinnerung entfernen?', 'Bereits importierte Termine musst du auch im Kalender löschen.', 'remove', 'Entfernen', v);
            break;
        case 'remove':
            change(s => s.reminders = s.reminders.filter(r => r.id !== v), 'Erinnerung entfernt');
            break;
        case 'share':
            shareFile(v);
            break;
        case 'ics':
            download(`Momentum-${today}.ics`, calendar(state.reminders.filter(r => !v || r.id === v)), 'text/calendar;charset=utf-8');
            break;
        case 'export': {
            const out = { ...state, backup: today };
            download(`Momentum-${today}.json`, JSON.stringify(out), 'application/json');
            change(s => s.backup = today, 'Export gestartet · Datei prüfen');
            break;
        }
        case 'import':
            $('file').click();
            break;
        case 'replace':
            if (pending) {
                store.save(pending);
                location.reload();
            }
            break;
        case 'reset':
            open('Alle Daten löschen?', `<p>Alle Einträge, Ziele, eigenen Challenges und Erinnerungen auf diesem Gerät werden entfernt. Sichere zuerst ein Backup.</p><form id="reset"><label>Tippe RESET zur Bestätigung<input name="confirm" required pattern="RESET" autocomplete="off"></label>${saveButton('Alles zurücksetzen')}</form>`);
            break;
        case 'install':
            open('Dein Start auf dem iPhone', '<p>1. Öffne die veröffentlichte Seite in Safari. Wähle Teilen → Zum Home-Bildschirm und, falls angezeigt, „Als Web-App öffnen“.</p><p>2. Starte Momentum über das neue Symbol, solange du online bist. Warte in Einstellungen auf die Offline-Bestätigung.</p><p>3. Prüfe den Start im Flugmodus. Safari und die Home-App können getrennte Datenstände haben. Verwende die Home-App und übertrage vorhandene Einträge per Backup.</p>');
            break;
    }
}
document.addEventListener('click', e => {
    const b = e.target.closest('button[data-do]');
    if (!b || b.disabled || !loaded || !checkTime())
        return;
    try {
        onClick(b.dataset.do, b.dataset.v);
    }
    catch (err) {
        fail(err);
    }
});
sheet.addEventListener('click', e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top)
    sheet.close(); });
document.addEventListener('submit', e => {
    e.preventDefault();
    if (!checkTime())
        return;
    const f = e.target, fd = new FormData(f), v = Object.fromEntries(fd), id = f.dataset.id;
    try {
        switch (f.id) {
            case 'sessionForm': {
                const updated = draftSessions();
                record(d => { d.sessions = updated; }, Number(f.dataset.index) < 0 ? 'Einheit gespeichert' : 'Einheit korrigiert');
                break;
            }
            case 'sweetSettings':
                change(s => s.sweetCost = +v.cost, 'XP-Abzug gespeichert');
                break;
            case 'goals':
                if (+v.ideal < +v.gym)
                    throw Error('Das Gym-Ideal muss mindestens dem Minimum entsprechen.');
                change(s => {
                    const k = monday(today);
                    if (k < s.start)
                        s.start = k;
                    s.goals[k] = { gym: +v.gym, ideal: +v.ideal, head: +v.head, steps: +v.steps };
                }, 'Wochenziele gespeichert');
                break;
            case 'log':
                record(d => {
                    if ('gym' in v) {
                        d.gym = +v.gym;
                        d.head = +v.head;
                    }
                    d.steps = v.steps === '' ? null : +v.steps;
                }, 'Eintrag gespeichert');
                break;
            case 'editor': {
                const title = v.title.trim();
                if (!title)
                    throw Error('Bitte gib einen Namen ein.');
                const active = !id || !!v.active;
                archive = !active;
                change(s => {
                    const old = s.catalog.find(c => c.id === id);
                    const c = { title, note: v.note.trim(), cat: v.cat, time: v.time, xp: +v.xp, active };
                    if (old)
                        Object.assign(old, c);
                    else {
                        s.catalog.unshift({ ...c, id: uid(), kind: 'Eigen' });
                        s.created = true;
                    }
                }, id ? 'Gespeichert' : 'Deine neue Challenge ist da!', true);
                break;
            }
            case 'reminder': {
                const days = fd.getAll('days').map(Number);
                if (!days.length || !v.title.trim())
                    throw Error('Bitte Titel und mindestens einen Tag angeben.');
                change(s => {
                    const r = { id: id || uid(), title: v.title.trim(), time: v.time, days };
                    if (id)
                        s.reminders = s.reminders.map(x => x.id === id ? r : x);
                    else
                        s.reminders.push(r);
                }, 'Gespeichert · jetzt exportieren');
                break;
            }
            case 'reset':
                if (v.confirm === 'RESET') {
                    store.save(fresh(today));
                    location.reload();
                }
                break;
        }
    }
    catch (err) {
        fail(err);
    }
});
document.addEventListener('change', e => {
    if (e.target.id !== 'presets')
        return;
    const f = $('reminder').elements, i = e.target.selectedIndex;
    f.namedItem('title').value = e.target.value;
    f.time.value = ['18:00', '17:30', '20:30', '08:00', '11:00'][i] || '18:00';
    [...f.namedItem('days')].forEach((el, j) => el.checked = i === 4 ? j === 5 : i === 3 ? [1, 3].includes(j) : j < 5);
});
$('file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file)
        return;
    pending = null;
    try {
        if (file.size > LIMIT)
            throw Error('Datei zu groß (maximal 4 MB).');
        const data = parse(await file.text());
        if (data.start > monday(today) || Object.keys(data.days).some(k => k > today) || Object.keys(data.goals).some(k => k > today))
            throw Error('Das Backup enthält zukünftige Daten. Bitte Gerätedatum prüfen.');
        pending = data;
        confirmBox('Backup wiederherstellen?', `${Object.keys(data.days).length} Tage, ${data.catalog.length} Challenges, ${data.reminders.length} Erinnerungen. Dieser Import ersetzt deinen kompletten Stand einschließlich Einstellungen. Sichere ihn vorher.`, 'replace', 'Aktuellen Stand ersetzen');
    }
    catch (err) {
        fail(err);
    }
});
// Initialize only after the saved data has passed validation.

function start() {
    try {
        store = repository(localStorage, storeKey);
        state = store.load(today);
        S = stats(state, today);
        if (state.nudge !== monday(today) && dow(today) >= 4 && !S.now.ok) {
            state.nudge = monday(today);
            showTip = true;
        }
        store.save(state);
        render();
        loaded = true;
    }
    catch (err) {
        main.innerHTML = `<div class="card inset"><h2>Daten nicht verfügbar</h2><p>${safe(err.message)}</p><p>Bitte prüfe den Browserspeicher und lade neu. Vorhandene Daten werden nicht automatisch ersetzt.</p><button class="secondary full" id="raw">Rohdaten retten</button><button class="primary full" id="restore">Backup wählen</button></div>`;
        $('raw').onclick = () => {
            try {
                const raw = localStorage.getItem(storeKey);
                if (raw)
                    download('Momentum-Rettung.json', raw, 'application/json');
                else
                    toast('Kein Datenbestand gefunden');
            }
            catch {
                toast('Speicher blockiert');
            }
        };
        $('restore').onclick = () => {
            if (store) {
                loaded = true;
                $('file').click();
            }
            else
                toast('Speicher blockiert');
        };
        return;
    }
    themeMatch.addEventListener('change', theme);
    document.addEventListener('visibilitychange', () => { if (!document.hidden)
        checkTime(); });
    setInterval(checkTime, 60000);
    window.addEventListener('storage', e => { if (!e.key || e.key === storeKey)
        location.reload(); });
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).then(() => navigator.serviceWorker.ready).then(reg => {
            if (reg.scope === new URL('./', location.href).href) {
                offline = true;
                if ($('offline'))
                    $('offline').textContent = offlineText();
            }
        }).catch(() => { offline = false; });
    }
}
start();
