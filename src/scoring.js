import { questions, byId } from './data/questions.js';

// Bitter / Sweet balance model.
// Each answer adds hidden bitter (b) and sweet (s) points. Both meters are
// normalised against a "full year" reference (not the theoretical max, which
// nobody reaches), then the result is a balance, never a rank.

function pointsFor(q, answer) {
    if (answer === undefined || answer === null) return { b: 0, s: 0 };
    if (q.type === 'scale') {
        const w = q.weight ? q.weight(answer) : {};
        return { b: w.b || 0, s: w.s || 0 };
    }
    if (q.type === 'single') {
        const o = q.options[answer] || {};
        return { b: o.b || 0, s: o.s || 0 };
    }
    if (q.type === 'multi') {
        // A question can become multi-select after people answered it (e.g. 'survive'):
        // older saves hold a single index, so accept both shapes.
        const list = Array.isArray(answer) ? answer : (Number.isInteger(answer) ? [answer] : []);
        return list.reduce((acc, i) => {
            const o = q.options[i] || {};
            return { b: acc.b + (o.b || 0), s: acc.s + (o.s || 0) };
        }, { b: 0, s: 0 });
    }
    return { b: 0, s: 0 };
}

// What a heavy-but-real year looks like. Hitting these = 100.
const REF = { b: 26, s: 20 };

export function computeBalance(answers) {
    let b = 0, s = 0;
    questions.forEach(q => {
        const p = pointsFor(q, answers[q.id]);
        b += p.b;
        s += p.s;
    });
    // Speaking your truth is itself sweet: a typed letter adds a little.
    if (answers.letter) s += 1;

    const bitter = Math.min(100, Math.round((b / REF.b) * 100));
    const sweet = Math.min(100, Math.round((s / REF.s) * 100));
    const total = bitter + sweet || 1;
    return {
        bitter,
        sweet,
        sweetShare: Math.round((sweet / total) * 100), // for the split bar
        lean: Math.abs(bitter - sweet) <= 12 ? 'balanced' : bitter > sweet ? 'bitter' : 'sweet'
    };
}

export function getTitle({ bitter, sweet }, answers) {
    const hi = 55, lo = 35;
    const hadLoss = (answers.hit || []).some(i => byId.hit.options[i]?.loss);

    if (bitter >= hi && sweet >= hi) return {
        title: 'Bitter Leaf Soul',
        line: 'You tasted the bitter and still found the sweet. You hurt a lot, and you grew a lot.'
    };
    if (bitter >= hi && sweet < lo) return {
        title: 'Heavy Carrier',
        line: hadLoss
            ? "This year carried a weight words can't hold. You're still here, and that is strength."
            : 'You carried more than anyone should. We see you. Next year will lift.'
    };
    if (bitter < lo && sweet >= hi) return {
        title: 'Butter Life Gang',
        line: "Either you're blessed or you're forming. Either way, enjoy it. You deserve it."
    };
    if (bitter < lo && sweet < lo) return {
        title: 'Quiet Year',
        line: 'Not much noise, not much wahala. Sometimes calm is the blessing.'
    };
    return {
        title: 'Balanced Soul',
        line: 'Some days bitter, some days sweet. You held both with two hands.'
    };
}
