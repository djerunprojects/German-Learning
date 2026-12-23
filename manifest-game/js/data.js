// All game content: goddesses, boons, weapons, upgrades, biomes, dialogue.
export const GODS = {
  zoktay: { name: 'Zoktay', title: 'Goddess of the Storm', col: '#45c4ff', acc: '#f4f08a', status: 'Volt',
    icon: 'M58 4 20 56h22l-8 40 46-56H56l10-36z',
    first: "Oh, you're the noise from downstairs! Love the entrance. Here, hold this lightning. No, by the other end.",
    lines: ["The Hush hates surprises. Fortunately, I am mostly surprises.", "Quick, before somebody sensible stops us.", "I was going to make a calm entrance. Then I didn't.", "They say it never strikes twice. Watch me take that personally.", "If your hair stands up, that means it's working."],
    send: "Go on, make a mess. I'll handle the thunder.", boss: "Big one ahead. Bigger things make better lightning rods." },
  sueda: { name: 'Sueda', title: 'Goddess of the Voice', col: '#2fe08c', acc: '#d8ffb0', status: 'Echo',
    icon: 'M14 40v20h16l22 18V22L30 40zM62 34q14 16 0 32l6 6q22-22 0-44zM76 20q28 30 0 60l7 6q36-36 0-72z',
    first: "I heard you from the very bottom. One small voice, perfectly in tune. Let me make it carry.",
    lines: ["Breathe from here. Now let the whole dark hear it.", "Silence is only a room waiting for you.", "Say it once with your heart. I will say it again for you.", "A true note never stops. It only travels.", "You are louder than you think, Yanki."],
    send: "I'll be listening. All the way up.", boss: "It wants you quiet. So sing." },
  mina: { name: 'Mina', title: 'Goddess of the Spotlight', col: '#ffd12e', acc: '#fff6c9', status: 'Starstruck',
    icon: 'M50 90 14 52C-4 30 22 4 42 20l8 8 8-8C78 4 104 30 86 52z',
    first: "There you are! Stand in the light. Perfect. Now nobody down here can look away.",
    lines: ["Chin up, shoulders back, absolute chaos.", "Smile. It confuses them terribly.", "Every monster is a fan who hasn't met you yet.", "Take the glitter. There is no undoing the glitter.", "You fight like you've got a front row. You do. It's me."],
    send: "Front row, remember? Don't keep me waiting.", boss: "Tough crowd. Win them over." },
  esin: { name: 'Esin', title: 'Goddess of Frost', col: '#ab82ff', acc: '#f1e6ff', status: 'Chill',
    icon: 'M46 4h8v18l12-9 5 7-17 13v10l9-5 2-21 9 1-2 15 16-9 4 7-16 9 14 6-3 8-20-8-9 5 9 5 20-8 3 8-14 6 16 9-4 7-16-9 2 15-9 1-2-21-9-5v10l17 13-5 7-12-9v18h-8V78l-12 9-5-7 17-13V57l-9 5-2 21-9-1 2-15-16 9-4-7 16-9-14-6 3-8 20 8 9-5-9-5-20 8-3-8 14-6-16-9 4-7 16 9-2-15 9-1 2 21 9 5V33L29 20l5-7 12 9z',
    first: "You're overheating. Slow down. Better: make everyone else slow down.",
    lines: ["Stillness is a step too. Most forget it.", "Every move I make, the room waits for.", "Cold hands, clean lines.", "Let them rush. Ice always wins the long count.", "Five, six, seven, freeze."],
    send: "Steady steps. I'll be counting.", boss: "Learn its steps. Then break its rhythm." },
  hilal: { name: 'Hilal', title: 'Goddess of the Crescent', col: '#e9ecff', acc: '#b9c4ff', status: 'Crescent',
    icon: 'M64 6A46 46 0 1 0 94 72 38 38 0 1 1 64 6zM78 26l4 10 11 1-8 7 2 11-9-6-10 6 3-11-8-7 11-1z',
    first: "The moon goes dark every month and nobody calls it beaten. Take this blade. Get up again.",
    lines: ["One clean cut. No second verse needed.", "They never watch the sky. Their mistake.", "Sharp words, sharper edges. I brought both.", "Find the gap in the beat. That's where you strike.", "Half in shadow is the best place to stand."],
    send: "Two doors. Trust the one that scares you.", boss: "All that size, and one weak point. There is always one." },
  lidya: { name: 'Lidya', title: 'Goddess of Flame', col: '#ff62b4', acc: '#ffd9ec', status: 'Burn',
    icon: 'M52 2c6 20 30 30 30 58a32 34 0 0 1-64 2c0-16 10-22 12-36 8 4 12 10 12 18C52 34 56 20 52 2zM50 54c-2 12-12 14-12 24a12 13 0 0 0 25 0c0-10-9-12-13-24z',
    first: "Cold down there, isn't it? Come closer. I'll send you back up with a little fire of your own.",
    lines: ["Curtain's up. Burn it down.", "Small flames count. That is how all of them start.", "Drama? Darling, this is restraint.", "They built a kingdom out of quiet. Quiet is very flammable.", "Warm heart, scorched floor."],
    send: "Now go set something on fire. Tastefully.", boss: "Oh, it thinks it's the headliner. Adorable." },
};
export const GOD_KEYS = Object.keys(GODS);
export const RAR = ['Common', 'Rare', 'Epic', 'Legendary'];
export const RARCOL = ['#d9d2c3', '#4cb4ff', '#c77dff', '#ff9d2e'];

