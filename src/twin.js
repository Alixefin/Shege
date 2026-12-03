// Friends mode ("Shege Twin"). No server: the sender's non-sensitive answers
// ride inside the link's #hash (the hash is never sent to any server).
//
// NEVER included: the heavy moments (hit), sweet moments, who carried you,
// and the letter. Only the light questions + the balance numbers.
import { YEAR } from './config.js';
import { byId } from './data/questions.js';
import { computeBalance } from './scoring.js';

const SHARED = ['wahala', 'nepa', 'network', 'omo', 'indomie', 'hardMonth', 'sweetMonth', 'survive', 'food', 'anthem', 'word'];
const HASH_KEY = 'twin';

// ---------- base64url for unicode JSON ----------
const toB64 = (str) => {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (b64) => {
    const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
};

export function buildLink(answers, name) {
    const a = {};
    SHARED.forEach(id => {
        if (answers[id] !== undefined && answers[id] !== null && answers[id] !== '') a[id] = answers[id];
    });
    const { bitter, sweet } = computeBalance(answers);
    const payload = { v: 1, y: YEAR, n: (name || '').trim().slice(0, 20), a, b: [bitter, sweet] };
    return `${location.origin}${location.pathname}#${HASH_KEY}=${toB64(JSON.stringify(payload))}`;
}

// ---------- strict validation: the link is untrusted input ----------
const isIdx = (id, v) => Number.isInteger(v) && v >= 0 && v < byId[id].options.length;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;

function clean(payload) {
    if (!payload || payload.v !== 1 || payload.y !== YEAR || typeof payload.a !== 'object') return null;
    const a = {};
    for (const id of SHARED) {
        const v = payload.a[id];
        if (v === undefined) continue;
        const q = byId[id];
        if (q.type === 'single' && isIdx(id, v)) a[id] = v;
        else if (q.type === 'scale' && isNum(v)) a[id] = v;
        else if (q.type === 'multi' && Array.isArray(v) && v.length <= q.options.length && v.every(x => isIdx(id, x))) a[id] = [...new Set(v)];
        else if (q.type === 'text' && typeof v === 'string') a[id] = v.slice(0, q.maxLength || 14);
    }
    const b = Array.isArray(payload.b) && payload.b.length === 2 && payload.b.every(isNum) ? payload.b : [0, 0];
    // Names are escaped on display anyway; also drop markup-ish characters so junk looks clean.
    const name = typeof payload.n === 'string' ? payload.n.replace(/[<>"'`]/g, '').slice(0, 20).trim() : '';
    return { name, answers: a, bitter: b[0], sweet: b[1] };
}

// Reads a friend link from the URL hash (if any) and strips it from the address bar.
export function readFriendFromUrl() {
    const m = location.hash.match(new RegExp(`^#${HASH_KEY}=([A-Za-z0-9_-]+)$`));
    if (!m) return null;
    history.replaceState(null, '', location.pathname + location.search);
    try {
        return clean(JSON.parse(fromB64(m[1])));
    } catch {
        return null;
    }
}

// ---------- how alike are two years? ----------
const jaccard = (x = [], y = []) => {
    const a = new Set(x), b = new Set(y);
    const union = new Set([...a, ...b]).size;
    return union ? [...a].filter(v => b.has(v)).length / union : 1;
};

const asList = (v) => (Array.isArray(v) ? v : (Number.isInteger(v) ? [v] : []));

export function matchFriend(mine, friend) {
    const me = mine;
    const them = friend.answers;
    const myBal = computeBalance(me);
    const parts = [];
    const both = (id) => me[id] !== undefined && me[id] !== null && them[id] !== undefined;

    const same = (id, w = 1) => { if (both(id)) parts.push([me[id] === them[id] ? 1 : 0, w]); };
    const near = (id, w = 1) => { if (both(id)) parts.push([1 - Math.abs(me[id] - them[id]) / 100, w]); };

    same('wahala', 1.5);
    near('nepa'); near('omo'); near('indomie');
    if (both('network')) parts.push([jaccard(me.network, them.network), 1]);
    same('hardMonth', 1.2); same('sweetMonth', 1.2);
    // 'survive' is multi-select now (older saves/links hold one index)
    if (both('survive')) parts.push([jaccard(asList(me.survive), asList(them.survive)), 1]);
    same('food'); same('anthem');
    parts.push([1 - (Math.abs(myBal.bitter - friend.bitter) + Math.abs(myBal.sweet - friend.sweet)) / 200, 3]);

    const total = parts.reduce((s, [, w]) => s + w, 0);
    const score = Math.round((parts.reduce((s, [v, w]) => s + v * w, 0) / total) * 100);

    // Things worth calling out on the card.
    const shared = [];
    const opt = (id, i) => byId[id].options[i];
    if (both('hardMonth') && me.hardMonth === them.hardMonth && me.hardMonth < 12) shared.push(`You both suffered in ${opt('hardMonth', me.hardMonth).label}`);
    if (both('sweetMonth') && me.sweetMonth === them.sweetMonth && me.sweetMonth < 12) shared.push(`${opt('sweetMonth', me.sweetMonth).label} was sweet for you both`);
    if (both('anthem') && me.anthem === them.anthem) shared.push(`Same anthem: ${opt('anthem', me.anthem).label}`);
    if (both('food') && me.food === them.food) shared.push(`Your years were the same food: ${opt('food', me.food).food}`);
    if (both('wahala') && me.wahala === them.wahala) shared.push(`Same main wahala: ${opt('wahala', me.wahala).label}`);
    if (both('survive')) {
        const common = asList(me.survive).filter(i => asList(them.survive).includes(i));
        if (common.length) shared.push(`Both of you: ${common.map(i => opt('survive', i).style).join(' & ')}`);
    }
    if (both('network')) {
        const common = me.network.filter(i => them.network.includes(i) && !opt('network', i).exclusive);
        if (common.length) shared.push(`${common.map(i => opt('network', i).label).join(' & ')} gave you both shege`);
    }

    let verdict;
    if (score >= 80) verdict = { title: 'Shege Twins', line: 'Your years look like one person lived them twice.' };
    else if (score >= 60) verdict = { title: 'Same Village', line: 'Not twins, but definitely from the same compound.' };
    else if (score >= 40) verdict = { title: 'Distant Cousins', line: "Some things match, some don't. Still family." };
    else verdict = { title: 'Different Planets', line: 'Your years look nothing alike. You have plenty of gist to share.' };

    return { score, shared: shared.slice(0, 3), verdict, mine: myBal };
}
