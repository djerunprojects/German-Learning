# Wegweiser Deutsch

A structured German course for English speakers, from **A1 (beginner) to C1 (advanced)**. It borrows what works from Duolingo (short daily lessons, instant feedback, streaks, XP) and Busuu (real grammar explanations, can-do goals, writing practice), and builds the course around **spaced repetition** and **active recall**.

No install, no account, no build step: open `index.html` in a browser.

## ▶ Open the app

**https://claude.ai/artifact/7V3sKgCXNoyrSsrTYsP6NG**

(The hosted link is private to its owner unless shared from the page’s Share menu. In the hosted version, speaking exercises use shadowing mode because the microphone is not available there.)

## Run it yourself

- **Locally:** double-click `index.html`, or serve the folder (`python3 -m http.server`) and open `http://localhost:8000`.
- **GitHub Pages:** Settings → Pages → deploy from this branch, root folder.

Progress is saved in the browser (`localStorage`). Use **Profile → Back up or move your progress** to copy it to another device.

## What’s inside

| Level | Units | Grammar line (one focus per unit) |
|---|---|---|
| **A1** Beginner | 8 | sein & present tense · gender, articles, haben · accusative & möchten · separable verbs & time · nicht/kein, es gibt · modal verbs & stem changes · dative prepositions & imperative · müssen/dürfen/sollen & accusative pronouns |
| **A2** Elementary | 8 | Perfekt with haben; war/hatte · Perfekt with sein · dative case & dative verbs · two-way prepositions · weil/dass/wenn/ob · reflexive verbs · adjective endings · comparative & superlative |
| **B1** Intermediate | 8 | relative clauses · Präteritum · Konjunktiv II · passive · zu-infinitive, um…zu, damit · genitive · verbs with prepositions, da-/wo-compounds · Plusquamperfekt & temporal clauses |
| **B2** Upper intermediate | 8 | two-part connectors & concession · modal passive & passive alternatives · Konjunktiv II past, als ob · Konjunktiv I (indirect speech) · n-declension & adjectival nouns · participle attributes · Futur II & subjective modals · nominalisation & Funktionsverbgefüge |
| **C1** Advanced | 8 | Nominalstil ↔ Verbalstil · advanced connectors · extended attributes & advanced relatives · modal particles · idioms · formal correspondence & register · cohesion & correlates · the argumentative essay (Erörterung) |

**Totals:** 40 units · 750 words with gender, plurals and principal parts · 400 model sentences · 400 grammar drills with explanations · 40 writing tasks with model answers · 5 level tests with reading and listening texts.

### Each unit has five lessons

1. **Words I** and 2. **Words II**: new vocabulary with audio, colour-coded gender (der / die / das), recognition, listening, matching and typed recall.
3. **Grammar**: a precise explanation with tables, then multiple-choice and typed drills, each with a reason.
4. **Sentences**: build sentences from tiles (both directions), translate by typing, dictation and speaking.
5. **Unit check**: mixed typed test; 70% unlocks the next unit.

Plus a **grammar reference**, a **word list** and a **writing task** with a live checklist (word count, unit vocabulary used) and a model answer.

### Learning features

- **Spaced repetition (SM-2 style):** every word, sentence and grammar pattern you learn enters a review deck. Intervals grow as you answer correctly (1 → 3 → ~7 days → weeks → months); misses come back tomorrow. Exercises get harder as items mature (recognise → choose → produce).
- **Mistakes are re-queued** within a lesson until you get them right.
- **Typed answers** with an ä ö ü ß keyboard, tolerant of small typos but strict on articles and endings, with hints about capitalisation and umlauts.
- **Audio** via the browser’s German voice (adjustable speed); **speech recognition** for speaking exercises where the browser supports it, with a shadowing fallback.
- **Placement test** to start at your level; **level tests** (80% to pass) with reading and listening; option to test out early.
- **Progress:** streak, daily XP goal, 14-day chart, memory-strength breakdown, study hours against the ~800 hours typically needed for C1.
- **Method page:** the daily routine, realistic timeline and free immersion resources for every level, up to official C1 exam preparation (Goethe-Zertifikat C1, telc C1, TestDaF).
- Light and dark theme, works on phones.

## Reaching C1

The app gives you the structure, grammar, core vocabulary and daily practice. C1 also needs **a lot of input** (reading and listening) and **regular output** (writing and conversation). Follow the routine on the *Method* page: reviews every day, one or two lessons, 20–30 minutes of German media at your level, and from B1 on a weekly conversation with a tutor or language partner.

## Project structure

```
index.html          app shell
css/app.css         design tokens and layout (light and dark)
js/app.js           engine: router, lesson player, exercises, SRS, speech, progress
js/data/course.js   method page, pronunciation guide, reference tables
js/data/a1.js … c1.js   course content, one file per level
```

Adding content: each unit in `js/data/*.js` follows the format documented at the top of `course.js`. Exercises are generated from the data, so adding vocabulary, sentences or drills automatically adds practice.
