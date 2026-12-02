/* Course frame: method, pronunciation guide and reference tables.
   Levels are appended by a1.js … c1.js.
   Unit format:
   { title, can (can-do statement),
     grammar: { title, html },               // '<!--split-->' splits the explanation into lesson cards
     vocab: [[german, english('|' alternatives), example?]],   // nouns: "der Tisch, -e"; notes in (parentheses)
     sentences: [[german('|' alts), english('|' alts)]],
     drills: [[sentence with ___, answer('|' alts), [wrong options], explanation]],
     write: [task, model answer] } */
window.COURSE = { levels: [] };

COURSE.method = `
<div class="card prose">
  <h3>What this course does</h3>
  <p>Wegweiser takes you from zero to C1 along five lines, A1 → A2 → B1 → B2 → C1, following the Common European Framework (CEFR) that the Goethe-Institut, telc and TestDaF exams use. Every unit has one clear grammar target, a set of high-frequency words, model sentences and a writing task. Each level ends with a test you must pass with 80% to open the next.</p>
  <p>The approach combines what works in Duolingo (short daily lessons, instant feedback, streaks), Busuu (real grammar explanations, can-do goals, writing practice) and what research on language learning supports: <b>spaced repetition</b>, <b>retrieval practice</b> (producing answers, not just recognising them), <b>massive comprehensible input</b> and <b>regular output</b>.</p>
</div>
<div class="card prose">
  <h3>Your daily routine (45–60 minutes)</h3>
  <ol>
    <li><b>Reviews first (10–15 min).</b> Clear everything due in Review. Never skip this. It is what turns lessons into long-term memory.</li>
    <li><b>One or two new lessons (15–20 min).</b> Follow the line in order. Say every sentence aloud.</li>
    <li><b>Immersion (20–30 min).</b> Listen to or read something from the list for your level below. Understanding 70–90% is the sweet spot.</li>
    <li><b>Writing (2–3 times a week).</b> Do the unit’s writing task, read it aloud, correct it with the checklist, compare with the model answer. If you can, get it corrected by a teacher or a native speaker.</li>
  </ol>
  <p>Weekly: one conversation with a tutor or language partner from B1 on (italki, Tandem or a local Stammtisch). Speaking with real people is the part no app can replace.</p>
</div>
<div class="card prose">
  <h3>Realistic timeline</h3>
  <p>For an English speaker, C1 typically takes 700–900 hours of study plus regular immersion. At one hour a day that is about two to two and a half years; at two hours a day, around 12–15 months. A1 and A2 go fast; B2 → C1 is the longest stretch, because it depends on reading and listening volume more than on new grammar.</p>
  <div class="tw"><table class="tbl"><tr><th>Level</th><th>You can…</th><th>Approx. cumulative hours</th></tr>
  <tr><td>A1</td><td>introduce yourself, handle simple everyday exchanges</td><td>60–80</td></tr>
  <tr><td>A2</td><td>talk about your past, routines, shopping, travel, health</td><td>180–200</td></tr>
  <tr><td>B1</td><td>handle most travel and work situations, give opinions, tell stories</td><td>350–400</td></tr>
  <tr><td>B2</td><td>follow the news, discuss abstract topics, write clear argued texts</td><td>500–600</td></tr>
  <tr><td>C1</td><td>use German flexibly for study and work, understand implicit meaning, write well-structured complex texts</td><td>700–900</td></tr></table></div>
</div>
<div class="card prose">
  <h3>Immersion by level</h3>
  <p>These are free, widely used and level-appropriate. Pick one listening and one reading source and stick with them.</p>
  <ul>
    <li><b>A1–A2:</b> DW “Nicos Weg” video course (<a href="https://learngerman.dw.com" target="_blank" rel="noopener">learngerman.dw.com</a>) · Easy German “Super Easy German” on YouTube · Goethe-Institut “Deutsch für Dich” community exercises.</li>
    <li><b>A2–B1:</b> Nicos Weg A2/B1 · <a href="https://www.nachrichtenleicht.de" target="_blank" rel="noopener">nachrichtenleicht.de</a> (news in easy German, Deutschlandfunk) · DW “Langsam gesprochene Nachrichten” (slowly spoken news) · Easy German street interviews with subtitles.</li>
    <li><b>B1–B2:</b> <a href="https://www.tagesschau.de" target="_blank" rel="noopener">tagesschau.de</a> “Tagesschau in 100 Sekunden” · DW “Top-Thema” (articles with audio and glossary) · Easy German Podcast · German series with German subtitles (for example “Dark”, “Babylon Berlin”, “How to Sell Drugs Online (Fast)”).</li>
    <li><b>B2–C1:</b> Deutschlandfunk and Deutschlandfunk Kultur (radio and podcasts) · ZDF “Terra X” and WDR “Quarks” (science) · articles in Die Zeit, Süddeutsche Zeitung or Der Spiegel · novels such as “Tschick” (Wolfgang Herrndorf), then “Der Vorleser” (Bernhard Schlink).</li>
    <li><b>C1 exam prep:</b> official model papers (Modellsätze) for the Goethe-Zertifikat C1 on <a href="https://www.goethe.de" target="_blank" rel="noopener">goethe.de</a>, telc Deutsch C1 mock exams, or TestDaF if you plan to study at a German university.</li>
  </ul>
</div>
<div class="card prose">
  <h3>Rules that make the difference</h3>
  <ul>
    <li><b>Learn every noun with its article and plural.</b> The colours help: <b class="g-der">der</b> blue, <b class="g-die">die</b> red, <b class="g-das">das</b> green.</li>
    <li><b>Say everything aloud.</b> Pronunciation and sentence melody are learned through your mouth, not your eyes.</li>
    <li><b>Type, don’t just tap.</b> Typed answers (with ä, ö, ü, ß) build exact spelling and endings.</li>
    <li><b>Treat mistakes as data.</b> Missed items come back until they stick. Use “Hard items” weekly.</li>
    <li><b>Keep a streak, not a sprint.</b> 45 minutes every day beats 5 hours on Sunday.</li>
  </ul>
</div>`;

