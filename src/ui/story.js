// The results as full-screen pages you swipe down through (after Wrapped 2026).
// Each page is one idea with its own accent colour, background mood, optional
// real photo, and a short timeline: small line, then the wide headline sharpens
// in, then the detail. When a page finishes, Next and Share fade in.
import { byId } from '../data/questions.js';
import { YEAR, NEXT_YEAR } from '../config.js';
import { state, persist } from '../state.js';
import { computeBalance, getTitle } from '../scoring.js';
import { esc, countUp } from '../util.js';
import { emoji } from '../emoji.js';
import { icon } from '../icons.js';
import { matchFriend } from '../twin.js';
import { moods } from '../holo.js';

const el = {
    pager: document.getElementById('pager'),
    progress: document.getElementById('page-progress'),
    bottom: document.getElementById('sp-bottom')
};

let pages = [];
let current = -1;
let doneTimer = null;
let countTimers = [];
let observer = null;
let onPage = () => {};
export const setPageHandler = (fn) => { onPage = fn; };

// ---------- answers ----------
const A = () => state.answers;
const isSet = (v) => v !== undefined && v !== null;
const single = (id) => (isSet(A()[id]) ? byId[id].options[A()[id]] : null);
const multi = (id) => (Array.isArray(A()[id]) ? A()[id].map(i => byId[id].options[i]).filter(Boolean) : []);
// 'survive' became multi-select; older saves hold a single index.
const survived = () => {
    const v = A().survive;
    const list = Array.isArray(v) ? v : (Number.isInteger(v) ? [v] : []);
    return list.map(i => byId.survive.options[i]).filter(Boolean);
};
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const listJoin = (items) => items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

// ---------- building blocks (at = ms into the page's timeline) ----------
const small = (t, at = 200) => `<p class="pg-small fx-in" style="--at:${at}ms">${t}</p>`;
const head = (t, at = 500, cls = '') => `<h2 class="pg-head fx-head ${cls}" style="--at:${at}ms">${t}</h2>`;
const body = (t, at = 1300) => `<p class="pg-text fx-in" style="--at:${at}ms">${t}</p>`;
const hl = (t) => `<b>${esc(t)}</b>`;
const num = (n, at = 600, suffix = '') => `<div class="pg-num fx-head" style="--at:${at}ms"><span class="count" data-count="${n}" data-suffix="${suffix}" data-at="${at}">${n}${suffix}</span></div>`;
const obj = (slug, at = 300, size = 'lg') => `<div class="pg-obj fx-pop obj-${size}" style="--at:${at}ms">${emoji(slug, { size: 200 })}</div>`;

function page(p) {
    return { photo: null, align: 'center', dur: 3600, ...p };
}

// ---------- pages ----------
function pIntro() {
    const name = state.name ? `, ${esc(state.name)}` : '';
    return page({
        mood: 'lime', dur: 2600,
        html: head(`Hold body${name}.`, 200, 'xl') + body(`Your ${YEAR} has landed. All of it.`, 1200)
    });
}

function pBeginning() {
    return page({
        mood: 'coral', photo: 'lagos-sunrise', align: 'bottom', dur: 3000,
        html: small("Let's start at the very beginning", 300) + head('1 January', 900, 'xl') + head('00:00', 1500, 'xl')
    });
}

function pNepa() {
    const n = A().nepa;
    if (!isSet(n)) return null;
    if (n === 0) return page({ mood: 'gold', photo: 'candle-dark', html: head('NEPA never took light? Not once?', 300) + body("Which country do you live in? We're coming.", 1300) });
    return page({
        mood: 'gold', photo: 'candle-dark', dur: 4000,
        html: small('Light don go again...', 200) + num(n, 700, '+') + head('times NEPA took light', 1400) +
            body('And every time, you found your way. Candle, torch, gen, or pure faith.', 2300)
    });
}

