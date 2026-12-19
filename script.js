// Test di livello Borelli — The London Academy
// Flusso: dati all'inizio → blocchi da 5 domande per livello (A1→C2) → stop al primo blocco non superato.
// Il report parte in automatico a fine test verso The London Academy (EmailJS, senza SDK).
// Se il candidato chiude la pagina a metà, parte un report "INCOMPLETO".

const CONFIG = {
    serviceId: 'service_j3awk3k',
    templateId: 'template_c3fbcji',      // sostituire con il template dedicato "Test Borelli" quando è pronto
    publicKey: 'gvuXhLBLf6F2vkCxF',
    notifyEmail: 'gastongabrielliotta@gmail.com',
    source: 'Test Borelli',
    perLevel: 5,
    passMark: { A1: 3, A2: 3, B1: 3, B2: 4, C1: 4, C2: 4 }, // risposte giuste su 5 per superare il blocco
    // seconda possibilità: se il blocco è mancato per una sola risposta, altre 3 domande dello stesso livello
    extendedMark: { A1: 5, A2: 5, B1: 5, B2: 6, C1: 6, C2: 6 } // risposte giuste su 8
};

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';

const state = {
    candidate: null,
    startedAt: null,
    finished: false,
    partialSent: false,
    levelIdx: 0,
    block: [],          // domande del blocco corrente
    blockPos: 0,
    extended: false,    // seconda possibilità già data per questo livello
    answers: [],        // tutte le risposte date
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
        name,
        email,
        company: $('f-company').value.trim(),
        phone: $('f-phone').value.trim()
    };
    state.startedAt = new Date();
    startBlock(0);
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
    // mescolo le opzioni ma ricordo qual è la giusta
    const opts = shuffle(q.options.map((text, i) => ({ text, isCorrect: i === q.correct })));
    state.current = { ...q, shuffled: opts };
    state.selected = null;

    const passage = $('passage');
    passage.textContent = q.passage || '';
    passage.hidden = !q.passage;
    $('question-text').textContent = q.q;
    $('current-level').textContent = q.level;
    $('question-counter').textContent = `Domanda ${state.answers.length + 1}`;
    const maxQ = LEVELS.length * CONFIG.perLevel;
    const done = state.levelIdx * CONFIG.perLevel + Math.min(state.blockPos, CONFIG.perLevel - 1);
    $('progress-fill').style.width = `${Math.round(done / maxQ * 100)}%`;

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
    if (state.selected === null) return;
    const q = state.current;
    const chosen = q.shuffled[state.selected];
    state.answers.push({
        level: q.level,
        question: q.passage ? `[Lettura] ${q.q}` : q.q,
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

    if (!state.extended && correct === CONFIG.passMark[level] - 1 && state.reserve.length) {
        state.extended = true;
        state.block = state.block.concat(state.reserve.slice(0, 3));
        showQuestion();
        return;
    }

    const passed = correct >= (state.extended ? CONFIG.extendedMark[level] : CONFIG.passMark[level]);
    state.blockResults.push({ level, correct, total: state.block.length, passed });

    if (passed && state.levelIdx < LEVELS.length - 1) {
        startBlock(state.levelIdx + 1);
    } else {
        finishTest();
    }
}

// ---------- Risultato ----------

function finalLevel() {
    const passed = state.blockResults.filter(b => b.passed);
    return passed.length ? passed[passed.length - 1].level : 'Pre-A1';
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

function minutesSince(d) {
    return Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
}

function buildParams(partial) {
    const c = state.candidate;
    const level = partial ? 'INCOMPLETO' : finalLevel();
    const info = LEVEL_INFO[level];
    const total = state.answers.length;
    const right = state.answers.filter(a => a.isCorrect).length;
    const accuracy = total ? Math.round(right / total * 100) : 0;
    const date = new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
    const duration = minutesSince(state.startedAt);
    const tag = `[${CONFIG.source}]`;
    const subject = partial
        ? `${tag} TEST INCOMPLETO — ${c.name}`
        : `${tag} ${c.name} — livello ${level}`;

    const blocksTxt = state.blockResults.map(b => `${b.level}: ${b.correct}/${b.total} ${b.passed ? '✔ superato' : '✘ non superato'}`).join('\n')
        || 'Nessun blocco completato';
    const wrong = state.answers.filter(a => !a.isCorrect);
    const wrongTxt = wrong.length
        ? wrong.map((a, i) => `${i + 1}. [${a.level}] ${a.question}\n   Risposta data: ${a.chosen}\n   Corretta: ${a.correctText}\n   (${a.topic}) ${a.why}`).join('\n\n')
        : 'Nessun errore.';
    const candidateTxt = [
        `Nome: ${c.name}`,
        `Email: ${c.email}`,
        `Azienda: ${c.company || '—'}`,
        `Telefono: ${c.phone || '—'}`
    ].join('\n');

    const blocksHtml = state.blockResults.map(b =>
        `<tr><td style="padding:4px 12px 4px 0"><b>${b.level}</b></td><td style="padding:4px 12px 4px 0">${b.correct}/${b.total}</td><td style="color:${b.passed ? '#15803d' : '#b91c1c'}">${b.passed ? 'superato' : 'non superato'}</td></tr>`
    ).join('');
    const wrongHtml = wrong.length
        ? '<ol style="padding-left:18px">' + wrong.map(a =>
            `<li style="margin-bottom:10px"><b>[${esc(a.level)}]</b> ${esc(a.question)}<br>Risposta data: <span style="color:#b91c1c">${esc(a.chosen)}</span> · Corretta: <span style="color:#15803d">${esc(a.correctText)}</span><br><small>${esc(a.topic)} — ${esc(a.why)}</small></li>`
        ).join('') + '</ol>'
        : '<p>Nessun errore.</p>';

    const reportHtml = `
<div style="font-family:Arial,sans-serif;font-size:14px;color:#1e2328;max-width:640px">
  <p style="background:#fff7ed;border-left:4px solid #f97316;padding:8px 12px;margin:0 0 16px"><b>Arriva dal ${esc(CONFIG.source)}</b> (link dato al partner Borelli)</p>
  <h2 style="margin:0 0 4px">${partial ? 'Test NON completato' : `Livello ${esc(level)} — ${esc(info.name)}`}</h2>
  <p style="margin:0 0 16px;color:#6b7280">${esc(date)} · durata ~${duration} min · ${total} risposte, ${right} giuste (${accuracy}%)</p>
  <h3 style="margin:16px 0 6px">Candidato</h3>
  <p style="margin:0">${esc(c.name)}<br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br>Azienda: ${esc(c.company || '—')}<br>Telefono: ${esc(c.phone || '—')}</p>
  <h3 style="margin:16px 0 6px">Risultati per livello</h3>
  <table style="border-collapse:collapse">${blocksHtml || '<tr><td>Nessun blocco completato</td></tr>'}</table>
  <h3 style="margin:16px 0 6px">Errori</h3>
  ${wrongHtml}
</div>`;

    return {
        // campi per il template dedicato "Test Borelli"
        subject,
        source: CONFIG.source,
        candidate_name: c.name,
        candidate_email: c.email,
        candidate_company: c.company || '—',
        candidate_phone: c.phone || '—',
        level,
        level_name: info ? info.name : 'Test interrotto',
        report_html: reportHtml,
        reply_to: c.email,

        // campi compatibili con il vecchio template (template_c3fbcji)
        to_email: CONFIG.notifyEmail,
        to_name: `${tag} ${c.name}`,
        user_level: partial ? 'TEST INCOMPLETO' : `${level} - ${info.name}`,
        level_description: `${tag} Candidato:\n${candidateTxt}`,
        total_questions: total,
        correct_answers: right,
        accuracy,
        wrong_answers: `RISULTATI PER LIVELLO\n${blocksTxt}\n\nERRORI\n${wrongTxt}`,
        suggestions: `Fonte: ${CONFIG.source} · durata ~${duration} min`,
        test_date: date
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

// Abbandono a metà: un solo invio "INCOMPLETO", solo se ha risposto ad almeno una domanda
function handleLeave() {
    if (!state.candidate || state.finished || state.partialSent || state.answers.length === 0) return;
    state.partialSent = true;
    const body = payload(true);
    try {
        fetch(EMAILJS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true });
    } catch (e) { /* niente da fare */ }
}

// Avviso prima di chiudere durante il test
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