// slot boons generated per goddess, plus passives. v = value per rarity.
const S = (god, slot, name, v, desc) => ({ id: god + '_' + slot, god, slot, name, v, desc });
const X = (god, id, name, v, desc) => ({ id, god, slot: null, name, v, desc });
export const BOONS = [
  S('zoktay','attack','Live Wire',[25,35,45,60],'Attacks deal +{v}% damage and arc lightning to nearby foes.'),
  S('zoktay','special','Power Surge',[30,42,55,75],'Specials deal +{v}% damage and arc lightning to nearby foes.'),
  S('zoktay','dash','Bolt Step',[22,32,42,60],'Dashing strikes foes near your path for {v} lightning damage.'),
  S('zoktay','cast','Storm Cell',[14,20,26,36],'Echo Bombs leave a storm that strikes for {v} damage, 6 times.'),
  S('zoktay','encore','Blackout',[60,80,105,140],'Encore: 14 lightning bolts hunt your foes for {v} damage each.'),
  X('zoktay','conduct','Conductor',[1,2,3,4],'Your lightning jumps to {v} more foes.'),
  X('zoktay','overcharge','Overcharge',[10,15,20,28],'Move {v}% faster.'),
  X('zoktay','stormstep','Static Charge',[35,50,70,100],'After a dash, your next strike deals +{v}% damage.'),
  S('sueda','attack','Refrain',[25,35,45,60],'Attacks deal +{v}% damage and repeat as an Echo.'),
  S('sueda','special','High Note',[30,42,55,75],'Specials deal +{v}% damage and repeat as an Echo.'),
  S('sueda','dash','Grace Note',[20,28,38,55],'Dashing releases a wave: {v} damage and a shove.'),
  S('sueda','cast','Call and Response',[35,50,65,90],'Echo Bombs burst twice more for {v}% of their damage.'),
  S('sueda','encore','Standing Ovation',[90,120,155,210],'Encore: three vast waves deal {v} damage each and erase bullets.'),
  X('sueda','pitch','Perfect Pitch',[30,45,60,85],'Strikes that land on the beat deal +{v}% damage.'),
  X('sueda','warmup','Warm-Up',[25,35,50,70],'Your Encore charges {v}% faster.'),
  X('sueda','longnote','Long Note',[40,60,80,110],'Echoes deal +{v}% damage.'),
  S('mina','attack','Showstopper',[25,35,45,60],'Attacks deal +{v}% damage and may leave foes Starstruck.'),
  S('mina','special','Blown Kiss',[35,48,60,80],'Specials deal +{v}% damage and may leave foes Starstruck.'),
  S('mina','dash','Paparazzi',[15,22,30,42],'Dashing flashes foes nearby: {v} damage, Starstruck.'),
  S('mina','cast','Centre Stage',[40,55,70,95],'Echo Bombs deal +{v}% damage and leave foes Starstruck.'),
  S('mina','encore','Fan Frenzy',[180,240,310,420],'Encore: all foes are Starstruck for 5s and take {v} damage.'),
  X('mina','idol','Idol',[25,35,45,60],'Gain +{v} maximum health.'),
  X('mina','glitter','Glitter Cloud',[8,12,16,22],'{v}% chance to dodge any hit.'),
  X('mina','fanclub','Fan Club',[20,30,40,55],'Starstruck foes take +{v}% damage.'),
  S('esin','attack','Cold Count',[25,35,45,60],'Attacks deal +{v}% damage and Chill. Eight stacks freeze.'),
  S('esin','special','Black Ice',[30,42,55,75],'Specials deal +{v}% damage and heavily Chill.'),
  S('esin','dash','Frost Glide',[12,18,24,34],'Dashing leaves ice: {v} damage and heavy Chill.'),
  S('esin','cast','Snow Globe',[30,42,55,75],'Echo Bombs deal +{v}% damage and freeze foes briefly.'),
  S('esin','encore','Absolute Zero',[150,200,260,350],'Encore: freeze every foe, then shatter them for {v} damage.'),
  X('esin','shatter','Shatter',[35,50,70,95],'Frozen foes take +{v}% damage.'),
  X('esin','glacier','Glacier Poise',[8,12,16,22],'Take {v}% less damage.'),
  X('esin','pirouette','Pirouette',[1,1,2,2],'Gain {v} more dash.'),
  S('hilal','attack','Half Moon',[12,16,20,28],'Attacks gain +{v}% critical chance. Crits loose a moon blade.'),
  S('hilal','special','Moonfall',[15,20,26,36],'Specials gain +{v}% critical chance. Crits loose a moon blade.'),
  S('hilal','dash','Crescent Step',[18,26,34,48],'Dashing throws a moon blade for {v} damage.'),
  S('hilal','cast','Tidal Pull',[30,42,55,75],'Echo Bombs deal +{v}% damage and drag foes to the centre.'),
  S('hilal','encore','Eclipse',[40,54,70,95],'Encore: 16 moon blades circle you for 6s, {v} damage a hit.'),
  X('hilal','edge','Fine Edge',[6,9,12,17],'+{v}% critical chance on everything.'),
  X('hilal','eclipse','Dark Side',[30,45,60,85],'Critical hits deal +{v}% more damage.'),
  X('hilal','moonlit','First Light',[50,70,95,130],'Your first strike on an unhurt foe deals +{v}% damage.'),
  S('lidya','attack','Hot Mic',[25,35,45,60],'Attacks deal +{v}% damage and Burn.'),
  S('lidya','special','Pyrotechnics',[30,42,55,75],'Specials deal +{v}% damage and Burn fiercely.'),
  S('lidya','dash','Scorched Exit',[14,20,28,40],'Dashing leaves flames that deal {v} damage and Burn.'),
  S('lidya','cast','Fireworks',[35,50,65,90],'Echo Bombs deal +{v}% damage in a wider blast, and Burn.'),
  S('lidya','encore','Grand Finale',[45,60,80,110],'Encore: a firestorm of 18 blasts for {v} damage each.'),
  X('lidya','wildfire','Wildfire',[40,55,75,100],'Burning foes explode on defeat for {v} damage.'),
  X('lidya','fury','Slow Burn',[30,42,55,75],'Below half health, deal +{v}% damage.'),
  X('lidya','phoenix','Ember Heart',[5,7,10,14],'Heal {v} after each cleared chamber.'),
];
const D = (id, gods, name, v, desc) => ({ id, god: gods[0], gods, slot: null, duo: true, name, v: [v,v,v,v], desc });
export const DUOS = [
  D('supercon',['zoktay','esin'],'Superconductor',2,'Your lightning also Chills foes by {v}.'),
  D('heartburn',['lidya','mina'],'Heartburn',60,'Starstruck foes catch fire and take Burn at once.'),
  D('lunarecho',['sueda','hilal'],'Lunar Echo',2,'Echoes always land as critical hits.'),
  D('plasma',['zoktay','lidya'],'Plasma',18,'Burning foes shed lightning for {v} damage.'),
  D('duet',['sueda','mina'],'Opening Act',50,'Enter every chamber with at least {v}% Encore.'),
  D('icemoon',['esin','hilal'],'Winter Moon',25,'+{v}% critical chance against Chilled foes.'),
];
export const SLOTN = { attack: 'Attack', special: 'Special', dash: 'Dash', cast: 'Echo Bomb', encore: 'Encore' };

