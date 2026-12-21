// Test di livello Borelli — The London Academy
// Flusso: dati all'inizio → blocchi da 5 domande per livello.
// Adattivo: parte dall'A2. Se supera sale (B1, B2, C1, C2) finché non manca un blocco;
// se manca il primo blocco scende all'A1.
// Seconda possibilità: un blocco mancato per una sola risposta riceve altre 3 domande dello stesso livello.
// Il report parte in automatico a fine test verso The London Academy (EmailJS, senza SDK).
// Se il candidato chiude la pagina prima della fine, parte un report "INCOMPLETO".

const CONFIG = {
    serviceId: 'service_j3awk3k',
    templateId: 'template_0gsgg5u',      // EmailJS "Test Borelli - notifica a TLA" (vecchio: template_c3fbcji)
    publicKey: 'gvuXhLBLf6F2vkCxF',
    notifyEmail: 'gastongabrielliotta@gmail.com',
    source: 'Test Borelli',
    startLevel: 'A2',
    perLevel: 5,
    // soglie scelte con 2000 simulazioni per profilo: 3/5 sopravvalutava A1-A2 di un livello in 4 casi su 10
    passMark: { A1: 4, A2: 4, B1: 4, B2: 4, C1: 4, C2: 4 },      // giuste su 5
    extendedMark: { A1: 6, A2: 6, B1: 6, B2: 6, C1: 6, C2: 6 }   // giuste su 8 (seconda possibilità)
};

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';
const MAX_QUESTIONS = 30;

const state = {
    candidate: null,
    startedAt: null,
    finished: false,
    partialSent: false,
    levelIdx: 0,
    direction: 'up',    // 'up' finché supera, 'down' se manca il primo blocco
    block: [],
    reserve: [],
    blockPos: 0,
    extended: false,
    answers: [],
    blockResults: [],   // {level, correct, total, passed}
    selected: null,
    current: null
};

const $ = (id) => document.getElementById(id);

function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $(name + '-screen').classList.add('active');
    window.scrollTo(0, 0);
}

// ---------- Avvio ----------

function handleStart(e) {
    e.preventDefault();
    const name = $('f-name').value.trim();
    const email = $('f-email').value.trim();
    const err = $('form-error');
    err.textContent = '';

    if ($('f-website').value) return; // bot
    if (name.length < 3) { err.textContent = 'Inserisci nome e cognome.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Inserisci un indirizzo email valido.'; return; }
    if (!$('f-privacy').checked) { err.textContent = "Per iniziare serve il consenso all'informativa privacy."; return; }

    state.candidate = {
        name: name.slice(0, 120),
        email: email.slice(0, 160),
        company: $('f-company').value.trim().slice(0, 120),
        phone: $('f-phone').value.trim().slice(0, 40)
    };
    state.startedAt = new Date();
    state.direction = 'up';
    startBlock(LEVELS.indexOf(CONFIG.startLevel));
    showScreen('test');
}

function startBlock(idx) {
    state.levelIdx = idx;
    const level = LEVELS[idx];
    const all = shuffle(QUESTION_BANK[level]).map(q => ({ ...q, level }));
    state.block = all.slice(0, CONFIG.perLevel);
    state.reserve = all.slice(CONFIG.perLevel);
    state.blockPos = 0;
    state.extended = false;
    showQuestion();
}

// ---------- Domande ----------

function showQuestion() {
    const q = state.block[state.blockPos];
    const opts = shuffle(q.options.map((text, i) => ({ text, isCorrect: i === q.correct })));
    state.current = { ...q, shuffled: opts };
    state.selected = null;

    const passage = $('passage');
    passage.textContent = q.passage || '';
    passage.hidden = !q.passage;
    $('question-text').textContent = q.q;
    $('current-level').textContent = q.level;
    $('question-counter').textContent = `Domanda ${state.answers.length + 1}`;
    $('progress-fill').style.width = `${Math.min(95, Math.round(state.answers.length / MAX_QUESTIONS * 100))}%`;

    const box = $('options-container');
    box.innerHTML = '';
    opts.forEach((o, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'option';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', 'false');
        b.textContent = o.text;
        b.addEventListener('click', () => selectOption(i));
        box.appendChild(b);
    });
    $('next-btn').disabled = true;
}

