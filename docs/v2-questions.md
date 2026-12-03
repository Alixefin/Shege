# Shege Wrapped v2 - Question List (draft 1)

Looks back at **2026**, ends with a **Letter to 2027**. 15 questions, Naija Pidgin throughout.
Every question except Q1 can be skipped ("I no wan talk am" button, counts as 0 for both meters).
Final result = balance of **Shege (bitter)** vs **Sweet**. No jokes on the grief options.

Weights: `B` = bitter points, `S` = sweet points (hidden from the user).

---

## Chapter 1 - Everyday Shege (funny, warm-up) - Q1-Q5

**Q1. Wetin be your own main wahala for 2026?** (single, required)
- Money no dey enter 💸 `B2`
- Love matter 💔 `B2`
- Work / school pressure 📚 `B2`
- Body no too dey ☹️🏥 `B3`
- Family palava 👨‍👩‍👧‍👦 `B2`
- Everything at once 😭 `B3`
- Ah, I no see wahala (lie?) 😎 `S1`

**Q2. How many times NEPA take light for your area this year?** (slider 0-100, step 10)
Labels: "Never (lie!)" to "I don lose count"  `B` = value/20

**Q3. Which network show you shege?** (multi-select)
- MTN 💛 · Glo 🟢 · Airtel ❤️ · 9mobile 💚 · All of dem, na conspiracy 😤
- None, I dey use WiFi like Oyibo 😎

**Q4. How many times you don sigh "Omo..." this year?** (slider 0-100, step 10)
Labels: "Rarely" to "Every single day"  `B` = value/25

**Q5. How many times you chop Indomie as main meal?** (slider 0-100, step 10)
Labels: "I dey live fine" to "Indomie gang"  `B` = value/25

---

## Chapter 2 - Life Moments (the bitter-sweet) - Q6-Q12

*Screen shows a softer intro line before Q6:*
"Now e don reach the real real talk. Take your time. You fit skip any."

**Q6. Which of these one hit you for 2026?** (multi-select, skippable, quiet tone)
- I lose person wey I love 🕊️ `B5`
- Heartbreak / breakup 💔 `B3`
- I lose job or my business crash 📉 `B3`
- Health scare for me or person wey dey close to me 🏥 `B3`
- Person wey I love japa, na so we part 🛫 `B2`
- Big money wahala, e shake me 💸 `B2`
- Nothing too heavy hit me 🙏 `S1`

**Q7. And which of these one sweet you for 2026?** (multi-select, skippable)
- I graduate 🎓 `S3`
- I land job / I get promotion 💼 `S3`
- I start my own business 🚀 `S3`
- I engage / I marry 💍 `S3`
- Baby don land, or person I love born 👶 `S4`
- I japa / I relocate 🛫 `S2`
- I forgive, I heal, or I make peace 🤍 `S3`
- I finally clear one big debt / buy one big thing 🏠 `S2`
- Small small wins, but dem plenty 🌱 `S1`

**Q8. Which month hard you pass?** (single, 12 months + "No month, na the whole year" )  `B+1` to month stats card

**Q9. Which month sweet you pass?** (single, 12 months + "I still dey wait for am" )  `S+1`

**Q10. Who carry you when things heavy?** (multi-select, up to 3)
- My family 👨‍👩‍👧 · My friends 🫂 · My person (partner) ❤️ · God / my faith 🙏
- Church, mosque or community 🕌⛪ · My colleagues 💼 · Strangers wey show kindness 🌍
- Na only me, I carry myself 💪 · Nobody, I just dey vibe alone 🌙
`S` = 2 per pick (max 3). "Nobody" = `S0`, but the Balance card says: "Next year, make person carry you small."

**Q11. Wetin help you survive the year?** (single)
- Prayer / faith 🙏 · Hustle, I no gree rest 💪 · Music 🎧 · Laugh and jokes 😂
- Food 🍲 · Sleep and cry 😴 · Family and friends 🫂 · Therapy / journaling 📖 · I just dey form strong 😎
Each option sets the "Survival style" label on the Title card (no points).

