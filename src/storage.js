// On-device persistence. Everything stays in this browser (localStorage);
// nothing is sent anywhere. Falls back to memory if storage is blocked.
import { YEAR } from './config.js';

const KEY = `shege:v2:${YEAR}`;
const VERSION = 2; // bump when the question set changes shape; old saves are ignored

let memory = null; // fallback when localStorage is unavailable

function read() {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return memory;
        const data = JSON.parse(raw);
        return data && data.version === VERSION ? data : null;
    } catch {
        return memory;
    }
}

function write(data) {
    memory = data;
    try {
        localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
        /* storage full or blocked: memory copy still works for this visit */
    }
}

export function loadSaved() {
    const data = read();
    if (!data) return null;
    return {
        answers: data.answers || {},
        step: Number.isInteger(data.step) ? data.step : 0,
        completed: !!data.completed,
        guess: data.guess || null,
        name: typeof data.name === 'string' ? data.name : '',
        friend: data.friend || null
    };
}

export function save({ answers, step, completed, guess, name, friend }) {
    write({
        version: VERSION,
        year: YEAR,
        answers,
        step,
        completed: !!completed,
        guess: guess || null,
        name: name || '',
        friend: friend || null,
        updatedAt: Date.now()
    });
}

export function clearSaved() {
    memory = null;
    try {
        localStorage.removeItem(KEY);
    } catch { /* ignore */ }
}
