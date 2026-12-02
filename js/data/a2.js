COURSE.levels.push({
  id: 'a2', name: 'A2', title: 'Elementary',
  desc: 'Talk about the past, travel, shopping, home, work, health, celebrations and comparisons.',
  units: [
    /* ---------------- A2.1 ---------------- */
    {
      title: 'Am Wochenende', can: 'I can say what I did last weekend.',
      grammar: {
        title: 'Perfekt with haben; war and hatte',
        html: `
<p>Spoken German uses the <b>Perfekt</b> for the past: <b>haben/sein</b> (position 2) + <b>Partizip II</b> (end).</p>
<p><i>Ich <b>habe</b> am Samstag Fußball <b>gespielt</b>.</i></p>
<h4>Regular (weak) verbs: ge- + stem + -t</h4>
<p>spielen → <b>ge</b>spiel<b>t</b> · machen → gemacht · kaufen → gekauft · arbeiten → gearbeit<b>et</b> (stem in -t/-d adds -et)</p>
<h4>Irregular (strong) verbs: ge- + (changed) stem + -en</h4>
<div class="tw"><table><tr><th>Infinitive</th><th>Partizip II</th><th>Infinitive</th><th>Partizip II</th></tr>
<tr><td>essen</td><td>gegessen</td><td>trinken</td><td>getrunken</td></tr>
<tr><td>sehen</td><td>gesehen</td><td>lesen</td><td>gelesen</td></tr>
<tr><td>schreiben</td><td>geschrieben</td><td>nehmen</td><td>genommen</td></tr>
<tr><td>finden</td><td>gefunden</td><td>schlafen</td><td>geschlafen</td></tr>
<tr><td>treffen</td><td>getroffen</td><td>helfen</td><td>geholfen</td></tr></table></div>
<p>Mixed verbs: bringen → <b>gebracht</b>, denken → <b>gedacht</b>, kennen → <b>gekannt</b>, wissen → <b>gewusst</b>.</p>
<!--split-->
<h4>No ge- for these</h4>
<ul><li>Verbs in <b>-ieren</b>: telefonieren → <b>telefoniert</b>, studieren → studiert.</li>
<li>Verbs with an inseparable prefix (be-, ver-, er-, ge-, ent-, zer-, emp-): besuchen → <b>besucht</b>, verstehen → <b>verstanden</b>, bekommen → <b>bekommen</b>.</li></ul>
<h4>sein and haben: use the Präteritum</h4>
<p>For <b>sein</b> and <b>haben</b>, Germans prefer the simple past even in speech:</p>
<div class="tw"><table><tr><th></th><th>sein</th><th>haben</th></tr>
<tr><td>ich</td><td>war</td><td>hatte</td></tr><tr><td>du</td><td>warst</td><td>hattest</td></tr>
<tr><td>er/sie/es</td><td>war</td><td>hatte</td></tr><tr><td>wir</td><td>waren</td><td>hatten</td></tr>
<tr><td>ihr</td><td>wart</td><td>hattet</td></tr><tr><td>sie/Sie</td><td>waren</td><td>hatten</td></tr></table></div>
<p><i>Am Freitag <b>war</b> ich im Kino. Ich <b>hatte</b> keine Zeit.</i></p>`
      },
      vocab: [
        ['treffen (trifft, hat getroffen)', 'to meet', 'Ich habe Freunde getroffen.'], ['backen (bäckt, hat gebacken)', 'to bake'],
        ['kaufen (hat gekauft)', 'to buy'], ['sehen (sieht, hat gesehen)', 'to see|to watch'], ['schreiben (hat geschrieben)', 'to write'],
        ['finden (hat gefunden)', 'to find|to think (opinion)', 'Ich finde den Film gut.'], ['helfen (hilft, hat geholfen)', 'to help'],
        ['telefonieren (hat telefoniert)', 'to phone|to be on the phone'], ['putzen (hat geputzt)', 'to clean'],
        ['das Konzert, -e', 'concert'], ['das Museum, Museen', 'museum'], ['die Party, -s', 'party'], ['das Restaurant, -s', 'restaurant'],
        ['letzte Woche', 'last week'], ['am Samstag', 'on Saturday'], ['zuerst', 'first|at first'], ['danach', 'afterwards|after that'],
        ['schön', 'beautiful|nice|lovely'],
      ],
      sentences: [
        ['Was hast du am Wochenende gemacht?', 'What did you do at the weekend?|What did you do on the weekend?'],
        ['Ich habe meine Eltern besucht.', 'I visited my parents.|I have visited my parents.'],
        ['Am Samstag habe ich lange geschlafen.|Ich habe am Samstag lange geschlafen.', 'On Saturday I slept late.|I slept in on Saturday.|On Saturday I slept for a long time.'],
        ['Wir haben einen Film gesehen.', 'We saw a film.|We watched a film.|We watched a movie.'],
        ['Danach haben wir Pizza gegessen.', 'After that we ate pizza.|Afterwards we ate pizza.'],
        ['Ich war am Freitag im Konzert.|Am Freitag war ich im Konzert.', 'I was at a concert on Friday.|On Friday I was at a concert.'],
        ['Hast du schon die Wohnung geputzt?', 'Have you already cleaned the flat?|Did you already clean the apartment?'],
        ['Er hatte leider keine Zeit.', 'Unfortunately he had no time.|Unfortunately he didn\'t have time.'],
        ['Ich habe lange mit meiner Schwester telefoniert.', 'I talked to my sister on the phone for a long time.|I was on the phone with my sister for a long time.'],
        ['Wie hast du die Party gefunden?', 'How did you like the party?|What did you think of the party?'],
      ],
      drills: [
        ['Ich habe Tennis ___.', 'gespielt', ['gespielen', 'spielt'], 'Regular verb: ge- + stem + -t.'],
        ['Wir haben viel ___. (arbeiten)', 'gearbeitet', ['gearbeitt', 'gearbeiten'], 'Stem ends in -t → ge-arbeit-et.'],
        ['Hast du das Buch ___? (lesen)', 'gelesen', ['gelest', 'geliest'], 'Strong verb: ge- + stem + -en.'],
        ['Sie hat mir eine E-Mail ___.', 'geschrieben', ['geschreibt', 'geschrieben hat'], 'schreiben → geschrieben (ei → ie).'],
        ['Ich habe gestern ___. (telefonieren)', 'telefoniert', ['getelefoniert', 'telefonierte'], 'Verbs in -ieren have no ge-.'],
        ['Wir haben Oma ___.', 'besucht', ['gebesucht', 'besuchen'], 'Inseparable prefix be- → no ge-: besucht.'],
        ['Ich ___ letzte Woche krank.', 'war', ['habe', 'bin'], 'sein in the simple past: ich war.'],
        ['___ ihr am Sonntag Zeit?', 'Hattet', ['Hattest', 'Hatten'], 'haben, simple past: ihr hattet.'],
        ['Er hat mir das Geld ___. (bringen)', 'gebracht', ['gebringt', 'gebrungen'], 'Mixed verb: bringen → gebracht.'],
        ['Was hast du zum Frühstück ___? (essen)', 'gegessen', ['geesst', 'gessen'], 'essen → gegessen (irregular).'],
      ],
      write: ['Was hast du letztes Wochenende gemacht? Schreib über Samstag und Sonntag.', 'Letztes Wochenende war sehr schön. Am Samstag habe ich lange geschlafen. Dann habe ich mit meiner Freundin gefrühstückt. Am Nachmittag haben wir das Museum besucht und danach haben wir Kaffee getrunken. Am Abend war ich auf einer Party. Am Sonntag hatte ich nicht viel Energie: Ich habe meine Wohnung geputzt, ein Buch gelesen und mit meiner Mutter telefoniert.'],
    },
    /* ---------------- A2.2 ---------------- */
    {
      title: 'Reisen', can: 'I can talk about trips and journeys I have made.',
      grammar: {
        title: 'Perfekt with sein; separable verbs in the Perfekt',
        html: `
<h4>When do you use sein?</h4>
<p>Use <b>sein</b> with verbs that have <b>no accusative object</b> and express:</p>
<ul><li><b>movement from A to B</b>: gehen, fahren, fliegen, kommen, laufen, reisen, steigen, fallen</li>
<li><b>change of state</b>: aufwachen, einschlafen, werden, sterben, wachsen</li>
<li>plus <b>sein</b>, <b>bleiben</b> and <b>passieren</b>.</li></ul>
<div class="tw"><table><tr><th>Infinitive</th><th>Perfekt</th></tr>
<tr><td>fahren</td><td>ich <b>bin</b> gefahren</td></tr><tr><td>fliegen</td><td>du <b>bist</b> geflogen</td></tr>
<tr><td>gehen</td><td>er <b>ist</b> gegangen</td></tr><tr><td>kommen</td><td>wir <b>sind</b> gekommen</td></tr>
<tr><td>bleiben</td><td>ihr <b>seid</b> geblieben</td></tr><tr><td>werden</td><td>sie <b>sind</b> geworden</td></tr>
<tr><td>sein</td><td>ich <b>bin</b> gewesen</td></tr></table></div>
<!--split-->
<h4>Separable verbs: -ge- in the middle</h4>
<p>ankommen → an<b>ge</b>kommen · einkaufen → ein<b>ge</b>kauft · abfahren → ab<b>ge</b>fahren · aufstehen → auf<b>ge</b>standen</p>
<p><i>Der Zug <b>ist</b> um acht Uhr <b>abgefahren</b>. Wir <b>sind</b> spät <b>angekommen</b>. Ich <b>habe</b> im Supermarkt <b>eingekauft</b>.</i></p>
<p class="tip">fahren with an object takes haben: <i>Ich <b>habe</b> das Auto in die Garage gefahren.</i> Without object: <i>Ich <b>bin</b> nach Rom gefahren.</i></p>
<h4>Travel prepositions</h4>
<p><b>nach</b> Italien / Wien · <b>in die</b> Schweiz / Türkei / USA · <b>an den</b> Strand / ans Meer · <b>in die</b> Berge · <b>zu</b> meinen Eltern · <b>mit dem</b> Zug / Flugzeug / Auto · <b>zu Fuß</b></p>`
      },
      vocab: [
        ['die Reise, -n', 'trip|journey'], ['der Urlaub, -e', 'holiday|vacation'], ['fliegen (ist geflogen)', 'to fly'],
        ['reisen (ist gereist)', 'to travel'], ['ankommen (ist angekommen)', 'to arrive'], ['abfahren (ist abgefahren)', 'to depart|to leave'],
        ['bleiben (ist geblieben)', 'to stay|to remain'], ['passieren (ist passiert)', 'to happen'], ['der Flughafen, ¨-', 'airport'],
        ['der Zug, ¨-e', 'train'], ['das Flugzeug, -e', 'plane|aircraft'], ['der Koffer, -', 'suitcase'], ['das Hotel, -s', 'hotel'],
        ['das Meer, -e', 'sea'], ['der Strand, ¨-e', 'beach'], ['die Berge (Pl.)', 'mountains'], ['das Wetter', 'weather'],
        ['die Verspätung, -en', 'delay', 'Der Zug hatte Verspätung.'],
      ],
      sentences: [
        ['Wohin bist du im Urlaub gefahren?', 'Where did you go on holiday?|Where did you go on vacation?'],
        ['Wir sind nach Italien geflogen.', 'We flew to Italy.|We have flown to Italy.'],
        ['Ich bin zwei Wochen am Meer geblieben.', 'I stayed at the sea for two weeks.|I stayed by the sea for two weeks.'],
        ['Der Zug ist pünktlich abgefahren.', 'The train left on time.|The train departed on time.'],
        ['Wann seid ihr angekommen?', 'When did you arrive?'],
        ['Das Wetter war fantastisch.', 'The weather was fantastic.'],
        ['Der Zug hatte eine Stunde Verspätung.', 'The train was an hour late.|The train had a delay of one hour.|The train was one hour late.'],
        ['Was ist passiert?', 'What happened?|What has happened?'],
        ['Sie ist mit dem Zug in die Schweiz gereist.', 'She travelled to Switzerland by train.|She traveled to Switzerland by train.'],
        ['Ich habe meinen Koffer vergessen.', 'I forgot my suitcase.|I have forgotten my suitcase.'],
      ],
      drills: [
        ['Wir ___ nach Spanien geflogen.', 'sind', ['haben', 'seid'], 'fliegen = movement → sein.'],
        ['Ich ___ einen Kaffee getrunken.', 'habe', ['bin', 'hat'], 'trinken has an object → haben.'],
        ['Wann ___ du angekommen?', 'bist', ['hast', 'ist'], 'ankommen = movement → sein.'],
        ['Er ___ zu Hause geblieben.', 'ist', ['hat', 'bist'], 'bleiben always takes sein.'],
        ['Der Bus ist schon ___. (abfahren)', 'abgefahren', ['gabfahren', 'geabfahren'], 'Separable verb: ab-ge-fahren.'],
        ['Wir haben im Supermarkt ___. (einkaufen)', 'eingekauft', ['geeinkauft', 'einkauft'], 'Separable: ein-ge-kauft.'],
        ['Ich bin um sechs Uhr ___. (aufstehen)', 'aufgestanden', ['aufgesteht', 'aufgestehen'], 'stehen → gestanden; separable: auf-ge-standen.'],
        ['Was ist ___?', 'passiert', ['gepassiert', 'passieren'], '-ieren verbs: no ge-; passieren takes sein.'],
        ['Wir fahren ___ Schweiz.', 'in die', ['nach', 'nach der'], 'Countries with an article: in die Schweiz.'],
        ['Sie ist im Urlaub krank ___. (werden)', 'geworden', ['gewerden', 'gewordet'], 'werden → ist geworden.'],
      ],
      write: ['Erzähl von deiner letzten Reise: Wohin bist du gefahren? Wie? Was hast du gemacht? Wie war das Wetter?', 'Letzten Sommer bin ich mit meinem Freund nach Österreich gefahren. Wir sind mit dem Zug von München nach Salzburg gereist. Der Zug hatte eine Stunde Verspätung, aber das war kein Problem. Wir sind fünf Tage in einem kleinen Hotel geblieben. Wir sind in den Bergen gewandert und haben viel Kuchen gegessen. Das Wetter war meistens schön, nur am letzten Tag hat es geregnet.'],
    },
    /* ---------------- A2.3 ---------------- */
    {
      title: 'Einkaufen und Kleidung', can: 'I can shop for clothes, say what fits and what I like.',
      grammar: {
        title: 'The dative case: indirect objects and dative verbs',
        html: `
<p>The <b>dative</b> marks the <b>indirect object</b>: the person who receives something or who benefits. Think “to/for someone”.</p>
<p><i>Ich gebe <b>dem Mann</b> (dat.) <b>das Buch</b> (acc.). Ich schenke <b>meiner Mutter</b> eine Tasche.</i></p>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Dative article</th><td>dem / einem / meinem</td><td>der / einer / meiner</td><td>dem / einem / meinem</td><td>den / – / meinen + noun -n</td></tr></table></div>
<div class="tw"><table><tr><th>Nom.</th><td>ich</td><td>du</td><td>er</td><td>sie</td><td>es</td><td>wir</td><td>ihr</td><td>sie/Sie</td></tr>
<tr><th>Dat.</th><td><b>mir</b></td><td><b>dir</b></td><td><b>ihm</b></td><td><b>ihr</b></td><td><b>ihm</b></td><td>uns</td><td>euch</td><td><b>ihnen/Ihnen</b></td></tr></table></div>
<!--split-->
<h4>Verbs with a dative object</h4>
<p><b>gefallen</b> (to please), <b>passen</b> (to fit), <b>stehen</b> (to suit), <b>gehören</b> (to belong to), <b>helfen</b>, <b>danken</b>, <b>schmecken</b>, <b>antworten</b>, <b>gratulieren</b>.</p>
<p><i>Der Pullover <b>gefällt mir</b>. (= I like the pullover.) Die Hose <b>passt mir</b> nicht. Die Farbe <b>steht dir</b> gut. Kann ich <b>Ihnen</b> helfen? Wem gehört das?</i></p>
<p class="tip">With gefallen, the thing you like is the subject: <i>Die Schuhe <b>gefallen</b> mir.</i> (plural verb because Schuhe is plural).</p>
<h4>Order of two objects</h4>
<p>Two nouns: dative before accusative (<i>Ich gebe dem Kind den Ball</i>). If the accusative is a pronoun, it comes first: <i>Ich gebe <b>ihn</b> dem Kind. Ich gebe <b>ihn ihm</b>.</i></p>`
      },
      vocab: [
        ['die Kleidung', 'clothes|clothing'], ['die Hose, -n', 'trousers|pants'], ['das Hemd, -en', 'shirt'], ['das Kleid, -er', 'dress'],
        ['der Pullover, -', 'jumper|sweater|pullover'], ['die Jacke, -n', 'jacket'], ['der Schuh, -e', 'shoe'], ['die Größe, -n', 'size'],
        ['die Farbe, -n', 'colour|color'], ['gefallen (gefällt, hat gefallen)', 'to please|(to like)', 'Das Kleid gefällt mir.'],
        ['passen (+ Dat.)', 'to fit'], ['stehen (+ Dat.)', 'to suit|to look good on', 'Rot steht dir gut.'],
        ['gehören (+ Dat.)', 'to belong to'], ['anprobieren (probiert an)', 'to try on'], ['schenken', 'to give (as a present)'],
        ['das Geschenk, -e', 'present|gift'], ['eng', 'tight|narrow'], ['bequem', 'comfortable'], ['bezahlen', 'to pay (for)'],
      ],
      sentences: [
        ['Kann ich Ihnen helfen?', 'Can I help you?'],
        ['Ich suche eine Jacke in Größe M.', 'I am looking for a jacket in size M.|I\'m looking for a jacket in size M.'],
        ['Darf ich das Kleid anprobieren?', 'May I try on the dress?|Can I try the dress on?|May I try the dress on?'],
        ['Die Hose passt mir nicht, sie ist zu eng.', 'The trousers do not fit me, they are too tight.|The trousers don\'t fit me, they are too tight.|The pants don\'t fit me, they\'re too tight.'],
        ['Der Pullover gefällt mir sehr gut.', 'I like the jumper very much.|I really like the sweater.|I like the pullover very much.'],
        ['Die Farbe steht dir gut.', 'The colour suits you.|The color looks good on you.'],
        ['Wem gehört die Tasche?', 'Who does the bag belong to?|Whose bag is this?|Whose is the bag?'],
        ['Ich schenke meinem Vater ein Buch.', 'I am giving my father a book.|I give my father a book.'],
        ['Kann ich mit Karte bezahlen?', 'Can I pay by card?'],
        ['Die Schuhe sind sehr bequem.', 'The shoes are very comfortable.'],
      ],
      drills: [
        ['Das Hemd gefällt ___. (ich)', 'mir', ['mich', 'meiner'], 'gefallen + dative: mir.'],
        ['Kann ich ___ helfen? (Sie)', 'Ihnen', ['Sie', 'Ihr'], 'helfen + dative: Ihnen.'],
        ['Ich gebe ___ Frau die Tasche.', 'der', ['die', 'dem'], 'Indirect object, feminine → der.'],
        ['Wir schenken ___ Kindern Bücher.', 'den', ['die', 'dem'], 'Dative plural: den Kindern (noun gets -n).'],
        ['Die Schuhe ___ mir nicht.', 'passen', ['passt', 'passe'], 'The shoes are the subject (plural) → passen.'],
        ['Das Auto gehört ___ Bruder.', 'meinem', ['meinen', 'mein'], 'gehören + dative; Bruder masculine → meinem.'],
        ['Rot steht ___ gut. (er)', 'ihm', ['ihn', 'er'], 'stehen (suit) + dative: ihm.'],
        ['Ich danke ___ für die Hilfe. (du)', 'dir', ['dich', 'du'], 'danken + dative: dir.'],
        ['Hast du ___ geantwortet? (sie, sg.)', 'ihr', ['sie', 'ihnen'], 'antworten + dative; sie (she) → ihr.'],
        ['Ich gebe ___ dem Kind. (den Ball)', 'ihn', ['ihm', 'er'], 'Accusative pronoun ihn comes before the dative noun.'],
      ],
      write: ['Du hast etwas Neues gekauft. Schreib einer Freundin: Was hast du gekauft? Wie gefällt es dir? Passt es?', 'Hallo Mia,\nheute war ich in der Stadt und habe endlich eine neue Jacke gekauft! Sie ist dunkelblau und sehr bequem. Die Farbe gefällt mir sehr. Die Verkäuferin war sehr nett und hat mir geholfen. Ich habe auch eine Hose anprobiert, aber sie hat mir nicht gepasst, sie war zu eng. Für meinen Bruder habe ich ein Hemd gekauft. Ich schenke es ihm zum Geburtstag.\nBis bald!'],
    },
    /* ---------------- A2.4 ---------------- */
    {
      title: 'Zu Hause', can: 'I can say where things are and where I put them.',
      grammar: {
        title: 'Two-way prepositions: Wo? vs. Wohin?',
        html: `
<p>Nine prepositions take <b>dative</b> for location (<b>Wo?</b>) and <b>accusative</b> for direction/movement (<b>Wohin?</b>):</p>
<p><b>an, auf, hinter, in, neben, über, unter, vor, zwischen</b></p>
<div class="tw"><table><tr><th>Wo? (dative) – position</th><th>Wohin? (accusative) – movement</th></tr>
<tr><td>Das Buch liegt auf <b>dem</b> Tisch.</td><td>Ich lege das Buch auf <b>den</b> Tisch.</td></tr>
<tr><td>Das Bild hängt an <b>der</b> Wand.</td><td>Ich hänge das Bild an <b>die</b> Wand.</td></tr>
<tr><td>Ich bin <b>im</b> Wohnzimmer.</td><td>Ich gehe <b>ins</b> Wohnzimmer.</td></tr></table></div>
<!--split-->
<h4>Position verbs come in pairs</h4>
<div class="tw"><table><tr><th>Wohin? (action, + Akk.) – regular</th><th>Wo? (state, + Dat.) – irregular</th></tr>
<tr><td><b>stellen</b> (to put upright)</td><td><b>stehen</b> (to stand) – hat gestanden</td></tr>
<tr><td><b>legen</b> (to lay flat)</td><td><b>liegen</b> (to lie) – hat gelegen</td></tr>
<tr><td><b>hängen</b> (to hang) – hat gehängt</td><td><b>hängen</b> (to be hanging) – hat gehangen</td></tr>
<tr><td><b>setzen</b> (to sit someone/something down)</td><td><b>sitzen</b> (to sit) – hat gesessen</td></tr></table></div>
<p>Contractions: in dem → <b>im</b>, in das → <b>ins</b>, an dem → <b>am</b>, an das → <b>ans</b>.</p>
<p class="tip">Ask yourself: Is something moving to a new place? → accusative. Is it just there? → dative.</p>`
      },
      vocab: [
        ['die Wand, ¨-e', 'wall'], ['das Regal, -e', 'shelf|bookcase'], ['der Schrank, ¨-e', 'cupboard|wardrobe'], ['der Teppich, -e', 'carpet|rug'],
        ['das Bild, -er', 'picture'], ['der Boden, ¨-', 'floor|ground'], ['das Fenster, -', 'window'], ['die Tür, -en', 'door'],
        ['der Kühlschrank, ¨-e', 'fridge|refrigerator'], ['stellen', 'to put (upright)|to place'], ['stehen (hat gestanden)', 'to stand|to be (upright)'],
        ['legen', 'to put (flat)|to lay'], ['liegen (hat gelegen)', 'to lie|to be lying'], ['hängen', 'to hang'],
        ['umziehen (ist umgezogen)', 'to move (house)'], ['zwischen', 'between'], ['neben', 'next to|beside'], ['über', 'above|over'], ['unter', 'under|below'],
      ],
      sentences: [
        ['Wo ist mein Handy? – Es liegt auf dem Tisch.', 'Where is my phone? – It is on the table.|Where is my mobile? – It\'s lying on the table.'],
        ['Stell die Flasche in den Kühlschrank!', 'Put the bottle in the fridge!'],
        ['Das Bild hängt über dem Sofa.', 'The picture is hanging above the sofa.|The picture hangs above the sofa.'],
        ['Ich hänge das Bild an die Wand.', 'I am hanging the picture on the wall.|I hang the picture on the wall.'],
        ['Der Schrank steht neben dem Fenster.', 'The wardrobe is next to the window.|The cupboard stands next to the window.'],
        ['Die Katze schläft unter dem Bett.', 'The cat is sleeping under the bed.|The cat sleeps under the bed.'],
        ['Leg die Bücher ins Regal, bitte.', 'Put the books on the shelf, please.|Put the books in the bookcase, please.'],
        ['Wir sind letzten Monat umgezogen.', 'We moved last month.|We moved house last month.'],
        ['Der Teppich liegt zwischen dem Sofa und dem Tisch.', 'The rug is between the sofa and the table.|The carpet lies between the sofa and the table.'],
        ['Geh bitte ins Wohnzimmer.', 'Please go into the living room.|Go into the living room, please.'],
      ],
      drills: [
        ['Das Buch liegt auf ___ Tisch.', 'dem', ['den', 'der'], 'Wo? → dative: auf dem Tisch.'],
        ['Ich lege das Buch auf ___ Tisch.', 'den', ['dem', 'der'], 'Wohin? → accusative: auf den Tisch.'],
        ['Die Lampe hängt über ___ Tisch.', 'dem', ['den', 'das'], 'Position (hängt) → dative.'],
        ['Wir gehen heute ___ Kino.', 'ins', ['im', 'in'], 'Movement → accusative; in das = ins.'],
        ['Ich bin ___ Kino.', 'im', ['ins', 'in'], 'Location → dative; in dem = im.'],
        ['Ich ___ die Vase auf den Tisch.', 'stelle', ['stehe', 'lege'], 'Action + upright → stellen.'],
        ['Die Vase ___ auf dem Tisch.', 'steht', ['stellt', 'liegt'], 'State + upright → stehen.'],
        ['Der Schlüssel ___ unter dem Sofa.', 'liegt', ['legt', 'stellt'], 'State + flat → liegen.'],
        ['Häng die Jacke an ___ Haken!', 'den', ['dem', 'der'], 'Movement → accusative; der Haken → den.'],
        ['Die Katze sitzt zwischen ___ Stühlen.', 'den', ['die', 'der'], 'Position → dative plural: den Stühlen.'],
      ],
      write: ['Du bist umgezogen. Beschreib dein neues Zimmer: Wo stehen, liegen und hängen die Möbel und Sachen?', 'Ich bin letzten Monat in eine neue Wohnung umgezogen. Mein Zimmer ist nicht groß, aber gemütlich. Das Bett steht neben dem Fenster. Über dem Bett hängt ein großes Bild von Berlin. Der Schrank steht an der Wand neben der Tür. Zwischen dem Schrank und dem Bett liegt ein blauer Teppich. Meine Bücher stehen im Regal und mein Laptop liegt auf dem Schreibtisch.'],
    },
    /* ---------------- A2.5 ---------------- */
    {
      title: 'Arbeit und Beruf', can: 'I can talk about my job and give reasons.',
      grammar: {
        title: 'Subordinate clauses: weil, dass, wenn, ob',
        html: `
<p>In a subordinate clause the <b>conjugated verb goes to the end</b>. The clause is separated by a comma.</p>
<div class="tw"><table><tr><th>Main clause</th><th>Subordinate clause (verb last)</th></tr>
<tr><td>Ich lerne Deutsch,</td><td><b>weil</b> ich in Berlin arbeiten <b>will</b>.</td></tr>
<tr><td>Ich glaube,</td><td><b>dass</b> er heute nicht <b>kommt</b>.</td></tr>
<tr><td>Ich rufe dich an,</td><td><b>wenn</b> ich Zeit <b>habe</b>.</td></tr>
<tr><td>Weißt du,</td><td><b>ob</b> das Büro morgen offen <b>ist</b>?</td></tr></table></div>
<p>With separable verbs the prefix joins again: <i>…, weil ich früh <b>aufstehe</b>.</i> In the Perfekt: <i>…, weil ich lange <b>gearbeitet habe</b>.</i></p>
<!--split-->
<h4>Subordinate clause first</h4>
<p>If the subordinate clause comes first, it fills position 1, so the main verb follows immediately: <b>verb, verb</b>.</p>
<p><i><b>Wenn</b> ich Zeit <b>habe</b>, <b>komme</b> ich.</i> · <i>Weil es regnet, <b>bleiben</b> wir zu Hause.</i></p>
<h4>weil vs. denn</h4>
<p><b>denn</b> also means “because” but does <b>not</b> change word order: <i>Ich bleibe zu Hause, <b>denn</b> ich <b>bin</b> krank.</i></p>
<h4>ob vs. wenn</h4>
<p><b>ob</b> = whether (indirect yes/no question). <b>wenn</b> = if/when (condition or repeated time).</p>`
      },
      vocab: [
        ['der Beruf, -e', 'profession|job|occupation'], ['die Arbeit, -en', 'work|job'], ['die Firma, Firmen', 'company|firm'],
        ['der Kollege, -n', 'colleague (male)'], ['die Kollegin, -nen', 'colleague (female)'], ['der Chef, -s', 'boss (male)'],
        ['das Büro, -s', 'office'], ['das Gehalt, ¨-er', 'salary'], ['die Stelle, -n', 'position|job|post'],
        ['sich bewerben (bewirbt, hat beworben)', 'to apply (for a job)'], ['verdienen', 'to earn'], ['glauben', 'to believe|to think'],
        ['weil', 'because'], ['dass', 'that (conjunction)'], ['wenn', 'if|when|whenever'], ['ob', 'whether|if'],
        ['interessant', 'interesting'], ['anstrengend', 'tiring|exhausting|strenuous'], ['der Feierabend', 'end of the working day|evening off'],
      ],
      sentences: [
        ['Was sind Sie von Beruf?', 'What do you do for a living?|What is your job?|What is your profession?'],
        ['Ich arbeite als Krankenpfleger in einem Krankenhaus.', 'I work as a nurse in a hospital.'],
        ['Ich mag meine Arbeit, weil sie interessant ist.', 'I like my work because it is interesting.|I like my job because it\'s interesting.'],
        ['Ich glaube, dass der Chef heute nicht kommt.', 'I think that the boss is not coming today.|I believe the boss isn\'t coming today.|I think the boss is not coming today.'],
        ['Wenn ich Feierabend habe, gehe ich joggen.', 'When I finish work, I go jogging.|When I have finished work, I go jogging.'],
        ['Weißt du, ob die Stelle noch frei ist?', 'Do you know whether the position is still available?|Do you know if the job is still free?|Do you know if the position is still open?'],
        ['Sie hat sich bei einer großen Firma beworben.', 'She applied to a big company.|She has applied to a large company.'],
        ['Meine Kollegen sind sehr nett.', 'My colleagues are very nice.'],
        ['Er verdient nicht viel, aber die Arbeit macht ihm Spaß.', 'He doesn\'t earn much, but he enjoys the work.|He does not earn much, but he enjoys the job.'],
        ['Ich bin müde, weil ich zu viel gearbeitet habe.', 'I am tired because I have worked too much.|I\'m tired because I worked too much.'],
      ],
      drills: [
        ['Ich bleibe zu Hause, weil ich krank ___.', 'bin', ['bin ich', 'ich bin'], 'weil → verb at the end.'],
        ['Ich weiß, dass du müde ___.', 'bist', ['du bist', 'bist du'], 'dass → verb at the end.'],
        ['Wenn ich Zeit habe, ___ ich dich.', 'besuche', ['ich besuche', 'besuchen'], 'Subordinate clause first → main verb directly after the comma.'],
        ['Er fragt, ___ wir morgen kommen.', 'ob', ['wenn', 'dass'], 'Indirect yes/no question → ob.'],
        ['Ich lerne Deutsch, ___ ich in Wien arbeiten will.', 'weil', ['denn', 'dass'], 'Verb is at the end → weil (denn keeps normal order).'],
        ['Ich lerne Deutsch, ___ ich will in Wien arbeiten.', 'denn', ['weil', 'dass'], 'Normal word order after the comma → denn.'],
        ['Sie sagt, dass sie früh ___. (aufstehen)', 'aufsteht', ['steht auf', 'aufstehen'], 'Separable verbs join together at the end of a subordinate clause.'],
        ['Ich bin müde, weil ich lange gearbeitet ___.', 'habe', ['hat', 'habe ich'], 'Perfekt in a subordinate clause: participle + haben at the end.'],
        ['Er hat die Stelle bekommen, weil er gut Deutsch ___.', 'spricht', ['sprecht', 'sprechen'], 'Verb at the end, conjugated for er: spricht.'],
        ['Ich glaube, ___ das eine gute Idee ist.', 'dass', ['ob', 'weil'], 'glauben, dass … = to believe that …'],
      ],
      write: ['Beschreib deinen Beruf oder deinen Traumberuf. Was machst du? Was gefällt dir und was nicht? Begründe mit weil und dass.', 'Ich bin Grafikdesignerin und arbeite in einer kleinen Firma in Köln. Ich mag meinen Beruf, weil er kreativ ist und weil ich mit netten Kollegen arbeite. Manchmal ist die Arbeit anstrengend, weil wir viele Projekte gleichzeitig haben. Ich finde auch, dass ich zu wenig verdiene. Wenn ich Feierabend habe, mache ich Sport. In Zukunft möchte ich selbstständig arbeiten, weil ich gern frei bin.'],
    },
    /* ---------------- A2.6 ---------------- */
    {
      title: 'Gesundheit', can: 'I can describe symptoms, go to the doctor and talk about routines with reflexive verbs.',
      grammar: {
        title: 'Reflexive verbs',
        html: `
<p>Reflexive verbs use a pronoun that refers back to the subject: <i>Ich wasche <b>mich</b>.</i> (I wash myself.) Many are reflexive in German but not in English.</p>
<div class="tw"><table><tr><th>Person</th><th>Accusative reflexive</th><th>Dative reflexive</th></tr>
<tr><td>ich</td><td>ich wasche <b>mich</b></td><td>ich wasche <b>mir</b> die Hände</td></tr>
<tr><td>du</td><td>du wäschst <b>dich</b></td><td>du wäschst <b>dir</b> die Hände</td></tr>
<tr><td>er/sie/es</td><td>er wäscht <b>sich</b></td><td>er wäscht <b>sich</b> die Hände</td></tr>
<tr><td>wir</td><td>wir waschen <b>uns</b></td><td>wir waschen <b>uns</b> die Hände</td></tr>
<tr><td>ihr</td><td>ihr wascht <b>euch</b></td><td>ihr wascht <b>euch</b> die Hände</td></tr>
<tr><td>sie/Sie</td><td>sie waschen <b>sich</b></td><td>sie waschen <b>sich</b> die Hände</td></tr></table></div>
<p class="tip">When there is a second (accusative) object, the reflexive pronoun is dative: <i>Ich putze <b>mir</b> die Zähne. Ich habe <b>mir</b> das Bein gebrochen.</i> Only ich and du show a difference (mich/mir, dich/dir).</p>
<!--split-->
<h4>Common reflexive verbs</h4>
<p>sich fühlen (to feel) · sich ausruhen (to rest) · sich erkälten (to catch a cold) · sich bewegen (to exercise, move) · sich beeilen (to hurry) · sich setzen (to sit down) · sich freuen (to be happy) · sich ärgern (to be annoyed) · sich duschen · sich anziehen (to get dressed)</p>
<p>Perfekt with haben: <i>Ich habe <b>mich</b> erkältet.</i></p>
<h4>At the doctor’s</h4>
<p>Pain: <i>Ich habe <b>Kopfschmerzen</b> / Bauchschmerzen / Halsschmerzen.</i> <i>Mir tut der Rücken weh.</i> (lit. the back hurts to me; dative!) <i>Mir tun die Füße weh.</i></p>`
      },
      vocab: [
        ['die Gesundheit', 'health'], ['der Kopf, ¨-e', 'head'], ['der Bauch, ¨-e', 'stomach|belly'], ['der Rücken, -', 'back'],
        ['der Hals, ¨-e', 'throat|neck'], ['das Bein, -e', 'leg'], ['die Hand, ¨-e', 'hand'], ['die Schmerzen (Pl.)', 'pain|aches'],
        ['das Fieber', 'fever|temperature'], ['die Tablette, -n', 'tablet|pill'], ['das Rezept, -e', 'prescription|recipe'],
        ['wehtun (tut weh)', 'to hurt', 'Mir tut der Kopf weh.'], ['sich fühlen', 'to feel', 'Ich fühle mich nicht gut.'],
        ['sich erkälten', 'to catch a cold'], ['sich ausruhen (ruht sich aus)', 'to rest'], ['sich bewegen', 'to move|to exercise'],
        ['gesund', 'healthy'], ['husten', 'to cough'], ['die Krankmeldung, -en', 'sick note|doctor\'s certificate'],
      ],
      sentences: [
        ['Ich fühle mich nicht gut.', 'I don\'t feel well.|I do not feel well.|I don\'t feel good.'],
        ['Ich habe Kopfschmerzen und Fieber.', 'I have a headache and a fever.|I have a headache and a temperature.'],
        ['Mir tut der Rücken weh.|Der Rücken tut mir weh.', 'My back hurts.'],
        ['Ich habe mich erkältet.', 'I have caught a cold.|I caught a cold.'],
        ['Seit wann haben Sie die Schmerzen?', 'Since when have you had the pain?|How long have you had the pain?'],
        ['Sie müssen sich ausruhen.', 'You must rest.|You have to rest.|You need to rest.'],
        ['Nehmen Sie dreimal täglich eine Tablette.', 'Take one tablet three times a day.|Take a tablet three times a day.'],
        ['Du musst dich mehr bewegen.', 'You have to exercise more.|You need to move more.|You must exercise more.'],
        ['Ich putze mir die Zähne.', 'I am brushing my teeth.|I brush my teeth.'],
        ['Brauche ich eine Krankmeldung für den Arbeitgeber?', 'Do I need a sick note for my employer?|Do I need a sick note for the employer?'],
      ],
      drills: [
        ['Ich fühle ___ heute besser.', 'mich', ['mir', 'sich'], 'sich fühlen; ich → mich.'],
        ['Hast du ___ erkältet?', 'dich', ['dir', 'sich'], 'du → dich (accusative reflexive).'],
        ['Er muss ___ ausruhen.', 'sich', ['ihn', 'ihm'], 'Third person reflexive → sich.'],
        ['Ich wasche ___ die Hände.', 'mir', ['mich', 'meine'], 'Second object (die Hände) → dative reflexive: mir.'],
        ['Wir freuen ___ auf den Urlaub.', 'uns', ['wir', 'sich'], 'wir → uns.'],
        ['___ tut der Kopf weh.', 'Mir', ['Mich', 'Ich'], 'wehtun + dative: mir tut … weh.'],
        ['Mir ___ die Füße weh.', 'tun', ['tut', 'tue'], 'Füße is plural → tun.'],
        ['Ihr müsst ___ beeilen!', 'euch', ['sich', 'ihr'], 'ihr → euch.'],
        ['Zieh ___ eine Jacke an!', 'dir', ['dich', 'sich'], 'Second object eine Jacke → dative: dir.'],
        ['Sie hat ___ das Bein gebrochen.', 'sich', ['ihr', 'sie'], 'Third person reflexive dative → sich.'],
      ],
      write: ['Du bist krank und kannst nicht zum Deutschkurs kommen. Schreib deiner Lehrerin: Was hast du? Was hat der Arzt gesagt?', 'Liebe Frau Schneider,\nleider kann ich diese Woche nicht zum Kurs kommen. Ich habe mich am Wochenende erkältet. Ich habe Fieber und Halsschmerzen und mir tut der Kopf weh. Ich war gestern beim Arzt. Er sagt, ich soll mich ausruhen, viel Tee trinken und dreimal täglich eine Tablette nehmen. Können Sie mir bitte die Hausaufgaben schicken?\nViele Grüße\nAnna'],
    },
    /* ---------------- A2.7 ---------------- */
    {
      title: 'Feste und Geschenke', can: 'I can describe things, people and celebrations with adjectives.',
      grammar: {
        title: 'Adjective endings (nominative, accusative, dative)',
        html: `
<p>After a noun (predicative) adjectives have no ending: <i>Der Kuchen ist <b>lecker</b>.</i> Before a noun they need an ending.</p>
<h4>After der/die/das (definite article)</h4>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Nom.</th><td>der rot<b>e</b> Ballon</td><td>die rot<b>e</b> Kerze</td><td>das rot<b>e</b> Kleid</td><td>die rot<b>en</b> Rosen</td></tr>
<tr><th>Acc.</th><td>den rot<b>en</b> Ballon</td><td>die rot<b>e</b> Kerze</td><td>das rot<b>e</b> Kleid</td><td>die rot<b>en</b> Rosen</td></tr>
<tr><th>Dat.</th><td>dem rot<b>en</b> Ballon</td><td>der rot<b>en</b> Kerze</td><td>dem rot<b>en</b> Kleid</td><td>den rot<b>en</b> Rosen</td></tr></table></div>
<p class="tip">Only five places get <b>-e</b> (nominative singular all genders + accusative feminine/neuter). Everything else is <b>-en</b>.</p>
<!--split-->
<h4>After ein/kein/mein (indefinite article)</h4>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural (meine)</th></tr>
<tr><th>Nom.</th><td>ein rot<b>er</b> Ballon</td><td>eine rot<b>e</b> Kerze</td><td>ein rot<b>es</b> Kleid</td><td>meine rot<b>en</b> Rosen</td></tr>
<tr><th>Acc.</th><td>einen rot<b>en</b> Ballon</td><td>eine rot<b>e</b> Kerze</td><td>ein rot<b>es</b> Kleid</td><td>meine rot<b>en</b> Rosen</td></tr>
<tr><th>Dat.</th><td>einem rot<b>en</b> Ballon</td><td>einer rot<b>en</b> Kerze</td><td>einem rot<b>en</b> Kleid</td><td>meinen rot<b>en</b> Rosen</td></tr></table></div>
<p>Where <b>ein</b> has no ending (masc. nom., neut. nom./acc.), the adjective shows the gender: ein gut<b>er</b> Wein, ein klein<b>es</b> Geschenk.</p>
<h4>Festivals</h4>
<p>Frohe Weihnachten! · Frohe Ostern! · Alles Gute zum Geburtstag! · Herzlichen Glückwunsch! · Ein gutes neues Jahr! · Prost!</p>`
      },
      vocab: [
        ['das Fest, -e', 'celebration|festival|party'], ['feiern', 'to celebrate'], ['einladen (lädt ein, hat eingeladen)', 'to invite'],
        ['die Einladung, -en', 'invitation'], ['der Gast, ¨-e', 'guest'], ['die Hochzeit, -en', 'wedding'], ['Weihnachten', 'Christmas'],
        ['Ostern', 'Easter'], ['der Kuchen, -', 'cake'], ['die Kerze, -n', 'candle'], ['die Blume, -n', 'flower'],
        ['gratulieren (+ Dat.)', 'to congratulate'], ['lecker', 'delicious|tasty'], ['neu', 'new'], ['bunt', 'colourful|colorful'],
        ['herzlich', 'warm|cordial|heartfelt'], ['toll', 'great|fantastic'], ['hässlich', 'ugly'], ['gemütlich', 'cosy|cozy|comfortable'],
      ],
      sentences: [
        ['Herzlichen Glückwunsch zum Geburtstag!|Alles Gute zum Geburtstag!', 'Happy birthday!|Congratulations on your birthday!'],
        ['Ich lade dich zu meiner Party ein.', 'I am inviting you to my party.|I invite you to my party.'],
        ['Wir feiern Weihnachten mit der ganzen Familie.', 'We celebrate Christmas with the whole family.'],
        ['Das ist ein schönes Geschenk.', 'That is a beautiful present.|This is a lovely gift.|That\'s a nice present.'],
        ['Ich habe einen leckeren Kuchen gebacken.', 'I have baked a delicious cake.|I baked a delicious cake.'],
        ['Die bunten Blumen sind für dich.', 'The colourful flowers are for you.|The colorful flowers are for you.'],
        ['Sie trägt ein rotes Kleid.', 'She is wearing a red dress.|She wears a red dress.'],
        ['Mit dem neuen Auto fahren wir zur Hochzeit.', 'We are driving to the wedding in the new car.|We are going to the wedding with the new car.'],
        ['Der alte Mann ist mein Großvater.', 'The old man is my grandfather.'],
        ['Vielen Dank für die herzliche Einladung!', 'Thank you very much for the kind invitation!|Many thanks for the warm invitation!'],
      ],
      drills: [
        ['Der neu___ Lehrer ist nett.', 'e', ['en', 'er'], 'After der, nominative: -e.'],
        ['Ich kaufe den rot___ Pullover.', 'en', ['e', 'er'], 'Accusative masculine after den: -en.'],
        ['Das ist ein toll___ Geschenk.', 'es', ['e', 'en'], 'ein + neuter nominative: the adjective shows the gender: -es.'],
        ['Er hat einen klein___ Hund.', 'en', ['er', 'es'], 'einen (acc. masc.) → -en.'],
        ['Sie trägt eine weiß___ Bluse.', 'e', ['en', 'es'], 'eine (acc. fem.) → -e.'],
        ['Ein gut___ Freund hilft immer.', 'er', ['e', 'en'], 'ein + masc. nominative → -er.'],
        ['Mit dem neu___ Auto fahren wir los.', 'en', ['e', 'em'], 'Dative after dem: -en.'],
        ['Die bunt___ Kerzen sind schön.', 'en', ['e', 'es'], 'Plural after die: -en.'],
        ['Ich wohne in einer groß___ Wohnung.', 'en', ['e', 'er'], 'Dative after einer: -en.'],
        ['Der Kuchen ist sehr ___.', 'lecker', ['leckere', 'leckerer'], 'After sein (predicative): no ending.'],
      ],
      write: ['Beschreib ein Fest, das du gefeiert hast (Geburtstag, Hochzeit, Weihnachten …). Benutze viele Adjektive.', 'Letzten Monat hat meine beste Freundin ihren dreißigsten Geburtstag gefeiert. Sie hat eine große Party in einem kleinen Restaurant gemacht. Es gab leckeres Essen, kaltes Bier und einen riesigen Schokoladenkuchen mit dreißig bunten Kerzen. Meine Freundin hat ein langes rotes Kleid getragen. Ich habe ihr ein schönes Buch und eine teure Kerze geschenkt. Wir haben bis zwei Uhr getanzt. Es war ein toller Abend!'],
    },
    /* ---------------- A2.8 ---------------- */
    {
      title: 'Vergleichen', can: 'I can compare people, places and things.',
      grammar: {
        title: 'Comparative and superlative',
        html: `
<div class="tw"><table><tr><th>Base</th><th>Comparative (-er)</th><th>Superlative (am …-sten)</th></tr>
<tr><td>schnell</td><td>schnell<b>er</b></td><td>am schnell<b>sten</b></td></tr>
<tr><td>klein</td><td>klein<b>er</b></td><td>am klein<b>sten</b></td></tr>
<tr><td>alt</td><td><b>ä</b>lter</td><td>am <b>ä</b>lte<b>sten</b> (-esten after -t, -d, -s, -ß, -z)</td></tr>
<tr><td>groß</td><td>gr<b>ö</b>ßer</td><td>am gr<b>ö</b>ßten</td></tr>
<tr><td>jung</td><td>j<b>ü</b>nger</td><td>am j<b>ü</b>ngsten</td></tr>
<tr><td>teuer</td><td>teu<b>rer</b></td><td>am teuersten</td></tr></table></div>
<h4>Irregular</h4>
<p>gut – <b>besser</b> – am <b>besten</b> · viel – <b>mehr</b> – am <b>meisten</b> · gern – <b>lieber</b> – am <b>liebsten</b> · hoch – <b>höher</b> – am höchsten · nah – näher – am <b>nächsten</b></p>
<!--split-->
<h4>Comparing</h4>
<ul><li>Different: comparative + <b>als</b>: <i>Berlin ist größer <b>als</b> München.</i></li>
<li>Equal: <b>so</b> + base + <b>wie</b>: <i>Anna ist <b>so</b> alt <b>wie</b> Tom.</i> / <i>nicht so teuer wie</i></li></ul>
<h4>Before a noun: normal adjective endings</h4>
<p><i>Ich möchte ein billiger<b>es</b> Zimmer. Das ist der schnell<b>ste</b> Zug. Sie wohnt in der größt<b>en</b> Stadt.</i></p>
<p class="tip">“than” is <b>als</b>, never dann or wie: <i>Er ist älter <b>als</b> ich.</i></p>`
      },
      vocab: [
        ['vergleichen (hat verglichen)', 'to compare'], ['schnell', 'fast|quick'], ['langsam', 'slow'], ['laut', 'loud|noisy'],
        ['leise', 'quiet'], ['hoch', 'high|tall'], ['kurz', 'short'], ['lang', 'long'], ['warm', 'warm'], ['kalt', 'cold'],
        ['besser', 'better'], ['am besten', 'best'], ['mehr', 'more'], ['lieber', 'rather|preferably'], ['als', 'than'],
        ['ruhig', 'quiet|calm'], ['das Land, ¨-er', 'country|countryside'], ['der Unterschied, -e', 'difference'],
        ['die Jahreszeit, -en', 'season'],
      ],
      sentences: [
        ['Berlin ist größer als Hamburg.', 'Berlin is bigger than Hamburg.|Berlin is larger than Hamburg.'],
        ['Mein Bruder ist zwei Jahre älter als ich.', 'My brother is two years older than me.|My brother is two years older than I am.'],
        ['Im Sommer ist es wärmer als im Winter.', 'In summer it is warmer than in winter.|It is warmer in summer than in winter.'],
        ['Ich trinke lieber Tee als Kaffee.', 'I prefer tea to coffee.|I would rather drink tea than coffee.|I prefer drinking tea to coffee.'],
        ['Der Zug ist am schnellsten.', 'The train is the fastest.'],
        ['Das Leben auf dem Land ist ruhiger als in der Stadt.', 'Life in the country is quieter than in the city.|Life in the countryside is quieter than in the city.'],
        ['Sie ist so groß wie ihre Mutter.', 'She is as tall as her mother.'],
        ['Welche Jahreszeit magst du am liebsten?', 'Which season do you like best?|Which season do you like most?'],
        ['Das ist das beste Restaurant in der Stadt.', 'That is the best restaurant in the city.|This is the best restaurant in town.'],
        ['Hier ist es nicht so laut wie bei mir.', 'It is not as loud here as at my place.|It\'s not as noisy here as at my place.'],
      ],
      drills: [
        ['Ein Auto ist schnell___ als ein Fahrrad.', 'er', ['est', 'ste'], 'Comparative: -er.'],
        ['Mein Vater ist ___ als meine Mutter. (alt)', 'älter', ['alter', 'mehr alt'], 'alt → älter (umlaut).'],
        ['Tom ist größer ___ Paul.', 'als', ['wie', 'dann'], 'Comparative + als.'],
        ['Anna ist so alt ___ Lisa.', 'wie', ['als', 'so'], 'so … wie for equality.'],
        ['Ich spiele ___ Tennis als Fußball. (gern)', 'lieber', ['gerner', 'mehr gern'], 'gern → lieber → am liebsten.'],
        ['Dieses Buch ist ___ als das andere. (gut)', 'besser', ['guter', 'güter'], 'gut → besser → am besten.'],
        ['Im Juli ist es am ___. (heiß)', 'heißesten', ['heißsten', 'heißten'], 'After -ß an extra -e-: am heißesten.'],
        ['Er verdient ___ als ich. (viel)', 'mehr', ['vieler', 'meist'], 'viel → mehr → am meisten.'],
        ['Das ist der ___ Berg in Deutschland. (hoch)', 'höchste', ['hochste', 'höchsten'], 'hoch → am höchsten; der höchste Berg (nominative after der: -e).'],
        ['Ich suche eine ___ Wohnung. (billig, comparative)', 'billigere', ['billiger', 'billigeren'], 'Comparative + adjective ending: eine billiger-e Wohnung.'],
      ],
      write: ['Vergleich zwei Städte oder Länder, die du kennst: Größe, Wetter, Leben, Preise. Was gefällt dir besser?', 'Ich komme aus Leeds und wohne jetzt in Dresden. Leeds ist größer als Dresden, aber Dresden ist schöner und älter. In Dresden ist das Wetter im Sommer wärmer und im Winter kälter als in Leeds. Die Mieten in Dresden sind billiger als in England, aber das Essen ist nicht so billig wie ich dachte. Am liebsten mag ich in Dresden die Elbe und die vielen Parks. Insgesamt gefällt mir das Leben in Dresden besser, weil es ruhiger ist.'],
    },
  ],
  exam: {
    reading: {
      title: 'Wohnungsanzeige und Nachricht',
      text: `Schöne 2-Zimmer-Wohnung in Köln-Ehrenfeld, 58 m², 3. Stock, mit Balkon. Küche und Bad sind neu. Die Wohnung ist hell und ruhig, aber es gibt keinen Aufzug. Miete: 780 € plus 150 € Nebenkosten. Haustiere sind leider nicht erlaubt. Ab 1. März frei.

Hallo Ben,
ich habe die Anzeige gestern gesehen und habe sofort angerufen. Am Samstag um 11 Uhr kann ich die Wohnung besichtigen. Kommst du mit? Die Wohnung ist kleiner als meine alte Wohnung, aber sie ist viel näher an meiner Arbeit. Das einzige Problem: Ich habe eine Katze. Ich glaube, dass der Vermieter das nicht gut findet. Was meinst du?
Liebe Grüße, Clara`,
      qs: [
        ['Was hat die Wohnung nicht?', 'einen Aufzug', ['einen Balkon', 'ein neues Bad', 'eine neue Küche']],
        ['Wie viel kostet die Wohnung insgesamt pro Monat?', '930 Euro', ['780 Euro', '150 Euro', '580 Euro']],
        ['Warum gefällt Clara die Wohnung?', 'Sie ist näher an ihrer Arbeit.', ['Sie ist größer.', 'Sie ist billiger.', 'Sie hat einen Garten.']],
        ['Welches Problem hat Clara?', 'Haustiere sind nicht erlaubt und sie hat eine Katze.', ['Die Wohnung ist zu dunkel.', 'Sie hat am Samstag keine Zeit.', 'Ben findet die Wohnung nicht gut.']],
      ],
    },
    listening: {
      title: 'Nachricht auf dem Anrufbeantworter',
      text: 'Hallo Herr Weber, hier ist die Praxis Doktor Lang. Sie haben morgen um neun Uhr einen Termin bei uns. Leider ist Doktor Lang krank. Können Sie am Donnerstag um halb elf kommen? Bitte rufen Sie uns zurück. Und bringen Sie bitte Ihre Versichertenkarte mit. Vielen Dank und auf Wiederhören.',
      qs: [
        ['Warum ruft die Praxis an?', 'Der Arzt ist krank und der Termin muss verschoben werden.', ['Herr Weber hat einen Termin vergessen.', 'Die Praxis ist umgezogen.', 'Herr Weber muss Geld bezahlen.']],
        ['Wann ist der neue Termin?', 'Donnerstag um 10:30 Uhr', ['morgen um 9 Uhr', 'Donnerstag um 9:30 Uhr', 'Dienstag um 10:30 Uhr']],
        ['Was soll Herr Weber mitbringen?', 'seine Versichertenkarte', ['ein Rezept', 'eine Krankmeldung', 'Tabletten']],
      ],
    },
  },
});