COURSE.sounds = `
<h3>German pronunciation guide</h3>
<p>German spelling is very regular: once you know these rules you can pronounce almost any word you read. Tap the words to hear them.</p>
<div class="tw"><table class="sounds">
<tr><th>Letters</th><th>Sound (English approximation)</th><th>Examples</th></tr>
<tr><td>a</td><td>“a” in <i>father</i>; short in closed syllables</td><td>Vater, Mann</td></tr>
<tr><td>e</td><td>long like “ay” without the glide; short like “e” in <i>bed</i>; unstressed -e = “uh”</td><td>gehen, Bett, Name</td></tr>
<tr><td>i / ie</td><td>long “ee” (ie is always long)</td><td>Bier, sieben, ist</td></tr>
<tr><td>ei / ai</td><td>“eye”</td><td>mein, Mai, Wein</td></tr>
<tr><td>eu / äu</td><td>“oy” in <i>boy</i></td><td>neu, Häuser, Deutsch</td></tr>
<tr><td>au</td><td>“ow” in <i>how</i></td><td>Haus, auch</td></tr>
<tr><td>ä</td><td>like German e (“e” in <i>bed</i>, long “air” without r)</td><td>Käse, Männer</td></tr>
<tr><td>ö</td><td>say “ay” with rounded lips</td><td>schön, können</td></tr>
<tr><td>ü</td><td>say “ee” with rounded lips</td><td>über, müde, fünf</td></tr>
<tr><td>ch (after a, o, u, au)</td><td>throat sound like Scottish <i>loch</i></td><td>Buch, acht, auch</td></tr>
<tr><td>ch (after e, i, ä, ö, ü, ei, eu, consonants)</td><td>soft hiss, like a whispered “h” in <i>huge</i></td><td>ich, Milch, Mädchen</td></tr>
<tr><td>-ig at word end</td><td>like “ich”</td><td>König, wichtig</td></tr>
<tr><td>sch</td><td>“sh”</td><td>Schule, schnell</td></tr>
<tr><td>sp / st (start of word or stem)</td><td>“shp” / “sht”</td><td>Sport, Straße, verstehen</td></tr>
<tr><td>s (before a vowel)</td><td>“z”</td><td>Sonne, Hose</td></tr>
<tr><td>ß / ss</td><td>sharp “s”</td><td>Straße, Wasser</td></tr>
<tr><td>z / tz</td><td>“ts”</td><td>Zeit, Katze</td></tr>
<tr><td>w</td><td>English “v”</td><td>Wasser, wie</td></tr>
<tr><td>v</td><td>usually “f”; “v” in many loanwords</td><td>Vater, viel, Vase</td></tr>
<tr><td>j</td><td>“y” in <i>yes</i></td><td>ja, Jahr</td></tr>
<tr><td>r</td><td>at syllable start: gargled in the throat; after vowels: vocalised, like a short “uh”</td><td>rot, Bruder, Tür</td></tr>
<tr><td>-er at word end</td><td>short open “uh/a”</td><td>Lehrer, Wasser</td></tr>
<tr><td>pf</td><td>p and f together</td><td>Apfel, Pferd</td></tr>
<tr><td>qu</td><td>“kv”</td><td>Quatsch, Quelle</td></tr>
<tr><td>b, d, g at the end</td><td>become p, t, k (final devoicing)</td><td>gelb, Hund, Tag</td></tr>
<tr><td>h after a vowel</td><td>silent; makes the vowel long</td><td>gehen, Uhr, Sohn</td></tr>
</table></div>
<h4>Stress and length</h4>
<ul>
<li>Most German words are stressed on the first syllable: <b>Ar</b>beit, <b>Fen</b>ster.</li>
<li>Inseparable prefixes (be-, ge-, er-, ver-, zer-, ent-, emp-, miss-) are never stressed: ver<b>ste</b>hen. Separable prefixes always are: <b>an</b>rufen.</li>
<li>Many foreign words stress the last syllable: Stu<b>dent</b>, Uni<b>on</b>, Musik → Mu<b>sik</b>.</li>
<li>A vowel before a double consonant is short (Bett, kommen); before h or a single consonant it is usually long (Bahn, Weg).</li>
</ul>
<h4>Practice: minimal pairs</h4>
<div class="tw"><table><tr><th>Pair</th><th>Contrast</th></tr>
<tr><td>schon – schön</td><td>o vs ö</td></tr><tr><td>Mutter – Mütter</td><td>u vs ü</td></tr>
<tr><td>Kirche – Kirsche</td><td>ch vs sch</td></tr><tr><td>Miete – Mitte</td><td>long vs short i</td></tr>
<tr><td>Bach – Bäche</td><td>throat ch vs soft ch</td></tr><tr><td>vier – wir</td><td>f vs v sound</td></tr></table></div>`;