export const WEAPONS = {
  glaive: { name: 'Crescendo', kind: 'Mic-stand glaive', desc: 'Wide sweeps and a full-circle whirl. Balanced and generous.',
    combo: [ {dur:.34,hit:.12,move:3.4,range:3.3,arc:1.15,dmg:22,dir:1}, {dur:.34,hit:.12,move:3.4,range:3.3,arc:1.15,dmg:24,dir:-1}, {dur:.5,hit:.2,move:6,range:3.8,arc:1.5,dmg:44,dir:1,heavy:1} ],
    special: {dur:.55,hit:.2,dmg:48,cd:.75} },
  sticks: { name: 'Double Time', kind: 'Twin drumsticks', desc: 'Lightning-fast rolls up close. Special throws a fan of five.',
    combo: [ {dur:.19,hit:.06,move:2.6,range:2.5,arc:.9,dmg:12,dir:1}, {dur:.19,hit:.06,move:2.6,range:2.5,arc:.9,dmg:12,dir:-1}, {dur:.19,hit:.06,move:2.6,range:2.5,arc:.9,dmg:13,dir:1}, {dur:.34,hit:.12,move:5,range:2.9,arc:1.2,dmg:30,dir:-1,heavy:1} ],
    special: {dur:.36,hit:.12,dmg:15,cd:.65} },
  vinyl: { name: 'B-Side', kind: 'Razor records', desc: 'Throw piercing discs from range. Special sets records in orbit.',
    combo: [ {dur:.32,hit:.1,move:-1,dmg:19,dir:1,disc:1}, {dur:.32,hit:.1,move:-1,dmg:19,dir:-1,disc:1}, {dur:.5,hit:.18,move:-3,dmg:36,dir:1,disc:2,heavy:1} ],
    special: {dur:.4,hit:.15,dmg:12,cd:3.2} },
};
export const UPGRADES = [
  { id:'hp', name:'Bigger Lungs', desc:'+15 maximum health', max:5, cost:[15,30,50,80,120] },
  { id:'dmg', name:'Louder', desc:'+8% damage', max:5, cost:[20,40,60,90,130] },
  { id:'life', name:'One More Song', desc:'Rise once more when you fall, at half health', max:3, cost:[40,100,200] },
  { id:'dash', name:'Quick Feet', desc:'+1 dash', max:1, cost:[80] },
  { id:'luck', name:'Favourite', desc:'+8% chance of rarer blessings', max:4, cost:[25,50,80,120] },
  { id:'gold', name:'Tip Jar', desc:'Start each run with 60 more coins', max:3, cost:[15,30,60] },
  { id:'ammo', name:'Spare Echo', desc:'+1 Echo Bomb', max:2, cost:[45,110] },
  { id:'reroll', name:'Take Two', desc:'+1 redraw of blessings each run', max:3, cost:[30,60,100] },
];
export const BIOMES = [
  { name:'The Drowned Cistern', sub:'Where sound goes to sleep', floor:'#2a5f66', floor2:'#1a424c', line:'#46ffe0', wall:'#225260', trim:'#3df0d2', fog:'#052029', sky:'#04161f', hemi:['#66d6e6','#0b2530'], sun:'#bff6ff', lamp:'#ffb45a', boss:'conductor' },
  { name:'The Lantern Bazaar', sub:'A thousand lights, not one voice', floor:'#8d5a4c', floor2:'#5e3547', line:'#ffb347', wall:'#7c3850', trim:'#ff9a3d', fog:'#1f0a22', sky:'#180619', hemi:['#ffc4b4','#35163f'], sun:'#ffe0b8', lamp:'#ff5f8f', boss:'gramophone' },
  { name:'The Rooftop Stage', sub:'So close to the sky, so quiet', floor:'#65659a', floor2:'#3f3f70', line:'#ff6ad5', wall:'#33337a', trim:'#8a7dff', fog:'#0b0a28', sky:'#090720', hemi:['#c4c4ff','#1f1a48'], sun:'#dfe4ff', lamp:'#ff6ad5', boss:'hush' },
  { name:'The Stage Door', sub:'', floor:'#6b3a3f', floor2:'#512b36', line:'#ffc46b', wall:'#4a1c42', trim:'#ffb84d', fog:'#140717', sky:'#0a0410', hemi:['#ffd0dc','#2c1030'], sun:'#ffe6cf', lamp:'#ffb45a' }, // the hub
];
export const BOSSN = { conductor:['The Drowned Conductor','Keeper of the Last Rest'], gramophone:['Madame Gramophone','She Who Plays Nothing'], hush:['Lord Hush','The Quiet at the End of Everything'] };
export const TIPS = ['Dash through attacks. You cannot be hurt mid-dash.','Red ground means move.','Echo Bombs recharge on their own. Spend them.','Blessings from two goddesses can unlock a duet.','Your Encore fills as you deal and take damage.','Applause is kept when you fall. Spend it at the dressing table.','Dash through an attack at the last moment for a perfect dodge.','Carry a blessing from all six for the Full Lineup bonus.'];