function pOmo() {
    const n = A().omo;
    if (!isSet(n)) return null;
    return page({
        mood: 'lime', dur: 3600,
        html: head('You sighed a lot this year', 200) + body('We kept a tally.', 900) + num(n, 1600, '+') + small('"Omo..." sighs, counted', 2300)
    });
}

function pIndomie() {
    const n = A().indomie;
    if (!isSet(n)) return null;
    return page({
        mood: 'coral', photo: n === 0 ? null : 'noodles', align: n === 0 ? 'center' : 'bottom', dur: 3600,
        html: (n === 0 ? obj('steaming-bowl', 200) : '') + (n === 0
            ? head('Indomie was never your main meal.', 900) + body('Big man things.', 1700)
            : num(n, 900, '+') + head('times Indomie carried you', 1500) + body('The real MVP of your kitchen.', 2300))
    });
}

function pEveryday() {
    const a = A();
    const w = single('wahala');
    const nets = multi('network');
    const rows = [
        w && [w.label, w.emoji],
        isSet(a.nepa) && [`NEPA x${a.nepa}+`, 'light-bulb'],
        nets.length && [nets.map(o => o.label.split(',')[0]).join(' & '), 'antenna-bars'],
        isSet(a.omo) && [`"Omo..." x${a.omo}+`, 'face-with-steam-from-nose'],
        isSet(a.indomie) && [`Indomie x${a.indomie}+`, 'steaming-bowl']
    ].filter(Boolean);
    if (rows.length < 2) return null;
    return page({
        mood: 'violet', dur: 1200 + rows.length * 450 + 800,
        html: head('Your everyday shege', 200, 'md') +
            `<ol class="rows">${rows.map(([t, e], i) => `<li class="fx-row" style="--at:${900 + i * 450}ms"><span class="r-n">${i + 1}</span><span class="r-t">${esc(t)}</span>${emoji(e, { size: 40 })}</li>`).join('')}</ol>`
    });
}

function pReceipt() {
    const a = A();
    const w = single('wahala');
    const nets = multi('network');
    const rows = [
        ['Main wahala', w ? w.label : '-'],
        ['NEPA outages', isSet(a.nepa) ? `x${a.nepa}+` : '-'],
        ['Network shege', nets.length ? nets.map(o => o.label.split(',')[0]).join(', ') : '-'],
        ['"Omo..." sighs', isSet(a.omo) ? `x${a.omo}+` : '-'],
        ['Indomie (main meal)', isSet(a.indomie) ? `x${a.indomie}+` : '-']
    ];
    return page({
        mood: 'cyan', dur: 4200,
        html: head('We kept the receipt.', 200, 'md') +
            `<div class="printer fx-in" style="--at:700ms"><div class="slot"></div><div class="receipt">
                <div class="r-head">SHEGE MARKET LTD.<small>31 DEC ${YEAR} · TILL 01</small></div>
                <div class="r-rule"></div>
                ${rows.map(([k, v]) => `<div class="r-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
                <div class="r-rule"></div>
                <div class="r-row r-total"><span>TOTAL</span><b>PAID IN FULL</b></div>
                <div class="r-row"><span>Change</span><b>Strength</b></div>
                <div class="r-foot">No refund. No exchange.</div>
                <div class="r-stamp">Survived</div>
            </div></div>`
    });
}

function pHardMonth() {
    const h = A().hardMonth;
    if (!isSet(h)) return null;
    const whole = h === 12;
    const strip = `<div class="months fx-in" style="--at:1700ms; --land:${whole ? 11 : h}">${MONTHS.map((m, i) =>
        `<span class="${whole || i === h ? 'hit' : ''}" style="--i:${i}">${m.slice(0, 1)}</span>`).join('')}</div>`;
    return page({
        mood: 'cyan', photo: 'rain-window', align: 'bottom', dur: 3800,
        html: small('Your hardest month', 200) + head(whole ? 'The whole year' : MONTHS[h], 700, 'xl') +
            body(whole ? 'No month gave you rest. And still, you made it here.' : 'It tested you. It really tested you.', 1300) + strip
    });
}

function pHeavy() {
    const picks = multi('hit');
    if (!picks.length) return null;
    if (picks.length === 1 && picks[0].exclusive) {
        return page({ mood: 'violet', html: obj('folded-hands', 200) + head('Nothing too heavy hit you this year.', 900) + body('Thank God for that.', 1800) });
    }
    const loss = picks.some(o => o.loss);
    const ordered = [...picks.filter(o => o.loss), ...picks.filter(o => !o.loss)].slice(0, 3);
    const lines = ordered.map((o, i) => `<p class="pg-line fx-in" style="--at:${1300 + i * 1300}ms">${esc(o.story)}</p>`).join('');
    const endAt = 1300 + ordered.length * 1300 + 400;
    return page({
        mood: 'quiet', photo: loss ? 'vigil-candles' : null, quiet: true, dur: endAt + 1600,
        html: small(`Some things from ${YEAR}, we won't joke about.`, 300) + `<div class="lines">${lines}</div>` +
            head(loss ? 'Their memory stays with you.' : "You carried it. You're still carrying it.", endAt, 'md')
    });
}

