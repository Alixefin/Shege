// Generated ambient music (Web Audio). No files, no licensing.
// Soft detuned pads through a warm low-pass and a generated reverb,
// with sparse pentatonic chimes. Each page moves to a new chord with a
// slow crossfade and a gentle "breath" swell, so transitions feel carried.

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI -> Hz

// Chord voicings (MIDI) and chime scales per mood.
const SETS = {
    lime:   { chords: [[48, 55, 62, 64, 71], [53, 57, 64, 67, 72], [45, 52, 59, 60, 67], [50, 57, 62, 65, 69]], scale: [72, 74, 76, 79, 81, 84], cutoff: 1500, name: 'Soft hours' },
    violet: { chords: [[45, 52, 57, 60, 64], [41, 48, 55, 57, 64], [43, 50, 55, 59, 62]], scale: [69, 72, 74, 76, 79], cutoff: 1100, name: 'Night thoughts' },
    coral:  { chords: [[50, 57, 62, 66, 69], [55, 59, 62, 66, 71], [52, 59, 64, 67, 71]], scale: [74, 76, 78, 81, 83, 86], cutoff: 1700, name: 'Warm hands' },
    cyan:   { chords: [[47, 54, 59, 62, 66], [52, 56, 59, 64, 71], [49, 56, 61, 64, 68]], scale: [71, 73, 75, 78, 80], cutoff: 1400, name: 'Rain for window' },
    gold:   { chords: [[50, 57, 61, 64, 69], [55, 62, 66, 69, 74], [47, 54, 61, 62, 66], [52, 59, 64, 68, 71]], scale: [74, 76, 78, 81, 83, 86], cutoff: 1900, name: 'Morning light' },
    quiet:  { chords: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 58]], scale: [69, 72, 76], cutoff: 700, name: 'Candle for them' }
};

let ctx = null;
let master, padBus, chimeBus, reverb, filter;
let voices = [];
let mood = 'lime';
let step = 0;
let chimeTimer = null;
let enabled = false;
let started = false;

function impulse(seconds = 4.5, decay = 2.6) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
}

function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    reverb = ctx.createConvolver();
    reverb.buffer = impulse();
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    reverb.connect(wet).connect(master);

    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.4;

    // slow movement on the filter, like breathing
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.06;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    padBus = ctx.createGain();
    padBus.gain.value = 0.5;
    padBus.connect(filter);
    filter.connect(master);
    filter.connect(reverb);

    chimeBus = ctx.createGain();
    chimeBus.gain.value = 0.16;
    chimeBus.connect(reverb);
    chimeBus.connect(master);
}

function playChord(notes, fade = 3.2) {
    const now = ctx.currentTime;
    // fade out the previous chord
    voices.forEach(v => {
        v.gain.gain.cancelScheduledValues(now);
        v.gain.gain.setValueAtTime(v.gain.gain.value, now);
        v.gain.gain.linearRampToValueAtTime(0, now + fade);
        v.oscs.forEach(o => o.stop(now + fade + 0.1));
    });
    voices = notes.map((n, i) => {
        const g = ctx.createGain();
        g.gain.value = 0;
        g.gain.linearRampToValueAtTime((i === 0 ? 0.16 : 0.09) / Math.sqrt(notes.length / 4), now + fade);
        const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (pan) { pan.pan.value = (i / (notes.length - 1)) * 1.2 - 0.6; g.connect(pan).connect(padBus); } else g.connect(padBus);
        const oscs = [-7, 0, 6].map((det, k) => {
            const o = ctx.createOscillator();
            o.type = k === 1 ? 'triangle' : 'sawtooth';
            o.frequency.value = NOTE(n);
            o.detune.value = det + (Math.random() - 0.5) * 3;
            const og = ctx.createGain();
            og.gain.value = k === 1 ? 0.6 : 0.12; // saws quiet: warmth without buzz
            o.connect(og).connect(g);
            o.start(now);
            return o;
        });
        return { gain: g, oscs };
    });
}

function chime() {
    if (!enabled) return;
    const set = SETS[mood];
    const n = set.scale[Math.floor(Math.random() * set.scale.length)];
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o2.type = 'sine';
    o.frequency.value = NOTE(n);
    o2.frequency.value = NOTE(n) * 2.005; // soft bell partial
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.5, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(chimeBus);
    o.start(now); o2.start(now);
    o.stop(now + 3.6); o2.stop(now + 3.6);
    const gap = mood === 'quiet' ? 5200 : 2600;
    chimeTimer = setTimeout(chime, gap + Math.random() * gap);
}

// A soft rising swell of filtered noise: the "breath" between pages.
function breath() {
    const now = ctx.currentTime;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(300, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 1.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.9);
    g.gain.linearRampToValueAtTime(0, now + 1.9);
    src.connect(bp).connect(g).connect(reverb);
    src.start(now);
    src.stop(now + 2);
}

export function startMusic() {
    if (!ctx) build();
    if (ctx.state === 'suspended') ctx.resume();
    enabled = true;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.55, now + 2.5);
    if (!started) {
        started = true;
        playChord(SETS[mood].chords[0], 2.5);
        filter.frequency.value = SETS[mood].cutoff;
    }
    clearTimeout(chimeTimer);
    chimeTimer = setTimeout(chime, 1800);
}

export function stopMusic() {
    enabled = false;
    clearTimeout(chimeTimer);
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 1.2);
}

// Called on each page: next chord in the mood's progression.
export function musicMood(next) {
    const changed = next !== mood;
    mood = SETS[next] ? next : 'lime';
    if (!ctx || !enabled) return;
    const set = SETS[mood];
    step = changed ? 0 : (step + 1) % set.chords.length;
    filter.frequency.setTargetAtTime(set.cutoff, ctx.currentTime, 1.5);
    playChord(set.chords[step]);
    breath();
}

export const musicEnabled = () => enabled;
export const trackName = () => (SETS[mood] || SETS.lime).name;

document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (enabled) ctx.resume();
});