function selectOption(i) {
    state.selected = i;
    document.querySelectorAll('.option').forEach((el, j) => {
        el.classList.toggle('selected', j === i);
        el.setAttribute('aria-checked', j === i ? 'true' : 'false');
    });
    $('next-btn').disabled = false;
}

function nextQuestion() {
    if (state.selected === null || state.finished) return;
    const q = state.current;
    const chosen = q.shuffled[state.selected];
    state.selected = null;
    state.answers.push({
        level: q.level,
        question: q.q,
        reading: !!q.passage,
        chosen: chosen.text,
        correctText: q.options[q.correct],
        isCorrect: chosen.isCorrect,
        topic: q.topic,
        why: q.why
    });
    state.blockPos++;

    if (state.blockPos < state.block.length) {
        showQuestion();
        return;
    }

    // fine blocco
    const level = LEVELS[state.levelIdx];
    const correct = state.answers.filter(a => a.level === level && a.isCorrect).length;

    if (!state.extended && correct === CONFIG.passMark[level] - 1 && state.reserve.length >= 3) {
        state.extended = true;
        state.block = state.block.concat(state.reserve.slice(0, 3));
        showQuestion();
        return;
    }

    const passed = correct >= (state.extended ? CONFIG.extendedMark[level] : CONFIG.passMark[level]);
    state.blockResults.push({ level, correct, total: state.block.length, passed });

    const isFirstBlock = state.blockResults.length === 1;
    if (state.direction === 'up') {
        if (passed && state.levelIdx < LEVELS.length - 1) return startBlock(state.levelIdx + 1);
        if (!passed && isFirstBlock && state.levelIdx > 0) {
            state.direction = 'down';
            return startBlock(state.levelIdx - 1);
        }
    } else if (!passed && state.levelIdx > 0) {
        return startBlock(state.levelIdx - 1);
    }
    finishTest();
}

// ---------- Risultato ----------

function finalLevel() {
    const passed = state.blockResults.filter(b => b.passed).map(b => LEVELS.indexOf(b.level));
    return passed.length ? LEVELS[Math.max(...passed)] : 'Pre-A1';
}

function finishTest() {
    state.finished = true;
    const level = finalLevel();
    const info = LEVEL_INFO[level];
    $('final-level').textContent = level;
    $('final-name').textContent = info.name;
    $('final-text').textContent = info.text;
    $('progress-fill').style.width = '100%';
    showScreen('result');
    sendReport(false);
}

// ---------- Report email ----------

function minutesSince(d) {
    return Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
}

function weakTopics() {
    const count = {};
    state.answers.filter(a => !a.isCorrect).forEach(a => { count[a.topic] = (count[a.topic] || 0) + 1; });
    return Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, n]) => n > 1 ? `${t} (${n})` : t);
}

