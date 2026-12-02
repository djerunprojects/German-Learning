COURSE.levels.push({
  id: 'a1', name: 'A1', title: 'Beginner',
  desc: 'Introduce yourself, numbers, food, daily routine, home, free time, the city, appointments.',
  units: [
    /* ---------------- A1.1 ---------------- */
    {
      title: 'Hallo!', can: 'I can greet people, say my name, where I come from and where I live.',
      grammar: {
        title: 'Pronouns, sein and the present tense',
        html: `
<p>German verbs change their ending for every person. Take the <b>stem</b> (infinitive minus <b>-en</b>: <i>komm-en</i> → <i>komm-</i>) and add the ending.</p>
<div class="tw"><table><tr><th>Person</th><th>kommen</th><th>wohnen</th><th>heißen</th><th>sein (irregular)</th></tr>
<tr><td>ich (I)</td><td>komm<b>e</b></td><td>wohn<b>e</b></td><td>heiß<b>e</b></td><td><b>bin</b></td></tr>
<tr><td>du (you, informal)</td><td>komm<b>st</b></td><td>wohn<b>st</b></td><td>heiß<b>t</b></td><td><b>bist</b></td></tr>
<tr><td>er / sie / es</td><td>komm<b>t</b></td><td>wohn<b>t</b></td><td>heiß<b>t</b></td><td><b>ist</b></td></tr>
<tr><td>wir</td><td>komm<b>en</b></td><td>wohn<b>en</b></td><td>heiß<b>en</b></td><td><b>sind</b></td></tr>
<tr><td>ihr (you all)</td><td>komm<b>t</b></td><td>wohn<b>t</b></td><td>heiß<b>t</b></td><td><b>seid</b></td></tr>
<tr><td>sie / Sie</td><td>komm<b>en</b></td><td>wohn<b>en</b></td><td>heiß<b>en</b></td><td><b>sind</b></td></tr></table></div>
<p class="tip">Stem ends in -s, -ß, -z? The du-form only adds <b>-t</b>: du heißt, du tanzt.<br>Stem ends in -t or -d? Add an -e- for pronunciation: du arbeit<b>e</b>st, er arbeit<b>e</b>t.</p>
<!--split-->
<h4>du or Sie?</h4>
<p><b>du</b> is for friends, family, children and people your age in informal settings. <b>Sie</b> (always capitalised) is the polite form for adults you don’t know, at work, in shops and offices. Sie uses the same verb form as <i>sie</i> (they): <i>Woher kommen Sie?</i></p>
<h4>Questions and word order</h4>
<ul>
<li><b>W-questions:</b> question word first, verb second: <i><b>Wie</b> heißt du? <b>Woher</b> kommen Sie? <b>Wo</b> wohnst du?</i></li>
<li><b>Yes/no questions:</b> verb first: <i><b>Bist</b> du Student? <b>Wohnen</b> Sie in Wien?</i></li>
<li><b>Statements:</b> the verb is always in <b>position 2</b>: <i>Ich <b>komme</b> aus England.</i></li>
</ul>
<p class="tip">wo = where (location) · woher = where from · wie = how · wer = who · was = what</p>`
      },
      vocab: [
        ['Hallo!', 'Hello!|Hi!'], ['Guten Morgen!', 'Good morning!'], ['Guten Tag!', 'Good day!|Hello!'],
        ['Guten Abend!', 'Good evening!'], ['Tschüss!', 'Bye!'], ['Auf Wiedersehen!', 'Goodbye!'],
        ['heißen', 'to be called', 'Ich heiße Lena.'], ['kommen (aus + Dat.)', 'to come (from)', 'Ich komme aus England.'],
        ['wohnen (in + Dat.)', 'to live (in)|to reside', 'Wir wohnen in München.'], ['sein', 'to be', 'Das ist mein Freund.'],
        ['der Name, -n', 'name', 'Mein Name ist Tom.'], ['die Frau, -en', 'woman|Mrs', 'Das ist Frau Becker.'],
        ['der Herr, -en', 'gentleman|Mr', 'Guten Tag, Herr Schmidt!'], ['danke', 'thank you|thanks'],
        ['bitte', 'please|you are welcome'], ['ja', 'yes'], ['nein', 'no'], ['woher', 'where from', 'Woher kommst du?'],
      ],
      sentences: [
        ['Wie heißt du?', 'What is your name?|What\'s your name?'],
        ['Ich heiße Anna.|Mein Name ist Anna.', 'My name is Anna.|I am called Anna.'],
        ['Woher kommen Sie?', 'Where are you from?|Where do you come from?'],
        ['Ich komme aus Kanada.', 'I come from Canada.|I am from Canada.|I\'m from Canada.'],
        ['Wo wohnst du?', 'Where do you live?'],
        ['Ich wohne in Berlin.', 'I live in Berlin.'],
        ['Wie geht es Ihnen?|Wie geht es dir?|Wie geht\'s?', 'How are you?'],
        ['Danke, gut. Und dir?|Danke, gut. Und Ihnen?', 'Thanks, good. And you?|Thank you, good. And you?|Thanks, fine. And you?'],
        ['Das ist Herr Müller.', 'This is Mr Müller.|That is Mr Müller.|This is Mr. Müller.'],
        ['Wir sind aus Österreich.|Wir kommen aus Österreich.', 'We are from Austria.|We come from Austria.'],
      ],
      drills: [
        ['Ich ___ Tom.', 'heiße', ['heißt', 'heißen'], 'ich → -e: ich heiße.'],
        ['Wie ___ du?', 'heißt', ['heiße', 'heißen'], 'du → -st, but stems ending in -ß only add -t: du heißt.'],
        ['Woher ___ Sie?', 'kommen', ['kommt', 'kommst'], 'Formal Sie takes the -en form, like wir and sie (they).'],
        ['Er ___ in Hamburg.', 'wohnt', ['wohnst', 'wohnen'], 'er/sie/es → -t.'],
        ['Ich ___ Studentin.', 'bin', ['ist', 'bist'], 'sein is irregular: ich bin, du bist, er ist.'],
        ['Du ___ sehr nett.', 'bist', ['bin', 'sind'], 'du bist.'],
        ['Wir ___ aus Spanien.', 'sind', ['seid', 'ist'], 'wir sind · ihr seid · sie/Sie sind.'],
        ['Ihr ___ aus Polen.', 'seid', ['sind', 'seit'], 'ihr seid. (seit = since, a different word.)'],
        ['___ wohnst du? – In Köln.', 'Wo', ['Woher', 'Wie'], 'Wo asks for a location; woher asks for an origin.'],
        ['Was ___ ihr hier?', 'macht', ['machst', 'machen'], 'ihr → -t: ihr macht.'],
      ],
      write: ['Stell dich vor: Wie heißt du? Woher kommst du? Wo wohnst du? Was machst du?', 'Hallo! Ich heiße Daniel. Ich komme aus Manchester in England. Jetzt wohne ich in Leipzig. Ich bin Ingenieur und ich lerne Deutsch. Mein Deutsch ist noch nicht gut, aber ich lerne jeden Tag. Tschüss!'],
    },
    /* ---------------- A1.2 ---------------- */
    {
      title: 'Familie', can: 'I can talk about my family, count to 20 and say how old someone is.',
      grammar: {
        title: 'Gender, articles, haben and possessives',
        html: `
<p>Every German noun has a gender: masculine, feminine or neuter. You have to learn it with the noun. Nouns are always <b>capitalised</b>.</p>
<div class="tw"><table><tr><th></th><th>Masculine</th><th>Feminine</th><th>Neuter</th><th>Plural</th></tr>
<tr><th>the</th><td class="g-der"><b>der</b> Vater</td><td class="g-die"><b>die</b> Mutter</td><td class="g-das"><b>das</b> Kind</td><td><b>die</b> Kinder</td></tr>
<tr><th>a</th><td>ein Bruder</td><td>ein<b>e</b> Schwester</td><td>ein Baby</td><td>–</td></tr>
<tr><th>my</th><td>mein Sohn</td><td>mein<b>e</b> Tochter</td><td>mein Kind</td><td>mein<b>e</b> Eltern</td></tr>
<tr><th>your</th><td>dein Onkel</td><td>dein<b>e</b> Tante</td><td>dein Baby</td><td>dein<b>e</b> Großeltern</td></tr></table></div>
<p class="tip">Helpful patterns: nouns in <b>-ung, -heit, -keit, -schaft, -ion, -tät</b> are feminine; most in <b>-e</b> are feminine; <b>-chen, -lein</b> are neuter (das Mädchen); male people and days, months and seasons are masculine.</p>
<!--split-->
<h4>haben (to have)</h4>
<div class="tw"><table><tr><td>ich habe</td><td>wir haben</td></tr><tr><td>du <b>hast</b></td><td>ihr habt</td></tr><tr><td>er/sie/es <b>hat</b></td><td>sie/Sie haben</td></tr></table></div>
<h4>Age and numbers</h4>
<p><i>Wie alt bist du? – Ich bin 25 (Jahre alt).</i> German uses <b>sein</b> for age, not haben.</p>
<p>0 null · 1 eins · 2 zwei · 3 drei · 4 vier · 5 fünf · 6 sechs · 7 sieben · 8 acht · 9 neun · 10 zehn · 11 elf · 12 zwölf · 13 dreizehn · 14 vierzehn · 15 fünfzehn · 16 <b>sech</b>zehn · 17 <b>sieb</b>zehn · 18 achtzehn · 19 neunzehn · 20 zwanzig</p>
<h4>sein / ihr</h4>
<p><b>sein</b> = his (and its), <b>ihr</b> = her and their: <i>Peter und <b>seine</b> Frau. Anna und <b>ihr</b> Mann.</i></p>`
      },
      vocab: [
        ['die Familie, -n', 'family'], ['der Vater, ¨-', 'father'], ['die Mutter, ¨-', 'mother'], ['die Eltern (Pl.)', 'parents'],
        ['der Bruder, ¨-', 'brother'], ['die Schwester, -n', 'sister'], ['das Kind, -er', 'child'], ['der Sohn, ¨-e', 'son'],
        ['die Tochter, ¨-', 'daughter'], ['der Mann, ¨-er', 'man|husband'], ['die Großeltern (Pl.)', 'grandparents'],
        ['das Baby, -s', 'baby'], ['der Freund, -e', 'friend|boyfriend'], ['die Freundin, -nen', 'friend (female)|girlfriend'],
        ['haben', 'to have', 'Ich habe zwei Kinder.'], ['alt', 'old', 'Wie alt bist du?'], ['jung', 'young'], ['verheiratet', 'married', 'Bist du verheiratet?'],
      ],
      sentences: [
        ['Ich habe einen Bruder und eine Schwester.', 'I have a brother and a sister.|I have one brother and one sister.'],
        ['Wie alt bist du?', 'How old are you?'],
        ['Ich bin zwanzig Jahre alt.|Ich bin zwanzig.', 'I am twenty years old.|I\'m twenty years old.|I am twenty.'],
        ['Das ist meine Mutter.', 'This is my mother.|That is my mother.'],
        ['Hast du Kinder?', 'Do you have children?|Have you got children?'],
        ['Mein Vater heißt Peter.', 'My father is called Peter.|My father\'s name is Peter.'],
        ['Meine Eltern wohnen in Bremen.', 'My parents live in Bremen.'],
        ['Sie ist verheiratet und hat eine Tochter.', 'She is married and has a daughter.'],
        ['Ist das dein Freund?', 'Is that your friend?|Is that your boyfriend?|Is this your friend?'],
        ['Anna und ihr Mann haben drei Kinder.', 'Anna and her husband have three children.'],
      ],
      drills: [
        ['Das ist ___ Vater.', 'mein', ['meine', 'meinen'], 'Vater is masculine: mein Vater.'],
        ['Das ist ___ Schwester.', 'meine', ['mein', 'meiner'], 'Schwester is feminine: meine.'],
        ['Wo wohnen ___ Eltern?', 'deine', ['dein', 'deinen'], 'Plural takes -e: deine Eltern.'],
        ['Du ___ zwei Brüder.', 'hast', ['habst', 'hat'], 'haben is irregular: du hast, er hat.'],
        ['Er ___ eine Tochter.', 'hat', ['habt', 'hast'], 'er/sie/es hat.'],
        ['___ Kind ist drei Jahre alt.', 'Das', ['Der', 'Die'], 'Kind is neuter: das Kind.'],
        ['Ich ___ 30 Jahre alt.', 'bin', ['habe', 'ist'], 'German uses sein for age: ich bin 30.'],
        ['Peter und ___ Frau wohnen in Bonn.', 'seine', ['ihre', 'sein'], 'Peter is male → sein; Frau is feminine → seine.'],
        ['Lisa und ___ Bruder sind Studenten.', 'ihr', ['sein', 'ihre'], 'Lisa is female → ihr; Bruder is masculine → ihr (no ending).'],
        ['Das ist ___ Baby.', 'ein', ['eine', 'einen'], 'Baby is neuter: ein Baby.'],
      ],
      write: ['Beschreib deine Familie: Wer ist in deiner Familie? Wie alt sind sie? Wo wohnen sie?', 'Meine Familie ist nicht sehr groß. Mein Vater heißt Robert, er ist 58 Jahre alt. Meine Mutter heißt Susan, sie ist 55. Ich habe eine Schwester. Sie heißt Emma und ist 24. Sie ist verheiratet und hat ein Baby. Meine Eltern wohnen in Bristol, meine Schwester wohnt in London.'],
    },
    /* ---------------- A1.3 ---------------- */
    {
      title: 'Essen und Trinken', can: 'I can order food and drink, say what I like and ask for prices.',
      grammar: {
        title: 'The accusative case and möchten',
        html: `
<p>The <b>subject</b> (who does something) is in the <b>nominative</b>. The <b>direct object</b> (what is being eaten, bought, wanted…) is in the <b>accusative</b>. Only the <b>masculine</b> changes:</p>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Nominative</th><td>der / ein / kein</td><td>die / eine / keine</td><td>das / ein / kein</td><td>die / – / keine</td></tr>
<tr><th>Accusative</th><td><mark>den / einen / keinen</mark></td><td>die / eine / keine</td><td>das / ein / kein</td><td>die / – / keine</td></tr></table></div>
<p><i>Der Kaffee ist heiß. (subject) → Ich trinke <b>den</b> Kaffee. Ich möchte <b>einen</b> Kaffee.</i></p>
<p>Verbs that take an accusative object: haben, möchten, essen, trinken, kaufen, nehmen, brauchen, suchen, mögen, es gibt.</p>
<!--split-->
<h4>möchten (would like)</h4>
<div class="tw"><table><tr><td>ich möchte</td><td>wir möchten</td></tr><tr><td>du möchtest</td><td>ihr möchtet</td></tr><tr><td>er/sie/es <b>möchte</b> (no -t!)</td><td>sie/Sie möchten</td></tr></table></div>
<p>Polite ordering: <i>Ich möchte einen Tee, bitte. Ich nehme die Suppe.</i></p>
<h4>Irregular present: essen, nehmen</h4>
<p>du <b>isst</b>, er <b>isst</b> · du <b>nimmst</b>, er <b>nimmt</b>. The vowel e changes to i in the du- and er-forms.</p>
<h4>Numbers 21–100 and prices</h4>
<p>German says the units first: 21 = <b>einundzwanzig</b> (one-and-twenty), 35 = fünfunddreißig. Tens: zwanzig, dreißig (ß!), vierzig, fünfzig, sechzig, siebzig, achtzig, neunzig, hundert.</p>
<p><i>Was kostet das? – Das kostet 3,50 € (drei Euro fünfzig).</i> German uses a decimal comma.</p>`
      },
      vocab: [
        ['der Kaffee, -s', 'coffee'], ['der Tee, -s', 'tea'], ['das Wasser', 'water'], ['die Milch', 'milk'],
        ['das Brot, -e', 'bread'], ['das Brötchen, -', 'bread roll'], ['der Käse', 'cheese'], ['der Apfel, ¨-', 'apple'],
        ['das Ei, -er', 'egg'], ['die Suppe, -n', 'soup'], ['das Fleisch', 'meat'], ['der Fisch, -e', 'fish'],
        ['essen (isst)', 'to eat', 'Was isst du gern?'], ['trinken', 'to drink'], ['möchten', 'would like', 'Ich möchte ein Wasser.'],
        ['nehmen (nimmt)', 'to take|to have (order)', 'Ich nehme den Salat.'], ['kosten', 'to cost', 'Was kostet der Kaffee?'],
        ['die Rechnung, -en', 'bill|check|invoice', 'Die Rechnung, bitte!'],
      ],
      sentences: [
        ['Ich möchte einen Kaffee, bitte.', 'I would like a coffee, please.|I\'d like a coffee, please.'],
        ['Was kostet das Brot?', 'How much is the bread?|What does the bread cost?'],
        ['Das kostet zwei Euro fünfzig.', 'That costs two euros fifty.|That is two euros fifty.'],
        ['Ich esse gern Fisch.', 'I like eating fish.|I like to eat fish.|I like fish.'],
        ['Er trinkt keinen Kaffee.', 'He does not drink coffee.|He doesn\'t drink coffee.|He drinks no coffee.'],
        ['Wir nehmen die Suppe.', 'We will have the soup.|We take the soup.|We\'ll have the soup.'],
        ['Möchtest du einen Apfel?', 'Would you like an apple?|Do you want an apple?'],
        ['Die Rechnung, bitte!|Zahlen, bitte!', 'The bill, please!|The check, please!'],
        ['Ich habe Hunger.', 'I am hungry.|I\'m hungry.'],
        ['Isst du kein Fleisch?', 'Don\'t you eat meat?|Do you not eat meat?'],
      ],
      drills: [
        ['Ich möchte ___ Tee.', 'einen', ['ein', 'eine'], 'Tee is masculine; as object (accusative) ein → einen.'],
        ['Ich nehme ___ Suppe.', 'die', ['den', 'der'], 'Feminine does not change in the accusative: die.'],
        ['Er möchte ___ Brötchen.', 'ein', ['einen', 'eine'], 'Brötchen is neuter; neuter does not change: ein.'],
        ['Wir haben ___ Käse mehr.', 'keinen', ['kein', 'keine'], 'Käse is masculine → keinen in the accusative.'],
        ['___ Apfel ist rot.', 'Der', ['Den', 'Das'], 'Der Apfel is the subject here → nominative der.'],
        ['Was ___ du? – Ich nehme Fisch.', 'nimmst', ['nehmst', 'nehmt'], 'nehmen: du nimmst, er nimmt.'],
        ['Sie ___ kein Fleisch.', 'isst', ['esst', 'ist'], 'essen: du isst, er/sie isst. (ist = is!)'],
        ['Er ___ ein Wasser.', 'möchte', ['möchtet', 'möchtest'], 'er/sie/es möchte has no -t.'],
        ['Das kostet ___ Euro. (45)', 'fünfundvierzig', ['vierundfünfzig', 'fünfvierzig'], 'Units first, then und, then tens: fünf-und-vierzig.'],
        ['Ich trinke ___ Milch.', 'keine', ['kein', 'keinen'], 'Milch is feminine → keine.'],
      ],
      write: ['Du bist im Café. Schreib einen kurzen Dialog mit dem Kellner: Bestell etwas zu essen und zu trinken und frag nach dem Preis.', 'Kellner: Guten Tag! Was möchten Sie?\nIch: Guten Tag! Ich möchte einen Kaffee und ein Käsebrötchen, bitte.\nKellner: Möchten Sie auch ein Wasser?\nIch: Nein, danke. Was kostet das?\nKellner: Das kostet 6,40 Euro.\nIch: Hier, bitte. Stimmt so.\nKellner: Danke schön!'],
    },
    /* ---------------- A1.4 ---------------- */
    {
      title: 'Mein Alltag', can: 'I can describe my daily routine and tell the time.',
      grammar: {
        title: 'Separable verbs, time and inversion',
        html: `
<h4>Separable verbs</h4>
<p>Many verbs have a prefix that splits off in the present tense and goes to the <b>end</b> of the sentence: <i>auf|stehen → Ich <b>stehe</b> um sieben Uhr <b>auf</b>.</i></p>
<p>Common separable prefixes: <b>an, auf, aus, ein, mit, vor, zu, zurück, fern, ab</b>. Stress is always on the prefix: <b>auf</b>stehen, <b>ein</b>kaufen, <b>fern</b>sehen.</p>
<div class="tw"><table><tr><th>Infinitive</th><th>Sentence</th></tr>
<tr><td>aufstehen</td><td>Ich <b>stehe</b> früh <b>auf</b>.</td></tr>
<tr><td>einkaufen</td><td>Wir <b>kaufen</b> am Samstag <b>ein</b>.</td></tr>
<tr><td>fernsehen</td><td>Er <b>sieht</b> abends <b>fern</b>. (sehen → sieht)</td></tr>
<tr><td>anfangen</td><td>Der Kurs <b>fängt</b> um neun <b>an</b>. (fangen → fängt)</td></tr></table></div>
<!--split-->
<h4>Inversion: verb stays in position 2</h4>
<p>If a time expression (or anything else) comes first, the subject moves <b>after</b> the verb:</p>
<p><i>Ich frühstücke um acht. → <b>Um acht</b> <b>frühstücke</b> ich.</i><br><i>Am Montag arbeite ich. Dann gehe ich nach Hause.</i></p>
<h4>Telling the time</h4>
<div class="tw"><table><tr><th>Time</th><th>Informal</th><th>Official (24h)</th></tr>
<tr><td>7:00</td><td>sieben Uhr</td><td>sieben Uhr</td></tr>
<tr><td>7:15</td><td>Viertel nach sieben</td><td>sieben Uhr fünfzehn</td></tr>
<tr><td>7:30</td><td><mark>halb acht</mark> (half <i>to</i> eight!)</td><td>sieben Uhr dreißig</td></tr>
<tr><td>7:45</td><td>Viertel vor acht</td><td>sieben Uhr fünfundvierzig</td></tr>
<tr><td>19:10</td><td>zehn nach sieben</td><td>neunzehn Uhr zehn</td></tr></table></div>
<p><b>um</b> + clock time (um acht Uhr) · <b>am</b> + day/part of day (am Montag, am Abend) · but <b>in der Nacht</b>.</p>`
      },
      vocab: [
        ['aufstehen (steht auf)', 'to get up', 'Ich stehe um sechs Uhr auf.'], ['frühstücken', 'to have breakfast'],
        ['arbeiten', 'to work', 'Er arbeitet bei Siemens.'], ['einkaufen (kauft ein)', 'to go shopping|to shop'],
        ['fernsehen (sieht fern)', 'to watch TV'], ['anfangen (fängt an)', 'to begin|to start', 'Der Film fängt um acht an.'],
        ['schlafen (schläft)', 'to sleep'], ['die Uhr, -en', 'clock|watch|o\'clock'], ['die Zeit, -en', 'time'],
        ['der Morgen', 'morning'], ['der Abend, -e', 'evening'], ['die Woche, -n', 'week'], ['der Montag', 'Monday'],
        ['das Wochenende, -n', 'weekend'], ['früh', 'early'], ['spät', 'late', 'Es ist spät.'], ['heute', 'today'], ['dann', 'then'],
      ],
      sentences: [
        ['Ich stehe um sieben Uhr auf.|Um sieben Uhr stehe ich auf.', 'I get up at seven o\'clock.|I get up at seven.'],
        ['Wie spät ist es?|Wie viel Uhr ist es?', 'What time is it?'],
        ['Es ist halb neun.', 'It is half past eight.|It\'s half past eight.|It is eight thirty.'],
        ['Am Montag arbeite ich bis fünf.|Ich arbeite am Montag bis fünf.', 'On Monday I work until five.|I work until five on Monday.'],
        ['Wann fängt der Kurs an?', 'When does the course start?|When does the course begin?'],
        ['Abends sehe ich fern.|Ich sehe abends fern.', 'In the evening I watch TV.|I watch TV in the evening.'],
        ['Wir kaufen am Samstag ein.|Am Samstag kaufen wir ein.', 'We go shopping on Saturday.|We shop on Saturday.'],
        ['Dann frühstücke ich.', 'Then I have breakfast.|Then I eat breakfast.'],
        ['Am Wochenende schlafe ich lange.|Ich schlafe am Wochenende lange.', 'At the weekend I sleep late.|On the weekend I sleep in.|I sleep late at the weekend.'],
        ['Er hat heute keine Zeit.', 'He has no time today.|He doesn\'t have time today.'],
      ],
      drills: [
        ['Ich stehe um sechs Uhr ___.', 'auf', ['an', 'ein'], 'aufstehen: the prefix auf goes to the end.'],
        ['Am Sonntag ___ ich lange.', 'schlafe', ['ich schlafe', 'schläfst'], 'Time first → verb in position 2, then subject: Am Sonntag schlafe ich.'],
        ['Der Film ___ um 20 Uhr an.', 'fängt', ['fangt', 'anfängt'], 'anfangen: er fängt … an (a → ä).'],
        ['Er ___ abends fern.', 'sieht', ['seht', 'fernsieht'], 'fernsehen: er sieht … fern (e → ie).'],
        ['Wir kaufen am Freitag ___.', 'ein', ['an', 'auf'], 'einkaufen → wir kaufen … ein.'],
        ['Der Kurs beginnt ___ neun Uhr.', 'um', ['am', 'im'], 'um + clock time.'],
        ['Ich arbeite ___ Montag.', 'am', ['um', 'im'], 'am + day of the week.'],
        ['7:30 = ___ acht', 'halb', ['Viertel nach', 'Viertel vor'], 'halb acht = half way to eight = 7:30.'],
        ['Du ___ sehr lange.', 'schläfst', ['schlafst', 'schlaft'], 'schlafen: du schläfst, er schläft.'],
        ['Heute ___ ich nicht.', 'arbeite', ['arbeitet', 'arbeitest'], 'ich arbeite; heute in position 1 → verb in 2.'],
      ],
      write: ['Beschreib einen typischen Tag: Wann stehst du auf? Was machst du am Morgen, am Nachmittag und am Abend?', 'Ich stehe um halb sieben auf. Dann dusche ich und frühstücke. Um acht Uhr fahre ich zur Arbeit. Ich arbeite von neun bis fünf. Am Abend kaufe ich ein und koche. Dann sehe ich fern oder lese ein Buch. Um elf Uhr gehe ich schlafen. Am Wochenende stehe ich spät auf.'],
    },
    /* ---------------- A1.5 ---------------- */
    {
      title: 'Wohnen', can: 'I can describe my flat or house and say what there is and isn’t.',
      grammar: {
        title: 'Negation with nicht and kein, es gibt',
        html: `
<h4>kein = not a / no</h4>
<p>Use <b>kein</b> to negate a noun that has <b>ein</b> or no article. It takes the same endings as ein.</p>
<p><i>Ich habe ein Auto. → Ich habe <b>kein</b> Auto.<br>Wir haben Zeit. → Wir haben <b>keine</b> Zeit.<br>Hast du einen Balkon? – Nein, ich habe <b>keinen</b> Balkon.</i></p>
<h4>nicht = not</h4>
<p>Use <b>nicht</b> for everything else: verbs, adjectives, adverbs, nouns with der/die/das or possessives, names.</p>
<p><i>Die Wohnung ist <b>nicht</b> groß. Ich wohne <b>nicht</b> in Berlin. Das ist <b>nicht</b> mein Zimmer. Er kommt heute <b>nicht</b>.</i></p>
<p class="tip">Position of nicht: it goes before the part it negates (adjective, place, prepositional phrase), but at the end of the sentence when it negates the whole verb: <i>Ich kenne ihn <b>nicht</b>.</i> With separable verbs it goes before the prefix: <i>Ich stehe <b>nicht</b> auf.</i></p>
<!--split-->
<h4>es gibt + accusative = there is / there are</h4>
<p><i>In der Wohnung <b>gibt es</b> eine Küche und <b>einen</b> Balkon. Es gibt <b>keinen</b> Garten.</i></p>
<h4>doch</h4>
<p>To contradict a negative question, answer <b>doch</b>, not ja: <i>Hast du keinen Balkon? – <b>Doch</b>, ich habe einen Balkon.</i></p>
<h4>Plural forms</h4>
<p>German plurals must be learned. Dictionaries show them like this: <i>das Zimmer, - (die Zimmer) · der Tisch, -e (die Tische) · das Haus, ¨-er (die Häuser) · die Lampe, -n (die Lampen) · das Sofa, -s (die Sofas)</i>. In the plural, the article is always <b>die</b>.</p>`
      },
      vocab: [
        ['die Wohnung, -en', 'flat|apartment'], ['das Haus, ¨-er', 'house'], ['das Zimmer, -', 'room'], ['die Küche, -n', 'kitchen'],
        ['das Bad, ¨-er', 'bathroom|bath'], ['das Schlafzimmer, -', 'bedroom'], ['der Balkon, -e', 'balcony'], ['der Garten, ¨-', 'garden'],
        ['der Tisch, -e', 'table'], ['der Stuhl, ¨-e', 'chair'], ['das Bett, -en', 'bed'], ['die Lampe, -n', 'lamp'],
        ['das Sofa, -s', 'sofa|couch'], ['die Miete, -n', 'rent', 'Die Miete ist hoch.'], ['groß', 'big|large|tall'], ['klein', 'small|little'],
        ['hell', 'bright|light'], ['teuer', 'expensive'], ['billig', 'cheap'], ['es gibt', 'there is|there are', 'Es gibt einen Garten.'],
      ],
      sentences: [
        ['Meine Wohnung hat drei Zimmer.', 'My flat has three rooms.|My apartment has three rooms.'],
        ['Die Küche ist klein, aber hell.', 'The kitchen is small but bright.|The kitchen is small, but bright.'],
        ['Es gibt keinen Balkon.', 'There is no balcony.|There isn\'t a balcony.'],
        ['Die Miete ist nicht teuer.', 'The rent is not expensive.|The rent isn\'t expensive.'],
        ['Hast du einen Garten?', 'Do you have a garden?|Have you got a garden?'],
        ['Nein, ich habe keinen Garten.', 'No, I do not have a garden.|No, I don\'t have a garden.|No, I have no garden.'],
        ['Das Sofa ist neu.', 'The sofa is new.|The couch is new.'],
        ['Wir wohnen nicht in der Stadt.', 'We do not live in the city.|We don\'t live in the city.|We don\'t live in town.'],
        ['Im Schlafzimmer gibt es ein Bett und einen Tisch.|Es gibt ein Bett und einen Tisch im Schlafzimmer.', 'In the bedroom there is a bed and a table.|There is a bed and a table in the bedroom.'],
        ['Doch, die Wohnung hat ein Bad.', 'Yes, the flat does have a bathroom.|Yes it does, the flat has a bathroom.'],
      ],
      drills: [
        ['Ich habe ___ Auto.', 'kein', ['nicht', 'keine'], 'Auto is a noun with ein → kein (neuter, no ending).'],
        ['Die Wohnung ist ___ groß.', 'nicht', ['kein', 'keine'], 'Negating an adjective → nicht.'],
        ['Wir haben ___ Zeit.', 'keine', ['nicht', 'kein'], 'Zeit is a feminine noun without article → keine.'],
        ['Es gibt ___ Balkon.', 'keinen', ['kein', 'keine'], 'es gibt takes the accusative; Balkon is masculine → keinen.'],
        ['Hast du keine Katze? – ___, ich habe eine Katze.', 'Doch', ['Ja', 'Nein'], 'Contradicting a negative question → doch.'],
        ['Das ist ___ mein Bett.', 'nicht', ['kein', 'keine'], 'Noun with a possessive → nicht.'],
        ['In der Küche gibt es ___ Tisch.', 'einen', ['ein', 'eine'], 'es gibt + accusative: einen Tisch.'],
        ['Das Haus hat zwei ___.', 'Bäder', ['Bads', 'Bade'], 'das Bad, ¨-er → die Bäder.'],
        ['Die ___ sind neu. (der Stuhl)', 'Stühle', ['Stuhle', 'Stühlen'], 'der Stuhl, ¨-e → die Stühle.'],
        ['Er wohnt ___ in München.', 'nicht', ['kein', 'keinen'], 'Negating a place → nicht.'],
      ],
      write: ['Beschreib deine Wohnung oder dein Haus: Wie viele Zimmer? Was gibt es? Was gibt es nicht? Wie ist die Miete?', 'Ich wohne in einer Wohnung in Hamburg. Sie hat zwei Zimmer, eine Küche und ein Bad. Das Wohnzimmer ist groß und hell. Es gibt ein Sofa, einen Tisch und vier Stühle. Das Schlafzimmer ist klein. Leider gibt es keinen Balkon und keinen Garten. Die Miete ist nicht billig: Sie kostet 900 Euro.'],
    },
    /* ---------------- A1.6 ---------------- */
    {
      title: 'Freizeit', can: 'I can talk about hobbies and what I can, want and like to do.',
      grammar: {
        title: 'Modal verbs können and wollen, gern, stem-changing verbs',
        html: `
<h4>Modal verbs</h4>
<p>A modal verb is conjugated in position 2; the main verb goes to the <b>end</b> in the infinitive. This is the German <b>verb bracket</b>.</p>
<p><i>Ich <b>kann</b> gut <b>schwimmen</b>. Wir <b>wollen</b> heute ins Kino <b>gehen</b>.</i></p>
<div class="tw"><table><tr><th></th><th>können (can)</th><th>wollen (want)</th><th>mögen (like)</th></tr>
<tr><td>ich</td><td><b>kann</b></td><td><b>will</b></td><td><b>mag</b></td></tr>
<tr><td>du</td><td><b>kannst</b></td><td><b>willst</b></td><td><b>magst</b></td></tr>
<tr><td>er/sie/es</td><td><b>kann</b></td><td><b>will</b></td><td><b>mag</b></td></tr>
<tr><td>wir</td><td>können</td><td>wollen</td><td>mögen</td></tr>
<tr><td>ihr</td><td>könnt</td><td>wollt</td><td>mögt</td></tr>
<tr><td>sie/Sie</td><td>können</td><td>wollen</td><td>mögen</td></tr></table></div>
<p class="tip">ich and er/sie/es have the same form and no ending: ich kann, er kann. Beware: <b>will</b> means “want”, not “will”!</p>
<!--split-->
<h4>gern / mögen</h4>
<p><b>verb + gern</b> = to like doing: <i>Ich spiele <b>gern</b> Fußball. Ich lese <b>nicht gern</b>.</i><br><b>mögen + noun</b> = to like something: <i>Ich <b>mag</b> Jazz.</i> Comparison: lieber (prefer), am liebsten (most of all).</p>
<h4>Stem-changing verbs (du and er/sie/es only)</h4>
<div class="tw"><table><tr><th>Change</th><th>Verb</th><th>du</th><th>er/sie/es</th></tr>
<tr><td>a → ä</td><td>fahren</td><td>fährst</td><td>fährt</td></tr>
<tr><td>e → i</td><td>sprechen</td><td>sprichst</td><td>spricht</td></tr>
<tr><td>e → ie</td><td>lesen</td><td>liest</td><td>liest</td></tr>
<tr><td>au → äu</td><td>laufen</td><td>läufst</td><td>läuft</td></tr></table></div>`
      },
      vocab: [
        ['die Freizeit', 'free time|leisure'], ['das Hobby, -s', 'hobby'], ['spielen', 'to play'], ['schwimmen', 'to swim'],
        ['lesen (liest)', 'to read'], ['fahren (fährt)', 'to drive|to ride|to go (by vehicle)'], ['laufen (läuft)', 'to run|to walk'],
        ['sprechen (spricht)', 'to speak'], ['tanzen', 'to dance'], ['kochen', 'to cook'], ['können (kann)', 'can|to be able to'],
        ['wollen (will)', 'to want'], ['mögen (mag)', 'to like'], ['gern', 'gladly|(to like doing)', 'Ich koche gern.'],
        ['das Buch, ¨-er', 'book'], ['der Film, -e', 'film|movie'], ['das Kino, -s', 'cinema|movie theater'],
        ['die Musik', 'music'], ['das Fahrrad, ¨-er', 'bicycle|bike'], ['zusammen', 'together'],
      ],
      sentences: [
        ['Was machst du gern in deiner Freizeit?', 'What do you like doing in your free time?|What do you like to do in your free time?'],
        ['Ich spiele gern Fußball.', 'I like playing football.|I like to play football.|I like playing soccer.'],
        ['Kannst du schwimmen?', 'Can you swim?'],
        ['Ich kann gut kochen.', 'I can cook well.|I am good at cooking.'],
        ['Wir wollen heute ins Kino gehen.|Heute wollen wir ins Kino gehen.', 'We want to go to the cinema today.|We want to go to the movies today.'],
        ['Sie liest gern Bücher.', 'She likes reading books.|She likes to read books.'],
        ['Er fährt jeden Tag Fahrrad.', 'He rides his bike every day.|He cycles every day.|He rides a bike every day.'],
        ['Magst du Musik?', 'Do you like music?'],
        ['Ich tanze nicht gern.', 'I do not like dancing.|I don\'t like dancing.|I don\'t like to dance.'],
        ['Sprichst du Englisch?', 'Do you speak English?'],
      ],
      drills: [
        ['Ich ___ gut schwimmen.', 'kann', ['kanne', 'könne'], 'können: ich kann (no ending).'],
        ['___ du Deutsch sprechen?', 'Kannst', ['Kann', 'Könnst'], 'du kannst.'],
        ['Er ___ ein Auto kaufen.', 'will', ['wollt', 'willt'], 'wollen: er will (no ending).'],
        ['Wir wollen heute Tennis ___.', 'spielen', ['spielt', 'gespielt'], 'With a modal, the main verb goes to the end in the infinitive.'],
        ['Sie ___ gern Romane.', 'liest', ['lest', 'lesst'], 'lesen: du liest, sie liest (e → ie).'],
        ['Du ___ sehr schnell.', 'fährst', ['fahrst', 'fahrt'], 'fahren: du fährst (a → ä).'],
        ['Er ___ drei Sprachen.', 'spricht', ['sprecht', 'sprichst'], 'sprechen: er spricht (e → i).'],
        ['Ich ___ Katzen.', 'mag', ['möge', 'mage'], 'mögen: ich mag.'],
        ['Ich koche ___.', 'gern', ['mag', 'möchte'], 'verb + gern = like doing something.'],
        ['Ihr ___ gut tanzen.', 'könnt', ['kannt', 'können'], 'ihr könnt.'],
      ],
      write: ['Was machst du gern in deiner Freizeit? Was kannst du gut? Was willst du lernen?', 'In meiner Freizeit lese ich gern und ich höre viel Musik. Am Wochenende fahre ich oft Fahrrad. Ich kann gut kochen, aber ich kann nicht gut tanzen. Ich spiele nicht gern Fußball. Dieses Jahr will ich Gitarre lernen. Und ich will natürlich besser Deutsch sprechen!'],
    },
    /* ---------------- A1.7 ---------------- */
    {
      title: 'In der Stadt', can: 'I can ask for and give directions and talk about getting around town.',
      grammar: {
        title: 'Dative prepositions and the imperative',
        html: `
<h4>Dative after aus, bei, mit, nach, seit, von, zu</h4>
<p>These prepositions are always followed by the <b>dative</b> case.</p>
<div class="tw"><table><tr><th></th><th>Masc.</th><th>Fem.</th><th>Neut.</th><th>Plural</th></tr>
<tr><th>Nominative</th><td>der / ein</td><td>die / eine</td><td>das / ein</td><td>die</td></tr>
<tr><th>Dative</th><td><mark>dem / einem</mark></td><td><mark>der / einer</mark></td><td><mark>dem / einem</mark></td><td><mark>den</mark> + -n</td></tr></table></div>
<p><i>Ich fahre <b>mit dem</b> Bus. Ich gehe <b>zur</b> Bank (zu + der). Sie kommt <b>vom</b> Arzt (von + dem). Wir gehen <b>zum</b> Bahnhof (zu + dem).</i></p>
<p class="tip">Places: <b>nach</b> + cities/countries without article (nach Berlin, nach Hause). <b>zu</b> + people, shops, buildings (zum Bahnhof, zu Anna). <b>in</b> + countries with article and areas (in die Schweiz, ins Zentrum).</p>
<!--split-->
<h4>Imperative</h4>
<div class="tw"><table><tr><th>Form</th><th>gehen</th><th>nehmen</th><th>sein</th></tr>
<tr><td>Sie</td><td><b>Gehen Sie</b> geradeaus!</td><td>Nehmen Sie den Bus!</td><td>Seien Sie vorsichtig!</td></tr>
<tr><td>du (du-form minus -st, no pronoun)</td><td><b>Geh</b> geradeaus!</td><td><b>Nimm</b> den Bus!</td><td><b>Sei</b> vorsichtig!</td></tr>
<tr><td>ihr</td><td><b>Geht</b> geradeaus!</td><td>Nehmt den Bus!</td><td>Seid vorsichtig!</td></tr></table></div>
<p>a → ä verbs lose the umlaut in the du-imperative: <i>du fährst → <b>Fahr</b>!</i> Separable verbs: <i>Steig an der Haltestelle <b>aus</b>!</i></p>
<h4>Directions</h4>
<p>geradeaus (straight on) · links (left) · rechts (right) · die erste Straße links · an der Ampel · gegenüber von (opposite)</p>`
      },
      vocab: [
        ['die Stadt, ¨-e', 'city|town'], ['der Bahnhof, ¨-e', 'train station|station'], ['die Haltestelle, -n', 'stop (bus, tram)'],
        ['der Bus, -se', 'bus'], ['die U-Bahn, -en', 'underground|subway'], ['die Straße, -n', 'street|road'], ['die Bank, -en', 'bank'],
        ['die Apotheke, -n', 'pharmacy|chemist'], ['das Rathaus, ¨-er', 'town hall'], ['die Ampel, -n', 'traffic light'],
        ['gehen', 'to go|to walk'], ['aussteigen (steigt aus)', 'to get off|to get out', 'Steigen Sie am Markt aus.'],
        ['umsteigen (steigt um)', 'to change (trains)|to transfer'], ['geradeaus', 'straight ahead|straight on'], ['links', 'left'],
        ['rechts', 'right'], ['weit', 'far', 'Ist das weit?'], ['nah', 'near|close'], ['die Fahrkarte, -n', 'ticket'],
      ],
      sentences: [
        ['Entschuldigung, wo ist der Bahnhof?', 'Excuse me, where is the train station?|Excuse me, where is the station?'],
        ['Gehen Sie geradeaus und dann links.', 'Go straight ahead and then left.|Go straight on and then left.'],
        ['Ist das weit?|Ist es weit?', 'Is that far?|Is it far?'],
        ['Ich fahre mit dem Bus zur Arbeit.', 'I go to work by bus.|I take the bus to work.'],
        ['Nimm die U-Bahn!', 'Take the underground!|Take the subway!'],
        ['Wir gehen zum Supermarkt.', 'We are going to the supermarket.|We go to the supermarket.'],
        ['Steigen Sie an der nächsten Haltestelle aus.', 'Get off at the next stop.'],
        ['Die Apotheke ist gegenüber von der Bank.|Die Apotheke ist gegenüber der Bank.', 'The pharmacy is opposite the bank.'],
        ['Wo kann ich eine Fahrkarte kaufen?', 'Where can I buy a ticket?'],
        ['Fahr nach Hause!', 'Go home!|Drive home!'],
      ],
      drills: [
        ['Ich fahre mit ___ Zug.', 'dem', ['der', 'den'], 'mit + dative; Zug is masculine → dem.'],
        ['Sie kommt aus ___ Schweiz.', 'der', ['die', 'dem'], 'aus + dative; Schweiz is feminine → der.'],
        ['Wir gehen ___ Bahnhof.', 'zum', ['zur', 'nach'], 'zu + dem = zum (Bahnhof is masculine).'],
        ['Ich gehe ___ Apotheke.', 'zur', ['zum', 'nach'], 'zu + der = zur (Apotheke is feminine).'],
        ['Er fliegt morgen ___ London.', 'nach', ['zu', 'in'], 'nach + city names.'],
        ['___ Sie bitte rechts!', 'Gehen', ['Geht', 'Geh'], 'Formal imperative: verb + Sie.'],
        ['___ den Bus, Tom!', 'Nimm', ['Nehm', 'Nimmst'], 'du-imperative of nehmen: nimm (e → i, no -st).'],
        ['___ nicht so schnell, Lisa!', 'Fahr', ['Fährst', 'Fähr'], 'a → ä verbs drop the umlaut in the imperative: fahr!'],
        ['Ich wohne bei ___ Eltern.', 'meinen', ['meine', 'meiner'], 'bei + dative plural → meinen.'],
        ['Sie kommt gerade von ___ Arbeit.', 'der', ['die', 'dem'], 'von + dative; Arbeit is feminine → der.'],
      ],
      write: ['Ein Freund besucht dich. Erklär ihm den Weg vom Bahnhof zu deiner Wohnung.', 'Hallo Max! Wenn du am Bahnhof ankommst, nimm die U-Bahn Linie 2 Richtung Zentrum. Fahr drei Stationen und steig am Rathaus aus. Geh dann geradeaus bis zur Ampel. An der Ampel geh links. Meine Wohnung ist in der Goethestraße 12, gegenüber von der Apotheke. Es ist nicht weit, nur fünf Minuten zu Fuß. Bis Samstag!'],
    },
    /* ---------------- A1.8 ---------------- */
    {
      title: 'Termine', can: 'I can make appointments, talk about obligations and use object pronouns.',
      grammar: {
        title: 'müssen, dürfen, sollen and accusative pronouns',
        html: `
<div class="tw"><table><tr><th></th><th>müssen (must, have to)</th><th>dürfen (may, be allowed)</th><th>sollen (should, be supposed to)</th></tr>
<tr><td>ich</td><td><b>muss</b></td><td><b>darf</b></td><td><b>soll</b></td></tr>
<tr><td>du</td><td><b>musst</b></td><td><b>darfst</b></td><td><b>sollst</b></td></tr>
<tr><td>er/sie/es</td><td><b>muss</b></td><td><b>darf</b></td><td><b>soll</b></td></tr>
<tr><td>wir</td><td>müssen</td><td>dürfen</td><td>sollen</td></tr>
<tr><td>ihr</td><td>müsst</td><td>dürft</td><td>sollt</td></tr>
<tr><td>sie/Sie</td><td>müssen</td><td>dürfen</td><td>sollen</td></tr></table></div>
<p class="tip">False friends: <b>nicht müssen</b> = don’t have to (<i>Du musst nicht kommen</i> = you needn’t come). <b>nicht dürfen</b> = mustn’t (<i>Hier darf man nicht rauchen</i> = smoking is not allowed).</p>
<p><b>sollen</b> expresses someone else’s instruction: <i>Der Arzt sagt, ich <b>soll</b> viel schlafen.</i></p>
<!--split-->
<h4>Accusative pronouns</h4>
<div class="tw"><table><tr><th>Nom.</th><td>ich</td><td>du</td><td>er</td><td>sie</td><td>es</td><td>wir</td><td>ihr</td><td>sie/Sie</td></tr>
<tr><th>Acc.</th><td><b>mich</b></td><td><b>dich</b></td><td><b>ihn</b></td><td>sie</td><td>es</td><td><b>uns</b></td><td><b>euch</b></td><td>sie/Sie</td></tr></table></div>
<p><i>Kannst du <b>mich</b> morgen anrufen? Der Termin? Ich habe <b>ihn</b> vergessen. Ich besuche <b>euch</b> am Sonntag.</i></p>
<p>Accusative prepositions: <b>für, ohne, gegen, um, durch</b>: <i>Das ist <b>für dich</b>. Ohne <b>ihn</b> gehe ich nicht.</i></p>
<h4>Dates and appointments</h4>
<p>Ordinal numbers: am <b>ersten</b>, zweiten, <b>dritten</b>, vierten… <b>siebten</b>, zwanzigsten. <i>Am 3. Mai (am dritten Mai) habe ich einen Termin.</i> Months: im Januar, im Februar … im Dezember.</p>`
      },
      vocab: [
        ['der Termin, -e', 'appointment'], ['der Arzt, ¨-e', 'doctor (male)'], ['die Ärztin, -nen', 'doctor (female)'],
        ['müssen (muss)', 'must|to have to'], ['dürfen (darf)', 'may|to be allowed to'], ['sollen (soll)', 'should|to be supposed to'],
        ['anrufen (ruft an)', 'to call|to phone', 'Ich rufe dich morgen an.'], ['besuchen', 'to visit'], ['vergessen (vergisst)', 'to forget'],
        ['warten (auf + Akk.)', 'to wait (for)', 'Ich warte auf dich.'], ['der Monat, -e', 'month'], ['das Jahr, -e', 'year'],
        ['der Geburtstag, -e', 'birthday'], ['morgen', 'tomorrow'], ['gestern', 'yesterday'], ['leider', 'unfortunately'],
        ['krank', 'ill|sick'], ['die Stunde, -n', 'hour|lesson'], ['frei', 'free|available', 'Ist der Platz frei?'],
      ],
      sentences: [
        ['Ich muss heute arbeiten.|Heute muss ich arbeiten.', 'I have to work today.|I must work today.'],
        ['Hast du am Freitag Zeit?', 'Do you have time on Friday?|Are you free on Friday?|Have you got time on Friday?'],
        ['Leider kann ich nicht kommen.|Ich kann leider nicht kommen.', 'Unfortunately I can\'t come.|Unfortunately I cannot come.'],
        ['Hier darf man nicht rauchen.|Man darf hier nicht rauchen.', 'You are not allowed to smoke here.|Smoking is not allowed here.|You mustn\'t smoke here.'],
        ['Ich habe einen Termin beim Arzt.', 'I have an appointment at the doctor\'s.|I have a doctor\'s appointment.'],
        ['Der Arzt sagt, ich soll im Bett bleiben.', 'The doctor says I should stay in bed.|The doctor says I am supposed to stay in bed.'],
        ['Kannst du mich morgen anrufen?', 'Can you call me tomorrow?|Can you phone me tomorrow?'],
        ['Du musst nicht kommen.', 'You do not have to come.|You don\'t have to come.|You needn\'t come.'],
        ['Mein Geburtstag ist am dritten Mai.', 'My birthday is on the third of May.|My birthday is on May third.|My birthday is on 3 May.'],
        ['Wir warten auf dich.', 'We are waiting for you.|We\'re waiting for you.'],
      ],
      drills: [
        ['Ich ___ morgen früh aufstehen.', 'muss', ['müsse', 'musst'], 'müssen: ich muss.'],
        ['Hier ___ man nicht parken.', 'darf', ['dürft', 'darfst'], 'dürfen: man/er darf.'],
        ['Du ___ nicht kommen, wenn du keine Zeit hast.', 'musst', ['darfst', 'sollst'], 'nicht müssen = not necessary.'],
        ['Kinder ___ keinen Alkohol trinken.', 'dürfen', ['müssen', 'sollen'], 'nicht dürfen = not allowed.'],
        ['Ich liebe ___. (du)', 'dich', ['dir', 'du'], 'Accusative of du = dich.'],
        ['Der Termin? Ich habe ___ vergessen.', 'ihn', ['er', 'ihm'], 'der Termin → accusative ihn.'],
        ['Das Geschenk ist für ___. (wir)', 'uns', ['wir', 'unser'], 'für + accusative; wir → uns.'],
        ['Kannst du ___ abholen? (ich)', 'mich', ['mir', 'ich'], 'abholen takes accusative: mich.'],
        ['Mein Geburtstag ist am ___ Juni. (3.)', 'dritten', ['dreiten', 'drei'], 'The ordinal of 3 is irregular: der dritte → am dritten.'],
        ['Ich warte ___ den Bus.', 'auf', ['für', 'an'], 'warten auf + accusative.'],
      ],
      write: ['Schreib eine kurze Nachricht: Du kannst einen Termin nicht wahrnehmen. Entschuldige dich, sag warum und schlag einen neuen Termin vor.', 'Liebe Frau Klein,\nleider kann ich am Dienstag nicht zum Termin kommen. Ich bin krank und muss im Bett bleiben. Haben Sie vielleicht am Freitag um 10 Uhr Zeit? Oder am Montag nächste Woche? Bitte rufen Sie mich an.\nVielen Dank und viele Grüße\nJames Miller'],
    },
  ],
  exam: {
    reading: {
      title: 'E-Mail von Julia',
      text: `Hallo Sara,

wie geht es dir? Ich wohne jetzt in Freiburg! Meine Wohnung ist klein, aber sehr schön. Sie hat zwei Zimmer, eine Küche und einen Balkon. Leider gibt es keinen Garten.

Ich arbeite in einer Bäckerei. Ich muss jeden Tag um vier Uhr aufstehen. Das ist sehr früh! Aber um zwölf Uhr habe ich frei. Am Nachmittag gehe ich oft schwimmen oder ich lese im Park.

Am Samstag möchte ich eine Party machen. Hast du Zeit? Du kannst mit dem Zug kommen, die Fahrt dauert nur zwei Stunden.

Liebe Grüße
Julia`,
      qs: [
        ['Was hat Julias Wohnung nicht?', 'einen Garten', ['einen Balkon', 'eine Küche', 'zwei Zimmer']],
        ['Wann steht Julia auf?', 'um vier Uhr', ['um zwölf Uhr', 'um zwei Uhr', 'um acht Uhr']],
        ['Was macht Julia am Nachmittag?', 'Sie schwimmt oder liest.', ['Sie arbeitet in der Bäckerei.', 'Sie fährt Zug.', 'Sie schläft.']],
        ['Warum schreibt Julia?', 'Sie lädt Sara zu einer Party ein.', ['Sie sucht eine Wohnung.', 'Sie ist krank.', 'Sie braucht einen Zug.']],
      ],
    },
    listening: {
      title: 'Im Café',
      text: 'Guten Tag. Ich möchte einen Tee mit Milch, bitte. Und ein Stück Apfelkuchen. Meine Freundin nimmt einen Kaffee, aber ohne Zucker. Was kostet das zusammen? Acht Euro zwanzig? Gut, hier sind zehn Euro. Stimmt so.',
      qs: [
        ['Was trinkt die Person?', 'Tee mit Milch', ['Kaffee ohne Zucker', 'Wasser', 'Kaffee mit Milch']],
        ['Was isst sie?', 'Apfelkuchen', ['ein Brötchen', 'Suppe', 'Käsebrot']],
        ['Wie viel kostet alles?', '8,20 Euro', ['10 Euro', '2,80 Euro', '18,20 Euro']],
      ],
    },
  },
});
