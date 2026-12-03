import { questions, chapters, steps } from '../data/questions.js';
import { t } from '../config.js';
import { state, persist } from '../state.js';
import { esc, kinetic } from '../util.js';
import { icon } from '../icons.js';
import { emoji } from '../emoji.js';

const el = {
    screen: document.getElementById('questions-screen'),
    progressFill: document.getElementById('progress-fill'),
    progressText: document.getElementById('progress-text'),
    container: document.getElementById('question-container'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn')
};

let onMood = () => {};
export const setMoodHandler = (fn) => { onMood = fn; };

const currentStep = () => steps[state.step];
const currentQ = () => {
    const s = currentStep();
    return s.kind === 'question' ? questions[s.qi] : null;
};

function isAnswered(q) {
    const a = state.answers[q.id];
    if (a === null) return true; // skipped
    if (q.type === 'multi') return Array.isArray(a) && a.length > 0;
    if (q.type === 'text') return typeof a === 'string' && a.trim().length > 0;
    return a !== undefined;
}

function showValidationError() {
    const card = el.container.querySelector('.q-card');
    card.classList.remove('shake');
    void card.offsetWidth; // restart the animation
    card.classList.add('shake');
    if (!card.querySelector('.validation-error')) {
        const msg = document.createElement('div');
        msg.className = 'validation-error';
        msg.textContent = 'Answer this one first, or skip it.';
        card.appendChild(msg);
    }
}

const clearValidationError = () => el.container.querySelector('.validation-error')?.remove();

function updateChrome() {
    const s = currentStep();
    const qNum = s.kind === 'question' ? s.qi + 1 : (steps.slice(state.step).find(x => x.kind === 'question').qi);
    const pct = (qNum / questions.length) * 100;
    el.progressFill.style.width = `${pct}%`;
    el.progressText.textContent = `${qNum}/${questions.length}`;
    el.prevBtn.disabled = state.step === 0;

    const last = state.step === steps.length - 1;
    el.nextBtn.textContent = s.kind === 'chapter' ? "Let's go" : last ? 'Wrap my year' : 'Next';

    const chapter = s.kind === 'chapter' ? s.chapter : questions[s.qi].chapter;
    el.screen.dataset.mood = chapters[chapter].mood;
    onMood(chapters[chapter].mood, chapter === 'moments' ? 0.6 : 1);
}

function optionHTML(q, o, i, selected) {
    return `<button class="opt ${selected ? 'selected' : ''} ${o.wide ? 'wide' : ''}" data-value="${i}" style="--i:${i}">
        ${o.emoji ? `<span class="opt-icon">${emoji(o.emoji, { size: 30 })}</span>` : ''}
        <span class="opt-label">${esc(t(q.grid && o.short ? o.short : o.label))}${o.tag ? ` <em>${esc(o.tag)}</em>` : ''}</span>
        ${q.type === 'multi' ? '<span class="opt-check" aria-hidden="true"></span>' : ''}
    </button>`;
}

function inputHTML(q) {
    const a = state.answers[q.id];
    if (q.type === 'single' || q.type === 'multi') {
        const picked = q.type === 'multi' ? (Array.isArray(a) ? a : []) : [a];
        return `<div class="opts ${q.grid ? 'grid' : ''}" role="${q.type === 'multi' ? 'group' : 'radiogroup'}">
            ${q.options.map((o, i) => optionHTML(q, o, i, picked.includes(i))).join('')}
        </div>`;
    }
    if (q.type === 'scale') {
        const v = typeof a === 'number' ? a : Math.round((q.min + q.max) / 2 / q.step) * q.step;
        return `<div class="scale">
            <div class="scale-value"><span id="scale-value">${v}</span>${q.suffix || ''}</div>
            <input type="range" class="scale-input" id="scale-input" min="${q.min}" max="${q.max}" step="${q.step}" value="${v}"
                   style="--p:${((v - q.min) / (q.max - q.min)) * 100}%" aria-label="${esc(t(q.question))}">
            <div class="scale-labels"><span>${esc(q.labels[0])}</span><span>${esc(q.labels[1])}</span></div>
        </div>`;
    }
    if (q.type === 'text') {
        const v = typeof a === 'string' ? a : '';
        const field = q.multiline
            ? `<textarea id="text-input" class="text-input letter-input" maxlength="${q.maxLength}" rows="3" placeholder="${esc(t(q.placeholder))}">${esc(v)}</textarea>`
            : `<input id="text-input" class="text-input" maxlength="${q.maxLength}" placeholder="${esc(t(q.placeholder))}" value="${esc(v)}" autocomplete="off">`;
        return `<div class="text-wrap ${q.multiline ? 'is-letter' : ''}">
            ${q.prefix ? `<div class="letter-prefix">${esc(t(q.prefix))}</div>` : ''}
            ${field}
            <div class="text-count"><span id="text-count">${v.length}</span>/${q.maxLength}</div>
            <div class="chips">${(q.chips || []).map(c => `<button class="chip" data-chip="${esc(t(c))}">${esc(t(c))}</button>`).join('')}</div>
        </div>`;
    }
    return '';
}

function renderChapter(s) {
    const c = chapters[s.chapter];
    el.container.innerHTML = `
        <div class="q-card chapter-card">
            <div class="chapter-num">Chapter <b>0${c.n}</b> / 03</div>
            <h2 class="chapter-title">${kinetic(t(c.title))}</h2>
            <p class="chapter-intro">${esc(t(c.intro))}</p>
        </div>`;
}

function renderQuestionCard(q) {
    const qNum = questions.indexOf(q) + 1;
    el.container.innerHTML = `
        <div class="q-card ${q.quiet ? 'quiet' : ''}">
            <div class="q-number">Question ${qNum}</div>
            <h2 class="q-text">${kinetic(t(q.question))}</h2>
            ${q.hint ? `<p class="q-hint">${esc(t(q.hint))}</p>` : ''}
            ${inputHTML(q)}
            ${q.skippable ? `<button class="skip-btn ${state.answers[q.id] === null ? 'active' : ''}" id="skip-btn">Skip this one ${icon('arrow-right', { size: 15 })}</button>` : ''}
        </div>`;
    bindInputs(q);
}

function bindInputs(q) {
    const root = el.container;
    const skipBtn = root.querySelector('#skip-btn');
    const markAnswered = () => { skipBtn?.classList.remove('active'); clearValidationError(); persist(); };

    if (q.type === 'single') {
        root.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => {
            root.querySelectorAll('.opt').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            state.answers[q.id] = Number(btn.dataset.value);
            markAnswered();
        }));
    }

    if (q.type === 'multi') {
        root.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => {
            const i = Number(btn.dataset.value);
            let list = Array.isArray(state.answers[q.id]) ? state.answers[q.id] : [];
            if (list.includes(i)) {
                list = list.filter(x => x !== i);
            } else if (q.options[i].exclusive) {
                list = [i]; // "None" / "All of dem" style options clear the rest
            } else {
                list = list.filter(x => !q.options[x].exclusive);
                if (q.maxPicks && list.length >= q.maxPicks) list.shift(); // drop oldest pick
                list.push(i);
            }
            state.answers[q.id] = list;
            root.querySelectorAll('.opt').forEach(b => b.classList.toggle('selected', list.includes(Number(b.dataset.value))));
            markAnswered();
        }));
    }

    if (q.type === 'scale') {
        const input = root.querySelector('#scale-input');
        const out = root.querySelector('#scale-value');
        if (typeof state.answers[q.id] !== 'number') {
            state.answers[q.id] = Number(input.value);
            persist();
        }
        input.addEventListener('input', () => {
            out.textContent = input.value;
            input.style.setProperty('--p', `${((input.value - q.min) / (q.max - q.min)) * 100}%`);
            state.answers[q.id] = Number(input.value);
            out.parentElement.classList.remove('bump');
            void out.offsetWidth;
            out.parentElement.classList.add('bump');
            markAnswered();
        });
    }

    if (q.type === 'text') {
        const input = root.querySelector('#text-input');
        const count = root.querySelector('#text-count');
        const set = (v) => {
            state.answers[q.id] = v;
            count.textContent = v.length;
            markAnswered();
        };
        input.addEventListener('input', () => set(input.value));
        root.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () => {
            input.value = chip.dataset.chip.slice(0, q.maxLength);
            set(input.value);
            input.focus();
        }));
    }

    skipBtn?.addEventListener('click', () => {
        state.answers[q.id] = null;
        persist();
        goNext(true);
    });
}

export function renderStep() {
    state.step = Math.max(0, Math.min(state.step, steps.length - 1));
    const s = currentStep();
    if (s.kind === 'chapter') renderChapter(s);
    else renderQuestionCard(questions[s.qi]);
    updateChrome();
}

let onFinish = () => {};
export const setFinishHandler = (fn) => { onFinish = fn; };

export function goNext(fromSkip = false) {
    const q = currentQ();
    if (q && !fromSkip) {
        // An empty optional text box counts as a skip.
        if (q.type === 'text' && q.skippable && !(state.answers[q.id] || '').trim()) {
            state.answers[q.id] = null;
        }
        if (!isAnswered(q)) { showValidationError(); return; }
    }
    if (state.step < steps.length - 1) {
        state.step++;
        persist();
        renderStep();
    } else {
        onFinish();
    }
}

export function goPrev() {
    if (state.step > 0) {
        state.step--;
        persist();
        renderStep();
    }
}

// Typing in a text box shouldn't trigger arrow/enter navigation.
export const isTyping = () => ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
    && document.activeElement.type !== 'range';
