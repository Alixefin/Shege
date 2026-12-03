// Self-hosted fonts (bundled by Vite): same-origin, so image export can embed them.
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource/sniglet/latin-800.css'; // matches the logo's 'Wrapped' lettering, for the year mark
import './styles.css';
import { state, restoreState, persist, resetState, hasProgress } from './state.js';
import { renderStep, goNext, goPrev, setMoodHandler, setFinishHandler, isTyping } from './ui/questions.js';
import { renderStory, bindStoryEvents, nextStory, prevStory, goToTwin, setPageHandler } from './ui/story.js';
import { startMusic, stopMusic, musicMood, musicEnabled, trackName } from './music.js';
import { icon } from './icons.js';
import { shareCard } from './share.js';
import { Holo } from './holo.js';
import { readFriendFromUrl, buildLink } from './twin.js';
import { YEAR } from './config.js';
import { hydrateIcons } from './icons.js';

hydrateIcons();

const screens = {
    loading: document.getElementById('loading-screen'),
    home: document.getElementById('home-screen'),
    questions: document.getElementById('questions-screen'),
    wrapped: document.getElementById('wrapped-screen')
};
const startLabel = document.getElementById('start-btn-label');
const resetBtn = document.getElementById('reset-btn');
const bgAura = new Holo(document.getElementById('bg-aura'), { mood: 'lime' });
const soundBtn = document.getElementById('sound-btn');
const nowPlaying = document.getElementById('now-playing');
const SOUND_KEY = 'shege:sound';
const soundWanted = () => localStorage.getItem(SOUND_KEY) !== 'off';

let currentScreen = 'loading';
let pendingTwin = false; // a friend link was just opened: show the match first

function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    screens[name].classList.remove('hidden');
    document.body.dataset.screen = name;
    currentScreen = name;
    if (name === 'home') bgAura.setMood('lime');
    if (name !== 'wrapped') { stopMusic(); updateSound(); }
}

// Home button adapts to what's saved on this device.
function refreshHome() {
    if (state.completed) startLabel.textContent = pendingTwin ? 'See how we match' : 'See My Wrapped';
    else if (hasProgress()) startLabel.textContent = 'Continue where I stopped';
    else startLabel.textContent = 'Get My Wrapped';
    resetBtn.classList.toggle('hidden-btn', !(state.completed || state.step > 0 || Object.keys(state.answers).length));

    const banner = document.getElementById('friend-banner');
    banner.hidden = !state.friend;
    if (state.friend) {
        const who = state.friend.name || 'Your padi';
        document.getElementById('friend-banner-text').textContent = state.completed
            ? `${who} shared their Shege Wrapped. See how you match!`
            : `${who} shared their Shege Wrapped. Do yours and compare!`;
    }
}

function goHome() {
    refreshHome();
    showScreen('home');
}

function showResults() {
    state.completed = true;
    persist();
    showScreen('wrapped');
    if (soundWanted()) startMusic(); // this runs inside a tap, so audio is allowed
    renderStory();
    updateSound();
}

function startOrResume() {
    if (state.completed) {
        showResults();
        if (pendingTwin) { pendingTwin = false; goToTwin(); }
        return;
    }
    showScreen('questions');
    renderStep();
}

function startFresh() {
    if (hasProgress() && !confirm('Start fresh? Your saved answers will be cleared.')) return;
    resetState();
    goHome();
}

// ---------- Loading: rotate the lines, then go home. Tap to skip. ----------
function runLoading() {
    const lines = [...document.querySelectorAll('#loading-lines p')];
    const per = 5000 / lines.length;
    lines.forEach((p, i) => setTimeout(() => {
        lines.forEach(x => x.classList.remove('on'));
        p.classList.add('on');
    }, i * per));

    let done = false;
    const finish = () => {
        if (done) return;
        done = true;
        goHome();
    };
    setTimeout(finish, 5200);
    screens.loading.addEventListener('click', finish);
}

// ---------- Time machine: a short rewind, then the original 2025 edition ----------
function bindTimeMachine() {
    const link = document.getElementById('time-machine');
    const overlay = document.getElementById('rewind');
    link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let new-tab clicks through
        e.preventDefault();
        stopMusic();
        bgAura.setMood('violet');
        overlay.hidden = false;
        requestAnimationFrame(() => overlay.classList.add('on'));
        const go = () => { location.href = link.href; };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) go();
        else setTimeout(go, 1600);
    });
    // Coming back with the browser's back button restores this page from cache: reset the overlay.
    window.addEventListener('pageshow', () => { overlay.classList.remove('on'); overlay.hidden = true; });
}