**Q12. If your 2026 na food, which one?** (single, fun palate-cleanser between heavy and letter)
- Pepper soup: hot but e heal me 🌶️ `B2 S2`
- Jollof: wahala dey, but party still dey 🍛 `B1 S2`
- Plain garri: I manage am 🥣 `B2 S0`
- Suya: spicy and sweet, one-one 🔥 `B1 S1`
- Chin chin: crunchy and small small sweet 🍪 `B0 S3`
- Bitter leaf soup: bitter at first, e sweet later 🍃 `B3 S3`

---

## Chapter 3 - Letter to 2027 - Q13-Q15

**Q13. Pick your survival anthem for 2026.** (single)
- "E go better" 🌟 Optimist `S1`
- "We move" 💪 Hustler `S1`
- "Na God" 🙏 Faithful `S1`
- "Nothing spoil" 😎 Unbothered `S0`
- "I don see shege" 😭 Realistic `B1`
- "Money must made" 💰 Focused `S0`

**Q14. Describe your 2026 in ONE word.** (free text, max 14 characters, skippable)
Placeholder: "e.g. Rollercoaster". Chips for quick pick: Heavy, Blessed, Rough, Growth, Mixed, Survived.

**Q15. Write one line to 2027.** (free text, max 120 characters, skippable)
Prompt: "Dear 2027, ..."
Helper chips that fill the box: "Abeg, be gentle with us." / "I carry my lessons come." / "Make e sweet pass 2026." / "Na God go do am."
Appears on the last card as a handwritten-style **Letter to 2027**. Stays in the browser only.

---

## Score and result model

- **Bitter** and **Sweet** are each normalised to 0-100.
- **Balance** = how close the two are; the result is a balance reveal, not a rank.
- Title mapping (draft):
  - Bitter high, sweet high → **"Bitter Leaf Soul"** (hurt a lot, grew a lot)
  - Bitter high, sweet low → **"Heavy Carrier"** (we dey with you, next year go lift)
  - Bitter low, sweet high → **"Butter Life Gang"**
  - Both low → **"Quiet Year"** (a calm in-between year)
  - Both mid → **"Balanced Soul"**
- Heavy Carrier and any Q6 loss option: balance card gives the warm line first, no joke. Final line is always hopeful.

## Result cards driven by the answers (draft)

1. Intro aura, "Your 2026, wrapped"
2. Everyday Shege receipt (Q1-Q5)
3. Month map (Q8, Q9)
4. Moments card: one bitter and one sweet side by side (Q6, Q7)
5. Who carried you (Q10) + survival style (Q11)
6. Food of the year (Q12)
7. **Balance reveal**: user guesses first, then the split visual
8. Title card (trading-card style, with anthem Q13 and word Q14)
9. **Letter to 2027** (Q15), final share card

## Friends mode (Wrapped Party idea, no backend)

- After the result, "Compare with a friend" creates a short link carrying the user's answers, encoded in the URL hash (stays in the browser, no server).
- The friend opens it, finishes their own Shege Wrapped, then both see a **Match** card:
  - Shared month of shege, shared anthem, balance gap
  - A "Shege Twin" score (how alike the two years were)
- Letter text and grief answers are NOT included in the link. Only the non-sensitive fields are shared (Q1-Q5, Q8, Q9, Q11-Q14 and the balance).

## Loading page (letter to 2027)

Instead of just the logo and bar, rotate lines while it loads (5s):
1. "Shege Wrapped 2026"
2. "Na so e be, but we still dey."
3. "Some things bitter, some things sweet."
4. "Dear 2027, make we talk small..."
The last line fades into the logo, then the home screen.

## Year config (single source of truth)

The year is set in ONE place: `src/config.js`.

```js
export const YEAR = 2026;          // the year being wrapped
export const NEXT_YEAR = YEAR + 1; // the letter goes here (2027)
```

- All copy uses placeholders such as `{{YEAR}}` and `{{NEXT_YEAR}}`, filled in at load time (questions, loading lines, cards, share text, filenames like `shege-wrapped-2026-3.png`).
- `index.html` gets the year at build time (Vite replaces `%YEAR%` in the title and meta tags).
- Next year: change `YEAR` once and rebuild.
- Questions that name specific months stay year-agnostic.