function buildReportHtml(partial, level) {
    const c = state.candidate;
    const info = LEVEL_INFO[level];
    const total = state.answers.length;
    const right = state.answers.filter(a => a.isCorrect).length;
    const pct = total ? Math.round(right / total * 100) : 0;
    const date = new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' });
    const duration = minutesSince(state.startedAt);
    const NAVY = '#1b1f53', RED = '#ab2123', GREEN = '#15803d', MUTED = '#6b7280', LINE = '#e5e7eb';
    const font = "font-family:Arial,Helvetica,sans-serif;";

    const row = (label, value) =>
        `<tr><td style="${font}font-size:13px;color:${MUTED};padding:5px 12px 5px 0;width:90px;vertical-align:top">${label}</td>` +
        `<td style="${font}font-size:14px;color:#111827;padding:5px 0">${value}</td></tr>`;

    const telHref = c.phone ? c.phone.replace(/[^\d+]/g, '') : '';
    const contact =
        row('Nome', `<b>${esc(c.name)}</b>`) +
        row('Email', `<a href="mailto:${esc(c.email)}" style="color:${NAVY}">${esc(c.email)}</a>`) +
        row('Telefono', c.phone ? `<a href="tel:${esc(telHref)}" style="color:${NAVY}">${esc(c.phone)}</a>` : '<span style="color:#9ca3af">non indicato</span>') +
        row('Azienda', c.company ? esc(c.company) : '<span style="color:#9ca3af">non indicata</span>');

    const ordered = state.blockResults.slice().sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
    const blocks = ordered.map(b => {
        const w = Math.round(b.correct / b.total * 100);
        const col = b.passed ? GREEN : RED;
        return `<tr>
<td style="${font}font-size:14px;font-weight:bold;color:${NAVY};padding:6px 10px 6px 0;width:34px">${b.level}</td>
<td style="padding:6px 10px 6px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>
<td width="${w}%" style="background:${col};height:10px;font-size:0;line-height:0">&nbsp;</td><td style="background:${LINE};height:10px;font-size:0;line-height:0">&nbsp;</td>
</tr></table></td>
<td style="${font}font-size:13px;color:#111827;padding:6px 8px 6px 0;white-space:nowrap;width:40px">${b.correct}/${b.total}</td>
<td style="${font}font-size:12px;color:${col};padding:6px 0;white-space:nowrap;width:86px">${b.passed ? '✔ superato' : '✘ non superato'}</td></tr>`;
    }).join('');

    const wrong = state.answers.filter(a => !a.isCorrect);
    const errors = wrong.map(a => `<tr><td style="padding:10px 0;border-top:1px solid ${LINE}">
<div style="${font}font-size:12px;color:${MUTED};margin-bottom:3px">${a.level} · ${esc(a.topic)}${a.reading ? ' · lettura' : ''}</div>
<div style="${font}font-size:14px;color:#111827;margin-bottom:4px">${esc(a.question)}</div>
<div style="${font}font-size:13px"><span style="color:${RED}">✘ ${esc(a.chosen)}</span> &nbsp; <span style="color:${GREEN}">✔ ${esc(a.correctText)}</span></div>
</td></tr>`).join('');

    const weak = weakTopics();
    const headline = partial
        ? `<div style="${font}font-size:12px;font-weight:bold;letter-spacing:1px;color:#b45309">TEST NON COMPLETATO</div>
<div style="${font}font-size:22px;font-weight:bold;color:${NAVY};margin-top:4px">Interrotto ${total ? `dopo ${total} domand${total === 1 ? 'a' : 'e'}` : 'prima della prima risposta'}</div>
<div style="${font}font-size:14px;color:${MUTED};margin-top:6px">Ha lasciato i dati ma non ha finito: vale la pena ricontattarlo.</div>`
        : `<div style="${font}font-size:12px;font-weight:bold;letter-spacing:1px;color:${RED}">LIVELLO STIMATO</div>
<div style="${font}font-size:40px;font-weight:bold;color:${NAVY};line-height:1.1;margin-top:4px">${esc(level)} <span style="font-size:20px;font-weight:normal">· ${esc(info.name)}</span></div>
<div style="${font}font-size:14px;color:${MUTED};margin-top:6px">${right} risposte giuste su ${total} (${pct}%) · ${duration} min</div>`;

    const section = (title, inner) => `<tr><td style="padding:22px 28px 0">
<div style="${font}font-size:12px;font-weight:bold;letter-spacing:1px;color:${MUTED};text-transform:uppercase;margin-bottom:8px">${title}</div>${inner}</td></tr>`;

    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;border-collapse:collapse"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-collapse:collapse;border-radius:8px;overflow:hidden">
<tr><td style="background:${NAVY};padding:14px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
  <td style="${font}font-size:13px;font-weight:bold;color:#ffffff;letter-spacing:1px">TEST DI LIVELLO BORELLI</td>
  <td align="right" style="${font}font-size:12px;color:#c7cbe6">${esc(date)}</td></tr></table>
</td></tr>
<tr><td style="padding:24px 28px 4px;border-bottom:1px solid ${LINE}">${headline}<div style="height:18px"></div></td></tr>
${section('Candidato', `<table role="presentation" cellpadding="0" cellspacing="0">${contact}</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:12px"><tr><td style="background:${RED};border-radius:6px">
<a href="mailto:${esc(c.email)}?subject=${encodeURIComponent('Il tuo test di inglese')}" style="${font}display:inline-block;padding:10px 18px;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">Scrivi al candidato</a></td></tr></table>`)}
${blocks ? section('Risultati per livello', `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${blocks}</table>`) : ''}
${weak.length ? section('Da rinforzare', `<div style="${font}font-size:14px;color:#111827;line-height:1.6">${weak.map(esc).join(' · ')}</div>`) : ''}
${section(`Errori (${wrong.length})`, wrong.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${errors}</table>` : `<div style="${font}font-size:14px;color:#111827">Nessun errore.</div>`)}
<tr><td style="padding:22px 28px 0"><div style="${font}font-size:13px;color:#4b3a12;background:#fff8eb;border-left:4px solid #d97706;padding:10px 14px;line-height:1.5"><b>Livello indicativo, non certificato.</b> Il test valuta grammatica, lessico e comprensione scritta; parlato e ascolto non sono verificati. Al candidato è stato detto di aspettarsi un breve colloquio orale di conferma.</div></td></tr>
<tr><td style="padding:24px 28px 22px"><div style="${font}font-size:11px;color:#9ca3af;border-top:1px solid ${LINE};padding-top:12px">Inviato automaticamente dal test di livello Borelli · The London Academy</div></td></tr>
</table></td></tr></table>`;
}

function buildParams(partial) {
    const c = state.candidate;
    const level = partial ? 'INCOMPLETO' : finalLevel();
    const info = LEVEL_INFO[level];
    const total = state.answers.length;
    const right = state.answers.filter(a => a.isCorrect).length;
    const subject = partial
        ? `[Test Borelli] INCOMPLETO — ${c.name}`
        : `[Test Borelli] ${c.name} — ${level} ${info.name}`;
    const html = buildReportHtml(partial, level);

    return {
        // template dedicato: Subject {{subject}}, contenuto {{{report_html}}}, To {{to_email}}, Reply-To {{reply_to}}
        subject,
        report_html: html,
        to_email: CONFIG.notifyEmail,
        reply_to: c.email,
        candidate_name: c.name,
        candidate_email: c.email,
        candidate_company: c.company || '—',
        candidate_phone: c.phone || '—',
        level,
        level_name: info ? info.name : 'Test interrotto',

        // vecchio template (template_c3fbcji): finché non si passa a quello dedicato
        to_name: `[Test Borelli] ${c.name}`,
        user_level: partial ? 'TEST INCOMPLETO' : `${level} - ${info.name}`,
        level_description: `Email: ${c.email} · Tel: ${c.phone || '—'} · Azienda: ${c.company || '—'}`,
        total_questions: total,
        correct_answers: right,
        accuracy: total ? Math.round(right / total * 100) : 0,
        wrong_answers: state.answers.filter(a => !a.isCorrect).map(a => `[${a.level}] ${a.question} → ${a.chosen} (giusta: ${a.correctText})`).join('\n') || 'Nessun errore',
        suggestions: weakTopics().join(', '),
        test_date: new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' })
    };
}

function payload(partial) {
    return JSON.stringify({
        service_id: CONFIG.serviceId,
        template_id: CONFIG.templateId,
        user_id: CONFIG.publicKey,
        template_params: buildParams(partial)
    });
}

async function sendReport(partial) {
    const status = $('send-status');
    const body = payload(partial);
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const res = await fetch(EMAILJS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body,
                keepalive: body.length < 60000
            });
            if (res.ok) {
                if (status) status.textContent = '';
                return true;
            }
            console.error('EmailJS', res.status, await res.text());
        } catch (e) {
            console.error('EmailJS', e);
        }
        await new Promise(r => setTimeout(r, attempt * 1500));
    }
    if (status && !partial) {
        status.textContent = "Non siamo riusciti a inviare il risultato. Fai uno screenshot di questa pagina e mandalo a The London Academy.";
    }
    return false;
}

// Abbandono: un solo invio "INCOMPLETO" se ha iniziato il test e non l'ha finito
function handleLeave() {
    if (!state.candidate || state.finished || state.partialSent) return;
    state.partialSent = true;
    const body = payload(true);
    try {
        fetch(EMAILJS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: body.length < 60000 });
    } catch (e) { /* niente da fare */ }
}

function warnBeforeLeave(e) {
    if (state.candidate && !state.finished) {
        e.preventDefault();
        e.returnValue = '';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    $('start-form').addEventListener('submit', handleStart);
    $('next-btn').addEventListener('click', nextQuestion);
    window.addEventListener('beforeunload', warnBeforeLeave);
    window.addEventListener('pagehide', handleLeave);
});
