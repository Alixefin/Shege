// Shege Wrapped questions. Mostly English, with Pidgin kept for flavour.
// Copy uses {{YEAR}} / {{NEXT_YEAR}}, filled in by t() from config.js.
//
// emoji: Fluent 3D emoji file in public/emoji (see emoji.js)
// b / s: hidden bitter / sweet points
// story: how the answer reads inside the results story
// skippable: shows "Skip this one" (stored as null, counts 0 for both meters)

export const chapters = {
    everyday: {
        n: 1,
        title: 'Everyday Shege',
        intro: "Let's start with the small, everyday wahala we all saw.",
        mood: 'everyday'
    },
    moments: {
        n: 2,
        title: 'Life Moments',
        intro: 'Now the real talk. Take your time, and skip anything you want.',
        mood: 'moments'
    },
    letter: {
        n: 3,
        title: 'Letter to {{NEXT_YEAR}}',
        intro: "Before we wrap it up, let's look ahead a little.",
        mood: 'letter'
    }
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

export const questions = [
    // ---------------- Chapter 1: Everyday Shege ----------------
    {
        id: 'wahala', chapter: 'everyday', type: 'single', skippable: false,
        question: 'What was your main wahala in {{YEAR}}?',
        options: [
            { label: "Money just wouldn't come in", emoji: 'money-with-wings', b: 2, story: "money that just wouldn't come in" },
            { label: 'Love matters', emoji: 'broken-heart', b: 2, story: 'love matters' },
            { label: 'Work / school pressure', emoji: 'books', b: 2, story: 'work and school pressure' },
            { label: "My health wasn't great", emoji: 'face-with-thermometer', b: 3, story: 'your health' },
            { label: 'Family palava', emoji: 'house-with-garden', b: 2, story: 'family palava' },
            { label: 'Everything at once', emoji: 'loudly-crying-face', b: 3, story: 'everything, all at once' },
            { label: 'No wahala at all (really?)', emoji: 'smiling-face-with-sunglasses', s: 1, story: 'nothing, if we believe you' }
        ]
    },
    {
        id: 'nepa', chapter: 'everyday', type: 'scale', skippable: true,
        question: 'How many times did NEPA take light in your area this year?',
        min: 0, max: 100, step: 10, suffix: '+',
        labels: ['Never (lie!)', 'I lost count'],
        weight: (v) => ({ b: v / 20 })
    },
    {
        id: 'network', chapter: 'everyday', type: 'multi', skippable: true,
        question: 'Which network gave you shege?',
        options: [
            { label: 'MTN', emoji: 'antenna-bars', b: 1 },
            { label: 'Glo', emoji: 'antenna-bars', b: 1 },
            { label: 'Airtel', emoji: 'antenna-bars', b: 1 },
            { label: '9mobile', emoji: 'antenna-bars', b: 1 },
            { label: "All of them. It's a conspiracy", emoji: 'face-with-steam-from-nose', b: 2, exclusive: true, story: 'every single network' },
            { label: "None, I'm on WiFi", emoji: 'satellite-antenna', s: 1, exclusive: true, story: 'none, because you have WiFi' }
        ]
    },
    {
        id: 'omo', chapter: 'everyday', type: 'scale', skippable: true,
        question: 'How many times did you sigh "Omo..." this year?',
        min: 0, max: 100, step: 10, suffix: '+',
        labels: ['Rarely', 'Every single day'],
        weight: (v) => ({ b: v / 25 })
    },
    {
        id: 'indomie', chapter: 'everyday', type: 'scale', skippable: true,
        question: 'How many times was Indomie your main meal?',
        min: 0, max: 100, step: 10, suffix: '+',
        labels: ['I ate well', 'Indomie gang'],
        weight: (v) => ({ b: v / 25 })
    },

    // ---------------- Chapter 2: Life Moments ----------------
    {
        id: 'hit', chapter: 'moments', type: 'multi', skippable: true, quiet: true,
        question: 'Which of these hit you in {{YEAR}}?',
        hint: 'Pick all that apply. Only you will see this.',
        options: [
            { label: 'I lost someone I love', emoji: 'dove', b: 5, loss: true, story: 'You lost someone you love.' },
            { label: 'Heartbreak / breakup', emoji: 'broken-heart', b: 3, story: 'Your heart got broken.' },
            { label: 'I lost my job or my business crashed', emoji: 'chart-decreasing', b: 3, story: 'Work or business shook under your feet.' },
            { label: 'A health scare, for me or someone close', emoji: 'hospital', b: 3, story: 'A health scare came knocking.' },
            { label: 'Someone I love japa-ed, and we had to part', emoji: 'airplane-departure', b: 2, story: 'Someone you love japa-ed, and you had to part.' },
            { label: 'Serious money wahala', emoji: 'money-with-wings', b: 2, story: 'Money wahala shook you.' },
            { label: 'Nothing too heavy', emoji: 'folded-hands', s: 1, exclusive: true }
        ]
    },
    {
        id: 'sweet', chapter: 'moments', type: 'multi', skippable: true,
        question: 'And which of these made {{YEAR}} sweet?',
        hint: 'Pick all that apply. Small wins count too.',
        options: [
            { label: 'I graduated', emoji: 'graduation-cap', s: 3, story: 'You graduated.' },
            { label: 'I got a job / a promotion', emoji: 'briefcase', s: 3, story: 'You landed a job, or moved up.' },
            { label: 'I started my own business', emoji: 'rocket', s: 3, story: 'You started your own business.' },
            { label: 'I got engaged / married', emoji: 'ring', s: 3, story: 'You got engaged, or married.' },
            { label: 'A new baby arrived, for me or my people', emoji: 'baby-bottle', s: 4, story: 'A new baby arrived in your family.' },
            { label: 'I japa-ed / relocated', emoji: 'airplane-arrival', s: 2, story: 'You moved. New city, new start.' },
            { label: 'I forgave, healed or made peace', emoji: 'white-heart', s: 3, story: 'You forgave. You healed. You made peace.' },
            { label: 'I cleared a big debt / bought something big', emoji: 'house', s: 2, story: 'You cleared a big debt, or bought something big.' },
            { label: 'Small wins, but plenty of them', emoji: 'seedling', s: 1, story: 'Small wins. Plenty of them.' }
        ]
    },
    {
        id: 'hardMonth', chapter: 'moments', type: 'single', skippable: true, grid: true,
        question: 'Which month was the hardest?',
        options: [
            ...MONTHS.map((m, i) => ({ label: m, short: m.slice(0, 3), month: i, b: 1 })),
            { label: 'The whole year, honestly', emoji: 'spiral-calendar', b: 2, wide: true }
        ]
    },
    {
        id: 'sweetMonth', chapter: 'moments', type: 'single', skippable: true, grid: true,
        question: 'Which month was the sweetest?',
        options: [
            ...MONTHS.map((m, i) => ({ label: m, short: m.slice(0, 3), month: i, s: 1 })),
            { label: 'Still waiting for it', emoji: 'hourglass-not-done', wide: true }
        ]
    },
    {
        id: 'carried', chapter: 'moments', type: 'multi', skippable: true, maxPicks: 3,
        question: 'Who held you up when things got heavy?',
        hint: 'Pick up to 3.',
        options: [
            { label: 'My family', emoji: 'house-with-garden', s: 2, story: 'your family' },
            { label: 'My friends', emoji: 'people-hugging', s: 2, story: 'your friends' },
            { label: 'My person (partner)', emoji: 'red-heart', s: 2, story: 'your person' },
            { label: 'God / my faith', emoji: 'folded-hands', s: 2, story: 'God' },
            { label: 'Church, mosque or community', emoji: 'place-of-worship', s: 2, story: 'your community' },
            { label: 'My colleagues', emoji: 'handshake', s: 2, story: 'your colleagues' },
            { label: 'Strangers who showed kindness', emoji: 'globe-showing-europe-africa', s: 2, story: 'strangers who showed you kindness' },
            { label: 'Just me, I carried myself', emoji: 'flexed-biceps', s: 2, story: 'you, yourself' },
            { label: 'Nobody, I did it alone', emoji: 'crescent-moon', alone: true, exclusive: true }
        ]
    },
    {
        id: 'survive', chapter: 'moments', type: 'multi', skippable: true, maxPicks: 3,
        question: 'What helped you survive the year?',
        hint: 'Pick up to 3.',
        options: [
            { label: 'Prayer / faith', emoji: 'folded-hands', style: 'The Faithful', story: 'prayer' },
            { label: 'Hustle, no rest', emoji: 'flexed-biceps', style: 'The Hustler', story: 'hustle with no rest' },
            { label: 'Music', emoji: 'headphone', style: 'The Vibe Keeper', story: 'loud music' },
            { label: 'Laughter and jokes', emoji: 'face-with-tears-of-joy', style: 'The Joker', story: 'laughing through it' },
            { label: 'Food', emoji: 'pot-of-food', style: 'The Foodie', story: 'good food' },
            { label: 'Sleep and a good cry', emoji: 'sleeping-face', style: 'The Soft Heart', story: 'sleep and a good cry' },
            { label: 'Family and friends', emoji: 'people-hugging', style: 'The Village Person', story: 'your people' },
            { label: 'Therapy / journaling', emoji: 'notebook', style: 'The Healer', story: 'writing it out' },
            { label: 'Just forming strong', emoji: 'smiling-face-with-sunglasses', style: 'The Iron Face', story: 'a strong face' }
        ]
    },
    {
        id: 'food', chapter: 'moments', type: 'single', skippable: true,
        question: 'If your {{YEAR}} was a food, what would it be?',
        options: [
            { label: 'Pepper soup: hot, but it healed me', emoji: 'hot-pepper', b: 2, s: 2, food: 'pepper soup', photo: 'pepper-soup', why: 'Hot. But it healed you.' },
            { label: 'Jollof: wahala, but the party still went on', emoji: 'curry-rice', b: 1, s: 2, food: 'jollof rice', photo: 'jollof', why: 'Wahala, but the party still went on.' },
            { label: 'Plain garri: I managed', emoji: 'bowl-with-spoon', b: 2, food: 'plain garri', why: 'No sugar, no milk. You managed.' },
            { label: 'Suya: spicy and sweet at once', emoji: 'oden', b: 1, s: 1, food: 'suya', why: 'Spicy and sweet at once.' },
            { label: 'Chin chin: crunchy, a little sweet', emoji: 'cookie', s: 3, food: 'chin chin', why: 'Crunchy. A little sweet.' },
            { label: 'Bitter leaf soup: bitter first, sweet later', emoji: 'leafy-green', b: 3, s: 3, food: 'bitter leaf soup', why: 'Bitter first. Sweet later.' }
        ]
    },

    // ---------------- Chapter 3: Letter to next year ----------------
    {
        id: 'anthem', chapter: 'letter', type: 'single', skippable: true,
        question: 'Pick your survival anthem for {{YEAR}}.',
        options: [
            { label: '"E go better"', emoji: 'glowing-star', tag: 'Optimist', s: 1 },
            { label: '"We move"', emoji: 'flexed-biceps', tag: 'Hustler', s: 1 },
            { label: '"Na God"', emoji: 'folded-hands', tag: 'Faithful', s: 1 },
            { label: '"Nothing spoil"', emoji: 'smiling-face-with-sunglasses', tag: 'Unbothered' },
            { label: '"I don see shege"', emoji: 'loudly-crying-face', tag: 'Realistic', b: 1 },
            { label: '"Money must made"', emoji: 'money-bag', tag: 'Focused' }
        ]
    },
    {
        id: 'word', chapter: 'letter', type: 'text', skippable: true, maxLength: 14,
        question: 'Describe your {{YEAR}} in ONE word.',
        placeholder: 'e.g. Rollercoaster',
        chips: ['Heavy', 'Blessed', 'Rough', 'Growth', 'Mixed', 'Survived']
    },
    {
        id: 'letter', chapter: 'letter', type: 'text', skippable: true, maxLength: 120, multiline: true,
        question: 'Write one line to {{NEXT_YEAR}}.',
        prefix: 'Dear {{NEXT_YEAR}},',
        placeholder: 'What do you want to tell it?',
        hint: 'This stays on your phone.',
        chips: ['Please be gentle with us.', "I'm bringing my lessons with me.", 'Be sweeter than {{YEAR}}.', 'Na God go do am.']
    }
];

export const byId = Object.fromEntries(questions.map(q => [q.id, q]));

// Flattened flow: a chapter intro screen before the first question of each chapter.
export const steps = [];
{
    let last = null;
    questions.forEach((q, qi) => {
        if (q.chapter !== last) {
            steps.push({ kind: 'chapter', chapter: q.chapter });
            last = q.chapter;
        }
        steps.push({ kind: 'question', qi });
    });
}
