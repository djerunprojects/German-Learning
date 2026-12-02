COURSE.levels.push({
  id: 'b2', name: 'B2', title: 'Upper intermediate',
  desc: 'Argue and concede, describe processes, speculate about the past, report speech, and handle formal written German.',
  units: [
    /* ---------------- B2.1 ---------------- */
    {
      title: 'Gesellschaft', can: 'I can weigh arguments, concede points and connect ideas clearly.',
      grammar: {
        title: 'Two-part connectors and concession',
        html: `
<div class="tw"><table><tr><th>Connector</th><th>Meaning</th><th>Example</th></tr>
<tr><td>sowohl … als auch</td><td>both … and</td><td>Das Projekt hat <b>sowohl</b> Vorteile <b>als auch</b> Nachteile.</td></tr>
<tr><td>nicht nur … sondern auch</td><td>not only … but also</td><td>Sie spricht <b>nicht nur</b> Deutsch, <b>sondern auch</b> Arabisch.</td></tr>
<tr><td>entweder … oder</td><td>either … or</td><td><b>Entweder</b> wir fahren heute, <b>oder</b> wir bleiben bis Montag.</td></tr>
<tr><td>weder … noch</td><td>neither … nor</td><td>Er hat <b>weder</b> Zeit <b>noch</b> Geld.</td></tr>
<tr><td>zwar … aber</td><td>admittedly … but</td><td>Die Stadt ist <b>zwar</b> teuer, <b>aber</b> sehr lebenswert.</td></tr>
<tr><td>je … desto/umso</td><td>the more … the more</td><td><b>Je</b> mehr man liest, <b>desto</b> besser schreibt man.</td></tr>
<tr><td>einerseits … andererseits</td><td>on the one hand … on the other</td><td><b>Einerseits</b> ist es bequem, <b>andererseits</b> ist es teuer.</td></tr></table></div>
<p class="tip">je + comparative + verb <b>at the end</b>, then desto + comparative + verb <b>in position 2</b>: <i>Je <b>älter</b> man <b>wird</b>, desto <b>ruhiger</b> <b>wird</b> man.</i></p>
<!--split-->
<h4>Concession: obwohl, trotzdem, trotz</h4>
<div class="tw"><table><tr><th>Type</th><th>Word order</th><th>Example</th></tr>
<tr><td>Subordinating</td><td>obwohl … verb last</td><td><b>Obwohl</b> es regnet, gehen wir spazieren.</td></tr>
<tr><td>Adverb (position 1 or after verb)</td><td>trotzdem + verb</td><td>Es regnet. <b>Trotzdem</b> gehen wir spazieren.</td></tr>
<tr><td>Preposition</td><td>trotz + genitive</td><td><b>Trotz des Regens</b> gehen wir spazieren.</td></tr></table></div>
<p>The same pattern for cause: <b>weil</b> (verb last) · <b>deshalb/deswegen/daher</b> (position 1, verb follows) · <b>wegen</b> + genitive.</p>
<p><i>Er war krank. <b>Deshalb</b> blieb er zu Hause.</i></p>`
      },
      vocab: [
        ['die Gesellschaft, -en', 'society|company'], ['die Gleichberechtigung', 'equality|equal rights'], ['die Armut', 'poverty'],
        ['der Wohlstand', 'prosperity|affluence'], ['die Integration', 'integration'], ['die Herausforderung, -en', 'challenge'],
        ['der Vorteil, -e', 'advantage'], ['der Nachteil, -e', 'disadvantage'], ['die Meinung, -en', 'opinion'],
        ['überzeugen (von + Dat.)', 'to convince (of)'], ['zustimmen (+ Dat.)', 'to agree (with)'], ['widersprechen (+ Dat.)', 'to contradict'],
        ['benachteiligt', 'disadvantaged'], ['gerecht', 'fair|just'], ['die Gerechtigkeit', 'justice|fairness'],
        ['die Vielfalt', 'diversity|variety'], ['das Vorurteil, -e', 'prejudice'], ['einerseits … andererseits', 'on the one hand … on the other hand'],
        ['trotzdem', 'nevertheless|still|anyway'],
      ],
      sentences: [
        ['Die Globalisierung hat sowohl Vorteile als auch Nachteile.', 'Globalisation has both advantages and disadvantages.|Globalization has both advantages and disadvantages.'],
        ['Er hat weder Zeit noch Lust.', 'He has neither time nor inclination.|He has neither the time nor the desire.'],
        ['Je mehr ich darüber nachdenke, desto unsicherer werde ich.', 'The more I think about it, the more uncertain I become.|The more I think about it, the less sure I get.'],
        ['Die Miete ist zwar hoch, aber die Lage ist perfekt.', 'The rent is high, admittedly, but the location is perfect.|Admittedly the rent is high, but the location is perfect.'],
        ['Obwohl sie wenig verdient, spendet sie viel.', 'Although she earns little, she donates a lot.|Although she doesn\'t earn much, she donates a lot.'],
        ['Es war spät. Trotzdem haben wir weiterdiskutiert.', 'It was late. Nevertheless we kept on discussing.|It was late. We carried on discussing anyway.'],
        ['Einerseits ist das Leben in der Stadt bequem, andererseits ist es teuer.', 'On the one hand life in the city is convenient, on the other hand it is expensive.'],
        ['Ich stimme dir in diesem Punkt nicht zu.', 'I do not agree with you on this point.|I don\'t agree with you on this point.'],
        ['Vorurteile entstehen oft aus Unwissenheit.', 'Prejudices often arise from ignorance.|Prejudice often comes from ignorance.'],
        ['Gleichberechtigung ist nicht nur ein Frauenthema, sondern betrifft alle.', 'Equality is not only a women\'s issue but affects everyone.|Equal rights are not just a women\'s issue, but affect everyone.'],
      ],
      drills: [
        ['Er spricht ___ Englisch noch Französisch.', 'weder', ['entweder', 'sowohl'], 'weder … noch = neither … nor.'],
        ['___ du kommst mit, oder du bleibst hier.', 'Entweder', ['Weder', 'Sowohl'], 'entweder … oder = either … or.'],
        ['Sie ist sowohl klug ___ fleißig.', 'als auch', ['sondern auch', 'noch'], 'sowohl … als auch.'],
        ['Je länger ich warte, ___ nervöser werde ich.', 'desto', ['als', 'so'], 'je … desto.'],
        ['Je mehr man übt, desto besser ___ man.', 'spricht', ['man spricht', 'sprechen'], 'After desto + comparative, the verb comes next (position 2 logic).'],
        ['___ es kalt war, gingen wir schwimmen.', 'Obwohl', ['Trotzdem', 'Trotz'], 'Subordinate clause, verb last → obwohl.'],
        ['Es war kalt. ___ gingen wir schwimmen.', 'Trotzdem', ['Obwohl', 'Trotz'], 'Adverb in position 1, verb follows → trotzdem.'],
        ['___ der Kälte gingen wir schwimmen.', 'Trotz', ['Obwohl', 'Trotzdem'], 'Preposition + genitive → trotz.'],
        ['Er war müde. ___ ging er früh ins Bett.', 'Deshalb', ['Weil', 'Obwohl'], 'Consequence adverb → deshalb + verb.'],
        ['Das Auto ist ___ alt, aber es fährt noch gut.', 'zwar', ['nicht nur', 'sowohl'], 'zwar … aber concedes a point.'],
      ],
      write: ['Erörtere kurz: „Sollte es in Deutschland ein bedingungsloses Grundeinkommen geben?“ Nenne Vor- und Nachteile und deine Meinung. Benutze mindestens vier zweiteilige Konnektoren.', 'Die Idee eines bedingungslosen Grundeinkommens wird seit Jahren diskutiert. Einerseits könnte es Armut verringern und den Menschen mehr Freiheit geben. Wer finanziell abgesichert ist, kann sowohl eine Ausbildung machen als auch sich um Familie oder Ehrenamt kümmern. Andererseits stellt sich die Frage der Finanzierung. Das Grundeinkommen wäre zwar gerecht verteilt, aber es würde sehr hohe Steuern erfordern. Kritiker befürchten außerdem, dass weniger Menschen arbeiten würden. Je mehr ich darüber lese, desto mehr glaube ich, dass ein Test in kleinem Rahmen sinnvoll wäre. Obwohl ich die Idee grundsätzlich gut finde, halte ich eine sofortige Einführung weder für realistisch noch für sinnvoll.'],
    },
    /* ---------------- B2.2 ---------------- */
    {
      title: 'Wissenschaft und Technik', can: 'I can describe processes and results formally, using passive and its alternatives.',
      grammar: {
        title: 'Passive with modals, Zustandspassiv, passive alternatives',
        html: `
<h4>Passive with modal verbs</h4>
<div class="tw"><table><tr><th>Tense</th><th>Example</th></tr>
<tr><td>Präsens</td><td>Die Daten <b>müssen</b> geprüft <b>werden</b>.</td></tr>
<tr><td>Präteritum</td><td>Die Daten <b>mussten</b> geprüft <b>werden</b>.</td></tr>
<tr><td>Perfekt (rare)</td><td>Die Daten <b>haben</b> geprüft werden <b>müssen</b>.</td></tr>
<tr><td>Subordinate clause</td><td>…, weil die Daten geprüft werden <b>müssen</b>.</td></tr></table></div>
<h4>Zustandspassiv (state): sein + Partizip II</h4>
<p>Vorgangspassiv describes the process, Zustandspassiv the result: <i>Die Tür <b>wird</b> geschlossen</i> (someone is closing it) → <i>Die Tür <b>ist</b> geschlossen</i> (it is closed). Past: <i>Die Tür <b>war</b> geschlossen.</i></p>
<!--split-->
<h4>Alternatives to the passive</h4>
<div class="tw"><table><tr><th>Construction</th><th>Meaning</th><th>Example → Passive equivalent</th></tr>
<tr><td>man + active</td><td>neutral</td><td><b>Man</b> testet das Gerät. = Das Gerät wird getestet.</td></tr>
<tr><td>sich lassen + inf.</td><td>can be done</td><td>Das Problem <b>lässt sich</b> lösen. = … kann gelöst werden.</td></tr>
<tr><td>sein + zu + inf.</td><td>can / must be done</td><td>Das Problem <b>ist</b> leicht <b>zu lösen</b>. Die Regeln <b>sind</b> <b>zu beachten</b> (must).</td></tr>
<tr><td>adjective in -bar / -lich</td><td>can be done</td><td>Das Problem ist <b>lösbar</b>. Die Schrift ist <b>unleserlich</b>.</td></tr>
<tr><td>bekommen + PII</td><td>receiving</td><td>Ich <b>bekomme</b> das Paket <b>geliefert</b>. = Mir wird das Paket geliefert.</td></tr></table></div>
<p class="tip">sein + zu + infinitive is ambiguous between possibility and obligation. Context decides: <i>Der Antrag ist bis Freitag einzureichen</i> = must be submitted.</p>`
      },
      vocab: [
        ['die Forschung, -en', 'research'], ['der Wissenschaftler, -', 'scientist'], ['die Erfindung, -en', 'invention'],
        ['entwickeln', 'to develop'], ['erforschen', 'to research|to explore'], ['das Ergebnis, -se', 'result|outcome'],
        ['der Versuch, -e', 'experiment|attempt'], ['beweisen (bewies, hat bewiesen)', 'to prove'], ['die Entdeckung, -en', 'discovery'],
        ['die künstliche Intelligenz', 'artificial intelligence'], ['das Gerät, -e', 'device|appliance'], ['die Daten (Pl.)', 'data'],
        ['messen (misst, maß, hat gemessen)', 'to measure'], ['durchführen (führt durch)', 'to carry out|to conduct'],
        ['nachweisen (wies nach, hat nachgewiesen)', 'to prove|to detect|to demonstrate'], ['machbar', 'feasible|doable'],
        ['unvermeidlich', 'inevitable|unavoidable'], ['die Voraussetzung, -en', 'prerequisite|requirement'], ['bahnbrechend', 'groundbreaking|pioneering'],
      ],
      sentences: [
        ['Die Ergebnisse müssen noch überprüft werden.', 'The results still have to be checked.|The results must still be verified.'],
        ['Das Experiment wurde mehrmals durchgeführt.', 'The experiment was carried out several times.|The experiment was conducted several times.'],
        ['Das Labor ist am Wochenende geschlossen.', 'The laboratory is closed at the weekend.|The lab is closed on weekends.'],
        ['Dieses Problem lässt sich leicht lösen.', 'This problem can be solved easily.|This problem is easy to solve.'],
        ['Die Wirkung ist wissenschaftlich nicht nachweisbar.', 'The effect cannot be scientifically proven.|The effect is not scientifically demonstrable.'],
        ['Die Anweisungen sind genau zu befolgen.', 'The instructions must be followed exactly.|The instructions are to be followed precisely.'],
        ['Künstliche Intelligenz wird in vielen Bereichen eingesetzt.', 'Artificial intelligence is used in many areas.|AI is being used in many fields.'],
        ['Man hat bewiesen, dass die Theorie stimmt.', 'It has been proven that the theory is correct.|They proved that the theory is right.'],
        ['Ohne diese Erfindung wäre das Internet nicht möglich gewesen.', 'Without this invention the internet would not have been possible.|Without this invention, the internet wouldn\'t have been possible.'],
        ['Das Projekt ist technisch machbar, aber sehr teuer.', 'The project is technically feasible but very expensive.|The project is technically feasible, but very expensive.'],
      ],
      drills: [
        ['Der Bericht muss bis morgen geschrieben ___.', 'werden', ['worden', 'sein'], 'Modal + PII + werden.'],
        ['Das Geschäft ___ schon geschlossen. (state)', 'ist', ['wird', 'wurde'], 'Zustandspassiv: sein + PII.'],
        ['Die Tür ___ gerade geschlossen. (process)', 'wird', ['ist', 'hat'], 'Vorgangspassiv: werden + PII.'],
        ['Das Rätsel lässt ___ nicht lösen.', 'sich', ['es', 'man'], 'sich lassen + infinitive = can be done.'],
        ['Die Aufgabe ist leicht zu ___.', 'lösen', ['gelöst', 'lösend'], 'sein + zu + infinitive.'],
        ['Das Wasser ist nicht ___. (can\'t be drunk)', 'trinkbar', ['trinklich', 'getrunken'], '-bar adjective = can be done.'],
        ['___ testet das Medikament an Freiwilligen.', 'Man', ['Es', 'Sich'], 'man + active verb.'],
        ['Ich bekomme die Möbel morgen ___. (liefern)', 'geliefert', ['liefern', 'zu liefern'], 'bekommen + PII.'],
        ['Die Studie konnte nicht veröffentlicht ___.', 'werden', ['worden', 'wird'], 'Modal (Präteritum) + PII + werden.'],
        ['Die Formulare sind bis Freitag ___. (einreichen)', 'einzureichen', ['zu einreichen', 'eingereicht'], 'sein + zu + inf.; separable: ein-zu-reichen.'],
      ],
      write: ['Beschreib eine Erfindung, die das Leben verändert hat. Wie wurde sie entwickelt? Wie wird sie heute genutzt? Benutze Passiv und Passiv-Ersatzformen.', 'Das Smartphone ist eine der wichtigsten Erfindungen der letzten Jahrzehnte. Das erste iPhone wurde 2007 vorgestellt, aber die Technik dafür war über viele Jahre entwickelt worden. Heute werden Smartphones fast überall eingesetzt: Mit ihnen lassen sich Fahrkarten kaufen, Bankgeschäfte erledigen und Fotos bearbeiten. Viele Aufgaben, die früher nur am Computer zu erledigen waren, sind heute unterwegs machbar. Allerdings ist die ständige Erreichbarkeit nicht unproblematisch. Es muss noch genauer erforscht werden, wie sich die intensive Nutzung auf unsere Konzentration auswirkt.'],
    },
    /* ---------------- B2.3 ---------------- */
    {
      title: 'Hätte, wäre, wenn', can: 'I can talk about unreal past situations, regrets and comparisons.',
      grammar: {
        title: 'Konjunktiv II past; als ob; irreal clauses',
        html: `
<h4>Form: hätte / wäre + Partizip II</h4>
<p>For situations in the past that did not happen (regrets, criticism, speculation):</p>
<p><i>Wenn ich früher aufgestanden <b>wäre</b>, <b>hätte</b> ich den Zug nicht <b>verpasst</b>.</i><br>(If I had got up earlier, I wouldn’t have missed the train.)</p>
<div class="tw"><table><tr><th>Use</th><th>Example</th></tr>
<tr><td>Regret / wish</td><td>Ich <b>hätte</b> mehr <b>lernen sollen</b>. Wenn ich doch nur mehr Zeit <b>gehabt hätte</b>!</td></tr>
<tr><td>Criticism</td><td>Du <b>hättest</b> mich anrufen <b>können</b>!</td></tr>
<tr><td>Almost happened</td><td>Ich <b>wäre</b> fast <b>gefallen</b>.</td></tr>
<tr><td>Unreal condition</td><td>Wenn es nicht geregnet <b>hätte</b>, <b>wären</b> wir gekommen.</td></tr></table></div>
<p class="tip">With a modal verb: hätte + infinitive + modal infinitive (double infinitive): <i>Du <b>hättest</b> das sagen <b>müssen</b>.</i> In a subordinate clause hätte comes <b>before</b> the double infinitive: <i>…, dass du das <b>hättest</b> sagen müssen.</i></p>
<!--split-->
<h4>Conditions without wenn</h4>
<p>The verb moves to position 1: <i><b>Hätte</b> ich das gewusst, wäre ich gekommen.</i> (= Wenn ich das gewusst hätte, …)</p>
<h4>als ob / als wenn / als (+ inversion)</h4>
<p>Unreal comparisons use Konjunktiv II: <i>Er tut so, <b>als ob</b> er alles <b>wüsste</b>. Sie sieht aus, <b>als hätte</b> sie nicht geschlafen.</i> (After bare <b>als</b>, the verb comes directly.)</p>
<h4>Other irreal structures</h4>
<p><i><b>Beinahe</b> hätte ich es vergessen. <b>An deiner Stelle</b> hätte ich anders reagiert. <b>Ohne</b> deine Hilfe hätte ich es nicht geschafft. Es ist zu spät, <b>als dass</b> wir noch etwas ändern <b>könnten</b>.</i></p>`
      },
      vocab: [
        ['bereuen', 'to regret'], ['verpassen', 'to miss (a train, chance)'], ['die Gelegenheit, -en', 'opportunity|occasion'],
        ['die Entscheidung, -en', 'decision'], ['das Schicksal, -e', 'fate|destiny'], ['der Zufall, ¨-e', 'coincidence|chance'],
        ['zufällig', 'by chance|coincidentally'], ['beinahe', 'almost|nearly'], ['vermeiden (vermied, hat vermieden)', 'to avoid'],
        ['ahnen', 'to suspect|to have an inkling'], ['die Vorstellung, -en', 'idea|notion|performance'], ['sich vorstellen (+ Dat.)', 'to imagine'],
        ['ändern', 'to change|to alter'], ['rechtzeitig', 'in time|on time'], ['der Fehler, -', 'mistake|error'],
        ['vorhersehen (sah vorher, hat vorhergesehen)', 'to foresee|to predict'], ['die Reue', 'regret|remorse'], ['enttäuscht', 'disappointed'],
        ['erleichtert', 'relieved'],
      ],
      sentences: [
        ['Wenn ich das gewusst hätte, wäre ich nicht gekommen.', 'If I had known that, I would not have come.|If I had known that, I wouldn\'t have come.'],
        ['Du hättest mich anrufen können!', 'You could have called me!|You could have phoned me!'],
        ['Ich hätte mehr lernen sollen.', 'I should have studied more.|I should have learned more.'],
        ['Beinahe hätte ich den Zug verpasst.|Ich hätte beinahe den Zug verpasst.', 'I almost missed the train.|I nearly missed the train.'],
        ['Hätten wir früher angefangen, wären wir jetzt fertig.', 'If we had started earlier, we would be finished now.|Had we started earlier, we would be done now.'],
        ['Er tut so, als ob er nichts gehört hätte.', 'He acts as if he had not heard anything.|He is pretending he hasn\'t heard anything.|He acts as if he hadn\'t heard anything.'],
        ['Ohne deine Hilfe hätte ich es nicht geschafft.', 'Without your help I would not have managed it.|I wouldn\'t have made it without your help.'],
        ['Sie sieht aus, als hätte sie die ganze Nacht nicht geschlafen.', 'She looks as if she hadn\'t slept all night.|She looks as though she had not slept all night.'],
        ['Das hätte niemand vorhersehen können.', 'Nobody could have foreseen that.|No one could have predicted that.'],
        ['Ich bereue nichts.', 'I regret nothing.|I don\'t regret anything.'],
      ],
      drills: [
        ['Wenn ich Zeit gehabt ___, wäre ich gekommen.', 'hätte', ['wäre', 'habe'], 'haben → hätte gehabt.'],
        ['Wenn er früher losgefahren ___, wäre er pünktlich gewesen.', 'wäre', ['hätte', 'war'], 'losfahren takes sein → wäre losgefahren.'],
        ['Du ___ mir das sagen müssen!', 'hättest', ['wärst', 'hattest'], 'Criticism: hättest + double infinitive.'],
        ['Ich weiß, dass ich mehr ___ lernen sollen.', 'hätte', ['habe', 'hatte'], 'In a subordinate clause, hätte comes before the double infinitive.'],
        ['___ ich das gewusst, hätte ich geholfen.', 'Hätte', ['Wenn', 'Hatte'], 'Condition without wenn: verb first.'],
        ['Er redet, als ob er der Chef ___.', 'wäre', ['ist', 'war'], 'als ob + Konjunktiv II.'],
        ['Sie tut so, als ___ sie mich nicht kennen.', 'würde', ['wird', 'ob'], 'als + Konjunktiv II directly after als.'],
        ['Ich ___ fast gefallen.', 'wäre', ['hätte', 'bin'], 'fallen takes sein → wäre gefallen.'],
        ['Wenn wir den Bus nicht verpasst hätten, ___ wir jetzt zu Hause.', 'wären', ['hätten', 'würden'], 'Mixed time: past condition, present result → wären.'],
        ['Ohne dich ___ ich das nie geschafft.', 'hätte', ['wäre', 'habe'], 'schaffen takes haben → hätte geschafft.'],
      ],
      write: ['Gibt es eine Entscheidung in deinem Leben, die du heute anders treffen würdest? Was wäre passiert, wenn …? Benutze Konjunktiv II der Vergangenheit.', 'Vor zehn Jahren bekam ich die Gelegenheit, ein Jahr in Japan zu arbeiten. Ich habe abgelehnt, weil ich meine Freunde nicht verlassen wollte. Manchmal frage ich mich, was passiert wäre, wenn ich angenommen hätte. Wahrscheinlich hätte ich Japanisch gelernt und hätte viele interessante Menschen kennengelernt. Vielleicht wäre ich sogar dort geblieben. Andererseits hätte ich dann meine Frau nie getroffen. Wir haben uns zufällig auf einer Party kennengelernt, zu der ich beinahe nicht gegangen wäre. Ich bereue meine Entscheidung also nicht wirklich, aber ich hätte mir mehr Zeit nehmen sollen, darüber nachzudenken.'],
    },
    /* ---------------- B2.4 ---------------- */
    {
      title: 'Nachrichten', can: 'I can report what others have said in a neutral, formal way.',
      grammar: {
        title: 'Konjunktiv I (indirect speech)',
        html: `
<p>In news, reports and formal writing, <b>Konjunktiv I</b> signals that you are reporting someone else’s words without vouching for them.</p>
<h4>Form: infinitive stem + Konjunktiv endings</h4>
<div class="tw"><table><tr><th></th><th>haben</th><th>können</th><th>kommen</th><th>sein (irregular)</th></tr>
<tr><td>ich</td><td>habe*</td><td>könne</td><td>komme*</td><td>sei</td></tr>
<tr><td>du</td><td>habest</td><td>könnest</td><td>kommest</td><td>sei(e)st</td></tr>
<tr><td><b>er/sie/es</b></td><td><b>habe</b></td><td><b>könne</b></td><td><b>komme</b></td><td><b>sei</b></td></tr>
<tr><td>wir</td><td>haben*</td><td>können*</td><td>kommen*</td><td>seien</td></tr>
<tr><td>sie/Sie</td><td>haben*</td><td>können*</td><td>kommen*</td><td>seien</td></tr></table></div>
<p>* identical to the indicative → use <b>Konjunktiv II</b> instead: <i>Sie sagen, sie <b>hätten</b> keine Zeit. (not: haben)</i></p>
<p class="tip">In practice you need the <b>er/sie/es</b> forms most: he <b>sei</b>, <b>habe</b>, <b>könne</b>, <b>müsse</b>, <b>wolle</b>, <b>werde</b>, <b>gehe</b>…</p>
<!--split-->
<h4>Tenses in indirect speech</h4>
<div class="tw"><table><tr><th>Direct speech</th><th>Indirect speech</th></tr>
<tr><td>„Ich <b>bin</b> müde.“</td><td>Er sagt, er <b>sei</b> müde.</td></tr>
<tr><td>„Ich <b>habe</b> nichts gesehen.“ / „Ich <b>sah</b> nichts.“</td><td>Er sagt, er <b>habe</b> nichts <b>gesehen</b>. (all past tenses → habe/sei + PII)</td></tr>
<tr><td>„Ich <b>werde</b> kommen.“</td><td>Er sagt, er <b>werde</b> kommen.</td></tr>
<tr><td>„Kommen Sie morgen!“</td><td>Er sagt, ich <b>solle</b> morgen kommen. (commands → sollen)</td></tr>
<tr><td>„Kommst du?“</td><td>Er fragt, <b>ob</b> ich <b>komme</b>.</td></tr></table></div>
<p>dass is optional: <i>Sie sagte, <b>dass</b> sie keine Zeit <b>habe</b>. = Sie sagte, sie <b>habe</b> keine Zeit.</i> Pronouns shift to the reporter’s perspective.</p>
<p>Signal phrases: laut (+ Dat./Gen.), nach Angaben (+ Gen.), zufolge (after the noun, + Dat.): <i>Dem Bericht <b>zufolge</b> …</i></p>`
      },
      vocab: [
        ['die Nachrichten (Pl.)', 'news'], ['die Meldung, -en', 'report|announcement|news item'], ['berichten (über + Akk.)', 'to report (on)'],
        ['behaupten', 'to claim|to assert'], ['erklären', 'to explain|to declare'], ['betonen', 'to emphasise|to stress'],
        ['bestätigen', 'to confirm'], ['dementieren', 'to deny (officially)'], ['der Sprecher, -', 'spokesperson|speaker'],
        ['die Regierung, -en', 'government'], ['der Bürgermeister, -', 'mayor'], ['die Wahl, -en', 'election|choice'],
        ['der Vorwurf, ¨-e', 'accusation|reproach'], ['die Quelle, -n', 'source'], ['laut (+ Dat./Gen.)', 'according to'],
        ['zufolge (+ Dat.)', 'according to', 'Dem Bericht zufolge …'], ['angeblich', 'allegedly|supposedly'], ['die Umfrage, -n', 'survey|poll'],
        ['ankündigen (kündigt an)', 'to announce'],
      ],
      sentences: [
        ['Der Minister sagte, er sei über die Lage gut informiert.', 'The minister said he was well informed about the situation.'],
        ['Die Polizei berichtet, der Fahrer habe den Unfall verursacht.', 'The police report that the driver caused the accident.|The police report the driver caused the accident.'],
        ['Sie behauptet, sie habe das Geld nie gesehen.', 'She claims she never saw the money.|She claims that she has never seen the money.'],
        ['Der Sprecher erklärte, man werde die Vorwürfe prüfen.', 'The spokesperson explained that the accusations would be examined.|The spokesman said they would look into the allegations.'],
        ['Laut einer Umfrage sind 60 Prozent dagegen.', 'According to a survey, 60 percent are against it.|According to a poll, 60 per cent are against it.'],
        ['Die Firma bestätigte, dass sie Stellen abbauen werde.', 'The company confirmed that it would cut jobs.'],
        ['Er fragte, ob wir Zeit hätten.', 'He asked whether we had time.|He asked if we had time.'],
        ['Die Ärztin sagte, ich solle mich schonen.', 'The doctor said I should take it easy.|The doctor told me to rest.'],
        ['Dem Bericht zufolge ist die Arbeitslosigkeit gesunken.', 'According to the report, unemployment has fallen.|According to the report, unemployment has gone down.'],
        ['Die Regierung kündigte an, die Steuern zu senken.', 'The government announced that it would lower taxes.|The government announced it would cut taxes.'],
      ],
      drills: [
        ['Er sagt, er ___ krank. (sein)', 'sei', ['ist', 'wäre'], 'Konjunktiv I of sein: er sei.'],
        ['Sie sagt, sie ___ keine Zeit. (haben)', 'habe', ['hat', 'hätte'], 'Konjunktiv I: sie habe.'],
        ['Sie sagen, sie ___ keine Zeit. (haben)', 'hätten', ['haben', 'habe'], 'sie haben = indicative → use Konjunktiv II: hätten.'],
        ['Er erklärte, er ___ morgen kommen. (werden)', 'werde', ['wird', 'würde'], 'Konjunktiv I of werden: er werde.'],
        ['Sie behauptet, sie ___ das nicht gewusst.', 'habe', ['hat', 'sei'], 'Past in indirect speech: habe + PII.'],
        ['Er sagt, er ___ gestern nach Hause gegangen.', 'sei', ['habe', 'ist'], 'gehen takes sein → sei gegangen.'],
        ['Der Chef sagte, wir ___ pünktlich sein.', 'sollten', ['sollen', 'solle'], 'Command → sollen; wir sollen = indicative → sollten.'],
        ['Sie fragt, ___ ich mitkomme.', 'ob', ['dass', 'wenn'], 'Indirect yes/no question → ob.'],
        ['Der Zeuge sagte, er ___ nichts sehen. (können)', 'könne', ['kann', 'konnte'], 'Konjunktiv I: er könne.'],
        ['Dem Bericht ___ gibt es Probleme.', 'zufolge', ['laut', 'nach'], 'zufolge follows the noun (dative).'],
      ],
      write: ['Fasse eine aktuelle Nachricht zusammen, die du gelesen oder gehört hast. Gib die Aussagen der beteiligten Personen in indirekter Rede wieder.', 'Wie die Stadtverwaltung am Montag mitteilte, soll die Innenstadt ab nächstem Jahr weitgehend autofrei werden. Der Bürgermeister erklärte, die Luftqualität habe sich in den letzten Jahren deutlich verschlechtert und man müsse jetzt handeln. Es werde zusätzliche Buslinien und mehr Fahrradwege geben. Vertreter des Einzelhandels kritisierten den Plan. Sie befürchten, die Kunden würden in Zukunft lieber in Einkaufszentren am Stadtrand fahren. Einer Umfrage zufolge unterstützt jedoch eine Mehrheit der Bürger die Pläne. Die endgültige Entscheidung werde im März getroffen, so ein Sprecher der Stadt.'],
    },
    /* ---------------- B2.5 ---------------- */
    {
      title: 'Wirtschaft', can: 'I can discuss business and the economy with precise noun and adjective forms.',
      grammar: {
        title: 'n-declension, adjectival nouns, full adjective declension',
        html: `
<h4>n-declension (weak masculine nouns)</h4>
<p>A group of masculine nouns adds <b>-(e)n</b> in every case except the nominative singular.</p>
<div class="tw"><table><tr><th></th><th>Singular</th><th>Plural</th></tr>
<tr><td>Nom.</td><td>der Kunde</td><td>die Kunden</td></tr>
<tr><td>Acc.</td><td>den Kunde<b>n</b></td><td>die Kunden</td></tr>
<tr><td>Dat.</td><td>dem Kunde<b>n</b></td><td>den Kunden</td></tr>
<tr><td>Gen.</td><td>des Kunde<b>n</b></td><td>der Kunden</td></tr></table></div>
<p>Which nouns? Masculine nouns in <b>-e</b> for people/animals (der Kunde, Kollege, Junge, Löwe), in <b>-ant, -ent, -ist, -at, -oge</b> (der Student, Präsident, Polizist, Kandidat, Biologe), and some others: der Mensch, Herr (den Herr<b>n</b>), Nachbar, Bauer, Held. <i>Ich habe einen Kollege<b>n</b> gefragt.</i></p>
<p class="tip">A few also add -s in the genitive: der Name → des Name<b>ns</b>, der Gedanke → des Gedanke<b>ns</b>, der Glaube, der Wille.</p>
<!--split-->
<h4>Adjectival nouns</h4>
<p>Adjectives and participles used as nouns keep <b>adjective endings</b>:</p>
<div class="tw"><table><tr><th></th><th>after der</th><th>after ein</th></tr>
<tr><td>Nom.</td><td>der Angestellt<b>e</b> / die Angestellt<b>e</b></td><td>ein Angestellt<b>er</b> / eine Angestellt<b>e</b></td></tr>
<tr><td>Acc.</td><td>den Angestellt<b>en</b></td><td>einen Angestellt<b>en</b></td></tr>
<tr><td>Plural</td><td>die Angestellt<b>en</b></td><td>– Angestellt<b>e</b></td></tr></table></div>
<p>Others: der/die Arbeitslose, Erwachsene, Deutsche, Bekannte, Verwandte, Selbstständige, Vorgesetzte. Neuter abstract: <i>das Gute, etwas Neu<b>es</b>, nichts Wichtig<b>es</b></i>.</p>
<p>Genitive adjective endings (see Library → Adjective endings): <i>die Gewinne <b>großer</b> Unternehmen · wegen <b>hoher</b> Kosten</i>.</p>`
      },
      vocab: [
        ['die Wirtschaft', 'economy|business'], ['das Unternehmen, -', 'company|enterprise'], ['der Kunde, -n', 'customer|client'],
        ['der Angestellte (ein Angestellter)', 'employee (salaried)'], ['der Arbeitslose (ein Arbeitsloser)', 'unemployed person'],
        ['der Umsatz, ¨-e', 'turnover|sales|revenue'], ['der Gewinn, -e', 'profit|gain'], ['der Verlust, -e', 'loss'],
        ['die Steuer, -n', 'tax'], ['die Konkurrenz', 'competition|competitors'], ['der Verbraucher, -', 'consumer'],
        ['steigen (stieg, ist gestiegen)', 'to rise|to increase'], ['sinken (sank, ist gesunken)', 'to fall|to sink|to decrease'],
        ['investieren', 'to invest'], ['die Nachfrage', 'demand'], ['das Angebot, -e', 'offer|supply'], ['die Inflation', 'inflation'],
        ['der Vorgesetzte (ein Vorgesetzter)', 'superior|boss'], ['wettbewerbsfähig', 'competitive'],
      ],
      sentences: [
        ['Der Umsatz ist im letzten Quartal um fünf Prozent gestiegen.', 'Turnover rose by five percent in the last quarter.|Sales increased by five per cent in the last quarter.'],
        ['Das Unternehmen hat einen neuen Kunden gewonnen.', 'The company has won a new customer.|The company gained a new client.'],
        ['Die Zahl der Arbeitslosen ist gesunken.', 'The number of unemployed people has fallen.|The number of unemployed has decreased.'],
        ['Ich habe mit einem Angestellten der Bank gesprochen.', 'I spoke with an employee of the bank.|I talked to a bank employee.'],
        ['Wegen hoher Kosten musste die Firma Stellen abbauen.', 'Because of high costs the company had to cut jobs.|Due to high costs, the firm had to cut jobs.'],
        ['Die Nachfrage nach Elektroautos wächst.', 'Demand for electric cars is growing.|The demand for electric cars is growing.'],
        ['Mein Vorgesetzter hat mir eine Gehaltserhöhung angeboten.', 'My boss offered me a pay rise.|My superior has offered me a raise.'],
        ['Der Präsident traf sich mit dem Kandidaten.', 'The president met with the candidate.|The president met the candidate.'],
        ['Die Inflation belastet vor allem die Verbraucher.', 'Inflation is a burden above all for consumers.|Inflation hits consumers in particular.'],
        ['Kleine Firmen sind oft nicht wettbewerbsfähig.', 'Small firms are often not competitive.|Small companies are often not competitive.'],
      ],
      drills: [
        ['Ich habe den ___ gefragt. (der Kollege)', 'Kollegen', ['Kollege', 'Kolleges'], 'n-declension: den Kollegen.'],
        ['Wir helfen dem ___. (der Student)', 'Studenten', ['Student', 'Students'], 'n-declension: dem Studenten.'],
        ['Kennst du Herrn Meier? – Ja, ich kenne ___ Meier.', 'Herrn', ['Herr', 'Herren'], 'der Herr → den Herrn (singular).'],
        ['Wie ist der Name des ___? (der Kunde)', 'Kunden', ['Kunde', 'Kundes'], 'n-declension genitive: des Kunden.'],
        ['Er ist ein Angestellt___ der Stadt.', 'er', ['e', 'en'], 'ein + masc. nominative → -er (adjective ending).'],
        ['Die Angestellt___ streiken. (plural)', 'en', ['e', 'er'], 'die + plural → -en.'],
        ['Ich habe etwas Interessant___ gelesen.', 'es', ['e', 'en'], 'etwas + neuter adjectival noun → -es.'],
        ['Das ist die Meinung des Präsident___.', 'en', ['s', 'es'], 'n-declension: des Präsidenten.'],
        ['Wegen hoh___ Preise kaufen die Leute weniger.', 'er', ['en', 'e'], 'Genitive plural without article → -er.'],
        ['Viele Deutsch___ machen in Spanien Urlaub.', 'e', ['en', 'er'], 'Plural without article, nominative → -e.'],
      ],
      write: ['Beschreib die wirtschaftliche Situation einer Branche oder Firma, die du kennst (Umsatz, Kunden, Konkurrenz, Zukunft).', 'Ich arbeite in der Reisebranche, die in den letzten Jahren starke Schwankungen erlebt hat. Während der Pandemie sank der Umsatz unseres Unternehmens um fast siebzig Prozent, und viele Angestellte mussten in Kurzarbeit gehen. Seitdem ist die Nachfrage wieder deutlich gestiegen. Allerdings ist die Konkurrenz durch große Onlineportale enorm. Um wettbewerbsfähig zu bleiben, investieren wir in persönliche Beratung: Viele Kunden, vor allem ältere, schätzen einen festen Ansprechpartner. Ein Problem bleibt die Inflation, denn wegen hoher Preise sparen viele Verbraucher zuerst beim Urlaub.'],
    },
    /* ---------------- B2.6 ---------------- */
    {
      title: 'Bildung', can: 'I can understand and use compact participle constructions in written German.',
      grammar: {
        title: 'Participles as adjectives (Partizipialattribute)',
        html: `
<h4>Partizip I: infinitive + d → active, simultaneous</h4>
<p><i>das <b>weinende</b> Kind (the crying child = das Kind, das weint) · steigende Preise · die <b>wachsende</b> Zahl</i></p>
<h4>Partizip II → passive or completed</h4>
<p><i>das <b>gekochte</b> Ei (the boiled egg = das Ei, das gekocht wurde) · die <b>geplante</b> Reform · der <b>angekommene</b> Zug (completed, with sein-verbs)</i></p>
<p>Both take normal <b>adjective endings</b>: <i>mit dem fahrend<b>en</b> Zug · ein gut ausgebildet<b>er</b> Lehrer</i>.</p>
<!--split-->
<h4>Extended participle attributes</h4>
<p>In formal German, a whole relative clause can be packed in front of the noun. The participle stands directly before the noun; the extra information goes between the article and the participle:</p>
<div class="tw"><table><tr><th>Participle attribute</th><th>Relative clause</th></tr>
<tr><td>die <b>seit Jahren steigenden</b> Studiengebühren</td><td>die Studiengebühren, die seit Jahren steigen</td></tr>
<tr><td>die <b>von der Regierung geplante</b> Reform</td><td>die Reform, die von der Regierung geplant wird/wurde</td></tr>
<tr><td>der <b>gestern in Berlin angekommene</b> Zug</td><td>der Zug, der gestern in Berlin angekommen ist</td></tr></table></div>
<p class="tip">Reading strategy: when an article is followed by something that is not an adjective or noun (a preposition, an adverb), jump ahead to find the noun, then read back from the participle.</p>
<h4>zu + Partizip I = must / can be done</h4>
<p><i>die <b>zu lösende</b> Aufgabe = die Aufgabe, die gelöst werden muss</i></p>`
      },
      vocab: [
        ['die Bildung', 'education'], ['das Bildungssystem, -e', 'education system'], ['die Hochschule, -n', 'university|college'],
        ['die Studiengebühr, -en', 'tuition fee'], ['die Chancengleichheit', 'equal opportunities'], ['die Weiterbildung, -en', 'further education|professional development'],
        ['das Stipendium, Stipendien', 'scholarship|grant'], ['das Fach, ¨-er', 'subject|discipline'], ['die Leistung, -en', 'performance|achievement'],
        ['fördern', 'to promote|to support|to encourage'], ['fordern', 'to demand'], ['ausgebildet', 'trained|qualified'],
        ['lebenslanges Lernen', 'lifelong learning'], ['der Lehrplan, ¨-e', 'curriculum|syllabus'], ['bewerten', 'to assess|to evaluate|to grade'],
        ['die Note, -n', 'grade|mark'], ['der Notendruck', 'pressure to get good grades'], ['wachsend', 'growing|increasing'],
        ['die Reform, -en', 'reform'],
      ],
      sentences: [
        ['Die steigenden Studiengebühren sind ein großes Problem.', 'The rising tuition fees are a big problem.|Rising tuition fees are a major problem.'],
        ['Das weinende Kind wurde von seiner Mutter getröstet.', 'The crying child was comforted by its mother.|The crying child was comforted by his mother.'],
        ['Die von der Regierung geplante Reform ist umstritten.', 'The reform planned by the government is controversial.'],
        ['Gut ausgebildete Lehrkräfte fehlen an vielen Schulen.', 'Many schools lack well-trained teachers.|Well-trained teachers are missing at many schools.'],
        ['Das Bildungssystem soll Chancengleichheit fördern.', 'The education system should promote equal opportunities.|The education system is supposed to promote equality of opportunity.'],
        ['Die Zahl der Studierenden wächst seit Jahren.', 'The number of students has been growing for years.'],
        ['Die noch zu lösenden Probleme sind enorm.', 'The problems still to be solved are enormous.|The problems that still have to be solved are huge.'],
        ['Lebenslanges Lernen wird immer wichtiger.', 'Lifelong learning is becoming more and more important.|Lifelong learning is becoming increasingly important.'],
        ['Der Notendruck an Gymnasien ist sehr hoch.', 'The pressure to get good grades at grammar schools is very high.|The pressure for grades at secondary schools is very high.'],
        ['Die im Jahr 2010 eingeführte Regel gilt noch heute.', 'The rule introduced in 2010 still applies today.|The rule that was introduced in 2010 is still valid today.'],
      ],
      drills: [
        ['das ___ Kind (das Kind, das schläft)', 'schlafende', ['geschlafene', 'schlafte'], 'Active, simultaneous → Partizip I: schlafend + -e.'],
        ['das ___ Auto (das Auto, das repariert wurde)', 'reparierte', ['reparierende', 'reparierend'], 'Passive/completed → Partizip II.'],
        ['die ___ Preise (die Preise, die steigen)', 'steigenden', ['gestiegenen', 'steigende'], 'Partizip I + plural ending after die: -en.'],
        ['mit dem ___ Zug (der Zug, der fährt)', 'fahrenden', ['gefahrenen', 'fahrende'], 'Partizip I + dative ending: -en.'],
        ['der gestern ___ Brief (der Brief, der gestern geschrieben wurde)', 'geschriebene', ['schreibende', 'geschrieben'], 'Partizip II + nominative ending after der: -e.'],
        ['die ___ Aufgabe (die Aufgabe, die gelöst werden muss)', 'zu lösende', ['gelöste', 'lösende'], 'zu + Partizip I = must be done.'],
        ['ein gut ___ Lehrer (ausbilden)', 'ausgebildeter', ['ausgebildete', 'ausbildender'], 'Partizip II + ein + masc. nom. → -er.'],
        ['die ___ Touristen (die Touristen, die angekommen sind)', 'angekommenen', ['ankommenden', 'angekommene'], 'Completed (sein-verb) → Partizip II; plural after die: -en.'],
        ['Das ist ein ___ Buch. (ein Buch, das begeistert)', 'begeisterndes', ['begeistertes', 'begeisternde'], 'Partizip I; ein + neuter → -es.'],
        ['die ___ Stimmen (die Stimmen, die abgegeben wurden)', 'abgegebenen', ['abgebenden', 'abgegebene'], 'Partizip II of abgeben; plural after die: -en.'],
      ],
      write: ['Wie sollte ein gutes Bildungssystem aussehen? Diskutiere Chancengleichheit, Noten und lebenslanges Lernen. Benutze einige Partizipialattribute.', 'Ein gutes Bildungssystem sollte vor allem Chancengleichheit fördern. Leider hängt der Bildungserfolg in vielen Ländern noch stark von der Herkunft ab. Die seit Jahren steigende Zahl privater Nachhilfeangebote zeigt, dass Familien mit wenig Geld benachteiligt sind. Kritisch sehe ich auch den hohen Notendruck. Statt ständig zu bewerten, sollten Schulen die Neugier der Kinder wecken. Außerdem brauchen wir mehr gut ausgebildete Lehrkräfte. Da sich die Arbeitswelt schnell verändert, wird lebenslanges Lernen immer wichtiger. Eine von Staat und Unternehmen gemeinsam finanzierte Weiterbildung wäre hier eine sinnvolle Lösung.'],
    },
    /* ---------------- B2.7 ---------------- */
    {
      title: 'Vermutungen', can: 'I can express degrees of certainty about the present, past and future.',
      grammar: {
        title: 'Futur I and II; subjective modal verbs',
        html: `
<h4>Futur I: werden + infinitive</h4>
<p>German often uses the present for the future (<i>Morgen fahre ich nach Bonn</i>). Futur I is used for <b>predictions, promises and assumptions</b>: <i>Es <b>wird</b> morgen <b>regnen</b>. Ich <b>werde</b> dir <b>helfen</b>. Er <b>wird</b> (wohl) krank <b>sein</b>.</i></p>
<h4>Futur II: werden + Partizip II + haben/sein</h4>
<p>Something completed by a point in the future, or an <b>assumption about the past</b>: <i>Bis Freitag <b>werde</b> ich das Buch <b>gelesen haben</b>. Er <b>wird</b> den Zug <b>verpasst haben</b>.</i> (He has probably missed the train.)</p>
<!--split-->
<h4>Modal verbs to express certainty (subjective use)</h4>
<div class="tw"><table><tr><th>Modal</th><th>Certainty</th><th>Present</th><th>Past (+ Infinitiv Perfekt)</th></tr>
<tr><td>muss</td><td>≈ 95% (must)</td><td>Er <b>muss</b> zu Hause sein.</td><td>Er <b>muss</b> es <b>vergessen haben</b>.</td></tr>
<tr><td>dürfte</td><td>≈ 75% (probably)</td><td>Das <b>dürfte</b> stimmen.</td><td>Sie <b>dürfte</b> schon <b>angekommen sein</b>.</td></tr>
<tr><td>kann / könnte</td><td>≈ 50% (may/might)</td><td>Das <b>könnte</b> ein Fehler sein.</td><td>Er <b>könnte</b> sich <b>verfahren haben</b>.</td></tr>
<tr><td>kann nicht</td><td>impossible</td><td>Das <b>kann nicht</b> sein!</td><td>Sie <b>kann</b> das <b>nicht gesagt haben</b>.</td></tr>
<tr><td>soll</td><td>hearsay (is said to)</td><td>Der Film <b>soll</b> gut sein.</td><td>Er <b>soll</b> sehr reich <b>gewesen sein</b>.</td></tr>
<tr><td>will</td><td>claim by the subject</td><td>Er <b>will</b> Arzt sein.</td><td>Sie <b>will</b> nichts <b>gesehen haben</b>.</td></tr></table></div>
<p>Adverbs: sicher, bestimmt, wahrscheinlich, vermutlich, wohl, vielleicht, möglicherweise, kaum.</p>`
      },
      vocab: [
        ['die Vermutung, -en', 'assumption|supposition|guess'], ['vermuten', 'to suppose|to assume|to suspect'], ['wahrscheinlich', 'probably|likely'],
        ['vermutlich', 'presumably|probably'], ['möglicherweise', 'possibly'], ['bestimmt', 'certainly|definitely'], ['wohl', 'probably|presumably|well'],
        ['kaum', 'hardly|scarcely'], ['die Zukunft', 'future'], ['die Prognose, -n', 'forecast|prognosis'], ['voraussagen (sagt voraus)', 'to predict'],
        ['ausschließen (schloss aus, hat ausgeschlossen)', 'to rule out|to exclude'], ['zweifeln (an + Dat.)', 'to doubt'], ['der Zweifel, -', 'doubt'],
        ['das Gerücht, -e', 'rumour|rumor'], ['verschwinden (verschwand, ist verschwunden)', 'to disappear|to vanish'], ['der Täter, -', 'perpetrator|culprit'],
        ['das Alibi, -s', 'alibi'], ['überzeugt (von + Dat.)', 'convinced (of)'],
      ],
      sentences: [
        ['Morgen wird es wahrscheinlich regnen.', 'It will probably rain tomorrow.|Tomorrow it will probably rain.'],
        ['Bis Ende des Jahres werden wir das Projekt abgeschlossen haben.', 'By the end of the year we will have completed the project.|We will have finished the project by the end of the year.'],
        ['Er ist nicht da. Er wird den Bus verpasst haben.', 'He is not here. He has probably missed the bus.|He isn\'t here. He will have missed the bus.'],
        ['Sie muss ihren Schlüssel verloren haben.', 'She must have lost her key.'],
        ['Das kann nicht stimmen!', 'That can\'t be right!|That cannot be true!'],
        ['Der neue Film soll sehr spannend sein.', 'The new film is said to be very exciting.|The new movie is supposed to be very exciting.'],
        ['Er will den Täter gesehen haben.', 'He claims to have seen the perpetrator.|He claims he saw the culprit.'],
        ['Das dürfte das Problem sein.', 'That is probably the problem.|That\'s likely to be the problem.'],
        ['Man kann nicht ausschließen, dass es Probleme gibt.', 'You cannot rule out that there will be problems.|It cannot be ruled out that there are problems.'],
        ['Ich zweifle daran, dass er die Wahrheit sagt.', 'I doubt that he is telling the truth.|I doubt he is telling the truth.'],
      ],
      drills: [
        ['Ich bin sicher: Er ___ zu Hause sein. (95%)', 'muss', ['soll', 'kann'], 'Near certainty → muss.'],
        ['Man sagt, das Restaurant ___ sehr gut sein.', 'soll', ['will', 'muss'], 'Hearsay → sollen.'],
        ['Er behauptet, er ___ krank gewesen sein.', 'will', ['soll', 'muss'], 'The subject claims it himself → wollen.'],
        ['Sie ist nicht da. Sie muss den Termin vergessen ___.', 'haben', ['hat', 'sein'], 'Assumption about the past: modal + PII + haben.'],
        ['Er kann noch nicht angekommen ___.', 'sein', ['haben', 'werden'], 'ankommen takes sein → angekommen sein.'],
        ['Bis morgen ___ ich den Bericht geschrieben haben.', 'werde', ['würde', 'wurde'], 'Futur II: werde + PII + haben.'],
        ['Das ___ wohl ein Missverständnis sein.', 'wird', ['wurde', 'würde'], 'Futur I for a present assumption: wird … sein.'],
        ['Das ___ kaum stimmen. (75% → probably not)', 'dürfte', ['durfte', 'darf'], 'dürfte expresses probability.'],
        ['Das ___ nicht wahr sein! (impossible)', 'kann', ['muss', 'soll'], 'kann nicht = impossible.'],
        ['Ich ___ dir morgen bestimmt helfen. (promise)', 'werde', ['würde', 'wurde'], 'Futur I for a promise.'],
      ],
      write: ['Ein Kollege ist heute nicht zur Arbeit gekommen und geht nicht ans Telefon. Stell Vermutungen an, was passiert sein könnte. Benutze modale Verben und das Futur II.', 'Markus ist heute nicht im Büro, und das ist sehr ungewöhnlich, denn er ist eigentlich immer pünktlich. Er könnte krank sein, aber dann hätte er sicher angerufen. Vielleicht hat er verschlafen? Das kann eigentlich nicht sein, weil er normalerweise um sechs Uhr aufsteht. Sein Kollege sagt, Markus wolle diese Woche umziehen. Er wird also wohl mit dem Umzug beschäftigt sein und den Termin vergessen haben. Es dürfte auch sein, dass sein Handy einfach leer ist. Jedenfalls muss etwas passiert sein. Bis heute Abend wird er sich bestimmt gemeldet haben.'],
    },
    /* ---------------- B2.8 ---------------- */
    {
      title: 'Diskussion', can: 'I can take part in formal discussions using nominal style and fixed expressions.',
      grammar: {
        title: 'Nominalisation and Funktionsverbgefüge',
        html: `
<h4>Nominalisation</h4>
<p>Formal German often turns verbs into nouns. This makes texts more compact:</p>
<div class="tw"><table><tr><th>Verb</th><th>Noun</th><th>Pattern</th></tr>
<tr><td>entscheiden</td><td>die Entscheid<b>ung</b></td><td>-ung (feminine)</td></tr>
<tr><td>verbessern</td><td>die Verbesser<b>ung</b></td><td>-ung</td></tr>
<tr><td>diskutieren</td><td>die Diskuss<b>ion</b></td><td>-ion (feminine)</td></tr>
<tr><td>beginnen</td><td>der Beginn</td><td>stem (masculine)</td></tr>
<tr><td>besuchen</td><td>der Besuch</td><td>stem</td></tr>
<tr><td>lesen, wandern</td><td>das Lesen, das Wandern</td><td>infinitive (neuter)</td></tr></table></div>
<p><i>Weil die Preise gestiegen sind, … → <b>Wegen des Anstiegs</b> der Preise …</i><br><i>Nachdem er angekommen war, … → <b>Nach seiner Ankunft</b> …</i></p>
<!--split-->
<h4>Funktionsverbgefüge (noun–verb collocations)</h4>
<p>A semantically light verb + a noun that carries the meaning. Typical of formal, administrative and academic German:</p>
<div class="tw"><table><tr><th>Collocation</th><th>Meaning (simple verb)</th></tr>
<tr><td>eine Entscheidung treffen</td><td>entscheiden</td></tr>
<tr><td>in Frage kommen</td><td>möglich sein</td></tr>
<tr><td>zur Verfügung stehen / stellen</td><td>verfügbar sein / bereitstellen</td></tr>
<tr><td>Kritik üben an</td><td>kritisieren</td></tr>
<tr><td>einen Beitrag leisten zu</td><td>beitragen</td></tr>
<tr><td>in Kraft treten</td><td>gültig werden</td></tr>
<tr><td>zur Sprache bringen</td><td>ansprechen</td></tr>
<tr><td>Rücksicht nehmen auf</td><td>berücksichtigen</td></tr>
<tr><td>in Betracht ziehen</td><td>erwägen</td></tr>
<tr><td>einen Antrag stellen</td><td>beantragen</td></tr></table></div>
<h4>Discussion phrases</h4>
<p>Ich bin der Ansicht, dass … · Da muss ich Ihnen widersprechen. · Das sehe ich anders. · Da haben Sie völlig recht. · Darf ich kurz einhaken? · Lassen Sie mich ausreden. · Um auf Ihren Punkt zurückzukommen …</p>`
      },
      vocab: [
        ['die Diskussion, -en', 'discussion|debate'], ['der Standpunkt, -e', 'point of view|standpoint'], ['die Ansicht, -en', 'view|opinion'],
        ['das Argument, -e', 'argument'], ['eine Entscheidung treffen', 'to make a decision'], ['in Frage kommen', 'to be possible|to be an option'],
        ['zur Verfügung stehen', 'to be available'], ['Kritik üben (an + Dat.)', 'to criticise|to criticize'], ['einen Beitrag leisten (zu + Dat.)', 'to make a contribution|to contribute'],
        ['in Kraft treten', 'to come into force|to take effect'], ['Rücksicht nehmen (auf + Akk.)', 'to show consideration (for)'],
        ['in Betracht ziehen', 'to consider|to take into consideration'], ['einen Antrag stellen', 'to submit an application|to apply'],
        ['zur Sprache bringen', 'to raise (a topic)|to bring up'], ['der Einspruch, ¨-e', 'objection|appeal'],
        ['einhaken (hakt ein)', 'to cut in|to interject'], ['die Maßnahme, -n', 'measure|step'], ['umstritten', 'controversial|disputed'],
        ['der Kompromiss, -e', 'compromise'],
      ],
      sentences: [
        ['Wir müssen bis Freitag eine Entscheidung treffen.', 'We have to make a decision by Friday.|We must make a decision by Friday.'],
        ['Diese Lösung kommt für uns nicht in Frage.', 'This solution is out of the question for us.|This solution is not an option for us.'],
        ['Für Fragen stehe ich Ihnen gern zur Verfügung.', 'I am happy to answer any questions.|I am available for any questions.'],
        ['Das neue Gesetz tritt im Januar in Kraft.', 'The new law comes into force in January.|The new law takes effect in January.'],
        ['Da muss ich Ihnen widersprechen.', 'I have to disagree with you there.|I must contradict you there.'],
        ['Nach der Ankunft der Gäste begann die Diskussion.', 'After the arrival of the guests the discussion began.|After the guests arrived, the discussion began.'],
        ['Jeder kann einen Beitrag zum Klimaschutz leisten.', 'Everyone can contribute to climate protection.|Everyone can make a contribution to protecting the climate.'],
        ['Wir sollten auch andere Möglichkeiten in Betracht ziehen.', 'We should also consider other possibilities.|We should take other options into consideration too.'],
        ['Die Opposition übte scharfe Kritik an der Maßnahme.', 'The opposition sharply criticised the measure.|The opposition strongly criticized the measure.'],
        ['Lassen Sie mich bitte ausreden.', 'Please let me finish.|Please let me finish speaking.'],
      ],
      drills: [
        ['Wir müssen eine Entscheidung ___.', 'treffen', ['machen', 'geben'], 'eine Entscheidung treffen (not machen).'],
        ['Das Gesetz tritt nächstes Jahr in ___.', 'Kraft', ['Macht', 'Gültigkeit'], 'in Kraft treten = to come into force.'],
        ['Der Raum steht Ihnen ab morgen zur ___.', 'Verfügung', ['Bereitschaft', 'Benutzung'], 'zur Verfügung stehen.'],
        ['Diese Option kommt nicht in ___.', 'Frage', ['Betracht', 'Kraft'], 'in Frage kommen = be possible.'],
        ['Wir sollten auch diese Idee in ___ ziehen.', 'Betracht', ['Frage', 'Rücksicht'], 'in Betracht ziehen = consider.'],
        ['Die Bürger übten heftige Kritik ___ dem Plan.', 'an', ['über', 'gegen'], 'Kritik üben an + Dat.'],
        ['Bitte nehmen Sie Rücksicht ___ die Nachbarn.', 'auf', ['an', 'für'], 'Rücksicht nehmen auf + Akk.'],
        ['Nachdem er angekommen war → Nach seiner ___', 'Ankunft', ['Ankommen', 'Ankommung'], 'ankommen → die Ankunft.'],
        ['Weil die Kosten steigen → Wegen des ___ der Kosten', 'Anstiegs', ['Steigens', 'Anstieg'], 'steigen → der Anstieg; genitive: des Anstiegs.'],
        ['Ich möchte ein Thema zur ___ bringen.', 'Sprache', ['Rede', 'Diskussion'], 'zur Sprache bringen = raise a topic.'],
      ],
      write: ['Schreib einen Beitrag für ein Onlineforum: „Sollte das Rauchen in der Öffentlichkeit komplett verboten werden?“ Nimm Stellung, reagiere auf ein Gegenargument und benutze Funktionsverbgefüge.', 'Ich bin der Ansicht, dass ein komplettes Rauchverbot in der Öffentlichkeit zu weit gehen würde. Natürlich müssen Raucher Rücksicht auf andere nehmen, besonders auf Kinder. Deshalb finde ich es richtig, dass das Rauchen an Spielplätzen und Haltestellen verboten ist. Viele Forumsteilnehmer argumentieren, ein generelles Verbot würde einen Beitrag zur Gesundheit aller leisten. Da muss ich widersprechen: Die Gefahr durch Rauch im Freien ist deutlich geringer als in geschlossenen Räumen. Ein totales Verbot kommt für mich daher nicht in Frage. Die Politik sollte stattdessen mehr Raucherbereiche zur Verfügung stellen und Präventionsprogramme in Betracht ziehen.'],
    },
  ],
  exam: {
    reading: {
      title: 'Homeoffice: Fluch oder Segen?',
      text: `Seit der Pandemie arbeiten Millionen Beschäftigte in Deutschland zumindest teilweise von zu Hause aus. Was zunächst als Notlösung galt, hat sich in vielen Branchen dauerhaft etabliert. Einer aktuellen Studie zufolge möchten über 70 Prozent der Befragten auch künftig nicht auf das Homeoffice verzichten.

Die Vorteile liegen auf der Hand: Der Arbeitsweg entfällt, Familie und Beruf lassen sich leichter vereinbaren, und viele Beschäftigte geben an, konzentrierter zu arbeiten. Arbeitgeber wiederum sparen Bürofläche und können Fachkräfte unabhängig vom Wohnort einstellen.

Doch die Kritik wächst. Psychologen warnen, dass die Grenzen zwischen Arbeit und Freizeit zunehmend verschwimmen. Wer am Küchentisch arbeitet, schaltet abends schwerer ab. Zudem leide der informelle Austausch unter Kollegen, der für Innovation entscheidend sei. Einige große Unternehmen haben ihre Mitarbeitenden deshalb bereits aufgefordert, wieder mindestens drei Tage pro Woche ins Büro zu kommen.

Experten plädieren für hybride Modelle, die klare Regeln enthalten: feste Bürotage für Teamarbeit und ein Recht auf Nichterreichbarkeit nach Feierabend.`,
      qs: [
        ['Was sagt die Studie?', 'Die meisten Befragten wollen weiterhin im Homeoffice arbeiten.', ['Die meisten wollen zurück ins Büro.', 'Das Homeoffice wurde nach der Pandemie abgeschafft.', 'Nur 30 Prozent arbeiten im Homeoffice.']],
        ['Welchen Vorteil haben Arbeitgeber?', 'Sie können Fachkräfte unabhängig vom Wohnort einstellen.', ['Sie zahlen niedrigere Gehälter.', 'Die Mitarbeiter arbeiten länger.', 'Sie brauchen keine Computer.']],
        ['Wovor warnen Psychologen?', 'Arbeit und Freizeit sind schwerer zu trennen.', ['Die Mitarbeiter arbeiten zu wenig.', 'Die Küche wird zu klein.', 'Die Kosten für Strom steigen.']],
        ['Was empfehlen Experten?', 'hybride Modelle mit klaren Regeln', ['die vollständige Rückkehr ins Büro', 'ein Verbot des Homeoffice', 'drei Tage Homeoffice für alle']],
      ],
    },
    listening: {
      title: 'Interview mit einer Stadtplanerin',
      text: 'Frau Dr. Berger, viele Städte wollen weniger Autos in der Innenstadt. Ist das realistisch? – Ich halte es für absolut realistisch, allerdings nur, wenn gleichzeitig gute Alternativen geschaffen werden. Kopenhagen und Amsterdam zeigen, dass das funktioniert. Entscheidend ist, dass die Menschen nicht das Gefühl haben, man nehme ihnen etwas weg. Wenn der Bus alle fünf Minuten fährt und die Radwege sicher sind, steigen die Leute freiwillig um. Der größte Fehler wäre, Parkplätze abzuschaffen, ohne vorher den öffentlichen Verkehr auszubauen.',
      qs: [
        ['Wie beurteilt Frau Berger autoarme Innenstädte?', 'als realistisch, wenn es Alternativen gibt', ['als unrealistisch', 'als zu teuer', 'als nur für kleine Städte geeignet']],
        ['Was ist laut Frau Berger entscheidend?', 'dass die Menschen nicht das Gefühl haben, etwas zu verlieren', ['dass Autos verboten werden', 'dass Parkplätze teurer werden', 'dass alle Fahrrad fahren müssen']],
        ['Was wäre der größte Fehler?', 'Parkplätze abzuschaffen, bevor der Nahverkehr ausgebaut ist', ['zu viele Radwege zu bauen', 'Busse alle fünf Minuten fahren zu lassen', 'Kopenhagen zu kopieren']],
      ],
    },
  },
});
