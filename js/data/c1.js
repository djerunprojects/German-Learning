COURSE.levels.push({
  id: 'c1', name: 'C1', title: 'Advanced',
  desc: 'Academic and professional German: nominal style, precise connectors, complex attributes, modal particles, idioms, register and argumentative writing.',
  units: [
    /* ---------------- C1.1 ---------------- */
    {
      title: 'Wissenschaftssprache', can: 'I can switch between verbal and nominal style and understand dense academic prose.',
      grammar: {
        title: 'Nominalstil ↔ Verbalstil',
        html: `
<p>Academic, legal and administrative German prefers <b>nominal style</b>: information is packed into noun phrases with genitives and prepositions. Spoken and journalistic German prefers <b>verbal style</b> with clauses. At C1 you must read the first and be able to produce both.</p>
<div class="tw"><table><tr><th>Verbalstil (clause)</th><th>Nominalstil (phrase)</th></tr>
<tr><td><b>Weil</b> die Kosten gestiegen sind</td><td><b>Wegen</b> des Anstiegs der Kosten / <b>Aufgrund</b> gestiegener Kosten</td></tr>
<tr><td><b>Wenn</b> man das Gerät falsch benutzt</td><td><b>Bei</b> falscher Benutzung des Geräts</td></tr>
<tr><td><b>Obwohl</b> er sich bemüht hat</td><td><b>Trotz</b> seiner Bemühungen</td></tr>
<tr><td><b>Nachdem</b> die Studie veröffentlicht worden war</td><td><b>Nach</b> der Veröffentlichung der Studie</td></tr>
<tr><td><b>Während</b> wir verhandelten</td><td><b>Während</b> der Verhandlungen</td></tr>
<tr><td><b>Um</b> die Qualität <b>zu</b> sichern</td><td><b>Zur</b> Sicherung der Qualität</td></tr>
<tr><td><b>Indem</b> man Daten analysiert</td><td><b>Durch</b> die Analyse von Daten</td></tr>
<tr><td><b>Bevor</b> das Gesetz in Kraft trat</td><td><b>Vor</b> Inkrafttreten des Gesetzes</td></tr></table></div>
<!--split-->
<h4>How the parts of the clause transform</h4>
<ul>
<li><b>Verb → noun</b>: analysieren → die Analyse; entwickeln → die Entwicklung; steigen → der Anstieg.</li>
<li><b>Subject → genitive</b> (or possessive / von + Dat.): <i>die Regierung entscheidet → die Entscheidung <b>der Regierung</b></i>.</li>
<li><b>Accusative object → genitive</b>: <i>man erforscht <b>das Klima</b> → die Erforschung <b>des Klimas</b></i>.</li>
<li><b>Subject and object</b> together → object as genitive, agent with durch: <i>die Erforschung des Klimas <b>durch</b> internationale Teams</i>.</li>
<li><b>Adverb → adjective</b>: <i>die Preise steigen <b>stark</b> → der <b>starke</b> Anstieg der Preise</i>.</li>
<li><b>Prepositional object stays</b>: <i>sich an etwas erinnern → die Erinnerung <b>an</b> etwas</i>.</li>
</ul>
<p class="tip">Good writing balances both: use nominal style for compact facts, verbal style for arguments and readability. Avoid chains of more than two genitives.</p>`
      },
      vocab: [
        ['die Untersuchung, -en', 'investigation|study|examination'], ['die Erkenntnis, -se', 'insight|finding|knowledge'], ['die Hypothese, -n', 'hypothesis'],
        ['die Annahme, -n', 'assumption'], ['die Veröffentlichung, -en', 'publication'], ['die Auswertung, -en', 'analysis|evaluation'],
        ['der Anstieg', 'increase|rise'], ['der Rückgang', 'decline|decrease'], ['die Zunahme', 'increase|growth'], ['die Abnahme', 'decrease|decline'],
        ['aufgrund (+ Gen.)', 'due to|on account of'], ['hinsichtlich (+ Gen.)', 'with regard to|regarding'], ['zwecks (+ Gen.)', 'for the purpose of'],
        ['infolge (+ Gen.)', 'as a result of|owing to'], ['untermauern', 'to substantiate|to back up'], ['widerlegen', 'to refute|to disprove'],
        ['belegen', 'to prove|to document|to substantiate'], ['erheblich', 'considerable|significant'], ['geringfügig', 'slight|marginal|minor'],
        ['die Fragestellung, -en', 'research question|issue'],
      ],
      sentences: [
        ['Aufgrund der gestiegenen Kosten wurde das Projekt eingestellt.', 'Due to the increased costs, the project was discontinued.|Because of the increased costs, the project was stopped.'],
        ['Nach der Veröffentlichung der Studie kam es zu heftigen Diskussionen.', 'After the publication of the study there were heated discussions.|After the study was published, there were fierce debates.'],
        ['Die Ergebnisse untermauern die ursprüngliche Hypothese.', 'The results support the original hypothesis.|The results substantiate the original hypothesis.'],
        ['Bei unsachgemäßer Benutzung erlischt die Garantie.', 'In the event of improper use the warranty becomes void.|The warranty expires if the device is used improperly.'],
        ['Zur Sicherung der Qualität werden regelmäßig Kontrollen durchgeführt.', 'Checks are carried out regularly to ensure quality.|To ensure quality, regular inspections are carried out.'],
        ['Der Rückgang der Geburtenrate ist erheblich.', 'The decline in the birth rate is considerable.|The fall in the birth rate is significant.'],
        ['Diese Annahme konnte inzwischen widerlegt werden.', 'This assumption has since been refuted.|This assumption has meanwhile been disproved.'],
        ['Hinsichtlich der Finanzierung gibt es noch offene Fragen.', 'With regard to the financing there are still open questions.|Regarding funding, there are still unanswered questions.'],
        ['Durch die Auswertung der Daten gewann man neue Erkenntnisse.', 'New insights were gained by analysing the data.|Through the analysis of the data, new findings were obtained.'],
        ['Trotz intensiver Bemühungen blieb die Suche erfolglos.', 'Despite intensive efforts, the search remained unsuccessful.|In spite of intensive efforts the search was unsuccessful.'],
      ],
      drills: [
        ['Weil das Wetter schlecht war → ___ des schlechten Wetters', 'Wegen|Aufgrund', ['Trotz', 'Während'], 'Cause: weil → wegen / aufgrund + genitive.'],
        ['Obwohl er krank war → ___ seiner Krankheit', 'Trotz', ['Wegen', 'Bei'], 'Concession: obwohl → trotz + genitive.'],
        ['Wenn es regnet → ___ Regen', 'Bei', ['Mit', 'Durch'], 'Condition: wenn → bei.'],
        ['Um Energie zu sparen → ___ Einsparung von Energie', 'Zur', ['Für die', 'Um die'], 'Purpose: um … zu → zur / zum.'],
        ['Indem man Daten analysiert → ___ die Analyse von Daten', 'Durch', ['Bei', 'Mit'], 'Means: indem → durch.'],
        ['die Preise steigen stark → der ___ Anstieg der Preise', 'starke', ['stark', 'starken'], 'Adverb becomes an adjective with an ending.'],
        ['man analysiert die Daten → die Analyse ___ Daten', 'der', ['die', 'den'], 'Accusative object becomes genitive: der Daten (plural).'],
        ['Die Zahl der Unfälle ist gesunken → Der ___ der Unfallzahlen', 'Rückgang', ['Abstieg', 'Untergang'], 'sinken / zurückgehen → der Rückgang.'],
        ['___ der Pandemie wurden viele Veranstaltungen abgesagt.', 'Infolge|Aufgrund|Wegen', ['Trotz', 'Hinsichtlich'], 'Cause → infolge / aufgrund + genitive.'],
        ['___ der Kosten gibt es noch Unklarheiten.', 'Hinsichtlich|Bezüglich', ['Zwecks', 'Infolge'], 'With regard to → hinsichtlich / bezüglich.'],
      ],
      write: ['Fasse die Ergebnisse einer (realen oder erfundenen) Studie zu einem Thema deiner Wahl in wissenschaftlichem Stil zusammen: Fragestellung, Methode, Ergebnisse, Bewertung.', 'Gegenstand der vorliegenden Untersuchung war die Frage, inwiefern die Nutzung sozialer Medien die Schlafqualität Jugendlicher beeinflusst. Zur Beantwortung dieser Fragestellung wurden 1.200 Schülerinnen und Schüler im Alter von 14 bis 18 Jahren befragt. Die Auswertung der Daten ergab einen erheblichen Zusammenhang zwischen der abendlichen Bildschirmzeit und der Einschlafdauer: Bei einer Nutzung von mehr als zwei Stunden nach 20 Uhr verlängerte sich die Einschlafzeit im Durchschnitt um 25 Minuten. Die eingangs formulierte Hypothese konnte somit untermauert werden. Hinsichtlich der Ursachen sind jedoch weitere Untersuchungen erforderlich, da die Befragung keine Aussagen über kausale Zusammenhänge zulässt.'],
    },
    /* ---------------- C1.2 ---------------- */
    {
      title: 'Argumentieren', can: 'I can link complex arguments precisely with a wide range of connectors.',
      grammar: {
        title: 'Advanced connectors',
        html: `
<div class="tw"><table><tr><th>Relation</th><th>Subordinating (verb last)</th><th>Adverbial (position 1, verb follows)</th></tr>
<tr><td>Cause</td><td>da, zumal (especially since)</td><td>nämlich (never position 1), daher, folglich</td></tr>
<tr><td>Consequence</td><td>sodass, so … dass</td><td>infolgedessen, demzufolge, somit, folglich</td></tr>
<tr><td>Condition</td><td>sofern, falls, vorausgesetzt dass, es sei denn (unless)</td><td>andernfalls, sonst</td></tr>
<tr><td>Restriction</td><td>insofern/insoweit (als), soweit</td><td>allerdings, jedoch</td></tr>
<tr><td>Contrast</td><td>während, wohingegen</td><td>hingegen, dagegen, demgegenüber</td></tr>
<tr><td>Concession</td><td>obgleich, wenngleich, auch wenn</td><td>dennoch, gleichwohl, nichtsdestotrotz</td></tr>
<tr><td>Means</td><td>indem, dadurch dass</td><td>dadurch, damit</td></tr>
<tr><td>Alternative</td><td>anstatt dass</td><td>stattdessen</td></tr></table></div>
<!--split-->
<h4>Fine distinctions</h4>
<ul>
<li><b>da</b> introduces a known cause, often at the start: <i><b>Da</b> die Mittel begrenzt sind, müssen wir Prioritäten setzen.</i></li>
<li><b>zumal</b> adds an extra, reinforcing reason: <i>Ich bleibe zu Hause, <b>zumal</b> es auch noch regnet.</i></li>
<li><b>insofern … als</b> restricts the validity: <i>Der Plan ist <b>insofern</b> riskant, <b>als</b> er von Fördermitteln abhängt.</i></li>
<li><b>sofern</b> = provided that: <i><b>Sofern</b> keine Einwände bestehen, beginnen wir.</i></li>
<li><b>es sei denn</b> = unless (main-clause word order): <i>Wir kommen, <b>es sei denn</b>, es regnet.</i></li>
<li><b>indem</b> = by (doing): <i>Man spart Energie, <b>indem</b> man die Heizung herunterdreht.</i></li>
<li><b>wohingegen</b> = whereas: <i>Er liebt die Stadt, <b>wohingegen</b> sie das Land bevorzugt.</i></li>
<li><b>nämlich</b> explains, but never in position 1: <i>Ich kann nicht kommen, ich bin <b>nämlich</b> krank.</i></li>
</ul>`
      },
      vocab: [
        ['zumal', 'especially since|all the more so as'], ['sofern', 'provided that|as long as'], ['insofern … als', 'insofar as|to the extent that'],
        ['wohingegen', 'whereas'], ['indem', 'by (doing)|in that'], ['infolgedessen', 'as a result|consequently'], ['demzufolge', 'accordingly|consequently'],
        ['nichtsdestotrotz', 'nonetheless|nevertheless'], ['gleichwohl', 'nevertheless|even so'], ['es sei denn', 'unless'],
        ['hingegen', 'on the other hand|however|by contrast'], ['folglich', 'consequently|therefore'], ['vorausgesetzt (dass)', 'provided (that)'],
        ['einräumen (räumt ein)', 'to concede|to admit'], ['entkräften', 'to invalidate|to refute (an argument)'], ['abwägen (wog ab, hat abgewogen)', 'to weigh up'],
        ['stichhaltig', 'sound|valid|conclusive'], ['der Einwand, ¨-e', 'objection'], ['die Schlussfolgerung, -en', 'conclusion'],
      ],
      sentences: [
        ['Da die Mittel begrenzt sind, müssen wir Prioritäten setzen.', 'Since resources are limited, we have to set priorities.|As funds are limited, we must set priorities.'],
        ['Ich verzichte auf das Auto, zumal die Busverbindung sehr gut ist.', 'I do without the car, especially since the bus connection is very good.'],
        ['Sofern keine Einwände bestehen, beginnen wir mit der Sitzung.', 'Provided there are no objections, we will begin the meeting.|If there are no objections, let us start the meeting.'],
        ['Das Argument ist insofern problematisch, als es wichtige Faktoren ignoriert.', 'The argument is problematic insofar as it ignores important factors.'],
        ['Man kann Energie sparen, indem man die Heizung herunterdreht.', 'You can save energy by turning down the heating.|One can save energy by turning the heating down.'],
        ['Die Nachfrage sank. Infolgedessen mussten die Preise gesenkt werden.', 'Demand fell. As a result, prices had to be lowered.|Demand fell. Consequently the prices had to be reduced.'],
        ['In Städten steigen die Mieten, wohingegen sie auf dem Land stagnieren.', 'Rents are rising in cities, whereas they are stagnating in the countryside.'],
        ['Wir fahren morgen los, es sei denn, das Wetter verschlechtert sich.', 'We will set off tomorrow unless the weather gets worse.|We leave tomorrow, unless the weather deteriorates.'],
        ['Man muss allerdings einräumen, dass der Plan Schwächen hat.', 'One must admit, however, that the plan has weaknesses.|However, it must be conceded that the plan has weaknesses.'],
        ['Nichtsdestotrotz halte ich den Vorschlag für sinnvoll.', 'Nevertheless I consider the proposal sensible.|Nonetheless, I think the proposal makes sense.'],
      ],
      drills: [
        ['Man lernt am besten, ___ man viel übt.', 'indem', ['sodass', 'damit'], 'By doing → indem.'],
        ['Er bevorzugt Tee, ___ sie Kaffee trinkt.', 'wohingegen|während', ['indem', 'zumal'], 'Contrast → wohingegen / während.'],
        ['Wir verschieben die Reise, ___ wir ohnehin wenig Zeit haben.', 'zumal', ['sofern', 'indem'], 'Additional reinforcing reason → zumal.'],
        ['___ Sie einverstanden sind, unterschreiben wir heute.', 'Sofern|Falls', ['Zumal', 'Indem'], 'Condition → sofern / falls.'],
        ['Ich komme, es sei ___, ich werde krank.', 'denn', ['dass', 'als'], 'es sei denn = unless.'],
        ['Die Studie ist insofern relevant, ___ sie neue Daten liefert.', 'als', ['dass', 'wie'], 'insofern … als.'],
        ['Die Produktion wurde gestoppt. ___ stiegen die Preise.', 'Infolgedessen|Folglich|Demzufolge', ['Indem', 'Zumal'], 'Consequence adverb in position 1 → infolgedessen.'],
        ['Ich kann heute nicht. Ich habe ___ einen Termin.', 'nämlich', ['denn', 'zumal'], 'nämlich explains, but never in position 1.'],
        ['Die Kritik ist berechtigt. ___ überwiegen die Vorteile.', 'Dennoch|Trotzdem|Gleichwohl|Nichtsdestotrotz', ['Obgleich', 'Zumal'], 'Concessive adverb in position 1.'],
        ['Er hat das Ziel erreicht, ___ er hart trainiert hat.', 'indem|dadurch dass', ['sodass', 'insofern'], 'Means → indem.'],
      ],
      write: ['Schreib einen argumentativen Absatz (ca. 200 Wörter) zur These „Künstliche Intelligenz wird mehr Arbeitsplätze schaffen als vernichten.“ Benutze mindestens sechs Konnektoren aus dieser Einheit.', 'Die These, künstliche Intelligenz werde mehr Arbeitsplätze schaffen als vernichten, ist insofern plausibel, als technologische Umbrüche historisch stets neue Berufsfelder hervorgebracht haben. Zwar verschwanden durch die Industrialisierung zahlreiche handwerkliche Tätigkeiten, nichtsdestotrotz stieg die Gesamtbeschäftigung langfristig an. Man muss allerdings einräumen, dass der gegenwärtige Wandel schneller verläuft, zumal KI erstmals auch kognitive Tätigkeiten übernehmen kann. Während früher vor allem einfache manuelle Arbeiten automatisiert wurden, sind heute auch Juristen, Übersetzer und Programmierer betroffen. Sofern Staat und Unternehmen massiv in Weiterbildung investieren, lassen sich die negativen Folgen abfedern, indem Beschäftigte rechtzeitig für neue Aufgaben qualifiziert werden. Andernfalls droht eine Spaltung des Arbeitsmarktes. Folglich hängt die Antwort weniger von der Technologie selbst ab als von politischen Entscheidungen.'],
    },
    /* ---------------- C1.3 ---------------- */
    {
      title: 'Komplexe Attribute', can: 'I can read and build dense noun phrases with extended attributes and advanced relative clauses.',
      grammar: {
        title: 'Extended attributes and advanced relative clauses',
        html: `
<h4>Building an extended attribute</h4>
<ol><li>Start with the relative clause: <i>der Bericht, <b>der von der Kommission vorgelegt wurde</b></i></li>
<li>Delete the relative pronoun and the auxiliary (wurde/ist/hat): <i>von der Kommission vorgelegt</i></li>
<li>Turn the verb into a participle with an adjective ending and put the block before the noun: <i>der <b>von der Kommission vorgelegte</b> Bericht</i></li></ol>
<div class="tw"><table><tr><th>Relative clause</th><th>Extended attribute</th></tr>
<tr><td>die Kinder, die in Armut leben</td><td>die in Armut <b>lebenden</b> Kinder</td></tr>
<tr><td>das Gesetz, das im Mai verabschiedet wurde</td><td>das im Mai <b>verabschiedete</b> Gesetz</td></tr>
<tr><td>Maßnahmen, die dringend ergriffen werden müssen</td><td>dringend <b>zu ergreifende</b> Maßnahmen</td></tr>
<tr><td>ein Problem, das schon lange bekannt ist</td><td>ein schon lange <b>bekanntes</b> Problem</td></tr></table></div>
<!--split-->
<h4>Advanced relative constructions</h4>
<ul>
<li><b>wer … (der)</b>: general “whoever”: <i><b>Wer</b> rastet, (<b>der</b>) rostet.</i> <i><b>Wem</b> das nicht gefällt, <b>der</b> kann gehen.</i></li>
<li><b>was</b> after a whole clause or indefinite pronouns: <i>Er kam zu spät, <b>was</b> alle ärgerte.</i></li>
<li><b>wo(r)- + preposition</b> after was-references: <i>Das ist etwas, <b>worüber</b> ich lange nachgedacht habe.</i></li>
<li><b>Genitive relatives</b> with preposition: <i>die Kollegin, <b>mit deren</b> Hilfe ich es geschafft habe</i>.</li>
<li><b>derjenige, der</b> / <b>diejenige, die</b> = the one who (formal emphasis): <i><b>Diejenigen</b>, <b>die</b> sich angemeldet haben, …</i></li>
</ul>
<p class="tip">In an extended attribute, the participle agrees like any adjective: <i>mit de<b>n</b> seit Jahren steigend<b>en</b> Mieten</i>.</p>`
      },
      vocab: [
        ['verabschieden', 'to pass (a law)|to say goodbye to'], ['vorlegen (legt vor)', 'to present|to submit'], ['ergreifen (ergriff, hat ergriffen)', 'to take (measures)|to seize'],
        ['die Kommission, -en', 'commission|committee'], ['der Bericht, -e', 'report'], ['der Haushalt, -e', 'budget|household'],
        ['umsetzen (setzt um)', 'to implement|to put into practice'], ['die Umsetzung, -en', 'implementation'], ['zuständig (für + Akk.)', 'responsible (for)|in charge (of)'],
        ['betroffen (von + Dat.)', 'affected (by)'], ['die Betroffenen (Pl.)', 'those affected'], ['der Beschluss, ¨-e', 'decision|resolution'],
        ['derjenige, der', 'the one who|he who'], ['rasten', 'to rest|to take a break'], ['rosten', 'to rust'], ['die Kluft, ¨-e', 'gap|divide|rift'],
        ['anhaltend', 'continuing|persistent|sustained'], ['weitreichend', 'far-reaching'], ['vorliegend', 'present|at hand'],
      ],
      sentences: [
        ['Der von der Kommission vorgelegte Bericht wurde heftig kritisiert.', 'The report presented by the commission was heavily criticised.|The report submitted by the commission was strongly criticized.'],
        ['Die in Armut lebenden Kinder brauchen mehr Unterstützung.', 'The children living in poverty need more support.'],
        ['Das im Mai verabschiedete Gesetz hat weitreichende Folgen.', 'The law passed in May has far-reaching consequences.'],
        ['Es gibt eine Reihe dringend zu ergreifender Maßnahmen.', 'There are a number of measures that urgently need to be taken.|There is a series of measures that must be taken urgently.'],
        ['Wer rastet, der rostet.', 'If you rest, you rust.|Use it or lose it.'],
        ['Er hat die Prüfung bestanden, was niemand erwartet hatte.', 'He passed the exam, which nobody had expected.|He passed the exam, which no one had expected.'],
        ['Das ist etwas, worüber wir noch sprechen müssen.', 'That is something we still have to talk about.|That is something about which we still need to talk.'],
        ['Diejenigen, die sich angemeldet haben, erhalten eine Bestätigung.', 'Those who have registered will receive a confirmation.'],
        ['Die Kollegin, mit deren Hilfe ich es geschafft habe, ist jetzt im Ruhestand.', 'The colleague with whose help I managed it is now retired.'],
        ['Die anhaltende Kluft zwischen Arm und Reich bereitet vielen Sorgen.', 'The persistent gap between rich and poor worries many people.|The continuing gap between poor and rich causes many people concern.'],
      ],
      drills: [
        ['der Bericht, der gestern veröffentlicht wurde → der gestern ___ Bericht', 'veröffentlichte', ['veröffentlichende', 'veröffentlicht'], 'Passive/completed → Partizip II + -e.'],
        ['die Menschen, die in der Stadt leben → die in der Stadt ___ Menschen', 'lebenden', ['gelebten', 'lebende'], 'Active → Partizip I; plural after die → -en.'],
        ['Probleme, die gelöst werden müssen → zu ___ Probleme', 'lösende', ['gelöste', 'lösenden'], 'zu + Partizip I; no article plural → -e.'],
        ['___ zu spät kommt, muss draußen warten.', 'Wer', ['Der', 'Welcher'], 'General relative “whoever” → wer.'],
        ['___ das nicht passt, der soll es sagen.', 'Wem', ['Wer', 'Wen'], 'passen + dative → wem … der.'],
        ['Er hat gekündigt, ___ alle überrascht hat.', 'was', ['das', 'welches'], 'Referring to a whole clause → was.'],
        ['Das ist alles, ___ ich mich erinnere.', 'woran', ['an was', 'an dem'], 'sich erinnern an + reference to alles → woran.'],
        ['die Firma, in ___ Auftrag wir arbeiten', 'deren', ['dessen', 'der'], 'Genitive relative, feminine antecedent → deren.'],
        ['___, die sich verspäten, verpassen die Einführung.', 'Diejenigen', ['Denjenigen', 'Dieselben'], 'Nominative plural: diejenigen, die …'],
        ['mit den seit Jahren ___ Mieten (steigen)', 'steigenden', ['steigende', 'gestiegene'], 'Partizip I + dative plural ending -en.'],
      ],
      write: ['Formuliere fünf Sätze aus einem Zeitungsartikel deiner Wahl um: Mach aus Relativsätzen erweiterte Partizipialattribute und umgekehrt. Schreib danach einen kurzen Absatz, in dem du beide Formen bewusst einsetzt.', 'Beispiele:\n1. Die Maßnahmen, die von der Regierung angekündigt wurden → die von der Regierung angekündigten Maßnahmen.\n2. Die seit Monaten andauernden Proteste → die Proteste, die seit Monaten andauern.\n3. Die noch zu klärenden Fragen → die Fragen, die noch geklärt werden müssen.\n\nAbsatz: Die von der Bundesregierung im Herbst angekündigten Reformen stoßen bei den Betroffenen auf Kritik. Vor allem Familien, die ohnehin unter den gestiegenen Lebenshaltungskosten leiden, befürchten zusätzliche Belastungen. Wer genauer hinsieht, erkennt, dass viele der versprochenen Entlastungen erst in zwei Jahren wirksam werden, was die Opposition scharf kritisiert. Die noch zu klärenden Finanzierungsfragen dürften die Debatte weiter anheizen.'],
    },
    /* ---------------- C1.4 ---------------- */
    {
      title: 'Zwischen den Zeilen', can: 'I can understand and use modal particles to express attitude like a native speaker.',
      grammar: {
        title: 'Modal particles',
        html: `
<p>Modal particles (Abtönungspartikeln) have no direct translation. They express the speaker’s <b>attitude</b>: surprise, impatience, shared knowledge, softening. They are unstressed and usually stand after the conjugated verb and pronouns, before the new information.</p>
<div class="tw"><table><tr><th>Particle</th><th>Function</th><th>Example</th></tr>
<tr><td><b>doch</b></td><td>reminder of something known; urging; contradiction</td><td>Das habe ich dir <b>doch</b> gesagt! Komm <b>doch</b> mit!</td></tr>
<tr><td><b>ja</b></td><td>shared knowledge; surprise</td><td>Du weißt <b>ja</b>, wie er ist. Das ist <b>ja</b> toll!</td></tr>
<tr><td><b>mal</b></td><td>softens a request (“just”)</td><td>Kannst du <b>mal</b> kommen? Schau <b>mal</b>!</td></tr>
<tr><td><b>denn</b></td><td>interest or slight reproach in questions</td><td>Was ist <b>denn</b> los? Wo warst du <b>denn</b>?</td></tr>
<tr><td><b>eben / halt</b></td><td>resignation: that’s how it is</td><td>Das ist <b>eben</b> so. Dann nehmen wir <b>halt</b> den Bus.</td></tr>
<tr><td><b>wohl</b></td><td>assumption</td><td>Er ist <b>wohl</b> krank.</td></tr>
<tr><td><b>schon</b></td><td>reassurance; concession</td><td>Das wird <b>schon</b> klappen. Das ist <b>schon</b> richtig, aber …</td></tr>
<tr><td><b>eigentlich</b></td><td>topic shift; “actually”</td><td>Wie spät ist es <b>eigentlich</b>?</td></tr>
<tr><td><b>bloß / nur</b></td><td>warning; intensified wish or question</td><td>Mach das <b>bloß</b> nicht! Wenn ich <b>nur</b> mehr Zeit hätte! Wo ist er <b>bloß</b>?</td></tr>
<tr><td><b>ruhig</b></td><td>permission, reassurance</td><td>Sie können <b>ruhig</b> reinkommen.</td></tr></table></div>
<!--split-->
<h4>Combinations and order</h4>
<p>Typical sequence: <b>ja – denn – doch – mal</b>: <i>Komm <b>doch mal</b> vorbei! Das ist <b>ja doch</b> erstaunlich.</i> <i>Was machst du <b>denn eigentlich</b> hier?</i></p>
<h4>Register</h4>
<p>Particles are a hallmark of natural spoken German. Without them, requests can sound blunt (<i>Gib mir das Salz.</i>) and with them friendly (<i>Gib mir <b>doch mal</b> das Salz.</i>). In formal writing use them sparingly.</p>
<p class="tip">Stress changes meaning: unstressed <i>doch</i> = particle; stressed <i><b>DOCH</b></i> = contradiction (“yes, it is!”).</p>`
      },
      vocab: [
        ['Komm doch mit!', 'Why don\'t you come along!|Do come along!'], ['Du kennst ihn ja.', 'You know what he\'s like.|You know him, after all.'],
        ['Schau mal!', 'Have a look!|Look!'], ['Was ist denn los?', 'What\'s the matter?|What is going on?'], ['Das ist halt so.', 'That\'s just the way it is.'],
        ['Das wird schon.', 'It\'ll be fine.|It will work out.'], ['eigentlich', 'actually|really|by the way'],
        ['Mach das bloß nicht!', 'Don\'t you dare do that!|Whatever you do, don\'t do that!'], ['Nimm ruhig Platz.', 'Feel free to take a seat.|Do sit down.'], ['die Andeutung, -en', 'hint|allusion|insinuation'],
        ['andeuten (deutet an)', 'to hint|to suggest|to imply'], ['der Unterton, ¨-e', 'undertone'], ['die Ironie', 'irony'],
        ['sich vergewissern', 'to make sure|to verify'], ['zögern', 'to hesitate'], ['verlegen', 'embarrassed|sheepish'], ['der Tonfall', 'tone (of voice)'],
      ],
      sentences: [
        ['Komm doch mal vorbei!', 'Why don\'t you come round sometime!|Do come by sometime!'],
        ['Das habe ich dir doch gesagt!', 'I told you so!|But I told you that!'],
        ['Was ist denn los?', 'What\'s the matter?|What is going on?|What\'s wrong?'],
        ['Du weißt ja, wie er ist.', 'You know what he\'s like.|As you know, that\'s how he is.'],
        ['Das ist eben so.|Das ist halt so.', 'That\'s just the way it is.|That is just how it is.'],
        ['Kannst du mir mal helfen?', 'Can you give me a hand?|Could you just help me?'],
        ['Mach dir keine Sorgen, das wird schon klappen.', 'Don\'t worry, it will work out.|Do not worry, it\'ll be fine.'],
        ['Wie heißt du eigentlich?', 'What\'s your name, by the way?|What is your name, actually?'],
        ['Wo habe ich bloß meine Brille hingelegt?', 'Where on earth did I put my glasses?|Where did I put my glasses?'],
        ['Sie können ruhig hereinkommen.', 'Feel free to come in.|Do come in.|You can come in, no problem.'],
      ],
      drills: [
        ['Komm ___ mit! (urging, friendly)', 'doch', ['denn', 'wohl'], 'doch in imperatives = friendly urging.'],
        ['Was machst du ___ hier? (curious question)', 'denn', ['doch', 'halt'], 'denn in questions = interest / surprise.'],
        ['Hilf mir ___ kurz! (softening)', 'mal', ['ja', 'wohl'], 'mal softens a request.'],
        ['Du weißt ___, dass ich keine Zeit habe. (shared knowledge)', 'ja', ['denn', 'mal'], 'ja = as we both know.'],
        ['Der Zug ist weg. Dann fahren wir ___ morgen. (resignation)', 'halt|eben', ['ja', 'denn'], 'halt / eben = resignation.'],
        ['Er ist nicht gekommen. Er ist ___ krank. (assumption)', 'wohl', ['doch', 'mal'], 'wohl = presumably.'],
        ['Keine Sorge, du schaffst das ___. (reassurance)', 'schon', ['denn', 'ja'], 'schon = reassurance.'],
        ['Mach das ___ nicht noch einmal! (warning)', 'bloß|nur', ['mal', 'ja'], 'bloß / nur in imperatives = warning.'],
        ['Sie können ___ Platz nehmen. (permission)', 'ruhig', ['halt', 'denn'], 'ruhig = feel free.'],
        ['Wie alt bist du ___? (by the way)', 'eigentlich', ['eben', 'schon'], 'eigentlich = topic shift / by the way.'],
      ],
      write: ['Schreib einen lockeren Dialog (12–16 Zeilen) zwischen zwei Freunden, die einen gemeinsamen Abend planen. Verwende mindestens acht verschiedene Modalpartikeln natürlich.', 'A: Hast du am Samstag eigentlich schon was vor?\nB: Nee, wieso denn?\nA: Komm doch mal mit zu Lenas Party! Das wird bestimmt lustig.\nB: Ach, ich weiß nicht. Du weißt ja, dass ich Lena kaum kenne.\nA: Das macht doch nichts. Sie ist echt nett, und Tom kommt ja auch.\nB: Na gut. Aber ich habe kein Auto, das ist halt das Problem.\nA: Dann nehmen wir eben die U-Bahn. Die fährt ja bis zwei.\nB: Und was soll ich bloß mitbringen?\nA: Bring halt einen Salat mit oder so. Das passt schon.\nB: Okay. Und wann treffen wir uns denn?\nA: Sag mal, um acht am Bahnhof?\nB: Klingt gut. Du kannst mich ruhig vorher anrufen, falls was ist.'],
    },
    /* ---------------- C1.5 ---------------- */
    {
      title: 'Redewendungen', can: 'I can understand and use common idioms and fixed expressions appropriately.',
      grammar: {
        title: 'Idioms and fixed expressions',
        html: `
<p>Idioms are frequent in conversation, journalism and literature. Learn their <b>meaning</b>, their <b>register</b> (colloquial or neutral) and their <b>exact form</b>: articles and prepositions are fixed.</p>
<div class="tw"><table><tr><th>Idiom</th><th>Literal</th><th>Meaning</th></tr>
<tr><td>Ich verstehe nur Bahnhof.</td><td>I only understand “station”.</td><td>It’s all Greek to me.</td></tr>
<tr><td>Da steppt der Bär.</td><td>The bear is tap-dancing.</td><td>It’s a great party / lively.</td></tr>
<tr><td>jemandem auf den Keks gehen</td><td>to go on someone’s biscuit</td><td>to get on someone’s nerves</td></tr>
<tr><td>Tomaten auf den Augen haben</td><td>to have tomatoes on one’s eyes</td><td>not to see the obvious</td></tr>
<tr><td>die Daumen drücken</td><td>to press the thumbs</td><td>to keep one’s fingers crossed</td></tr>
<tr><td>Das ist nicht mein Bier.</td><td>That’s not my beer.</td><td>Not my problem.</td></tr>
<tr><td>den Nagel auf den Kopf treffen</td><td>to hit the nail on the head</td><td>same as English</td></tr>
<tr><td>ins Fettnäpfchen treten</td><td>to step into the little fat pot</td><td>to put one’s foot in it</td></tr>
<tr><td>die Katze im Sack kaufen</td><td>to buy the cat in the sack</td><td>to buy a pig in a poke</td></tr>
<tr><td>Schwein haben</td><td>to have pig</td><td>to be lucky</td></tr>
<tr><td>auf dem Holzweg sein</td><td>to be on the timber path</td><td>to be on the wrong track</td></tr>
<tr><td>etwas auf die lange Bank schieben</td><td>to push onto the long bench</td><td>to procrastinate</td></tr></table></div>
<!--split-->
<div class="tw"><table><tr><th>Idiom</th><th>Meaning</th></tr>
<tr><td>um den heißen Brei herumreden</td><td>to beat around the bush</td></tr>
<tr><td>sich kein Blatt vor den Mund nehmen</td><td>not to mince one’s words</td></tr>
<tr><td>alles in Butter</td><td>everything’s fine</td></tr>
<tr><td>jemandem einen Bären aufbinden</td><td>to pull someone’s leg (tell a tall tale)</td></tr>
<tr><td>unter vier Augen</td><td>in private</td></tr>
<tr><td>über den eigenen Schatten springen</td><td>to overcome one’s own nature / pride</td></tr>
<tr><td>auf Augenhöhe</td><td>on an equal footing</td></tr>
<tr><td>etwas unter den Teppich kehren</td><td>to sweep something under the carpet</td></tr>
<tr><td>den Faden verlieren</td><td>to lose the thread</td></tr>
<tr><td>Hals- und Beinbruch!</td><td>Break a leg! (good luck)</td></tr></table></div>
<p class="tip">Most of these are informal. In formal writing prefer neutral expressions; in conversation one well-placed idiom sounds natural, five in a row sound comic.</p>`
      },
      vocab: [
        ['die Redewendung, -en', 'idiom|saying|expression'], ['das Sprichwort, ¨-er', 'proverb'], ['Ich verstehe nur Bahnhof.', 'It\'s all Greek to me.|I don\'t understand a thing.'],
        ['auf den Keks gehen', 'to get on someone\'s nerves'], ['die Daumen drücken', 'to keep one\'s fingers crossed'], ['Schwein haben', 'to be lucky'],
        ['ins Fettnäpfchen treten', 'to put one\'s foot in it|to make a faux pas'], ['auf dem Holzweg sein', 'to be on the wrong track|to be mistaken'],
        ['auf die lange Bank schieben', 'to put off|to procrastinate'], ['um den heißen Brei herumreden', 'to beat around the bush'],
        ['sich kein Blatt vor den Mund nehmen', 'not to mince one\'s words|to speak one\'s mind'], ['unter vier Augen', 'in private|privately'],
        ['den Nagel auf den Kopf treffen', 'to hit the nail on the head'], ['Tomaten auf den Augen haben', 'not to see what is obvious'],
        ['unter den Teppich kehren', 'to sweep under the carpet'], ['einen Bären aufbinden', 'to pull someone\'s leg|to tell a tall tale'],
        ['Das ist nicht mein Bier.', 'That\'s not my problem.|Not my business.'], ['alles in Butter', 'everything is fine'],
      ],
      sentences: [
        ['Sein Vortrag war so kompliziert, ich habe nur Bahnhof verstanden.', 'His talk was so complicated, it was all Greek to me.|His presentation was so complicated that I didn\'t understand a thing.'],
        ['Ich drücke dir die Daumen für die Prüfung!', 'I\'ll keep my fingers crossed for your exam!|I\'m keeping my fingers crossed for your exam!'],
        ['Da hast du aber Schwein gehabt!', 'You were really lucky there!|You got really lucky!'],
        ['Mit dieser Bemerkung ist er voll ins Fettnäpfchen getreten.', 'He really put his foot in it with that remark.'],
        ['Hör auf, um den heißen Brei herumzureden!', 'Stop beating around the bush!'],
        ['Können wir kurz unter vier Augen sprechen?', 'Can we speak in private for a moment?|Could we talk privately for a minute?'],
        ['Mit deiner Analyse hast du den Nagel auf den Kopf getroffen.', 'You hit the nail on the head with your analysis.'],
        ['Wenn du glaubst, dass das funktioniert, bist du auf dem Holzweg.', 'If you think that will work, you are on the wrong track.|If you believe that works, you\'re mistaken.'],
        ['Seine ständigen Witze gehen mir auf den Keks.', 'His constant jokes get on my nerves.'],
        ['Man sollte Probleme nicht unter den Teppich kehren.', 'You should not sweep problems under the carpet.|Problems shouldn\'t be swept under the rug.'],
      ],
      drills: [
        ['Ich drücke dir die ___!', 'Daumen', ['Finger', 'Hände'], 'die Daumen drücken = keep fingers crossed.'],
        ['Er hat großes ___ gehabt: Er hat im Lotto gewonnen.', 'Schwein', ['Glück im Bär', 'Pech'], 'Schwein haben = to be lucky.'],
        ['Rede nicht um den heißen ___ herum!', 'Brei', ['Kaffee', 'Topf'], 'um den heißen Brei herumreden.'],
        ['Sie nimmt sich kein ___ vor den Mund.', 'Blatt', ['Papier', 'Tuch'], 'sich kein Blatt vor den Mund nehmen.'],
        ['Mit der Frage nach ihrem Alter bin ich ins ___ getreten.', 'Fettnäpfchen', ['Fettnapf', 'Wasser'], 'ins Fettnäpfchen treten.'],
        ['Du hast den Nagel auf den ___ getroffen.', 'Kopf', ['Punkt', 'Hammer'], 'den Nagel auf den Kopf treffen.'],
        ['Er schiebt die Steuererklärung auf die lange ___.', 'Bank', ['Bahn', 'Liste'], 'auf die lange Bank schieben.'],
        ['Du hast wohl ___ auf den Augen! Das Schild ist doch riesig.', 'Tomaten', ['Gurken', 'Kartoffeln'], 'Tomaten auf den Augen haben.'],
        ['Das ist nicht mein ___. Frag den Chef.', 'Bier', ['Wein', 'Kaffee'], 'Das ist nicht mein Bier = not my problem.'],
        ['Lass uns das unter vier ___ besprechen.', 'Augen', ['Ohren', 'Wänden'], 'unter vier Augen = in private.'],
      ],
      write: ['Erzähl eine kurze (wahre oder erfundene) Anekdote aus dem Büro oder dem Studium, in der mindestens fünf Redewendungen aus dieser Einheit vorkommen.', 'Letzte Woche hatte ich ein Vorstellungsgespräch bei einer großen Firma. Meine Freundin hatte mir die Daumen gedrückt, und am Anfang war auch alles in Butter. Dann stellte mir der Abteilungsleiter eine Frage zur Bilanzanalyse, und ich verstand nur Bahnhof. Statt ehrlich zu sein, redete ich um den heißen Brei herum. Und als ob das nicht genug wäre, trat ich auch noch ins Fettnäpfchen: Ich lobte die Firma, für die er früher gearbeitet hatte, ohne zu wissen, dass er dort gekündigt worden war. Am Ende bat er mich, unter vier Augen mit ihm zu sprechen. Ich dachte, jetzt ist alles vorbei. Aber er sagte, er schätze Leute, die sich kein Blatt vor den Mund nehmen. Ich habe die Stelle bekommen. Da habe ich wirklich Schwein gehabt!'],
    },
    /* ---------------- C1.6 ---------------- */
    {
      title: 'Formelle Kommunikation', can: 'I can write formal letters, complaints and emails in the appropriate register.',
      grammar: {
        title: 'Register and formal correspondence',
        html: `
<h4>Structure of a formal letter / email</h4>
<div class="tw"><table><tr><th>Part</th><th>Standard phrasing</th></tr>
<tr><td>Subject (Betreff)</td><td>Beschwerde über … / Anfrage bezüglich … / Bewerbung als …</td></tr>
<tr><td>Salutation</td><td>Sehr geehrte Frau Dr. Lehmann, / Sehr geehrter Herr Kaya, / Sehr geehrte Damen und Herren,</td></tr>
<tr><td>Opening</td><td>hiermit möchte ich … · Bezug nehmend auf Ihr Schreiben vom … · mit großem Interesse habe ich … gelesen</td></tr>
<tr><td>Request</td><td>Ich wäre Ihnen dankbar, wenn Sie … könnten. · Ich bitte Sie, … zu … · Könnten Sie mir bitte mitteilen, ob …</td></tr>
<tr><td>Complaint</td><td>Leider muss ich Ihnen mitteilen, dass … · Ich erwarte, dass … · Ich fordere Sie auf, bis zum … · Andernfalls sehe ich mich gezwungen, …</td></tr>
<tr><td>Closing</td><td>Für Rückfragen stehe ich Ihnen gern zur Verfügung. · Ich freue mich auf Ihre Antwort.</td></tr>
<tr><td>Sign-off</td><td>Mit freundlichen Grüßen (formal) · Viele Grüße / Beste Grüße (semi-formal)</td></tr></table></div>
<p class="tip">After the salutation comes a comma, and the first word of the next line is <b>lowercase</b> (unless it is a noun). <b>Sie, Ihnen, Ihr</b> are always capitalised.</p>
<!--split-->
<h4>Register shifts</h4>
<div class="tw"><table><tr><th>Informal</th><th>Formal</th></tr>
<tr><td>kriegen</td><td>erhalten, bekommen</td></tr>
<tr><td>Bescheid sagen</td><td>mitteilen, in Kenntnis setzen</td></tr>
<tr><td>klappen</td><td>funktionieren, gelingen</td></tr>
<tr><td>gucken</td><td>prüfen, einsehen</td></tr>
<tr><td>wegen dem Problem</td><td>wegen des Problems</td></tr>
<tr><td>Kannst du …?</td><td>Wären Sie so freundlich, … zu …? / Ich möchte Sie bitten, …</td></tr>
<tr><td>Das geht nicht.</td><td>Dies ist leider nicht möglich.</td></tr>
<tr><td>Sorry!</td><td>Ich bitte vielmals um Entschuldigung. / Wir bedauern …</td></tr></table></div>
<p>Formal German also prefers <b>Konjunktiv II</b> for politeness, <b>passive and man</b> for impersonality, and <b>Funktionsverbgefüge</b> (eine Beschwerde einreichen, in Anspruch nehmen, zur Kenntnis nehmen).</p>`
      },
      vocab: [
        ['der Betreff', 'subject (line)|re'], ['die Anfrage, -n', 'inquiry|request'], ['die Beschwerde, -n', 'complaint'],
        ['sich beschweren über (+ Akk.)', 'to complain about'], ['bezüglich (+ Gen.)', 'regarding|with reference to'], ['mitteilen (teilt mit)', 'to inform|to notify'],
        ['bedauern', 'to regret|to be sorry'], ['erstatten', 'to refund|to reimburse'], ['die Erstattung, -en', 'refund|reimbursement'],
        ['die Frist, -en', 'deadline|time limit'], ['fristgerecht', 'within the deadline|on time'], ['die Anlage, -n', 'attachment|enclosure'],
        ['in Anspruch nehmen', 'to make use of|to take up'], ['zur Kenntnis nehmen', 'to take note of'], ['die Rückmeldung, -en', 'feedback|reply'],
        ['umgehend', 'immediately|promptly'], ['ordnungsgemäß', 'properly|duly|in accordance with the rules'], ['der Sachverhalt, -e', 'facts (of the matter)|circumstances'],
        ['die Mahnung, -en', 'payment reminder|warning'],
      ],
      sentences: [
        ['Sehr geehrte Damen und Herren, hiermit möchte ich mich über Ihren Service beschweren.', 'Dear Sir or Madam, I would hereby like to complain about your service.|Dear Sir or Madam, I am writing to complain about your service.'],
        ['Ich wäre Ihnen dankbar, wenn Sie mir den Betrag erstatten könnten.', 'I would be grateful if you could refund me the amount.|I would be grateful if you could refund the amount to me.'],
        ['Bezüglich Ihrer Anfrage vom 3. März teilen wir Ihnen mit, dass das Produkt nicht mehr lieferbar ist.', 'With regard to your inquiry of 3 March, we inform you that the product is no longer available.'],
        ['Wir bedauern die entstandenen Unannehmlichkeiten.', 'We regret the inconvenience caused.|We apologise for the inconvenience caused.'],
        ['Bitte senden Sie die Unterlagen fristgerecht ein.', 'Please submit the documents by the deadline.|Please send in the documents on time.'],
        ['Im Anhang finden Sie meinen Lebenslauf.|In der Anlage finden Sie meinen Lebenslauf.', 'Please find my CV attached.|Attached you will find my CV.'],
        ['Ich fordere Sie auf, den Mangel bis zum 15. Mai zu beheben.', 'I request that you remedy the defect by 15 May.|I ask you to fix the defect by May 15.'],
        ['Für Rückfragen stehe ich Ihnen gern zur Verfügung.', 'I am happy to answer any further questions.|Please do not hesitate to contact me if you have any questions.'],
        ['Andernfalls sehe ich mich gezwungen, rechtliche Schritte einzuleiten.', 'Otherwise I will be forced to take legal action.|Otherwise I shall be obliged to take legal steps.'],
        ['Mit freundlichen Grüßen', 'Yours sincerely|Yours faithfully|Kind regards'],
      ],
      drills: [
        ['Sehr ___ Herr Schulz,', 'geehrter', ['geehrte', 'geehrten'], 'Masculine nominative without article → -er.'],
        ['Sehr ___ Frau Dr. Kaya,', 'geehrte', ['geehrter', 'geehrten'], 'Feminine → -e.'],
        ['Ich wäre Ihnen dankbar, wenn Sie mir antworten ___.', 'könnten|würden', ['können', 'konnten'], 'Politeness → Konjunktiv II.'],
        ['Ich möchte mich ___ die Verspätung beschweren.', 'über', ['für', 'wegen'], 'sich beschweren über + Akk.'],
        ['___ Ihres Schreibens vom 2. Mai …', 'Bezüglich|Hinsichtlich', ['Wegen dem', 'Über'], 'bezüglich + genitive (formal).'],
        ['informal: Sag mir Bescheid. → formal: Bitte ___ Sie mir mit, …', 'teilen', ['sagen', 'geben'], 'mitteilen (separable): Bitte teilen Sie mir mit.'],
        ['Wir ___ die Unannehmlichkeiten.', 'bedauern', ['bereuen', 'entschuldigen'], 'Formal apology: wir bedauern …'],
        ['Für Rückfragen stehe ich Ihnen gern zur ___.', 'Verfügung', ['Hilfe', 'Seite'], 'Fixed closing phrase.'],
        ['Mit freundlichen ___', 'Grüßen', ['Gruß', 'Grüße'], 'mit + dative plural → Grüßen.'],
        ['Ich bitte Sie, mir die Unterlagen ___ zu schicken. (immediately)', 'umgehend', ['umgehen', 'sofortig'], 'umgehend = immediately (formal adverb).'],
      ],
      write: ['Schreib eine formelle Beschwerde an einen Online-Shop: Deine Bestellung kam beschädigt und zu spät an, und der Kundenservice hat nicht reagiert. Fordere eine Lösung und setze eine Frist.', 'Betreff: Beschwerde über Bestellung Nr. 48213 – beschädigte Ware\n\nSehr geehrte Damen und Herren,\n\nam 2. Oktober habe ich in Ihrem Online-Shop eine Kaffeemaschine (Modell „Barista Pro“) zum Preis von 249,00 Euro bestellt. Obwohl eine Lieferzeit von drei Werktagen zugesagt worden war, erhielt ich die Ware erst am 16. Oktober. Zu meinem großen Bedauern musste ich beim Auspacken feststellen, dass das Gehäuse gesprungen ist und das Gerät nicht funktioniert. Fotos des Schadens finden Sie in der Anlage.\n\nBereits am 17. Oktober habe ich Ihren Kundenservice per E-Mail über den Sachverhalt informiert, jedoch bis heute keine Rückmeldung erhalten.\n\nIch fordere Sie daher auf, mir bis zum 5. November entweder ein einwandfreies Ersatzgerät zu liefern oder den Kaufpreis vollständig zu erstatten. Die Kosten für die Rücksendung bitte ich Sie zu übernehmen. Sollte ich bis zu diesem Datum keine Antwort erhalten, sehe ich mich gezwungen, die Verbraucherzentrale einzuschalten.\n\nFür Rückfragen stehe ich Ihnen gern zur Verfügung.\n\nMit freundlichen Grüßen\nSarah Thompson'],
    },
    /* ---------------- C1.7 ---------------- */
    {
      title: 'Kohärenz und Textverweise', can: 'I can write cohesive texts that refer clearly backwards and forwards.',
      grammar: {
        title: 'Correlates, references and text cohesion',
        html: `
<h4>The correlate es</h4>
<p><b>es</b> can anticipate a following clause; it disappears when the clause comes first:</p>
<p><i>Ich finde <b>es</b> wichtig, dass alle mitmachen. → Dass alle mitmachen, finde ich wichtig.</i><br><i><b>Es</b> ist bekannt, dass … → Dass …, ist bekannt.</i></p>
<h4>Prepositional correlates (da-compounds)</h4>
<p>Verbs with prepositions use a da-compound to point to a following clause or infinitive: <i>Ich bestehe <b>darauf</b>, dass wir pünktlich anfangen. Es kommt <b>darauf</b> an, ob … Er hat sich <b>daran</b> gewöhnt, früh aufzustehen. Das liegt <b>daran</b>, dass …</i></p>
<!--split-->
<h4>Pointing back and forward</h4>
<div class="tw"><table><tr><th>Means</th><th>Examples</th></tr>
<tr><td>Demonstratives</td><td>dieser, jener (the former), derselbe, ebendieser · Dies zeigt, dass … · Letzteres / Ersteres</td></tr>
<tr><td>Pronominal adverbs</td><td>dadurch, deswegen, hierbei, hierzu, demnach, darüber hinaus</td></tr>
<tr><td>Synonyms / hypernyms</td><td>die Kanzlerin → die Regierungschefin → die Politikerin</td></tr>
<tr><td>Summarising nouns</td><td>Diese Entwicklung … · Dieser Umstand … · Eine solche Maßnahme …</td></tr>
<tr><td>Text structuring</td><td>zunächst, des Weiteren, außerdem, im Folgenden, wie bereits erwähnt, abschließend, zusammenfassend lässt sich sagen</td></tr></table></div>
<p class="tip">Prefer <b>ersteres/letzteres</b>, <b>dieser Umstand</b>, <b>hierbei</b> over repeating nouns. Make sure every pronoun has one clear antecedent.</p>
<h4>Verbs with fixed da-compounds (selection)</h4>
<p>es geht darum, dass … · es kommt darauf an · darauf hinweisen · davon ausgehen · darauf verzichten · dafür sorgen · daran liegen · darüber hinwegsehen · davor warnen</p>`
      },
      vocab: [
        ['bestehen auf (+ Dat.)', 'to insist on'], ['ankommen auf (+ Akk.)', 'to depend on', 'Es kommt darauf an.'], ['hinweisen auf (+ Akk.)', 'to point out|to refer to'],
        ['ausgehen von (+ Dat.)', 'to assume'], ['verzichten auf (+ Akk.)', 'to do without|to renounce'], ['sorgen für (+ Akk.)', 'to ensure|to take care of'],
        ['liegen an (+ Dat.)', 'to be due to|to be because of', 'Das liegt daran, dass …'], ['warnen vor (+ Dat.)', 'to warn against|to warn of'],
        ['der Umstand, ¨-e', 'circumstance|fact'], ['ersteres', 'the former'], ['letzteres', 'the latter'], ['hierbei', 'in doing so|here|in this case'],
        ['darüber hinaus', 'furthermore|in addition'], ['demnach', 'accordingly|according to this'], ['des Weiteren', 'furthermore|moreover'],
        ['zusammenfassend', 'in summary|to sum up'], ['der Zusammenhang, ¨-e', 'connection|context|relationship'], ['schlüssig', 'coherent|conclusive|logical'],
        ['der Bezug, ¨-e', 'reference|relation'],
      ],
      sentences: [
        ['Ich finde es wichtig, dass alle ihre Meinung sagen können.', 'I think it is important that everyone can say what they think.|I find it important that everyone can express their opinion.'],
        ['Es kommt darauf an, wie man die Daten interpretiert.', 'It depends on how you interpret the data.|It depends on how the data are interpreted.'],
        ['Er besteht darauf, dass die Sitzung pünktlich beginnt.', 'He insists that the meeting starts on time.|He insists on the meeting starting punctually.'],
        ['Das liegt vor allem daran, dass die Nachfrage gesunken ist.', 'That is mainly because demand has fallen.|This is primarily due to the fact that demand has decreased.'],
        ['Wir gehen davon aus, dass die Preise weiter steigen.', 'We assume that prices will continue to rise.|We expect prices to keep rising.'],
        ['Ich möchte darauf hinweisen, dass die Frist morgen abläuft.', 'I would like to point out that the deadline expires tomorrow.|I want to point out that the deadline runs out tomorrow.'],
        ['Es gibt Bus und Bahn; letztere ist allerdings schneller.', 'There are buses and trains; the latter, however, is faster.'],
        ['Dieser Umstand wurde in der Studie nicht berücksichtigt.', 'This circumstance was not taken into account in the study.|This fact was not considered in the study.'],
        ['Darüber hinaus sollte man die Kosten bedenken.', 'In addition, one should consider the costs.|Furthermore, the costs should be taken into account.'],
        ['Zusammenfassend lässt sich sagen, dass die Reform ein Erfolg war.', 'In summary, it can be said that the reform was a success.|To sum up, the reform was a success.'],
      ],
      drills: [
        ['Ich bestehe ___, dass du mitkommst.', 'darauf', ['darüber', 'daran'], 'bestehen auf → darauf.'],
        ['Das liegt ___, dass er krank war.', 'daran', ['darauf', 'davon'], 'liegen an → daran.'],
        ['Wir gehen ___ aus, dass es klappt.', 'davon', ['darauf', 'daraus'], 'ausgehen von → davon.'],
        ['Die Polizei warnt ___, nachts allein zu joggen.', 'davor', ['darüber', 'dagegen'], 'warnen vor → davor.'],
        ['Bitte sorgen Sie ___, dass alle informiert sind.', 'dafür', ['darauf', 'damit'], 'sorgen für → dafür.'],
        ['Dass er lügt, finde ich schlimm. → Ich finde ___ schlimm, dass er lügt.', 'es', ['das', 'dies'], 'Correlate es anticipates the dass-clause.'],
        ['Tee oder Kaffee? Ich nehme ___, also den Kaffee.', 'Letzteren', ['Ersteren', 'Diesen'], 'letzterer = the latter (masc. acc. → Letzteren).'],
        ['Es kommt ganz ___ an, wer fragt.', 'darauf', ['davon', 'daran'], 'ankommen auf → es kommt darauf an.'],
        ['Er hat ___ verzichtet, Anzeige zu erstatten.', 'darauf', ['davon', 'dafür'], 'verzichten auf → darauf.'],
        ['___ lässt sich sagen, dass das Projekt erfolgreich war.', 'Zusammenfassend', ['Zusammengefasst sein', 'Abschließen'], 'Fixed phrase: Zusammenfassend lässt sich sagen …'],
      ],
      write: ['Schreib eine kurze Zusammenfassung (150–200 Wörter) eines Artikels oder Vortrags, den du kürzlich gelesen oder gehört hast. Achte auf klare Verweise (dies, dieser Umstand, letzteres, hierbei) und strukturierende Ausdrücke.', 'Der Artikel „Die Vier-Tage-Woche im Praxistest“ beschäftigt sich mit der Frage, ob eine verkürzte Arbeitszeit die Produktivität steigert. Zunächst stellt der Autor ein britisches Pilotprojekt vor, an dem über sechzig Unternehmen teilnahmen. Hierbei zeigte sich, dass die Mehrheit der Firmen ihren Umsatz halten konnte, während die Krankheitstage deutlich zurückgingen. Dies führt der Autor vor allem darauf zurück, dass Beschäftigte ausgeruhter und motivierter seien. Des Weiteren weist er darauf hin, dass das Modell nicht in allen Branchen gleich gut funktioniert: In der Pflege und im Einzelhandel sei es schwer umsetzbar. Letzteres liege daran, dass dort Präsenz unverzichtbar ist. Zusammenfassend lässt sich sagen, dass der Artikel die Vier-Tage-Woche positiv bewertet, ohne jedoch ihre Grenzen zu verschweigen.'],
    },
    /* ---------------- C1.8 ---------------- */
    {
      title: 'Die Erörterung', can: 'I can write a well-structured argumentative essay and handle concessive nuance.',
      grammar: {
        title: 'Essay structure and concessive constructions',
        html: `
<h4>Structure of an Erörterung (argumentative essay)</h4>
<div class="tw"><table><tr><th>Part</th><th>Purpose</th><th>Useful phrases</th></tr>
<tr><td>Einleitung</td><td>Hook, relevance, question</td><td>In den letzten Jahren wird zunehmend darüber diskutiert, ob … · Angesichts … stellt sich die Frage, …</td></tr>
<tr><td>Hauptteil: pro</td><td>Arguments with examples</td><td>Für … spricht vor allem, dass … · Ein gewichtiges Argument ist … · Dies zeigt sich beispielsweise an …</td></tr>
<tr><td>Hauptteil: contra</td><td>Counterarguments</td><td>Dem lässt sich entgegenhalten, dass … · Kritiker wenden ein, … · Nicht zu unterschätzen ist …</td></tr>
<tr><td>Abwägung</td><td>Weighing</td><td>Wägt man die Argumente ab, … · Entscheidend scheint mir … · Zwar …, doch …</td></tr>
<tr><td>Schluss</td><td>Own position, outlook</td><td>Abschließend bin ich der Auffassung, dass … · Es bleibt abzuwarten, ob …</td></tr></table></div>
<p class="tip">Order arguments by strength: in the second (stronger) half, put your weakest argument first and your strongest last, just before the conclusion.</p>
<!--split-->
<h4>Concessive constructions for nuance</h4>
<div class="tw"><table><tr><th>Construction</th><th>Example</th></tr>
<tr><td>so + adjective + auch</td><td><b>So</b> verlockend das Angebot <b>auch</b> ist, wir müssen ablehnen.</td></tr>
<tr><td>wie … auch (immer)</td><td><b>Wie</b> man es <b>auch</b> dreht, das Problem bleibt.</td></tr>
<tr><td>was / wer / wo … auch (immer)</td><td><b>Was</b> er <b>auch</b> sagt, sie glaubt ihm nicht.</td></tr>
<tr><td>wenn … auch</td><td><b>Wenn</b> die Kritik <b>auch</b> berechtigt ist, so übersieht sie doch …</td></tr>
<tr><td>noch so</td><td>Auch wenn du <b>noch so</b> bittest, die Antwort bleibt nein.</td></tr>
<tr><td>ungeachtet / ohne Rücksicht auf</td><td><b>Ungeachtet</b> der Proteste wurde das Gesetz verabschiedet.</td></tr>
<tr><td>zwar … doch / gleichwohl</td><td>Das Argument ist <b>zwar</b> stichhaltig, <b>doch</b> greift es zu kurz.</td></tr></table></div>
<p>Note the main clause after a concessive clause keeps normal order: <i>So schwer es auch ist, <b>wir geben</b> nicht auf.</i></p>`
      },
      vocab: [
        ['die Erörterung, -en', 'argumentative essay|discussion'], ['die These, -n', 'thesis|claim'], ['die Gegenthese, -n', 'antithesis|counter-claim'],
        ['entgegenhalten (hält entgegen)', 'to counter|to object'], ['einwenden (wandte ein, hat eingewandt)', 'to object|to raise an objection'],
        ['gewichtig', 'weighty|significant'], ['ausschlaggebend', 'decisive|crucial'], ['unbestritten', 'undisputed|undeniable'],
        ['die Auffassung, -en', 'view|opinion|conception'], ['vertreten (vertritt, hat vertreten)', 'to represent|to hold (a view)'],
        ['ungeachtet (+ Gen.)', 'regardless of|notwithstanding'], ['angesichts (+ Gen.)', 'in view of|given'], ['zweifellos', 'undoubtedly|without doubt'],
        ['nicht zuletzt', 'not least'], ['schlussendlich', 'ultimately|in the end'], ['die Stellungnahme, -n', 'statement|position|comment'],
        ['die Abwägung, -en', 'weighing up|consideration'], ['plädieren für (+ Akk.)', 'to argue for|to plead for'], ['es bleibt abzuwarten', 'it remains to be seen'],
      ],
      sentences: [
        ['In den letzten Jahren wird zunehmend darüber diskutiert, ob Tempolimits sinnvoll sind.', 'In recent years there has been increasing debate about whether speed limits make sense.'],
        ['Für diese These spricht vor allem, dass die Zahl der Unfälle sinkt.', 'The main argument for this thesis is that the number of accidents falls.|What speaks for this thesis above all is that the number of accidents decreases.'],
        ['Dem lässt sich entgegenhalten, dass die Kosten enorm wären.', 'One could counter that the costs would be enormous.|Against this it can be argued that the costs would be enormous.'],
        ['Kritiker wenden ein, die Maßnahme sei unverhältnismäßig.', 'Critics object that the measure is disproportionate.'],
        ['So überzeugend das Argument auch klingt, es greift zu kurz.', 'However convincing the argument may sound, it falls short.|As convincing as the argument sounds, it does not go far enough.'],
        ['Was man auch tut, man kann es nicht allen recht machen.', 'Whatever you do, you can\'t please everyone.|Whatever one does, one cannot please everybody.'],
        ['Ungeachtet der Proteste wurde das Gesetz verabschiedet.', 'Regardless of the protests, the law was passed.|Notwithstanding the protests, the law was passed.'],
        ['Angesichts der Klimakrise ist schnelles Handeln unerlässlich.', 'In view of the climate crisis, rapid action is essential.|Given the climate crisis, quick action is indispensable.'],
        ['Wägt man die Argumente ab, überwiegen meines Erachtens die Vorteile.', 'Weighing up the arguments, in my opinion the advantages outweigh the disadvantages.|If one weighs up the arguments, the advantages prevail in my view.'],
        ['Es bleibt abzuwarten, ob sich diese Entwicklung fortsetzt.', 'It remains to be seen whether this development will continue.|It remains to be seen if this trend continues.'],
      ],
      drills: [
        ['So schwierig es ___ ist, wir müssen es versuchen.', 'auch', ['doch', 'noch'], 'so + adjective + auch = however …'],
        ['___ er auch sagt, ich glaube ihm nicht.', 'Was', ['Wie', 'Wenn'], 'was … auch = whatever.'],
        ['___ man es auch dreht, das Ergebnis bleibt gleich.', 'Wie', ['Was', 'So'], 'wie … auch = however / whichever way.'],
        ['___ der Kritik hielt die Regierung an ihrem Plan fest.', 'Ungeachtet|Trotz', ['Angesichts', 'Hinsichtlich'], 'Concession: ungeachtet / trotz + genitive.'],
        ['___ der steigenden Preise sparen viele Haushalte.', 'Angesichts|Aufgrund|Wegen', ['Ungeachtet', 'Trotz'], 'In view of → angesichts + genitive.'],
        ['Dem lässt sich ___, dass … (counter)', 'entgegenhalten', ['entgegenstellen', 'widersprechen'], 'Fixed phrase: Dem lässt sich entgegenhalten …'],
        ['Kritiker ___ ein, die Kosten seien zu hoch.', 'wenden', ['wandten sich', 'werfen'], 'einwenden: Kritiker wenden ein, …'],
        ['Wenn die Idee ___ gut ist, so ist sie doch kaum umsetzbar.', 'auch', ['noch', 'schon'], 'wenn … auch = even if / although.'],
        ['So schwer es auch ist, ___ geben nicht auf.', 'wir', ['geben wir', 'so wir'], 'After so … auch, the main clause keeps normal word order.'],
        ['Abschließend bin ich der ___, dass …', 'Auffassung|Ansicht|Meinung', ['Gedanke', 'Sicht'], 'Fixed phrase: der Auffassung sein.'],
      ],
      write: ['Schreib eine Erörterung (ca. 350 Wörter): „Sollte ein soziales Pflichtjahr für alle jungen Erwachsenen eingeführt werden?“ Gliedere in Einleitung, Pro, Contra, Abwägung und Schluss.', 'Angesichts des wachsenden Personalmangels in Pflege und Katastrophenschutz wird in Deutschland zunehmend darüber diskutiert, ob ein soziales Pflichtjahr für alle jungen Erwachsenen eingeführt werden sollte.\n\nFür ein solches Pflichtjahr spricht zunächst, dass es den Zusammenhalt der Gesellschaft stärken könnte. Junge Menschen aus unterschiedlichen Milieus würden zusammenarbeiten und Einblicke in Lebenswelten erhalten, die ihnen sonst verschlossen blieben. Ein weiteres gewichtiges Argument ist die Entlastung sozialer Einrichtungen. Nicht zuletzt könnten die Freiwilligen wertvolle Erfahrungen für ihre Berufswahl sammeln.\n\nDem lässt sich jedoch entgegenhalten, dass ein Pflichtdienst einen erheblichen Eingriff in die persönliche Freiheit darstellt. Kritiker wenden zudem ein, unmotivierte Kräfte könnten in sensiblen Bereichen wie der Pflege mehr schaden als nützen. Ausschlaggebend ist für viele schließlich die Frage der Finanzierung, denn Unterkunft, Betreuung und Bezahlung würden Milliarden kosten.\n\nWägt man die Argumente ab, so zeigt sich, dass die Ziele des Pflichtjahres zweifellos unterstützenswert sind. So sinnvoll die Idee auch sein mag, der Zwang erscheint mir jedoch als das falsche Mittel. Wirksamer wäre es, bestehende Freiwilligendienste attraktiver zu machen, etwa durch eine bessere Vergütung und die Anrechnung auf Studium oder Ausbildung.\n\nAbschließend bin ich der Auffassung, dass ein freiwilliges, gut ausgestattetes Gesellschaftsjahr die bessere Lösung wäre. Es bleibt abzuwarten, ob die Politik den Mut zu einer solchen Investition aufbringt.'],
    },
  ],
  exam: {
    reading: {
      title: 'Die Vermessung der Aufmerksamkeit',
      text: `Kaum ein Begriff hat die Debatte über die Digitalisierung so sehr geprägt wie der der „Aufmerksamkeitsökonomie“. Gemeint ist die Vorstellung, dass in einer von Informationen überfluteten Welt nicht mehr Wissen, sondern menschliche Aufmerksamkeit das knappste Gut sei. Plattformen, deren Geschäftsmodell auf Werbung beruht, konkurrieren demnach um jede Sekunde unserer Zeit, und sie tun dies mit zunehmend ausgefeilten Methoden.

Kritiker sehen darin eine Gefahr für die Konzentrationsfähigkeit ganzer Generationen. Häufig zitiert wird die Behauptung, die durchschnittliche Aufmerksamkeitsspanne des Menschen sei inzwischen kürzer als die eines Goldfisches. So eingängig dieser Vergleich auch ist, er hält einer wissenschaftlichen Prüfung nicht stand: Die angebliche Studie, auf die er sich beruft, ließ sich nie auffinden. Gleichwohl bestreiten nur wenige Forschende, dass ständige Unterbrechungen die Fähigkeit zu vertieftem Lesen beeinträchtigen können.

Interessanter als die Frage, ob wir „dümmer“ werden, ist daher die nach den Bedingungen konzentrierten Arbeitens. Studien legen nahe, dass bereits die bloße Anwesenheit eines Smartphones auf dem Schreibtisch die Leistung in anspruchsvollen Aufgaben messbar verringert, selbst wenn das Gerät ausgeschaltet ist. Konzentration erscheint in diesem Licht weniger als individuelle Charakterstärke denn als Ergebnis einer gestaltbaren Umgebung.

Daraus folgt nicht zwangsläufig, dass digitale Medien zu verbannen seien. Vielmehr plädieren zahlreiche Bildungsforscher dafür, den bewussten Umgang mit ihnen ebenso zu lehren wie Lesen und Schreiben.`,
      qs: [
        ['Was versteht man laut Text unter „Aufmerksamkeitsökonomie“?', 'Aufmerksamkeit ist das knappste Gut, um das Plattformen konkurrieren.', ['Wissen ist heute wertvoller als je zuvor.', 'Werbung ist für Plattformen unwichtig geworden.', 'Menschen geben weniger Geld für Medien aus.']],
        ['Wie bewertet der Autor den Goldfisch-Vergleich?', 'Er ist eingängig, aber wissenschaftlich nicht belegt.', ['Er ist durch eine bekannte Studie bewiesen.', 'Er unterschätzt das Problem deutlich.', 'Er stammt von den Plattformen selbst.']],
        ['Was zeigen Studien zur Anwesenheit des Smartphones?', 'Schon ein ausgeschaltetes Smartphone in der Nähe kann die Leistung verringern.', ['Nur eingeschaltete Smartphones stören.', 'Smartphones verbessern die Konzentration.', 'Die Wirkung ist nicht messbar.']],
        ['Welche Schlussfolgerung zieht der Text?', 'Ein bewusster Umgang mit digitalen Medien sollte gelehrt werden.', ['Digitale Medien sollten aus Schulen verbannt werden.', 'Konzentration ist eine angeborene Charakterstärke.', 'Werbung im Internet sollte verboten werden.']],
      ],
    },
    listening: {
      title: 'Kommentar im Radio',
      text: 'Man mag es drehen und wenden, wie man will: Der Wohnungsmangel in den Großstädten ist kein Naturereignis, sondern das Ergebnis jahrzehntelanger politischer Versäumnisse. Zwar ist die Mietpreisbremse gut gemeint, doch sie behandelt lediglich die Symptome. Solange nicht deutlich mehr gebaut wird, und zwar bezahlbar, wird sich an der Lage kaum etwas ändern. Hinzu kommt, dass Genehmigungsverfahren hierzulande oft Jahre dauern. Wer also ernsthaft etwas gegen steigende Mieten unternehmen will, sollte zuallererst bei der Bürokratie ansetzen.',
      qs: [
        ['Wie sieht der Kommentator den Wohnungsmangel?', 'als Folge politischer Versäumnisse', ['als unvermeidbares Naturereignis', 'als Problem der Mieter', 'als bereits gelöst']],
        ['Was sagt er über die Mietpreisbremse?', 'Sie ist gut gemeint, bekämpft aber nur Symptome.', ['Sie hat das Problem gelöst.', 'Sie sollte sofort abgeschafft werden.', 'Sie ist der wichtigste Lösungsansatz.']],
        ['Wo sollte man laut Kommentar zuerst ansetzen?', 'bei der Bürokratie und den langen Genehmigungsverfahren', ['bei höheren Steuern für Vermieter', 'beim Bau von Luxuswohnungen', 'bei der Senkung der Zinsen']],
      ],
    },
  },
});