function pHeld() {
    const people = multi('carried');
    const sv = survived();
    const s = sv.length ? sv : null;
    if (!people.length && !s) return null;
    const alone = people.some(o => o.alone);
    let html = '';
    if (alone) {
        html = obj('crescent-moon', 200) + head('Many nights, you carried yourself.', 900) +
            body("That's strength. But next year, let someone help you carry it.", 1900);
    } else if (people.length) {
        html = head("You didn't carry it alone.", 200) +
            `<ol class="rows people">${people.map((o, i) => `<li class="fx-row" style="--at:${1000 + i * 450}ms">${emoji(o.emoji, { size: 44 })}<span class="r-t">${esc(capFirst(o.story))}</span></li>`).join('')}</ol>`;
    }
    if (s) html += body(`And you survived on ${hl(listJoin(sv.map(o => o.story)))}.`, 1000 + Math.max(people.length, 2) * 450 + 500);
    return page({ mood: 'coral', photo: alone ? null : 'hands', dur: 4200, html });
}

function pSweet() {
    const picks = multi('sweet');
    if (!picks.length) return null;
    const grad = picks.some(o => o.emoji === 'graduation-cap');
    return page({
        mood: 'gold', photo: grad ? 'graduates' : null, confetti: true, dur: 1500 + picks.length * 400 + 1200,
        html: small('And still...', 200) + head(`${YEAR} gave you something.`, 600) +
            `<ol class="rows wins">${picks.map((o, i) => `<li class="fx-row" style="--at:${1400 + i * 400}ms">${emoji(o.emoji, { size: 44 })}<span class="r-t">${esc(o.story)}</span></li>`).join('')}</ol>`
    });
}

function pSweetMonth() {
    const m = A().sweetMonth;
    if (!isSet(m)) return null;
    if (m === 12) return page({ mood: 'gold', html: obj('hourglass-not-done', 200) + head("Your sweet month hasn't come yet.", 900) + body("It's coming. It will.", 1800) });
    return page({
        mood: 'gold', dur: 3000,
        html: small('Your sweetest month', 200) + head(MONTHS[m], 700, 'xl') + body(`That month was yours. ${YEAR} smiled at you.`, 1500)
    });
}

function pFood() {
    const f = single('food');
    if (!f) return null;
    const jollof = !!f.photo; // foods with a real photo: jollof, pepper soup
    return page({
        mood: 'coral', photo: f.photo || null, align: jollof ? 'bottom' : 'center', dur: 3400,
        html: (jollof ? '' : obj(f.emoji, 200)) + small(`If your ${YEAR} was a food`, jollof ? 200 : 900) +
            head(capFirst(f.food), jollof ? 700 : 1400, 'xl') + body(esc(f.why), jollof ? 1500 : 2200)
    });
}

