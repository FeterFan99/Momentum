import { add, dow, local, pad } from './core.js';
const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

function escapeText(t) { return t.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[;,]/g, '\\$&'); }

function fold(line) {
    let width = 0, out = '';
    const enc = new TextEncoder();
    for (const char of line) {
        const n = enc.encode(char).length;
        if (width + n > 75) {
            out += '\r\n ';
            width = 1;
        }
        out += char;
        width += n;
    }
    return out;
}

export function calendar(rs, now = new Date()) {
    const stamp = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Momentum//Wochenziele 1.0//DE', 'CALSCALE:GREGORIAN'];
    for (const r of rs) {
        let k = local(now);
        if (r.time <= pad(now.getHours()) + ':' + pad(now.getMinutes()))
            k = add(k, 1);
        const indices = [...new Set(r.days)].filter(n => Number.isInteger(n) && n >= 0 && n < 7).sort();
        if (!indices.length)
            throw Error('Bitte Tage auswählen.');
        while (!indices.includes(dow(k)))
            k = add(k, 1);
        const title = escapeText(r.title);
        lines.push('BEGIN:VEVENT', `UID:${r.id}@momentum.local`, `DTSTAMP:${stamp}`, `DTSTART:${k.replaceAll('-', '')}T${r.time.replace(':', '')}00`, 'DURATION:PT5M', `RRULE:FREQ=WEEKLY;BYDAY=${indices.map(i => days[i]).join(',')};WKST=MO`, 'SUMMARY:' + title, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
    }
    return lines.concat('END:VCALENDAR').map(fold).join('\r\n') + '\r\n';
}
