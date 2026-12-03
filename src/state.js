import { loadSaved, save, clearSaved } from './storage.js';

// Shared app state. Every change that matters calls persist(),
// so people never have to refill the form.
export const state = {
    answers: {},
    step: 0,          // index into steps[] (chapter intros + questions)
    completed: false,
    guess: null,      // balance guess: 'bitter' | 'balanced' | 'sweet'
    name: '',         // optional nickname shown on friend links
    friend: null      // a friend's shared answers from a twin link
};

export function restoreState() {
    const saved = loadSaved();
    if (saved) Object.assign(state, saved);
    return !!saved;
}

export function persist() {
    save(state);
}

export function resetState() {
    state.answers = {};
    state.step = 0;
    state.completed = false;
    state.guess = null;
    // Keep the nickname and any friend link: "start fresh" redoes your answers,
    // it shouldn't lose the friend you came to compare with.
    clearSaved();
    if (state.name || state.friend) persist();
}

export function hasProgress() {
    return state.completed || state.step > 0 || Object.keys(state.answers).length > 0;
}