const LEAN = {
    bitter: "More bitter than sweet. It happens. The sweet is still there, even if it's small.",
    sweet: 'The sweet won this year. Even with all the shege, life tried for you.',
    balanced: "Almost equal. That's life. You held both with two hands."
};

function pBalance(balance) {
    return page({
        mood: 'violet', interactive: true, balance, dur: 2200,
        html: small('Bitter and sweet. You tasted both.', 200) + head('So, how did it balance?', 700) +
            `<div class="guess fx-in" style="--at:1400ms" data-guess-area>
                <button data-guess="bitter">${emoji('leafy-green', { size: 32 })}More bitter</button>
                <button data-guess="balanced">${emoji('balance-scale', { size: 32 })}Balanced</button>
                <button data-guess="sweet">${emoji('cookie', { size: 32 })}More sweet</button>
            </div>
            <div class="reveal" data-reveal hidden>
                <div class="split">
                    <div class="split-b" style="--w:${100 - balance.sweetShare}%"><span>Bitter</span><b class="count" data-count="${balance.bitter}">${balance.bitter}</b></div>
                    <div class="split-s" style="--w:${balance.sweetShare}%"><span>Sweet</span><b class="count" data-count="${balance.sweet}">${balance.sweet}</b></div>
                </div>
                <p class="guess-result" data-guess-result></p>
                <p class="pg-text">${esc(LEAN[balance.lean])}</p>
            </div>`
    });
}

