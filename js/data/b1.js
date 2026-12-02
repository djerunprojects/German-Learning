COURSE.levels.push({
  id: 'b1', name: 'B1', title: 'Intermediate',
  desc: 'Describe people, tell stories, give advice, discuss the environment, media, work, relationships and your life.',
  units: [
    /* ---------------- B1.1 ---------------- */
    {
      title: 'Menschen beschreiben', can: 'I can describe people and things precisely using relative clauses.',
      grammar: {
        title: 'Relative clauses',
        html: `
<p>A relative clause gives more information about a noun. The relative pronoun takes its <b>gender and number from the noun</b> and its <b>case from its role in the relative clause</b>. The verb goes to the <b>end</b>.</p>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Nom.</th><td>der</td><td>die</td><td>das</td><td>die</td></tr>
<tr><th>Acc.</th><td><mark>den</mark></td><td>die</td><td>das</td><td>die</td></tr>
<tr><th>Dat.</th><td>dem</td><td>der</td><td>dem</td><td><mark>denen</mark></td></tr>
<tr><th>Gen.</th><td><mark>dessen</mark></td><td><mark>deren</mark></td><td><mark>dessen</mark></td><td><mark>deren</mark></td></tr></table></div>
<p>Only the dative plural and the genitive differ from the definite article.</p>
<!--split-->
<h4>Examples</h4>
<ul>
<li>Nom.: <i>Der Mann, <b>der</b> dort steht, ist mein Chef.</i> (der Mann steht)</li>
<li>Acc.: <i>Der Mann, <b>den</b> ich gestern getroffen habe, …</i> (ich habe den Mann getroffen)</li>
<li>Dat.: <i>Die Frau, <b>der</b> ich geholfen habe, …</i> (ich habe der Frau geholfen)</li>
<li>Dat. pl.: <i>Die Kollegen, mit <b>denen</b> ich arbeite, sind nett.</i></li>
<li>Gen.: <i>Das ist der Nachbar, <b>dessen</b> Hund immer bellt.</i></li>
</ul>
<p class="tip">Preposition + relative pronoun: the preposition comes first and decides the case: <i>die Stadt, <b>in der</b> ich wohne · der Freund, <b>auf den</b> ich warte</i>.</p>
<p><b>was</b> after alles, nichts, etwas, das Beste, and whole clauses: <i>Das ist alles, <b>was</b> ich weiß.</i> <b>wo</b> after places: <i>die Stadt, <b>wo</b> ich geboren bin</i>.</p>`
      },
      vocab: [
        ['der Mensch, -en', 'person|human being'], ['das Aussehen', 'appearance|looks'], ['die Eigenschaft, -en', 'characteristic|quality|trait'],
        ['der Charakter, -e', 'character|personality'], ['ehrlich', 'honest'], ['zuverlässig', 'reliable'], ['geduldig', 'patient'],
        ['neugierig', 'curious|nosy'], ['schüchtern', 'shy'], ['hilfsbereit', 'helpful|willing to help'], ['lockig', 'curly'],
        ['schlank', 'slim'], ['der Bart, ¨-e', 'beard'], ['die Brille, -n', 'glasses|spectacles'], ['der Nachbar, -n', 'neighbour (male)|neighbor'],
        ['kennenlernen (lernt kennen)', 'to get to know|to meet (for the first time)'], ['sich verlassen auf (+ Akk.)', 'to rely on'],
        ['ähnlich (+ Dat.)', 'similar (to)', 'Du bist deinem Vater sehr ähnlich.'], ['die Ähnlichkeit, -en', 'similarity|resemblance'],
      ],
      sentences: [
        ['Der Mann, der neben mir wohnt, ist Arzt.', 'The man who lives next to me is a doctor.|The man who lives next door to me is a doctor.'],
        ['Das ist die Frau, die ich gestern kennengelernt habe.', 'That is the woman I met yesterday.|That is the woman whom I met yesterday.|This is the woman I got to know yesterday.'],
        ['Die Kollegen, mit denen ich arbeite, sind sehr hilfsbereit.', 'The colleagues I work with are very helpful.|The colleagues with whom I work are very helpful.'],
        ['Ich habe einen Freund, auf den ich mich immer verlassen kann.', 'I have a friend I can always rely on.|I have a friend on whom I can always rely.'],
        ['Das ist mein Nachbar, dessen Hund immer bellt.', 'That is my neighbour whose dog always barks.|That is my neighbor whose dog is always barking.'],
        ['Sie trägt eine Brille und hat lockige Haare.', 'She wears glasses and has curly hair.'],
        ['Das ist alles, was ich weiß.', 'That is all I know.|That\'s everything I know.'],
        ['Die Stadt, in der ich aufgewachsen bin, ist sehr klein.', 'The town I grew up in is very small.|The town in which I grew up is very small.'],
        ['Er ist ehrlich, aber ein bisschen schüchtern.', 'He is honest but a bit shy.|He is honest, but a little shy.'],
        ['Welche Eigenschaften findest du bei einem Freund wichtig?', 'Which qualities do you find important in a friend?|What qualities do you think are important in a friend?'],
      ],
      drills: [
        ['Der Film, ___ ich gestern gesehen habe, war toll.', 'den', ['der', 'dem'], 'ich habe den Film gesehen → accusative masculine: den.'],
        ['Die Frau, ___ dort steht, ist meine Chefin.', 'die', ['der', 'den'], 'die Frau steht → nominative feminine: die.'],
        ['Das Kind, ___ ich das Buch gegeben habe, …', 'dem', ['das', 'den'], 'ich habe dem Kind das Buch gegeben → dative: dem.'],
        ['Die Freunde, mit ___ ich Urlaub mache, …', 'denen', ['den', 'die'], 'mit + dative plural → denen.'],
        ['Der Kollege, ___ Auto kaputt ist, kommt mit dem Bus.', 'dessen', ['deren', 'dem'], 'Possession, masculine → dessen.'],
        ['Die Nachbarin, ___ Kinder laut sind, …', 'deren', ['dessen', 'denen'], 'Possession, feminine → deren.'],
        ['Die Stadt, in ___ ich wohne, ist schön.', 'der', ['die', 'dem'], 'in + dative (location), feminine → der.'],
        ['Das ist das Beste, ___ du tun kannst.', 'was', ['das', 'dass'], 'After das Beste, alles, nichts, etwas → was.'],
        ['Der Mann, auf ___ ich warte, ist spät.', 'den', ['dem', 'der'], 'warten auf + accusative → den.'],
        ['Er ist ein Mensch, ___ man vertrauen kann.', 'dem', ['den', 'der'], 'vertrauen + dative → dem.'],
      ],
      write: ['Beschreib eine Person, die für dich wichtig ist: Aussehen, Charakter, warum sie wichtig ist. Benutze mindestens vier Relativsätze.', 'Die Person, die für mich am wichtigsten ist, ist meine Großmutter Rose. Sie ist eine kleine, schlanke Frau, die immer eine rote Brille trägt. Sie ist die geduldigste Person, die ich kenne. Als Kind habe ich jeden Sommer bei ihr verbracht, in einem Dorf, in dem es nur einen Laden gab. Sie hat mir viele Dinge beigebracht, die ich heute noch nutze: kochen, gärtnern und zuhören. Sie ist ein Mensch, auf den ich mich immer verlassen kann und dem ich alles erzählen kann.'],
    },
    /* ---------------- B1.2 ---------------- */
    {
      title: 'Geschichten erzählen', can: 'I can tell stories and write about past events in a narrative style.',
      grammar: {
        title: 'The Präteritum (simple past)',
        html: `
<p>The Präteritum is the tense of <b>written narration</b>: novels, news, reports, fairy tales. In speech it is used mainly for sein, haben, the modal verbs and a few others (es gab, ich wusste, ich dachte).</p>
<h4>Weak verbs: stem + -te + ending</h4>
<div class="tw"><table><tr><th></th><th>machen</th><th>arbeiten</th><th>können</th></tr>
<tr><td>ich</td><td>mach<b>te</b></td><td>arbeit<b>ete</b></td><td>konn<b>te</b></td></tr>
<tr><td>du</td><td>mach<b>test</b></td><td>arbeit<b>etest</b></td><td>konn<b>test</b></td></tr>
<tr><td>er/sie/es</td><td>mach<b>te</b></td><td>arbeit<b>ete</b></td><td>konn<b>te</b></td></tr>
<tr><td>wir</td><td>mach<b>ten</b></td><td>arbeit<b>eten</b></td><td>konn<b>ten</b></td></tr>
<tr><td>ihr</td><td>mach<b>tet</b></td><td>arbeit<b>etet</b></td><td>konn<b>tet</b></td></tr>
<tr><td>sie/Sie</td><td>mach<b>ten</b></td><td>arbeit<b>eten</b></td><td>konn<b>ten</b></td></tr></table></div>
<p>Modal verbs lose the umlaut: müssen → musste, dürfen → durfte, mögen → mochte, wollen → wollte, sollen → sollte.</p>
<!--split-->
<h4>Strong verbs: new stem, no -te; ich and er have no ending</h4>
<div class="tw"><table><tr><th>Infinitive</th><th>Präteritum</th><th>Infinitive</th><th>Präteritum</th></tr>
<tr><td>gehen</td><td>ging</td><td>kommen</td><td>kam</td></tr>
<tr><td>sehen</td><td>sah</td><td>geben</td><td>gab</td></tr>
<tr><td>fahren</td><td>fuhr</td><td>finden</td><td>fand</td></tr>
<tr><td>sprechen</td><td>sprach</td><td>nehmen</td><td>nahm</td></tr>
<tr><td>schreiben</td><td>schrieb</td><td>bleiben</td><td>blieb</td></tr>
<tr><td>laufen</td><td>lief</td><td>rufen</td><td>rief</td></tr>
<tr><td>stehen</td><td>stand</td><td>sitzen</td><td>saß</td></tr>
<tr><td>werden</td><td>wurde</td><td>tun</td><td>tat</td></tr></table></div>
<p><i>ich ging, du gingst, er ging, wir gingen, ihr gingt, sie gingen.</i></p>
<p>Mixed verbs: denken → <b>dachte</b>, bringen → <b>brachte</b>, wissen → <b>wusste</b>, kennen → <b>kannte</b>, rennen → rannte.</p>
<p class="tip">Learn strong verbs in threes: gehen – ging – gegangen, kommen – kam – gekommen.</p>`
      },
      vocab: [
        ['die Geschichte, -n', 'story|history'], ['das Märchen, -', 'fairy tale'], ['erzählen', 'to tell|to narrate'],
        ['plötzlich', 'suddenly'], ['damals', 'back then|at that time'], ['eines Tages', 'one day'], ['schließlich', 'finally|in the end|after all'],
        ['geschehen (geschah, ist geschehen)', 'to happen|to occur'], ['bemerken', 'to notice'], ['erschrecken (erschrak, ist erschrocken)', 'to be startled|to get a fright'],
        ['rufen (rief, hat gerufen)', 'to call|to shout'], ['werfen (warf, hat geworfen)', 'to throw'], ['ziehen (zog, hat gezogen)', 'to pull|to move'],
        ['verlieren (verlor, hat verloren)', 'to lose'], ['der König, -e', 'king'], ['der Wald, ¨-er', 'forest|woods'],
        ['das Ende, -n', 'end|ending'], ['dunkel', 'dark'], ['die Angst, ¨-e', 'fear', 'Er hatte Angst.'],
      ],
      sentences: [
        ['Es war einmal ein König, der drei Töchter hatte.', 'Once upon a time there was a king who had three daughters.'],
        ['Eines Tages ging sie allein in den Wald.', 'One day she went into the forest alone.|One day she went alone into the forest.'],
        ['Plötzlich hörte sie ein seltsames Geräusch.', 'Suddenly she heard a strange noise.'],
        ['Er hatte große Angst und lief nach Hause.', 'He was very frightened and ran home.|He was very scared and ran home.'],
        ['Damals wohnten wir in einem kleinen Dorf.', 'Back then we lived in a small village.|At that time we lived in a small village.'],
        ['Sie konnte nicht schlafen, weil sie so aufgeregt war.', 'She could not sleep because she was so excited.|She couldn\'t sleep because she was so excited.'],
        ['Der Zug kam mit zwei Stunden Verspätung an.', 'The train arrived two hours late.|The train arrived with a two-hour delay.'],
        ['Ich wusste nicht, was ich sagen sollte.', 'I did not know what I should say.|I didn\'t know what to say.'],
        ['Niemand bemerkte, dass er verschwunden war.', 'Nobody noticed that he had disappeared.|No one noticed that he had disappeared.'],
        ['Schließlich fanden sie den Schlüssel unter dem Sofa.', 'Finally they found the key under the sofa.|In the end they found the key under the sofa.'],
      ],
      drills: [
        ['Gestern ___ ich lange. (arbeiten)', 'arbeitete', ['arbeitet', 'arbeitte'], 'Stem in -t → -ete: ich arbeitete.'],
        ['Er ___ nach Berlin. (fahren)', 'fuhr', ['fahrte', 'fuhrte'], 'Strong verb: fahren – fuhr – gefahren.'],
        ['Wir ___ den ganzen Tag im Park. (bleiben)', 'blieben', ['bliebten', 'bleibten'], 'bleiben – blieb; wir blieben.'],
        ['Als Kind ___ ich nicht schwimmen. (können)', 'konnte', ['könnte', 'kannte'], 'Modal Präteritum loses the umlaut: konnte (könnte = could, subjunctive).'],
        ['Sie ___ mir einen Brief. (schreiben)', 'schrieb', ['schreibte', 'schrob'], 'schreiben – schrieb – geschrieben.'],
        ['Ich ___ an dich. (denken)', 'dachte', ['denkte', 'dankte'], 'Mixed verb: denken – dachte – gedacht.'],
        ['Plötzlich ___ das Telefon. (klingeln)', 'klingelte', ['klang', 'klingelt'], 'Weak verb: klingeln – klingelte.'],
        ['Ihr ___ zu spät. (kommen)', 'kamt', ['kommtet', 'kamen'], 'kommen – kam; ihr kamt.'],
        ['Das Kind ___ große Angst. (haben)', 'hatte', ['habte', 'hat'], 'haben – hatte.'],
        ['Er ___ das nicht. (wissen)', 'wusste', ['wisste', 'weißte'], 'Mixed verb: wissen – wusste – gewusst.'],
      ],
      write: ['Erzähl eine kurze Geschichte im Präteritum: ein lustiges, peinliches oder spannendes Erlebnis. Beginn mit „Es passierte an einem …“.', 'Es passierte an einem kalten Abend im Januar. Ich kam spät von der Arbeit nach Hause und war sehr müde. Vor meiner Tür suchte ich meinen Schlüssel, aber ich fand ihn nicht. Ich rief meinen Mitbewohner an, aber er ging nicht ans Telefon. Plötzlich bemerkte ich, dass das Küchenfenster offen war. Ich kletterte vorsichtig hinein. In diesem Moment ging das Licht an und meine Nachbarin stand mit einem Besen in der Küche. Sie dachte, ich wäre ein Einbrecher! Am Ende lachten wir beide, und der Schlüssel? Er lag die ganze Zeit in meiner Jackentasche.'],
    },
    /* ---------------- B1.3 ---------------- */
    {
      title: 'Wünsche und Ratschläge', can: 'I can express wishes, make polite requests and give advice.',
      grammar: {
        title: 'Konjunktiv II (present)',
        html: `
<p>The Konjunktiv II expresses <b>unreal situations, wishes, politeness and advice</b>.</p>
<h4>würde + infinitive (most verbs)</h4>
<p><i>Ich <b>würde</b> gern nach Japan <b>reisen</b>. (I would like to travel to Japan.)</i></p>
<h4>Own forms for sein, haben, the modal verbs and some common verbs</h4>
<div class="tw"><table><tr><th></th><th>sein</th><th>haben</th><th>können</th><th>müssen</th><th>sollen</th><th>werden</th></tr>
<tr><td>ich</td><td>wäre</td><td>hätte</td><td>könnte</td><td>müsste</td><td>sollte</td><td>würde</td></tr>
<tr><td>du</td><td>wär(e)st</td><td>hättest</td><td>könntest</td><td>müsstest</td><td>solltest</td><td>würdest</td></tr>
<tr><td>er/sie/es</td><td>wäre</td><td>hätte</td><td>könnte</td><td>müsste</td><td>sollte</td><td>würde</td></tr>
<tr><td>wir</td><td>wären</td><td>hätten</td><td>könnten</td><td>müssten</td><td>sollten</td><td>würden</td></tr></table></div>
<p>Also common: <b>wüsste</b> (wissen), <b>käme</b> (kommen), <b>gäbe</b> (es gibt), <b>bräuchte</b> (brauchen), <b>dürfte</b>.</p>
<!--split-->
<h4>Uses</h4>
<ul>
<li><b>Wishes:</b> <i>Ich <b>hätte</b> gern mehr Zeit. <b>Wenn</b> ich doch reich <b>wäre</b>! Ich wünschte, ich <b>könnte</b> fliegen.</i></li>
<li><b>Unreal conditions:</b> <i><b>Wenn</b> ich mehr Geld <b>hätte</b>, <b>würde</b> ich ein Haus kaufen.</i></li>
<li><b>Polite requests:</b> <i><b>Könnten</b> Sie mir helfen? <b>Würden</b> Sie bitte das Fenster schließen? Ich <b>hätte</b> gern einen Kaffee.</i></li>
<li><b>Advice:</b> <i>Du <b>solltest</b> mehr schlafen. An deiner Stelle <b>würde</b> ich zum Arzt gehen. Es <b>wäre</b> besser, wenn …</i></li>
</ul>
<p class="tip">sollte (advice) vs. sollte (past of sollen) look identical; context decides. könnte = could (possibility), konnte = was able to.</p>`
      },
      vocab: [
        ['der Wunsch, ¨-e', 'wish'], ['der Rat (Ratschläge)', 'advice'], ['der Traum, ¨-e', 'dream'], ['vorschlagen (schlägt vor)', 'to suggest|to propose'],
        ['der Vorschlag, ¨-e', 'suggestion|proposal'], ['empfehlen (empfiehlt, hat empfohlen)', 'to recommend'], ['wünschen', 'to wish'],
        ['träumen (von + Dat.)', 'to dream (of)'], ['reich', 'rich|wealthy'], ['die Möglichkeit, -en', 'possibility|opportunity'],
        ['an deiner Stelle', 'in your place|if I were you'], ['unbedingt', 'absolutely|definitely|at all costs'], ['vielleicht', 'perhaps|maybe'],
        ['höflich', 'polite'], ['die Bitte, -n', 'request'], ['ausprobieren (probiert aus)', 'to try out'], ['der Lottogewinn, -e', 'lottery win'],
        ['sich entscheiden (entschied, hat entschieden)', 'to decide'],
      ],
      sentences: [
        ['Wenn ich mehr Zeit hätte, würde ich mehr lesen.', 'If I had more time, I would read more.'],
        ['Könnten Sie mir bitte helfen?', 'Could you please help me?|Could you help me, please?'],
        ['Ich hätte gern ein Glas Wasser.', 'I would like a glass of water.|I\'d like a glass of water.'],
        ['Du solltest mehr Sport machen.', 'You should do more sport.|You should exercise more.'],
        ['An deiner Stelle würde ich die Stelle annehmen.', 'If I were you, I would accept the job.|In your place I would take the job.'],
        ['Wenn ich reich wäre, würde ich um die Welt reisen.', 'If I were rich, I would travel around the world.'],
        ['Es wäre schön, wenn du mitkommen könntest.', 'It would be nice if you could come along.|It would be nice if you could come with us.'],
        ['Ich wünschte, ich könnte besser kochen.', 'I wish I could cook better.'],
        ['Was würdest du mit einem Lottogewinn machen?', 'What would you do with a lottery win?|What would you do if you won the lottery?'],
        ['Würden Sie bitte das Fenster schließen?', 'Would you please close the window?|Would you close the window, please?'],
      ],
      drills: [
        ['Wenn ich Zeit ___, würde ich kommen.', 'hätte', ['habe', 'hatte'], 'Unreal condition: haben → hätte.'],
        ['Wenn er hier ___, wäre alles einfacher.', 'wäre', ['war', 'ist'], 'sein → wäre.'],
        ['___ du mir bitte das Salz geben?', 'Könntest', ['Konntest', 'Kannst du'], 'Polite request: könntest (Konjunktiv II).'],
        ['Du ___ weniger arbeiten.', 'solltest', ['sollst', 'solltet'], 'Advice: du solltest.'],
        ['Ich ___ gern einen Tee.', 'hätte', ['habe', 'hatte'], 'Polite ordering: ich hätte gern …'],
        ['An deiner Stelle ___ ich mehr schlafen.', 'würde', ['werde', 'wurde'], 'würde + infinitive.'],
        ['Wenn wir ein Auto hätten, ___ wir ans Meer fahren.', 'könnten', ['konnten', 'können'], 'Unreal consequence: könnten.'],
        ['Ich wünschte, es ___ schon Freitag.', 'wäre', ['ist', 'war'], 'Unreal wish → wäre.'],
        ['___ Sie mir sagen, wie spät es ist?', 'Würden', ['Wurden', 'Werden'], 'Polite: Würden Sie …?'],
        ['Wenn ich das ___, würde ich es dir sagen. (wissen)', 'wüsste', ['wusste', 'weiß'], 'wissen → wüsste.'],
      ],
      write: ['Ein Freund schreibt dir: „Ich bin immer gestresst und schlafe schlecht.“ Gib ihm Ratschläge. Was würdest du an seiner Stelle tun?', 'Lieber Jonas,\ndanke für deine Nachricht. Es tut mir leid, dass es dir nicht gut geht. An deiner Stelle würde ich zuerst weniger Überstunden machen. Du solltest auch abends nicht so lange am Handy sein, weil das Licht schlecht für den Schlaf ist. Es wäre vielleicht gut, wenn du regelmäßig Sport machen würdest, zum Beispiel joggen oder Yoga. Und wenn ich du wäre, würde ich mit deinem Chef sprechen. Könntest du nicht ein paar Tage Urlaub nehmen? Wenn du willst, könnten wir am Wochenende zusammen wandern gehen.\nViele Grüße\nMarie'],
    },
    /* ---------------- B1.4 ---------------- */
    {
      title: 'Umwelt', can: 'I can talk about environmental problems and describe processes.',
      grammar: {
        title: 'The passive (Vorgangspassiv)',
        html: `
<p>The passive focuses on the <b>action</b>, not the person doing it: <b>werden + Partizip II</b>.</p>
<p>Active: <i>Man <b>trennt</b> den Müll.</i> → Passive: <i>Der Müll <b>wird</b> <b>getrennt</b>.</i></p>
<div class="tw"><table><tr><th>Tense</th><th>Form</th><th>Example</th></tr>
<tr><td>Präsens</td><td>wird + PII</td><td>Das Glas <b>wird</b> recycelt.</td></tr>
<tr><td>Präteritum</td><td>wurde + PII</td><td>Das Haus <b>wurde</b> 1900 gebaut.</td></tr>
<tr><td>Perfekt</td><td>ist + PII + <mark>worden</mark></td><td>Der Wald <b>ist</b> abgeholzt <b>worden</b>.</td></tr>
<tr><td>with a modal</td><td>modal + PII + werden</td><td>Plastik <b>muss</b> reduziert <b>werden</b>.</td></tr></table></div>
<p class="tip">In the Perfekt passive, the participle of werden is <b>worden</b> (not geworden).</p>
<!--split-->
<h4>Who did it? von + dative / durch + accusative</h4>
<p><i>Die Stadt wurde <b>von</b> vielen Touristen besucht. (person, agent)</i><br><i>Die Häuser wurden <b>durch</b> das Hochwasser zerstört. (cause, means)</i></p>
<h4>Impersonal passive</h4>
<p>Verbs without an accusative object can still be passive, with <b>es</b> in position 1 (or nothing): <i>Es wird hier viel gearbeitet. / Hier wird viel gearbeitet.</i></p>
<h4>Only the accusative becomes the subject</h4>
<p><i>Man hilft den Opfern. → Den Opfern <b>wird</b> geholfen.</i> (dative stays dative; no subject).</p>`
      },
      vocab: [
        ['die Umwelt', 'environment'], ['der Klimawandel', 'climate change'], ['der Müll', 'rubbish|waste|trash|garbage'],
        ['trennen', 'to separate|to sort'], ['recyceln', 'to recycle'], ['die Energie, -n', 'energy'], ['die Luft', 'air'],
        ['verschmutzen', 'to pollute|to dirty'], ['schützen (vor + Dat.)', 'to protect (from)'], ['der Umweltschutz', 'environmental protection'],
        ['verbrauchen', 'to consume|to use up'], ['sparen', 'to save'], ['die Verpackung, -en', 'packaging'], ['erneuerbar', 'renewable'],
        ['zerstören', 'to destroy'], ['die Ursache, -n', 'cause'], ['die Folge, -n', 'consequence'], ['nachhaltig', 'sustainable'],
        ['der Verkehr', 'traffic|transport'],
      ],
      sentences: [
        ['In Deutschland wird der Müll getrennt.', 'In Germany the rubbish is sorted.|In Germany waste is separated.'],
        ['Altes Glas wird recycelt.', 'Old glass is recycled.'],
        ['Die Luft wird durch den Verkehr verschmutzt.', 'The air is polluted by traffic.'],
        ['Der Wald wurde durch einen Brand zerstört.', 'The forest was destroyed by a fire.'],
        ['Es muss mehr Energie gespart werden.', 'More energy must be saved.|More energy has to be saved.'],
        ['Das Gesetz ist letztes Jahr beschlossen worden.', 'The law was passed last year.|The law has been passed last year.'],
        ['Wir verbrauchen zu viel Wasser.', 'We consume too much water.|We use too much water.'],
        ['Die Umwelt muss besser geschützt werden.', 'The environment must be better protected.|The environment has to be protected better.'],
        ['Was sind die Ursachen und Folgen des Klimawandels?', 'What are the causes and consequences of climate change?'],
        ['Immer mehr Strom wird aus erneuerbaren Energien gewonnen.', 'More and more electricity is generated from renewable energies.|More and more electricity is produced from renewable energy.'],
      ],
      drills: [
        ['Die Flaschen ___ recycelt.', 'werden', ['wird', 'wurden worden'], 'Plural subject, present passive: werden + PII.'],
        ['Das Haus ___ 1950 gebaut.', 'wurde', ['wird', 'würde'], 'Past passive: wurde + PII.'],
        ['Der Brief ist gestern geschrieben ___.', 'worden', ['geworden', 'wurden'], 'Perfekt passive uses worden.'],
        ['Hier ___ nicht geraucht.', 'wird', ['werden', 'ist'], 'Impersonal passive: wird.'],
        ['Plastik muss reduziert ___.', 'werden', ['worden', 'wird'], 'Modal + PII + werden.'],
        ['Das Bild wurde ___ einem berühmten Maler gemalt.', 'von', ['durch', 'mit'], 'Agent (person) → von + dative.'],
        ['Die Stadt wurde ___ ein Erdbeben zerstört.', 'durch', ['von', 'mit'], 'Cause → durch + accusative.'],
        ['Den Menschen ___ schnell geholfen.', 'wurde', ['wurden', 'werden'], 'helfen + dative: no subject → 3rd person singular wurde.'],
        ['Die Fenster werden jeden Tag ___. (öffnen)', 'geöffnet', ['geöffnen', 'öffnet'], 'Partizip II of öffnen: geöffnet.'],
        ['Das Problem kann gelöst ___.', 'werden', ['wird', 'worden'], 'Modal passive: kann + PII + werden.'],
      ],
      write: ['Was wird in deinem Land für die Umwelt getan? Was müsste noch getan werden? Benutze das Passiv.', 'In meinem Land wird schon einiges für die Umwelt getan. Der Müll wird in den meisten Städten getrennt und Glas und Papier werden recycelt. Seit ein paar Jahren werden auch mehr Windräder gebaut. Aber es muss noch viel mehr gemacht werden. Meiner Meinung nach sollte der öffentliche Verkehr billiger werden, damit weniger Auto gefahren wird. Außerdem müsste viel weniger Plastik verwendet werden. Am wichtigsten finde ich, dass Kinder schon in der Schule über Umweltschutz informiert werden.'],
    },
    /* ---------------- B1.5 ---------------- */
    {
      title: 'Medien und Lernen', can: 'I can talk about media use and learning, and express purpose.',
      grammar: {
        title: 'Infinitive with zu; um … zu, damit, ohne … zu, statt … zu',
        html: `
<h4>zu + infinitive</h4>
<p>After many verbs, nouns and adjectives, a second verb goes to the end with <b>zu</b>:</p>
<p><i>Ich habe vergessen, dich an<b>zu</b>rufen. Es ist schwer, Deutsch <b>zu</b> lernen. Hast du Lust, ins Kino <b>zu</b> gehen?</i></p>
<p>Typical triggers: anfangen, aufhören, versuchen, vergessen, vorhaben, beschließen, Lust haben, Zeit haben, es ist wichtig/schwer/leicht.</p>
<p class="tip">With separable verbs, zu goes between prefix and stem: an<b>zu</b>rufen, ein<b>zu</b>kaufen. No zu after modal verbs, werden, lassen, sehen, hören, gehen, bleiben.</p>
<!--split-->
<h4>Purpose: um … zu vs. damit</h4>
<ul><li><b>Same subject</b> in both parts → <b>um … zu</b>: <i>Ich lerne Deutsch, <b>um</b> in Wien <b>zu</b> studieren.</i></li>
<li><b>Different subjects</b> → <b>damit</b> + verb at the end: <i>Ich spreche langsam, <b>damit</b> du mich <b>verstehst</b>.</i></li></ul>
<h4>ohne … zu / statt … zu</h4>
<p><i>Er ging, <b>ohne</b> sich <b>zu</b> verabschieden. (without saying goodbye)</i><br><i><b>Statt</b> zu lernen, sieht sie fern. (instead of studying)</i></p>`
      },
      vocab: [
        ['die Medien (Pl.)', 'media'], ['die Nachricht, -en', 'message|news item'], ['die Zeitung, -en', 'newspaper'],
        ['das Internet', 'internet'], ['die Sendung, -en', 'programme|program|broadcast'], ['herunterladen (lädt herunter)', 'to download'],
        ['sich informieren (über + Akk.)', 'to inform oneself (about)|to find out (about)'], ['versuchen', 'to try|to attempt'],
        ['aufhören (mit + Dat.)', 'to stop|to quit'], ['vorhaben (hat vor)', 'to plan|to intend'], ['die Lust', 'desire|(feel like)', 'Hast du Lust, mitzukommen?'],
        ['die Prüfung, -en', 'exam|test'], ['die Fähigkeit, -en', 'ability|skill'], ['der Wortschatz', 'vocabulary'],
        ['beherrschen', 'to master|to have a command of'], ['abhängig (von + Dat.)', 'dependent (on)|addicted (to)'],
        ['die Werbung', 'advertising|advertisement'], ['der Bildschirm, -e', 'screen'], ['damit', 'so that|in order that'],
      ],
      sentences: [
        ['Ich versuche, jeden Tag Nachrichten auf Deutsch zu hören.', 'I try to listen to the news in German every day.'],
        ['Hast du Lust, heute Abend einen Film zu sehen?', 'Do you feel like watching a film tonight?|Would you like to watch a movie this evening?'],
        ['Ich lerne Deutsch, um in Deutschland zu arbeiten.', 'I am learning German in order to work in Germany.|I\'m learning German to work in Germany.'],
        ['Ich spreche langsam, damit du mich verstehst.', 'I speak slowly so that you understand me.|I am speaking slowly so you understand me.'],
        ['Er hat aufgehört, so viel am Handy zu sein.', 'He has stopped spending so much time on his phone.|He stopped being on his phone so much.'],
        ['Es ist wichtig, den Wortschatz regelmäßig zu wiederholen.', 'It is important to revise the vocabulary regularly.|It\'s important to review vocabulary regularly.'],
        ['Sie ging, ohne sich zu verabschieden.', 'She left without saying goodbye.'],
        ['Statt zu lernen, hat er den ganzen Abend gespielt.', 'Instead of studying, he played all evening.|Instead of learning he played the whole evening.'],
        ['Viele Jugendliche sind vom Internet abhängig.', 'Many young people are addicted to the internet.|Many young people are dependent on the internet.'],
        ['Ich habe vor, im Sommer die Prüfung zu machen.', 'I plan to take the exam in summer.|I intend to take the exam in the summer.'],
      ],
      drills: [
        ['Ich habe keine Zeit, dich ___. (anrufen)', 'anzurufen', ['zu anrufen', 'anrufen'], 'Separable verb: zu goes between prefix and stem.'],
        ['Es ist schwer, Deutsch ___ lernen.', 'zu', ['um', 'zum'], 'es ist schwer + zu-infinitive.'],
        ['Ich spare Geld, ___ ein Auto zu kaufen.', 'um', ['damit', 'für'], 'Same subject → um … zu.'],
        ['Ich erkläre es dir, ___ du es verstehst.', 'damit', ['um', 'dass zu'], 'Different subjects → damit.'],
        ['Er kann gut ___. (kochen)', 'kochen', ['zu kochen', 'kocht'], 'No zu after modal verbs.'],
        ['Sie ging weg, ___ etwas zu sagen.', 'ohne', ['statt', 'um'], 'ohne … zu = without doing.'],
        ['___ zu arbeiten, schläft er.', 'Statt', ['Ohne', 'Um'], 'statt … zu = instead of doing.'],
        ['Wir haben beschlossen, nach Berlin ___ ziehen.', 'zu', ['um', 'zum'], 'beschließen + zu-infinitive.'],
        ['Vergiss nicht, ___! (einkaufen)', 'einzukaufen', ['zu einkaufen', 'einkaufen zu'], 'ein-zu-kaufen.'],
        ['Ich gehe jeden Tag schwimmen, ___ fit zu bleiben.', 'um', ['damit', 'ohne'], 'Purpose, same subject → um … zu.'],
      ],
      write: ['Wie nutzt du Medien zum Deutschlernen? Was funktioniert gut, was nicht? Benutze um … zu, damit und zu + Infinitiv.', 'Ich nutze viele Medien, um mein Deutsch zu verbessern. Jeden Morgen höre ich einen Podcast, um mein Hörverstehen zu trainieren. Ich versuche auch, einmal pro Woche einen Artikel in einer deutschen Zeitung zu lesen. Am Anfang war es sehr schwer, alles zu verstehen, aber jetzt geht es besser. Serien sehe ich mit deutschen Untertiteln, damit ich die Wörter auch lesen kann. Ich habe aufgehört, alles zu übersetzen, weil das zu lange dauert. Statt jedes Wort nachzuschlagen, versuche ich, den Kontext zu verstehen.'],
    },
    /* ---------------- B1.6 ---------------- */
    {
      title: 'Arbeitswelt', can: 'I can discuss working conditions and express cause, contrast and time with the genitive.',
      grammar: {
        title: 'The genitive and genitive prepositions',
        html: `
<p>The genitive shows <b>possession or belonging</b> (English “of” or ’s). In speech it is often replaced by von + dative, but in writing it is standard.</p>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Genitive</th><td>des / eines Chef<b>s</b></td><td>der / einer Firma</td><td>des / eines Büro<b>s</b></td><td>der Kollegen</td></tr></table></div>
<p>Masculine and neuter nouns add <b>-s</b> (or <b>-es</b> after one-syllable words and -s, -ß, -z: des Tag<b>es</b>, des Hauses). Feminine and plural nouns don’t change.</p>
<p><i>das Büro <b>des Chefs</b> · die Wünsche <b>der Mitarbeiter</b> · Annas Auto (names: -s, no apostrophe)</i></p>
<!--split-->
<h4>Prepositions with the genitive</h4>
<div class="tw"><table><tr><th>Preposition</th><th>Meaning</th><th>Example</th></tr>
<tr><td>wegen</td><td>because of</td><td><b>Wegen des</b> Streiks fahren keine Züge.</td></tr>
<tr><td>trotz</td><td>despite</td><td><b>Trotz der</b> vielen Arbeit ist sie entspannt.</td></tr>
<tr><td>während</td><td>during</td><td><b>Während der</b> Arbeitszeit darf man nicht privat telefonieren.</td></tr>
<tr><td>(an)statt</td><td>instead of</td><td><b>Statt eines</b> Briefs schickte er eine E-Mail.</td></tr>
<tr><td>innerhalb / außerhalb</td><td>within / outside</td><td><b>innerhalb einer</b> Woche</td></tr></table></div>
<p class="tip">Genitive adjective endings: always <b>-en</b> after des/der/eines/einer: <i>wegen des schlecht<b>en</b> Wetters</i>.</p>`
      },
      vocab: [
        ['der Arbeitgeber, -', 'employer'], ['der Arbeitnehmer, -', 'employee'], ['der Mitarbeiter, -', 'employee|staff member|colleague'],
        ['die Arbeitszeit, -en', 'working hours'], ['die Überstunde, -n', 'overtime hour'], ['der Vertrag, ¨-e', 'contract'],
        ['kündigen', 'to resign|to give notice|to terminate'], ['die Kündigung, -en', 'notice|dismissal|resignation'], ['der Streik, -s', 'strike'],
        ['die Besprechung, -en', 'meeting'], ['verantwortlich (für + Akk.)', 'responsible (for)'], ['die Erfahrung, -en', 'experience'],
        ['das Vorstellungsgespräch, -e', 'job interview'], ['wegen', 'because of'], ['trotz', 'despite|in spite of'], ['während', 'during|while'],
        ['befristet', 'fixed-term|temporary'], ['das Homeoffice', 'working from home|home office'], ['die Bedingung, -en', 'condition'],
      ],
      sentences: [
        ['Wegen des Streiks konnte ich nicht zur Arbeit fahren.', 'Because of the strike I could not travel to work.|Because of the strike I couldn\'t get to work.'],
        ['Trotz des schlechten Wetters sind alle gekommen.', 'Despite the bad weather everyone came.|In spite of the bad weather, everybody came.'],
        ['Während der Besprechung darf man nicht telefonieren.', 'You are not allowed to make phone calls during the meeting.|During the meeting you must not make calls.'],
        ['Das ist das Büro des neuen Chefs.', 'That is the new boss\'s office.|This is the office of the new boss.'],
        ['Mein Vertrag ist leider befristet.', 'Unfortunately my contract is fixed-term.|Unfortunately my contract is temporary.'],
        ['Sie hat gestern gekündigt.', 'She resigned yesterday.|She handed in her notice yesterday.'],
        ['Ich arbeite zwei Tage pro Woche im Homeoffice.', 'I work from home two days a week.|I work two days a week from home.'],
        ['Die Arbeitsbedingungen der Mitarbeiter müssen besser werden.', 'The working conditions of the employees must improve.|The employees\' working conditions have to get better.'],
        ['Innerhalb einer Woche bekommen Sie eine Antwort.', 'You will receive an answer within a week.|Within a week you will get an answer.'],
        ['Wer ist für dieses Projekt verantwortlich?', 'Who is responsible for this project?'],
      ],
      drills: [
        ['Das ist das Auto ___ Kollegen.', 'des', ['dem', 'der'], 'Genitive masculine: des.'],
        ['Die Farbe ___ Wand gefällt mir.', 'der', ['des', 'die'], 'Genitive feminine: der.'],
        ['Der Name des Kind___ ist Paul.', 'es', ['s', 'en'], 'One-syllable neuter noun → -es: des Kindes.'],
        ['___ des Regens bleiben wir zu Hause.', 'Wegen', ['Trotz', 'Während'], 'Cause → wegen.'],
        ['___ der Kälte gehen wir spazieren.', 'Trotz', ['Wegen', 'Statt'], 'Contrast → trotz.'],
        ['___ des Urlaubs habe ich viel gelesen.', 'Während', ['Wegen', 'Trotz'], 'Time → während.'],
        ['Trotz des schlecht___ Wetters gehen wir raus.', 'en', ['e', 'es'], 'Adjective after des → -en.'],
        ['Das ist die Meinung ___ Mitarbeiter. (pl.)', 'der', ['den', 'des'], 'Genitive plural: der.'],
        ['Statt ___ Kaffees trinke ich Tee.', 'eines', ['einen', 'einem'], 'statt + genitive: eines Kaffees.'],
        ['Das ist ___ Wohnung. (Maria)', 'Marias', ['Maria\'s', 'von Marias'], 'Names add -s without an apostrophe.'],
      ],
      write: ['Wie sieht dein idealer Arbeitsplatz aus? Schreib über Arbeitszeiten, Kollegen, Homeoffice und Gehalt. Benutze wegen, trotz und während.', 'Mein idealer Arbeitsplatz wäre in einer mittelgroßen Firma mit flexiblen Arbeitszeiten. Wegen meiner langen Fahrt zur Arbeit fände ich es super, zwei oder drei Tage pro Woche im Homeoffice zu arbeiten. Während der Bürotage möchte ich aber gern mit meinen Kollegen zusammenarbeiten, denn der persönliche Kontakt ist mir wichtig. Ein gutes Gehalt ist natürlich auch wichtig, aber trotz eines hohen Gehalts würde ich keinen Job nehmen, in dem man ständig Überstunden machen muss. Am wichtigsten ist mir ein unbefristeter Vertrag und ein Chef, der die Meinung der Mitarbeiter respektiert.'],
    },
    /* ---------------- B1.7 ---------------- */
    {
      title: 'Beziehungen', can: 'I can talk about relationships and feelings using verbs with prepositions.',
      grammar: {
        title: 'Verbs with prepositions; da- and wo-compounds',
        html: `
<p>Many verbs need a fixed preposition with a fixed case. Learn them as a unit.</p>
<div class="tw"><table><tr><th>Verb</th><th>Case</th><th>Example</th></tr>
<tr><td>sich freuen <b>auf</b></td><td>Akk.</td><td>Ich freue mich auf das Wochenende. (future)</td></tr>
<tr><td>sich freuen <b>über</b></td><td>Akk.</td><td>Ich freue mich über das Geschenk. (present/past)</td></tr>
<tr><td>sich interessieren <b>für</b></td><td>Akk.</td><td>Er interessiert sich für Politik.</td></tr>
<tr><td>sich ärgern <b>über</b></td><td>Akk.</td><td>Sie ärgert sich über ihren Bruder.</td></tr>
<tr><td>denken <b>an</b></td><td>Akk.</td><td>Ich denke oft an dich.</td></tr>
<tr><td>warten <b>auf</b></td><td>Akk.</td><td>Wir warten auf den Bus.</td></tr>
<tr><td>sich verlieben <b>in</b></td><td>Akk.</td><td>Er hat sich in sie verliebt.</td></tr>
<tr><td>sich kümmern <b>um</b></td><td>Akk.</td><td>Wer kümmert sich um die Kinder?</td></tr>
<tr><td>Angst haben <b>vor</b></td><td>Dat.</td><td>Sie hat Angst vor Hunden.</td></tr>
<tr><td>träumen <b>von</b></td><td>Dat.</td><td>Ich träume von einer Reise.</td></tr>
<tr><td>sich streiten <b>mit</b> / <b>über</b></td><td>Dat. / Akk.</td><td>Er streitet sich mit ihr über Geld.</td></tr>
<tr><td>teilnehmen <b>an</b></td><td>Dat.</td><td>Ich nehme an dem Kurs teil.</td></tr></table></div>
<!--split-->
<h4>Asking: wo(r)- + preposition (things) / preposition + wen/wem (people)</h4>
<p><i><b>Worauf</b> wartest du? – Auf den Bus.</i> · <i><b>Auf wen</b> wartest du? – Auf meine Schwester.</i></p>
<h4>Referring back: da(r)- + preposition (things only)</h4>
<p><i>Freust du dich auf die Reise? – Ja, ich freue mich sehr <b>darauf</b>.</i><br>But for people: <i>Denkst du an Paul? – Ja, ich denke an <b>ihn</b>.</i></p>
<p class="tip">An -r- is added before a vowel: wo<b>r</b>auf, da<b>r</b>über, wo<b>r</b>an, da<b>r</b>an. No -r-: womit, dafür, davon, wovor.</p>
<p>da-compounds can also anticipate a clause: <i>Ich freue mich <b>darauf</b>, dich zu sehen. Ich denke <b>daran</b>, dass …</i></p>`
      },
      vocab: [
        ['die Beziehung, -en', 'relationship'], ['die Liebe', 'love'], ['sich verlieben in (+ Akk.)', 'to fall in love (with)'],
        ['sich trennen von (+ Dat.)', 'to separate (from)|to split up'], ['sich streiten (stritt, hat gestritten)', 'to argue|to quarrel'],
        ['sich verstehen mit (+ Dat.)', 'to get on (with)|to get along'], ['sich freuen auf (+ Akk.)', 'to look forward (to)'],
        ['sich freuen über (+ Akk.)', 'to be happy (about)|to be pleased (about)'], ['sich ärgern über (+ Akk.)', 'to be annoyed (about)'],
        ['sich kümmern um (+ Akk.)', 'to take care (of)|to look after'], ['denken an (+ Akk.)', 'to think (of/about)'],
        ['vertrauen (+ Dat.)', 'to trust'], ['eifersüchtig auf (+ Akk.)', 'jealous (of)'], ['die Ehe, -n', 'marriage'],
        ['der Partner, -', 'partner'], ['das Vertrauen', 'trust'], ['das Gefühl, -e', 'feeling'], ['zufrieden mit (+ Dat.)', 'satisfied (with)|content'],
      ],
      sentences: [
        ['Ich freue mich auf unseren Urlaub.', 'I am looking forward to our holiday.|I\'m looking forward to our vacation.'],
        ['Sie hat sich über das Geschenk sehr gefreut.', 'She was very pleased with the present.|She was very happy about the gift.'],
        ['Worüber habt ihr euch gestritten?', 'What did you argue about?|What were you arguing about?'],
        ['Ich verstehe mich gut mit meiner Schwester.', 'I get on well with my sister.|I get along well with my sister.'],
        ['Er hat sich in seine Kollegin verliebt.', 'He has fallen in love with his colleague.|He fell in love with his colleague.'],
        ['Wer kümmert sich um die Kinder?', 'Who is looking after the children?|Who takes care of the children?'],
        ['Ich denke oft daran, wie schön es war.', 'I often think about how nice it was.|I often think of how lovely it was.'],
        ['Auf wen wartest du?', 'Who are you waiting for?|Whom are you waiting for?'],
        ['Ohne Vertrauen funktioniert keine Beziehung.', 'No relationship works without trust.|Without trust no relationship works.'],
        ['Bist du mit deinem Leben zufrieden?', 'Are you satisfied with your life?|Are you happy with your life?'],
      ],
      drills: [
        ['Ich interessiere mich ___ Kunst.', 'für', ['an', 'über'], 'sich interessieren für + Akk.'],
        ['Wir freuen uns ___ die Ferien. (future)', 'auf', ['über', 'für'], 'sich freuen auf = look forward to.'],
        ['Hast du Angst ___ der Prüfung?', 'vor', ['von', 'für'], 'Angst haben vor + Dat.'],
        ['___ denkst du? – An meinen Urlaub.', 'Woran', ['Worauf', 'Wovon'], 'denken an → woran.'],
        ['Freust du dich auf die Party? – Ja, ich freue mich sehr ___.', 'darauf', ['darüber', 'dafür'], 'Referring to a thing → da-compound: darauf.'],
        ['Wartest du auf Lisa? – Ja, ich warte auf ___.', 'sie', ['darauf', 'ihr'], 'For people, use preposition + pronoun, not a da-compound.'],
        ['___ träumst du? – Von einem eigenen Haus.', 'Wovon', ['Woran', 'Worüber'], 'träumen von → wovon.'],
        ['Er ärgert sich ___ den Lärm.', 'über', ['auf', 'an'], 'sich ärgern über + Akk.'],
        ['Ich nehme ___ dem Kurs teil.', 'an', ['in', 'bei'], 'teilnehmen an + Dat.'],
        ['Sie kümmert sich ___ ihre Mutter.', 'um', ['für', 'an'], 'sich kümmern um + Akk.'],
      ],
      write: ['Was ist dir in einer Freundschaft oder Beziehung wichtig? Worüber streitet man oft? Benutze mindestens sechs Verben mit Präpositionen.', 'In einer Beziehung ist mir Vertrauen am wichtigsten. Ich muss mich auf meinen Partner verlassen können und er muss sich auf mich verlassen können. Wichtig ist auch, dass man sich für die Hobbys des anderen interessiert, auch wenn man sie selbst nicht so spannend findet. Natürlich streitet man sich manchmal. Meine Freundin und ich streiten uns zum Beispiel oft darüber, wer sich um den Haushalt kümmert. Ich ärgere mich manchmal über ihre Unpünktlichkeit und sie ärgert sich über meine Unordnung. Aber am Ende freuen wir uns immer auf die gemeinsame Zeit am Wochenende.'],
    },
    /* ---------------- B1.8 ---------------- */
    {
      title: 'Lebenslauf', can: 'I can describe the stages of my life and the order of events.',
      grammar: {
        title: 'Plusquamperfekt and temporal clauses',
        html: `
<h4>Plusquamperfekt (past perfect): hatte/war + Partizip II</h4>
<p>Used for an event that happened <b>before</b> another past event: <i>Als ich ankam, <b>war</b> der Zug schon <b>abgefahren</b>. Ich <b>hatte</b> vorher nichts <b>gegessen</b>.</i></p>
<h4>als vs. wenn</h4>
<ul><li><b>als</b> = when, for a <b>single event</b> or period <b>in the past</b>: <i>Als ich zehn war, zogen wir nach Hamburg.</i></li>
<li><b>wenn</b> = when/whenever, for <b>repeated</b> events (also in the past) and the present/future: <i>(Immer) wenn ich Oma besuchte, backte sie Kuchen.</i></li></ul>
<!--split-->
<h4>Order of events</h4>
<div class="tw"><table><tr><th>Conjunction</th><th>Meaning</th><th>Example</th></tr>
<tr><td>nachdem</td><td>after</td><td><b>Nachdem</b> ich das Studium <b>beendet hatte</b>, fand ich eine Stelle.</td></tr>
<tr><td>bevor</td><td>before</td><td><b>Bevor</b> ich nach Berlin zog, lebte ich in Köln.</td></tr>
<tr><td>während</td><td>while</td><td><b>Während</b> ich studierte, arbeitete ich in einem Café.</td></tr>
<tr><td>seit(dem)</td><td>since</td><td><b>Seit</b> ich in Wien wohne, spreche ich besser Deutsch.</td></tr>
<tr><td>bis</td><td>until</td><td>Ich warte, <b>bis</b> du kommst.</td></tr>
<tr><td>sobald</td><td>as soon as</td><td><b>Sobald</b> ich Zeit habe, rufe ich an.</td></tr></table></div>
<p class="tip">Tense rule with <b>nachdem</b>: the nachdem-clause is one step further back. Main clause Präteritum/Perfekt → nachdem + Plusquamperfekt. Main clause Präsens → nachdem + Perfekt.</p>
<p>Prepositions with the same meaning: <i>nach dem Studium · vor der Reise · während des Studiums · seit dem Umzug</i>.</p>`
      },
      vocab: [
        ['der Lebenslauf, ¨-e', 'CV|curriculum vitae|résumé'], ['die Kindheit', 'childhood'], ['aufwachsen (wuchs auf, ist aufgewachsen)', 'to grow up'],
        ['zur Schule gehen', 'to go to school|to attend school'], ['das Abitur', 'A-levels|high-school diploma (German school-leaving exam)'],
        ['das Studium, Studien', 'university studies|degree course'], ['die Ausbildung, -en', 'training|apprenticeship|education'],
        ['abschließen (schloss ab, hat abgeschlossen)', 'to complete|to finish|to graduate'], ['der Abschluss, ¨-e', 'degree|qualification|completion'],
        ['die Rente, -n', 'pension|retirement'], ['heiraten', 'to marry|to get married'], ['geboren', 'born', 'Ich bin 1990 geboren.'],
        ['der Rentner, -', 'pensioner|retiree'], ['nachdem', 'after (conjunction)'], ['bevor', 'before (conjunction)'], ['sobald', 'as soon as'],
        ['seitdem', 'since then|since (conjunction)'], ['das Praktikum, Praktika', 'internship|work placement'], ['die Berufserfahrung', 'work experience|professional experience'],
      ],
      sentences: [
        ['Ich bin 1995 in Manchester geboren und dort aufgewachsen.', 'I was born in Manchester in 1995 and grew up there.|I was born in 1995 in Manchester and grew up there.'],
        ['Als ich zwölf war, zogen wir nach London.', 'When I was twelve, we moved to London.'],
        ['Nachdem ich das Abitur gemacht hatte, machte ich ein Praktikum.', 'After I had finished school, I did an internship.|After I had taken my A-levels, I did an internship.'],
        ['Bevor ich studiert habe, habe ich ein Jahr in Spanien gelebt.', 'Before I studied, I lived in Spain for a year.|Before I went to university, I lived in Spain for a year.'],
        ['Während des Studiums habe ich in einem Café gearbeitet.', 'During my studies I worked in a café.|During university I worked in a cafe.'],
        ['Als wir am Bahnhof ankamen, war der Zug schon abgefahren.', 'When we arrived at the station, the train had already left.'],
        ['Immer wenn ich bei meiner Oma war, gab es Kuchen.', 'Whenever I was at my grandma\'s, there was cake.|Every time I was at my grandmother\'s, there was cake.'],
        ['Seitdem ich in Wien wohne, spreche ich jeden Tag Deutsch.', 'Since I have lived in Vienna, I have spoken German every day.|Since I\'ve been living in Vienna, I speak German every day.'],
        ['Sie hat ihre Ausbildung 2020 abgeschlossen.', 'She completed her training in 2020.|She finished her apprenticeship in 2020.'],
        ['Sobald ich den Abschluss habe, suche ich mir eine Stelle.', 'As soon as I have my degree, I will look for a job.|As soon as I get my degree, I\'ll look for a job.'],
      ],
      drills: [
        ['___ ich ein Kind war, wohnten wir auf dem Land.', 'Als', ['Wenn', 'Wann'], 'Single period in the past → als.'],
        ['___ ich in Berlin bin, besuche ich meinen Bruder.', 'Wenn', ['Als', 'Wann'], 'Present/repeated → wenn.'],
        ['Immer ___ es regnete, blieben wir zu Hause.', 'wenn', ['als', 'wann'], 'Repeated in the past → wenn.'],
        ['Nachdem er gegessen ___, ging er spazieren.', 'hatte', ['hat', 'war'], 'nachdem + Plusquamperfekt (main clause in the past).'],
        ['Als ich ankam, ___ der Film schon angefangen.', 'hatte', ['war', 'ist'], 'anfangen takes haben → hatte … angefangen.'],
        ['Als wir ankamen, ___ sie schon gegangen.', 'war', ['hatte', 'ist'], 'gehen takes sein → war … gegangen.'],
        ['___ du gehst, mach bitte das Licht aus.', 'Bevor', ['Nachdem', 'Seit'], 'Before you go → bevor.'],
        ['___ ich hier wohne, fühle ich mich wohler.', 'Seit', ['Als', 'Bevor'], 'Since → seit(dem) + present tense in German.'],
        ['___ des Studiums jobbte sie in einer Bar.', 'Während', ['Seit', 'Nach'], 'During (+ genitive) → während.'],
        ['Ich rufe dich an, ___ ich zu Hause bin.', 'sobald', ['als', 'nachdem'], 'As soon as → sobald.'],
      ],
      write: ['Schreib deinen Lebenslauf als Text: Kindheit, Schule, Ausbildung oder Studium, Arbeit, wichtige Ereignisse. Benutze als, nachdem, bevor und während.', 'Ich bin 1992 in Cardiff geboren und dort aufgewachsen. Als ich elf war, ließen sich meine Eltern scheiden und ich zog mit meiner Mutter nach Bristol. Dort besuchte ich die Schule. Nachdem ich die Schule abgeschlossen hatte, reiste ich ein Jahr durch Südamerika. Danach studierte ich Wirtschaft in Leeds. Während des Studiums machte ich ein Praktikum bei einer Bank in Frankfurt, und seitdem lerne ich Deutsch. Bevor ich meine erste feste Stelle bekam, arbeitete ich zwei Jahre als Freiberufler. 2021 heiratete ich und seit letztem Jahr wohnen wir in München.'],
    },
  ],
  exam: {
    reading: {
      title: 'Leserbrief: Vier-Tage-Woche',
      text: `Seit einem Jahr arbeite ich in einer Firma, die die Vier-Tage-Woche eingeführt hat. Wir arbeiten 36 statt 40 Stunden, bekommen aber das gleiche Gehalt. Am Anfang war ich skeptisch, weil ich dachte, dass wir die Arbeit nicht schaffen würden. Doch das Gegenteil ist passiert: Die Besprechungen sind kürzer geworden, und jeder überlegt genau, welche Aufgaben wirklich wichtig sind.

Natürlich gibt es auch Nachteile. An den vier Arbeitstagen ist der Druck höher, und wer Kinder hat, muss die Betreuung neu organisieren. Außerdem funktioniert das Modell nicht in jedem Beruf: Ein Krankenhaus kann nicht einfach am Freitag schließen.

Trotzdem würde ich nie wieder zurück zur Fünf-Tage-Woche wechseln. Ich habe mehr Zeit für meine Familie, und seitdem ich freitags frei habe, bin ich viel seltener krank.

Thomas K., Leipzig`,
      qs: [
        ['Wie hat sich das Gehalt von Thomas verändert?', 'Es ist gleich geblieben.', ['Es ist gestiegen.', 'Es ist gesunken.', 'Er bekommt einen Bonus.']],
        ['Warum war Thomas am Anfang skeptisch?', 'Er dachte, die Arbeit wäre nicht zu schaffen.', ['Er wollte am Freitag arbeiten.', 'Er hatte Angst vor Besprechungen.', 'Er war oft krank.']],
        ['Welchen Nachteil nennt Thomas?', 'An den Arbeitstagen ist der Druck größer.', ['Das Gehalt ist zu niedrig.', 'Die Besprechungen sind länger.', 'Er hat weniger Zeit für die Familie.']],
        ['Was sagt Thomas über Krankenhäuser?', 'Dort ist das Modell schwer umzusetzen.', ['Dort arbeitet man nur vier Tage.', 'Dort ist man seltener krank.', 'Dort sind die Besprechungen kürzer.']],
      ],
    },
    listening: {
      title: 'Radiomeldung',
      text: 'Und nun der Verkehr. Wegen eines Unfalls ist die Autobahn A7 zwischen Hamburg und Hannover in Richtung Süden gesperrt. Der Stau ist zurzeit fünfzehn Kilometer lang. Die Polizei empfiehlt, die Strecke weiträumig zu umfahren. Außerdem streikt morgen das Personal der Deutschen Bahn. Fahrgäste sollten sich vor der Reise im Internet informieren, welche Züge fahren. Das Wetter: Am Vormittag regnet es im Norden, am Nachmittag wird es von Westen her freundlicher, bei Temperaturen bis achtzehn Grad.',
      qs: [
        ['Warum ist die A7 gesperrt?', 'wegen eines Unfalls', ['wegen eines Streiks', 'wegen Bauarbeiten', 'wegen des Wetters']],
        ['Was sollen Bahnfahrgäste tun?', 'sich vorher im Internet informieren', ['mit dem Auto fahren', 'die Polizei anrufen', 'einen Tag früher fahren']],
        ['Wie wird das Wetter am Nachmittag?', 'Es wird freundlicher.', ['Es regnet stark.', 'Es wird kälter.', 'Es gibt Gewitter.']],
      ],
    },
  },
});