// ---------- Sound ----------
function updateSound() {
    const on = musicEnabled();
    soundBtn.innerHTML = icon(on ? 'volume' : 'volume-x', { size: 20 });
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    nowPlaying.hidden = !on;
}

function toggleSound() {
    if (musicEnabled()) { stopMusic(); localStorage.setItem(SOUND_KEY, 'off'); }
    else { startMusic(); localStorage.setItem(SOUND_KEY, 'on'); }
    updateSound();
}

// ---------- Friends mode: invite sheet ----------
const sheet = document.getElementById('twin-sheet');
const nameInput = document.getElementById('twin-name');
let toastTimer = null;

function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}

function openSheet() {
    nameInput.value = state.name || '';
    sheet.hidden = false;
}

function closeSheet() {
    sheet.hidden = true;
}

function saveName() {
    state.name = nameInput.value.trim().slice(0, 20);
    persist();
}

async function copyLink(link) {
    try {
        await navigator.clipboard.writeText(link);
        toast('Link copied');
    } catch {
        window.prompt('Copy this link:', link);
    }
}

async function sendLink() {
    saveName();
    const link = buildLink(state.answers, state.name);
    const text = `I wrapped my ${YEAR} shege. Do yours and let's see if we're Shege Twins.`;
    if (navigator.share) {
        try {
            await navigator.share({ title: `Shege Wrapped ${YEAR}`, text, url: link });
            closeSheet();
            return;
        } catch (err) {
            if (err.name === 'AbortError') return;
        }
    }
    await copyLink(link);
}

function bindSheet() {
    document.getElementById('twin-close').addEventListener('click', closeSheet);
    document.getElementById('twin-share').addEventListener('click', sendLink);
    document.getElementById('twin-copy').addEventListener('click', () => {
        saveName();
        copyLink(buildLink(state.answers, state.name));
    });
    nameInput.addEventListener('change', saveName);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
}

function init() {
    restoreState();
    const incoming = readFriendFromUrl();
    if (incoming) {
        state.friend = incoming;
        pendingTwin = true;
        persist();
    }
    refreshHome();
    bindSheet();
    bindTimeMachine();
    runLoading();

    setMoodHandler((mood, energy) => bgAura.setMood(mood, energy));
    setPageHandler((p, i, total) => {
        bgAura.setMood(p.mood);
        musicMood(p.mood);
        document.getElementById('page-count').textContent = `${i + 1}/${total}`;
        document.getElementById('now-playing-text').textContent = `Shege FM · ${trackName()}`;
    });
    soundBtn.addEventListener('click', toggleSound);
    document.getElementById('next-page').addEventListener('click', nextStory);
    setFinishHandler(showResults);

    document.getElementById('start-btn').addEventListener('click', startOrResume);
    resetBtn.addEventListener('click', startFresh);
    document.getElementById('back-btn').addEventListener('click', goHome);
    document.getElementById('prev-btn').addEventListener('click', goPrev);
    document.getElementById('next-btn').addEventListener('click', () => goNext());
    const shareBtn = document.getElementById('share-btn');
    shareBtn.addEventListener('click', () => shareCard(shareBtn));

    // Home keeps answers saved; Start over clears them.
    document.getElementById('story-home').addEventListener('click', goHome);
    bindStoryEvents({ home: goHome, share: (btn) => shareCard(btn), compare: openSheet, restart: startFresh });

    document.addEventListener('keydown', (e) => {
        if (!sheet.hidden) {
            if (e.key === 'Escape') closeSheet();
            return;
        }
        if (currentScreen === 'questions') {
            if (isTyping()) {
                if (e.key === 'Enter' && document.activeElement.tagName === 'INPUT') goNext();
                return;
            }
            if (e.key === 'ArrowRight' || e.key === 'Enter') goNext();
            if (e.key === 'ArrowLeft') goPrev();
        } else if (currentScreen === 'wrapped') {
            if (['PageDown', 'ArrowDown', 'ArrowRight', ' '].includes(e.key)) { e.preventDefault(); nextStory(); }
            if (['PageUp', 'ArrowUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); prevStory(); }
            if (e.key === 'Escape') goHome();
        }
    });
}

init();