function pBecame(balance) {
    const title = getTitle(balance, A());
    const anthem = single('anthem');
    const word = typeof A().word === 'string' ? A().word.trim() : '';
    const style = survived()[0] || null; // first pick sets the survival style
    const facts = [word && ['One word', word], anthem && ['Anthem', anthem.label.replace(/"/g, '')], style && ['Survival style', style.style]].filter(Boolean);
    return page({
        mood: 'gold', photo: 'sunset-joy', align: 'bottom', dur: 4200,
        html: small(`Your ${YEAR} status`, 200) + head(esc(title.title), 700, 'xl') + body(esc(title.line), 1500) +
            (facts.length ? `<dl class="facts fx-in" style="--at:2300ms">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '')
    });
}

function pTwin() {
    const friend = state.friend;
    if (!friend) return null;
    const m = matchFriend(A(), friend);
    const them = esc(friend.name || 'Your padi');
    return page({
        mood: 'lime', photo: 'friends', align: 'bottom', twin: true, dur: 4200,
        html: small("Don't panic, but you have a twin", 200) + head(`You and ${them} match`, 700) + num(m.score, 1300, '%') +
            body(`${esc(m.verdict.title)}. ${esc(m.verdict.line)}`, 2100) +
            (m.shared.length ? `<ol class="rows twin-rows">${m.shared.map((s, i) => `<li class="fx-row" style="--at:${2700 + i * 400}ms"><span class="r-t">${esc(s)}</span></li>`).join('')}</ol>` : '')
    });
}

function pLetter() {
    const text = typeof A().letter === 'string' ? A().letter.trim() : '';
    const words = (text || 'No words, just plenty of hope. Please be gentle with us.').split(/\s+/)
        .map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ');
    return page({
        mood: 'gold', photo: 'window-sun', dur: 5200,
        html: small('Before we close the book...', 200) +
            `<div class="envelope" style="--at:800ms">
                <div class="env-back"></div>
                <div class="paper">
                    <div class="p-dear">Dear ${NEXT_YEAR},</div>
                    <p class="p-text">${words}</p>
                    <div class="p-sign">From me, a ${YEAR} survivor</div>
                </div>
                <div class="env-front"></div>
                <div class="env-flap"></div>
                <div class="env-seal">${emoji('love-letter', { size: 64 })}</div>
            </div>`
    });
}

function pOutro(balance) {
    const title = getTitle(balance, A());
    const a = A();
    const word = typeof a.word === 'string' ? a.word.trim() : '';
    const anthem = single('anthem');
    const cell = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>` : '';
    return page({
        mood: 'lime', last: true, dur: 2600,
        html: head('Whew, what a year.', 200) + body('Now go and rest. You tried.', 900) +
            `<div class="summary fx-in" style="--at:1500ms">
                <div class="sm-top"><img src="images/dark-logo.png" alt=""><span>Your ${YEAR} in Shege</span></div>
                <div class="sm-title">${esc(title.title)}</div>
                <dl class="sm-grid">
                    ${cell('Bitter', String(balance.bitter))}${cell('Sweet', String(balance.sweet))}
                    ${cell('Hardest month', isSet(a.hardMonth) ? (a.hardMonth === 12 ? 'All of them' : MONTHS[a.hardMonth]) : '')}
                    ${cell('Sweetest month', isSet(a.sweetMonth) ? (a.sweetMonth === 12 ? 'Still coming' : MONTHS[a.sweetMonth]) : '')}
                    ${cell('One word', word)}${cell('Anthem', anthem ? anthem.label.replace(/"/g, '') : '')}
                </dl>
                <div class="sm-foot"><img src="images/alixe-mark.png" alt=""><span>Designed by Alixe Studio</span></div>
            </div>
            <div class="end-actions fx-in" style="--at:2100ms" data-no-capture>
                <button class="pill pill-light" data-action="share">${icon('share', { size: 16 })}Share</button>
                <button class="pill" data-action="compare">${icon('users', { size: 16 })}Compare</button>
                <button class="pill" data-action="home">${icon('house', { size: 16 })}Home</button>
                <button class="pill" data-action="restart">${icon('rotate-ccw', { size: 16 })}Start over</button>
            </div>`
    });
}

function buildPages() {
    const balance = computeBalance(A());
    return [
        pIntro(), pBeginning(), pNepa(), pOmo(), pIndomie(), pEveryday(), pReceipt(), pHardMonth(), pHeavy(),
        pHeld(), pSweet(), pSweetMonth(), pFood(), pBalance(balance), pBecame(balance), pTwin(), pLetter(), pOutro(balance)
    ].filter(Boolean);
}

export function pageHTML(p, i) {
    const accent = moods[p.mood]?.accent || '#C8F55A';
    return `
        <section class="page ${p.photo ? 'has-photo' : ''} ${p.quiet ? 'is-quiet' : ''} align-${p.align}" data-i="${i}" data-mood="${p.mood}" style="--accent:${accent}; --dur:${p.dur}ms">
            ${p.photo ? `<div class="pg-photo" style="background-image:url(photos/${p.photo}.webp)"></div><div class="pg-shade"></div>` : ''}
            ${p.confetti ? '<div class="confetti" aria-hidden="true">' + Array.from({ length: 18 }, (_, k) => `<i style="--k:${k}"></i>`).join('') + '</div>' : ''}
            <div class="pg-body">${p.html}</div>
        </section>`;
}

// ---------- render + paging ----------
export function renderStory() {
    pages = buildPages();
    el.pager.innerHTML = pages.map(pageHTML).join('');
    el.pager.scrollTop = 0;
    current = -1;
    pages.forEach((p, i) => { if (p.interactive) setupBalance(el.pager.children[i], p.balance); });
    observer?.disconnect();
    observer = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) activate(Number(e.target.dataset.i)); });
    }, { root: el.pager, threshold: 0.6 });
    [...el.pager.children].forEach(s => observer.observe(s));
    activate(0);
}

function activate(i) {
    if (i === current || !pages[i]) return;
    const prev = el.pager.children[current];
    if (prev) prev.classList.remove('active', 'done');
    current = i;
    const node = el.pager.children[i];
    const p = pages[i];

    // restart this page's timeline
    node.classList.remove('active', 'done');
    void node.offsetWidth;
    node.classList.add('active');
    countTimers.forEach(clearTimeout);
    countTimers = [...node.querySelectorAll('.count[data-at]')].map(c => {
        c.textContent = '0' + (c.dataset.suffix || '');
        return setTimeout(() => countUp(c, 1500), Number(c.dataset.at) || 0);
    });

    el.bottom.classList.remove('done');
    el.bottom.classList.toggle('is-last', !!p.last);
    el.progress.style.transition = 'none';
    el.progress.style.transform = 'scaleX(0)';
    void el.progress.offsetWidth;
    el.progress.style.transition = `transform ${p.dur}ms linear`;
    el.progress.style.transform = 'scaleX(1)';

    clearTimeout(doneTimer);
    doneTimer = setTimeout(() => {
        node.classList.add('done');
        if (!p.interactive || state.guess) el.bottom.classList.add('done');
    }, p.dur);

    onPage(p, i, pages.length);
}

function setupBalance(node, balance) {
    const guessArea = node.querySelector('[data-guess-area]');
    const reveal = node.querySelector('[data-reveal]');
    const result = node.querySelector('[data-guess-result]');
    const names = { bitter: 'more bitter', sweet: 'more sweet', balanced: 'balanced' };
    const show = (g, animate) => {
        guessArea.hidden = true;
        reveal.hidden = false;
        reveal.classList.toggle('animate', animate);
        result.textContent = g === balance.lean ? `You guessed ${names[g]}. You know yourself.` : `You guessed ${names[g]}. Let's see what the numbers say.`;
        reveal.querySelectorAll('.count[data-count]').forEach(n => countUp(n, 1400));
        if (node.classList.contains('done')) el.bottom.classList.add('done');
    };
    if (state.guess) { show(state.guess, false); return; }
    guessArea.querySelectorAll('[data-guess]').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            state.guess = btn.dataset.guess;
            persist();
            show(state.guess, true);
            setTimeout(() => el.bottom.classList.add('done'), 1600);
        };
    });
}