COURSE.reference = [
  { title: 'Articles: all four cases', html: `
<div class="tw"><table><tr><th></th><th>Masculine</th><th>Feminine</th><th>Neuter</th><th>Plural</th></tr>
<tr><th>Nominative</th><td>der / ein</td><td>die / eine</td><td>das / ein</td><td>die / –</td></tr>
<tr><th>Accusative</th><td><mark>den / einen</mark></td><td>die / eine</td><td>das / ein</td><td>die / –</td></tr>
<tr><th>Dative</th><td>dem / einem</td><td>der / einer</td><td>dem / einem</td><td>den / – (+ -n on noun)</td></tr>
<tr><th>Genitive</th><td>des / eines (+ -s/-es)</td><td>der / einer</td><td>des / eines (+ -s/-es)</td><td>der / –</td></tr></table></div>
<p>kein and possessives (mein, dein, sein, ihr, unser, euer, Ihr) take the same endings as ein, and in the plural: keine / keine / keinen / keiner.</p>` },
  { title: 'Personal pronouns', html: `
<div class="tw"><table><tr><th>Nom.</th><th>Acc.</th><th>Dat.</th><th>Possessive</th></tr>
<tr><td>ich</td><td>mich</td><td>mir</td><td>mein</td></tr><tr><td>du</td><td>dich</td><td>dir</td><td>dein</td></tr>
<tr><td>er</td><td>ihn</td><td>ihm</td><td>sein</td></tr><tr><td>sie</td><td>sie</td><td>ihr</td><td>ihr</td></tr>
<tr><td>es</td><td>es</td><td>ihm</td><td>sein</td></tr><tr><td>wir</td><td>uns</td><td>uns</td><td>unser</td></tr>
<tr><td>ihr</td><td>euch</td><td>euch</td><td>euer</td></tr><tr><td>sie / Sie</td><td>sie / Sie</td><td>ihnen / Ihnen</td><td>ihr / Ihr</td></tr></table></div>` },
  { title: 'Prepositions by case', html: `
<div class="tw"><table><tr><th>Case</th><th>Prepositions</th></tr>
<tr><td>Accusative</td><td>durch, für, gegen, ohne, um, bis, entlang (after the noun)</td></tr>
<tr><td>Dative</td><td>aus, bei, mit, nach, seit, von, zu, gegenüber, ab</td></tr>
<tr><td>Two-way (Wohin? → Acc. / Wo? → Dat.)</td><td>an, auf, hinter, in, neben, über, unter, vor, zwischen</td></tr>
<tr><td>Genitive</td><td>wegen, trotz, während, statt/anstatt, innerhalb, außerhalb, aufgrund, dank, bezüglich, angesichts</td></tr></table></div>
<p>Common contractions: am (an dem), im (in dem), ans (an das), ins (in das), beim (bei dem), vom (von dem), zum (zu dem), zur (zu der).</p>` },
  { title: 'Adjective endings', html: `
<h4>After der/die/das (definite)</h4>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Nom.</th><td>der gut<b>e</b> Mann</td><td>die gut<b>e</b> Frau</td><td>das gut<b>e</b> Kind</td><td>die gut<b>en</b> Leute</td></tr>
<tr><th>Acc.</th><td>den gut<b>en</b> Mann</td><td>die gut<b>e</b> Frau</td><td>das gut<b>e</b> Kind</td><td>die gut<b>en</b> Leute</td></tr>
<tr><th>Dat.</th><td>dem gut<b>en</b> Mann</td><td>der gut<b>en</b> Frau</td><td>dem gut<b>en</b> Kind</td><td>den gut<b>en</b> Leuten</td></tr>
<tr><th>Gen.</th><td>des gut<b>en</b> Mannes</td><td>der gut<b>en</b> Frau</td><td>des gut<b>en</b> Kindes</td><td>der gut<b>en</b> Leute</td></tr></table></div>
<h4>After ein/kein/mein (indefinite)</h4>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural (keine/meine)</th></tr>
<tr><th>Nom.</th><td>ein gut<b>er</b> Mann</td><td>eine gut<b>e</b> Frau</td><td>ein gut<b>es</b> Kind</td><td>keine gut<b>en</b> Leute</td></tr>
<tr><th>Acc.</th><td>einen gut<b>en</b> Mann</td><td>eine gut<b>e</b> Frau</td><td>ein gut<b>es</b> Kind</td><td>keine gut<b>en</b> Leute</td></tr>
<tr><th>Dat.</th><td>einem gut<b>en</b> Mann</td><td>einer gut<b>en</b> Frau</td><td>einem gut<b>en</b> Kind</td><td>keinen gut<b>en</b> Leuten</td></tr>
<tr><th>Gen.</th><td>eines gut<b>en</b> Mannes</td><td>einer gut<b>en</b> Frau</td><td>eines gut<b>en</b> Kindes</td><td>keiner gut<b>en</b> Leute</td></tr></table></div>
<h4>No article</h4>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Nom.</th><td>gut<b>er</b> Wein</td><td>gut<b>e</b> Milch</td><td>gut<b>es</b> Brot</td><td>gut<b>e</b> Leute</td></tr>
<tr><th>Acc.</th><td>gut<b>en</b> Wein</td><td>gut<b>e</b> Milch</td><td>gut<b>es</b> Brot</td><td>gut<b>e</b> Leute</td></tr>
<tr><th>Dat.</th><td>gut<b>em</b> Wein</td><td>gut<b>er</b> Milch</td><td>gut<b>em</b> Brot</td><td>gut<b>en</b> Leuten</td></tr>
<tr><th>Gen.</th><td>gut<b>en</b> Weines</td><td>gut<b>er</b> Milch</td><td>gut<b>en</b> Brotes</td><td>gut<b>er</b> Leute</td></tr></table></div>
<p class="tip">Shortcut: someone in the phrase has to show the gender and case. If the article does (der, dem, den…), the adjective takes the weak -e/-en. If the article doesn’t (ein, no article), the adjective takes the strong ending that der-words would have.</p>` },
  { title: 'Verb tenses at a glance (machen / fahren)', html: `
<div class="tw"><table><tr><th>Tense</th><th>Formation</th><th>Example</th></tr>
<tr><td>Präsens</td><td>stem + ending</td><td>ich mache · er fährt</td></tr>
<tr><td>Perfekt</td><td>haben/sein + Partizip II</td><td>ich habe gemacht · er ist gefahren</td></tr>
<tr><td>Präteritum</td><td>weak: stem + -te; strong: changed stem</td><td>ich machte · er fuhr</td></tr>
<tr><td>Plusquamperfekt</td><td>hatte/war + Partizip II</td><td>ich hatte gemacht · er war gefahren</td></tr>
<tr><td>Futur I</td><td>werden + infinitive</td><td>ich werde machen · er wird fahren</td></tr>
<tr><td>Futur II</td><td>werden + Partizip II + haben/sein</td><td>er wird gefahren sein</td></tr>
<tr><td>Konjunktiv II</td><td>würde + inf.; wäre, hätte, käme…</td><td>ich würde machen · er führe</td></tr>
<tr><td>Konjunktiv I</td><td>stem + -e (indirect speech)</td><td>er mache · er fahre · er sei</td></tr>
<tr><td>Passiv</td><td>werden + Partizip II</td><td>es wird gemacht · es wurde gemacht · es ist gemacht worden</td></tr></table></div>` },
  { title: 'Word order: the verb bracket', html: `
<div class="tw"><table><tr><th>Position 1</th><th>Verb (2)</th><th>Middle field</th><th>End</th></tr>
<tr><td>Ich</td><td>stehe</td><td>jeden Tag um sieben Uhr</td><td>auf.</td></tr>
<tr><td>Morgen</td><td>will</td><td>ich mit dir ins Kino</td><td>gehen.</td></tr>
<tr><td>Gestern</td><td>habe</td><td>ich lange</td><td>gearbeitet.</td></tr></table></div>
<p>Subordinate clauses (weil, dass, wenn, ob, als, obwohl, relative clauses): the conjugated verb goes to the very end: <i>…, weil ich gestern lange <b>gearbeitet habe</b>.</i></p>
<p>Middle field order rule of thumb: <b>Te-Ka-Mo-Lo</b>: temporal → causal → modal → local: <i>Ich fahre <b>morgen</b> <b>wegen der Arbeit</b> <b>mit dem Zug</b> <b>nach Köln</b>.</i></p>` },
];