// Where a smooth scroll is heading. Fast taps count from here, so a tap
// mid-scroll moves further on instead of interrupting and snapping back.
let heading = -1;
let headingTimer = null;

function goTo(i) {
    const node = el.pager.children[i];
    if (!node) return;
    heading = i;
    clearTimeout(headingTimer);
    headingTimer = setTimeout(() => { heading = -1; }, 900);
    el.pager.scrollTo({ top: node.offsetTop, behavior: 'smooth' });
}

const base = () => (heading >= 0 ? heading : current);

export const nextStory = () => {
    const p = pages[base()];
    if (p?.interactive && !state.guess) return;
    goTo(Math.min(base() + 1, pages.length - 1));
};
export const prevStory = () => goTo(Math.max(base() - 1, 0));
export const currentPage = () => ({ page: pages[current], node: el.pager.children[current], index: current, total: pages.length });

export function goToTwin() {
    const i = pages.findIndex(p => p.twin);
    if (i >= 0) requestAnimationFrame(() => el.pager.scrollTo({ top: el.pager.children[i].offsetTop }));
}

// Wired once. Tap a page to go to the next one (like Wrapped); buttons do their own thing.
export function bindStoryEvents(handlers) {
    let downY = 0, downX = 0, downT = 0;
    el.pager.addEventListener('pointerdown', (e) => { downY = e.clientY; downX = e.clientX; downT = performance.now(); });
    el.pager.addEventListener('pointerup', (e) => {
        if (e.target.closest('button, a, [data-guess-area]')) return;
        const moved = Math.abs(e.clientY - downY) + Math.abs(e.clientX - downX);
        if (moved < 10 && performance.now() - downT < 400) nextStory();
    });
    el.pager.addEventListener('click', (e) => {
        const a = e.target.closest('[data-action]');
        if (!a) return;
        handlers[a.dataset.action]?.(a);
    });
}
