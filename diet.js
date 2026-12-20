'use strict';
/* March Shred — Diet tab: data + rendering. Numbers are home-cooking estimates, good enough to steer by. */

const DIET = {
  kcal: 1900,          // daily target (aim 1,800–2,000)
  kcalLow: 1700,       // below this on a training day → add a roti or a fruit
  proteinUntilWhey: 100,
  protein: 130,
  wheyFrom: '2027-01-01',
  officeFrom: '2027-01-04',
  waterTarget: 7,      // × 500 ml = 3.5 L
};

// kcal, protein (g) per unit
const FOOD = {
  coffee: { n: 'Coffee with milk, no sugar', k: 40, p: 2 },
  black: { n: 'Black coffee / green tea', k: 5, p: 0 },
  egg: { n: 'Whole egg', k: 70, p: 6 },
  white: { n: 'Egg white', k: 17, p: 3.6 },
  roti: { n: 'Roti (no ghee)', k: 90, p: 3 },
  bread: { n: 'Brown bread slice', k: 70, p: 3 },
  rice: { n: 'Rice, 1 katori', k: 200, p: 4 },
  dal: { n: 'Dal, 1 katori', k: 150, p: 8 },
  sabzi: { n: 'Sabzi, 1 katori', k: 110, p: 2 },
  dahi: { n: 'Dahi, 1 katori', k: 90, p: 5 },
  hung: { n: 'Hung curd / Greek yogurt 150 g', k: 130, p: 13 },
  paneer: { n: 'Paneer 100 g', k: 280, p: 19 },
  soya: { n: 'Soya chunks 30 g (dry)', k: 105, p: 15 },
  rajma: { n: 'Rajma / chole, 1 katori', k: 180, p: 8 },
  chilla: { n: 'Besan chilla', k: 100, p: 5 },
  chana: { n: 'Roasted chana 30 g', k: 110, p: 6 },
  sprouts: { n: 'Sprouts chaat, 1 cup', k: 110, p: 7 },
  fruit: { n: 'Fruit (apple / banana / orange)', k: 90, p: 1 },
  oats: { n: 'Oats 40 g', k: 150, p: 5 },
  milk: { n: 'Toned milk, 1 glass', k: 150, p: 8 },
  whey: { n: 'Whey, 1 scoop', k: 120, p: 24 },
  salad: { n: 'Salad', k: 30, p: 1 },
  oil: { n: 'Oil / ghee, 1 tsp', k: 45, p: 0 },
  gravy: { n: 'Onion-tomato gravy', k: 80, p: 1 },
  mchilla: { n: 'Moong dal chilla', k: 110, p: 7 },
  poha: { n: 'Poha, 1 plate', k: 250, p: 5 },
  khichdi: { n: 'Moong dal khichdi, 1 katori', k: 200, p: 7 },
  palak: { n: 'Palak paneer, 1 katori', k: 230, p: 14 },
  kchana: { n: 'Kala chana chaat, 1 katori', k: 160, p: 9 },
  makhana: { n: 'Roasted makhana 25 g', k: 90, p: 2 },
  chaas: { n: 'Chaas / buttermilk, 1 glass', k: 40, p: 2 },
  tofu: { n: 'Tofu 100 g', k: 120, p: 12 },
  // extras / slips
  sweet: { n: 'Mithai, 1 piece', k: 150, p: 2 },
  icecream: { n: 'Ice cream, 1 scoop', k: 150, p: 2 },
  coke: { n: 'Cold drink with sugar 300 ml', k: 130, p: 0 },
  redbull: { n: 'Red Bull (regular)', k: 110, p: 0 },
  zero: { n: 'Diet Coke / Zero / RB Sugarfree', k: 5, p: 0 },
  namkeen: { n: 'Namkeen / chips, small handful', k: 160, p: 3 },
  sugar: { n: 'Sugar, 1 tsp', k: 20, p: 0 },
};
const QUICK = ['egg', 'white', 'paneer', 'soya', 'dahi', 'hung', 'milk', 'whey', 'roti', 'rice', 'dal', 'fruit', 'chana', 'zero', 'sweet', 'icecream', 'coke', 'namkeen'];

const opt = (t, d, items, extra) => Object.assign({ t, d, items }, extra || {});
const WAKE = { id: 'wake', name: 'Wake up', opts: [
  opt('Coffee with milk, no sugar', 'Stevia/sucralose is fine if you need sweet', { coffee: 1 }),
  opt('Black coffee', 'Good before a fasted workout', { black: 1 }),
] };
const NIGHT = { id: 'night', name: 'Night (optional)', time: '10:00 pm', opts: [
  opt('Haldi / cinnamon milk', '1 glass toned milk, no sugar. Kills the late-night munchies', { milk: 1 }),
  opt('Protein "ice cream"', '1 scoop whey + 100 ml milk, whisk thick, freeze 1 hour. Replaces real ice cream', { whey: 1, milk: 0.4 }, { whey: true }),
  opt('Nothing, kitchen closed', '', {}),
] };

const MEALS = {
  home: [
    Object.assign({}, WAKE, { time: '8:00 am' }),
    { id: 'post', name: 'After gym', time: '11:00 am', note: 'Eat within an hour of training. Protein first.', opts: [
      opt('Egg bhurji + roti + fruit', '2 whole eggs + 3 whites, 1 tsp oil, onion-tomato', { egg: 2, white: 3, oil: 1, roti: 1, fruit: 1 }),
      opt('Veggie omelette + 2 brown bread', '2 eggs + 3 whites', { egg: 2, white: 3, oil: 1, bread: 2 }),
      opt('Paneer besan chilla', '2 chillas, 50 g paneer filling, 1 katori dahi', { chilla: 2, paneer: 0.5, dahi: 1 }),
      opt('Whey + 2 boiled eggs + banana', 'Shake right after the gym', { whey: 1, egg: 2, fruit: 1 }, { whey: true }),
      opt('Moong chilla with paneer', '2 moong dal chillas, 50 g paneer stuffing, green chutney', { mchilla: 2, paneer: 0.5 }),
      opt('Poha + eggs', '1 plate poha (less oil, add peas) + 2 boiled eggs + 2 whites', { poha: 1, egg: 2, white: 2 }),
      opt('Grilled paneer sandwich', '2 brown bread, 75 g paneer, onion, capsicum, chutney', { bread: 2, paneer: 0.75 }),
    ] },
    { id: 'lunch', name: 'Lunch', time: '2:00 pm', note: 'Roti OR rice, never both. No ghee on roti.', opts: [
      opt('Roti thali', '2 roti, dal, sabzi, dahi, salad', { roti: 2, dal: 1, sabzi: 1, dahi: 1, salad: 1 }),
      opt('Rice thali', '1 katori rice, dal, sabzi, dahi, salad', { rice: 1, dal: 1, sabzi: 1, dahi: 1, salad: 1 }),
      opt('Rajma / chole + rice', '1 katori each, dahi, salad', { rajma: 1, rice: 1, dahi: 1, salad: 1 }),
      opt('Palak paneer + roti', '1 katori palak paneer, 2 roti, ½ katori dal, salad', { palak: 1, roti: 2, dal: 0.5, salad: 1 }),
      opt('Moong dal khichdi + dahi', '1½ katori khichdi, dahi, salad. No ghee on top', { khichdi: 1.5, dahi: 1, salad: 1 }),
    ] },
    { id: 'snack', name: 'Evening snack', time: '5:30 pm', opts: [
      opt('2 boiled eggs + green tea', 'Salt, pepper, chaat masala', { egg: 2, black: 1 }),
      opt('Hung curd bowl', '150 g hung curd, cinnamon, ½ apple', { hung: 1, fruit: 0.5 }),
      opt('Sprouts chaat', 'Onion, tomato, lemon, chaat masala', { sprouts: 1 }),
      opt('Roasted chana + fruit', '', { chana: 1, fruit: 1 }),
      opt('Kala chana chaat', 'Boiled kala chana, onion, tomato, lemon', { kchana: 1 }),
      opt('Makhana + chaas + 2 whites', 'Roasted makhana, masala chaas, 2 boiled egg whites', { makhana: 1, chaas: 1, white: 2 }),
    ] },
    { id: 'dinner', name: 'Dinner', time: '8:30 pm', note: 'Biggest protein, smallest carbs. Done by 9.', opts: [
      opt('Soya chunk sabzi + roti', '40 g dry soya in gravy, 1 roti, dahi, salad', { soya: 1.33, gravy: 1, roti: 1, dahi: 1, salad: 1 }),
      opt('Paneer bhurji + roti', '100 g paneer, 1 tsp oil, 1 roti, sabzi, salad', { paneer: 1, oil: 1, roti: 1, sabzi: 1, salad: 1 }),
      opt('Egg curry + roti', '3 eggs in gravy, 1 roti, salad', { egg: 3, gravy: 1, roti: 1, salad: 1 }),
      opt('Dal-roti + egg white bhurji', '1 katori dal, 2 roti, 4 whites, salad', { dal: 1, roti: 2, white: 4, oil: 0.5, salad: 1 }),
      opt('Air-fryer paneer tikka', '100 g paneer + curd marinade, onion, capsicum, 1 roti, salad', { paneer: 1, dahi: 0.3, roti: 1, salad: 1 }),
      opt('Soya keema + roti', '40 g soya granules, onion-tomato masala, peas, 1 roti, dahi', { soya: 1.33, gravy: 1, roti: 1, dahi: 1 }),
      opt('Palak paneer + roti + dahi', '1 katori palak paneer, 1 roti, dahi, salad', { palak: 1, roti: 1, dahi: 1, salad: 1 }),
    ] },
    NIGHT,
  ],
  office: [
    Object.assign({}, WAKE, { time: '6:30 am' }),
    { id: 'post', name: 'Breakfast (after gym)', time: '8:30 am', note: 'Make it at the PG before office.', opts: [
      opt('Air-fryer omelette + bread', '2 eggs + 3 whites, onion, chilli in a small steel bowl. 160°C for 8–10 min', { egg: 2, white: 3, bread: 2 }),
      opt('Whey + 2 boiled eggs + banana', 'Fastest option. Air-fryer "boil" 6 eggs every 2 days (see recipes)', { whey: 1, egg: 2, fruit: 1 }, { whey: true }),
      opt('Overnight protein oats', 'Night before: 40 g oats + 1 scoop whey + 150 ml milk + ½ banana', { oats: 1, whey: 1, milk: 0.6, fruit: 0.5 }, { whey: true }),
      opt('Air-fryer egg muffins + bread', 'Batch-made: 3 egg muffins (veggies inside) + 1 brown bread', { egg: 3, bread: 1 }),
      opt('Paneer sandwich (pack it)', '2 brown bread, 75 g paneer, onion, chutney. Air-fry 5 min', { bread: 2, paneer: 0.75 }),
      opt('Greek yogurt protein bowl', '150 g Greek yogurt + ½ scoop whey + banana + cinnamon', { hung: 1, whey: 0.5, fruit: 1 }, { whey: true }),
    ] },
    { id: 'lunch', name: 'Office lunch', time: '1:30 pm', note: 'Half plate sabzi/salad, quarter protein, quarter roti/rice.', opts: [
      opt('Canteen thali: roti', '2 roti, dal, sabzi, dahi/raita, salad', { roti: 2, dal: 1, sabzi: 1, dahi: 1, salad: 1 }),
      opt('Canteen thali: rice', '1 katori rice, dal, sabzi, dahi, salad', { rice: 1, dal: 1, sabzi: 1, dahi: 1, salad: 1 }),
      opt('Paneer / chole day', 'Pick the paneer/chole, leave extra gravy. 2 roti, dahi, salad', { paneer: 0.7, gravy: 1, roti: 2, dahi: 1, salad: 1 }),
      opt('Rajma-chawal day', '1 katori rajma, 1 katori rice, raita, salad. No second helping', { rajma: 1, rice: 1, dahi: 1, salad: 1 }),
      opt('Egg curry day', '2 eggs from the curry, 2 roti, salad, raita', { egg: 2, gravy: 1, roti: 2, dahi: 1, salad: 1 }),
    ] },
    { id: 'snack', name: 'Office snack', time: '5:00 pm', note: 'Carry it. The office vending machine is the enemy.', opts: [
      opt('Roasted chana + black coffee', '', { chana: 1, black: 1 }),
      opt('2 boiled eggs', 'Air-fryer boiled, carried from the PG', { egg: 2 }),
      opt('Greek yogurt cup + fruit', '', { hung: 0.67, fruit: 1 }),
      opt('Whey shake', 'Shaker + 1 scoop in office drawer', { whey: 1 }, { whey: true }),
      opt('Makhana + chaas', 'Roasted makhana pack + masala chaas from the canteen', { makhana: 1, chaas: 1 }),
      opt('Sprouts / chana chaat box', 'Packed from the PG, or a ready sprouts pack', { sprouts: 1 }),
    ] },
    { id: 'dinner', name: 'Dinner at PG', time: '8:30 pm', opts: [
      opt('Air-fryer paneer tikka', '100 g paneer + curd marinade, salad, 1 roti', { paneer: 1, dahi: 0.3, roti: 1, salad: 1 }),
      opt('Air-fryer soya tikka', '40 g soya, curd + tikka masala, salad, 1 roti', { soya: 1.33, dahi: 0.5, oil: 0.5, roti: 1, salad: 1 }),
      opt('Air-fryer egg bhurji + 2 bread', '3 eggs + 3 whites in a steel bowl, 160°C 10 min, stir at 5. Salad', { egg: 3, white: 3, bread: 2, salad: 1 }),
      opt('PG food / ordered', 'Dal + 2 roti + sabzi + 2 boiled eggs. No naan, no butter', { dal: 1, roti: 2, sabzi: 1, egg: 2 }),
      opt('No-cook soya masala bowl', '40 g soya soaked in water since morning, squeezed, tossed with curd + masala + onion, 2 bread', { soya: 1.33, dahi: 0.5, bread: 2, salad: 1 }),
      opt('Air-fryer tofu tikka', '150 g tofu, curd + peri-peri, 180°C 12 min, salad, 1 roti', { tofu: 1.5, dahi: 0.3, roti: 1, salad: 1 }),
      opt('Peri-peri egg + paneer bowl', '2 boiled eggs + 50 g air-fried paneer + big salad + 1 roti', { egg: 2, paneer: 0.5, salad: 1, roti: 1 }),
    ] },
    NIGHT,
  ],
};

const WINS = [
  ['nosugar', 'No sugar in coffee / tea'],
  ['nodrink', 'No sugary cold drink or regular Red Bull'],
  ['nosweet', 'No sweets / ice cream (unless it\'s treat day)'],
  ['closed', 'Kitchen closed after dinner'],
];

const DIET_GUIDE = [
  ['How this diet works', `<p>You burn about <b>2,500–2,600 kcal</b> a day. Eating about <b>1,900</b> leaves a deficit of roughly 600–700, which works out to about <b>0.6–0.9 kg of fat a week</b>.</p>
    <p><b>Protein is the number that matters most.</b> It keeps your muscle while the fat comes off (that's how skinny-fat turns into fit), and it keeps you full. Target: <b>100 g a day</b> until whey starts, <b>130 g</b> after.</p>
    <p>You don't need to count perfectly. Pick one option for each meal, tap extras when you slip, and watch the two bars. The numbers are home-cooking estimates.</p>`],
  ['Talk to Mummy (home cooking)', `<ul class="plain"><li>1 tsp oil per person per dish. Less tadka in dal.</li><li>No ghee or butter on your rotis.</li><li>Keep a katori of dahi for you at every meal.</li><li>Paneer or soya chunks for you 3–4 dinners a week.</li><li>Salad on the table every meal (cucumber, onion, tomato, lemon).</li><li>Keep 6 boiled eggs in the fridge.</li><li><b>Sweet boxes out of sight</b>, inside a cupboard. That's half the battle.</li></ul>`],
  ['Office canteen: the plate rule', `<ul class="plain"><li><b>Half plate</b> sabzi + salad.</li><li><b>Quarter plate</b> protein: dal, paneer, chole, rajma, dahi/raita, eggs.</li><li><b>Quarter plate</b> carbs: 2 roti <b>or</b> 1 katori rice.</li><li>Skip: puri, bhature, pakode, fried rice, the sweet dish, papad with oil.</li><li>Gravy dish? Take the pieces, leave the oil and gravy pool.</li></ul>`],
  ['PG air-fryer recipes (no microwave, no stove)', `<p><b>Paneer tikka</b>: cube 100 g paneer, mix with 2 tbsp curd, tikka masala, chilli, salt. Air-fry at 180°C for 12 min, shake halfway. Add onion and capsicum chunks.</p>
    <p><b>Soya tikka</b>: soak 40 g soya chunks in water in the morning (or 20 min in kettle-hot water), squeeze out the water, coat in curd + tikka masala + a few drops of oil. 190°C for 10 min.</p>
    <p><b>Air-fryer omelette / bhurji</b>: whisk 2 eggs + 3 whites with onion, chilli, salt in a small greased steel bowl. 160°C for 8–10 min. For bhurji, stir with a fork at 5 min.</p>
    <p><b>Air-fryer "boiled" eggs</b>: put whole eggs straight in the basket, 130°C for 15 min, then into cold water. Make 6 at a time, they keep 3 days in the fridge.</p>
    <p><b>Egg muffins</b>: whisk 4 eggs with veggies, pour into silicone cups, air-fry at 160°C for 10–12 min. Makes 2 days of snacks.</p>
    <p><b>Overnight oats</b>: 40 g oats + 1 scoop whey + 150 ml milk + ½ banana in a jar, fridge overnight.</p>`],
  ['PG weekly shopping list', `<ul class="plain"><li>Eggs: 30-egg tray</li><li>Paneer 200 g × 2–3 (or tofu)</li><li>Soya chunks (a 1 kg pack lasts a month)</li><li>Curd or Greek yogurt cups</li><li>Roasted chana 500 g</li><li>Brown/multigrain bread, oats</li><li>Bananas, apples, oranges</li><li>Cucumber, onion, tomato, lemon, capsicum</li><li>Tikka masala, chaat masala, peri-peri, black salt</li><li>Whey (from Jan), shaker, silicone muffin cups, a small steel bowl that fits the air fryer</li><li>Electric kettle (optional, for quick soya soaking and green tea)</li><li>Diet Coke / Coke Zero for cravings</li></ul>`],
  ['Eating out / Swiggy swaps', `<p><b>Order:</b> paneer tikka (dry), tandoori roti, dal tadka (not makhani), egg bhurji, grilled sandwich (no mayo), steamed momos (6), Subway 6" paneer/egg with no sauces except mint, salads and bowls.</p>
    <p><b>Avoid:</b> butter naan, paneer butter masala, biryani, pizza, chhole bhature, rolls dripping with mayo, shakes.</p>
    <p>One meal out a week is fine. Just stick to the swaps.</p>`],
  ['Cravings: sweets, cold drinks, late night', `<ul class="plain"><li><b>Cold drink / Red Bull</b> → Diet Coke, Coke Zero or Red Bull Sugarfree. Max 2 a day, no caffeine after 4 pm (it ruins your sleep).</li><li><b>Ice cream</b> → protein "ice cream" (night option) or one real scoop on treat day.</li><li><b>Sweets from the box</b> → out of sight. If you're craving, have 2 dates or a fruit after lunch.</li><li><b>Late-night munching</b> → brush your teeth right after dinner. Kitchen closed. If you're truly hungry: milk or hung curd.</li><li>Craving hits most when you sleep late. Sleep is part of the diet.</li></ul>`],
  ['Weekly treat meal', `<p>Once a week (Sunday lunch, say), eat a normal plate of whatever you want plus 1 dessert. It's <b>one meal, not a day</b>. Log it with the extras buttons and move on. The scale may jump 0.5–1 kg the next morning. That's water and salt, gone in 2 days.</p>`],
  ['Supplements', `<p><b>Whey protein (from January): yes.</b> 1–2 scoops a day. Buy from the brand's official website or brand store. Fakes are common in India, so pick one that's lab-tested (look for "Trustified" or similar).</p>
    <p><b>Creatine monohydrate 3–5 g a day: optional.</b> It helps strength and makes muscles look fuller. Heads up: the scale goes up 1–2 kg of water in the first 2 weeks. That's not fat, so judge by your waist.</p>
    <p><b>Skip:</b> fat burners, "cutting" pills, detox teas. They don't work and some are unsafe.</p>`],
  ['Coffee, Red Bull & the cigarette', `<p>Coffee is great: black before the gym, with milk otherwise, never with sugar. Regular Red Bull is about 110 kcal of sugar per can, so go Sugarfree.</p>
    <p>1 cigarette a day won't stop the fat loss, but it does hurt your stamina for cardio. If you ever want to quit, the wedding is a good finish line. When you quit, appetite goes up for a couple of weeks. Lean on the hung curd and protein ice cream then.</p>`],
  ['Adjust every Sunday', `<p>Check <b>Progress</b> for your weekly rate:</p><ul class="plain"><li><b>0.5–1 kg/week</b>: change nothing.</li><li><b>Under 0.4 kg/week for 2 weeks</b>: drop 1 dinner roti (−90 kcal) and add 2,000 steps.</li><li><b>Over 1.1 kg/week</b>: add 1 roti or a fruit. Losing too fast eats muscle.</li><li>Waist going down but scale flat? You're on track. Keep going.</li></ul>`],
  ['Function & wedding week (5–15 Mar)', `<ul class="plain"><li>2 days before a big event: normal meals, less salt and junk, so you're less bloated in photos.</li><li>At functions: fill half the plate with paneer tikka, salad and dal first, then whatever you want in small portions. 1 dessert.</li><li>Drink a glass of water between plates.</li><li>Dance. It's cardio.</li></ul>`],
];

// ---------- logic ----------
const dietMode = d => (S.food[d] && S.food[d].mode) || (d >= DIET.officeFrom ? 'office' : 'home');
const proteinTarget = d => d >= DIET.wheyFrom ? DIET.protein : DIET.proteinUntilWhey;
function food(d) { return S.food[d] || (S.food[d] = { meals: {}, extras: [], water: 0, wins: {} }); }
function sumItems(items) {
  let k = 0, p = 0;
  for (const [id, q] of Object.entries(items)) { k += FOOD[id].k * q; p += FOOD[id].p * q; }
  return { k: Math.round(k), p: Math.round(p) };
}
function dietTotals(d) {
  const F = S.food[d] || { meals: {}, extras: [] }, meals = MEALS[dietMode(d)];
  let k = 0, p = 0;
  meals.forEach(m => { const i = F.meals[m.id]; if (i !== undefined && m.opts[i]) { const s = sumItems(m.opts[i].items); k += s.k; p += s.p; } });
  (F.extras || []).forEach(id => { if (FOOD[id]) { k += FOOD[id].k; p += FOOD[id].p; } });
  return { k, p };
}

// Daily rotation: a different suggested dish per meal every day (whey dishes only once whey starts).
const ROTATE = ['post', 'lunch', 'snack', 'dinner'];
function todaysPick(d, m) {
  const k = ROTATE.indexOf(m.id); if (k < 0) return -1;
  const wheyOn = d >= DIET.wheyFrom;
  const ok = m.opts.map((o, i) => i).filter(i => wheyOn || !m.opts[i].whey);
  const n = Math.max(0, between(PLAN.start, d));
  return ok[(n + k * 2) % ok.length];
}
function menuText(d) {
  const mode = dietMode(d);
  return `Today's menu (${fmt(d)}):\n` + MEALS[mode].filter(m => ROTATE.includes(m.id))
    .map(m => { const o = m.opts[todaysPick(d, m)]; return `• ${m.name}: ${o.t}${o.d ? ` (${o.d})` : ''}`; }).join('\n');
}

// ---------- render ----------
function renderDiet() {
  const d = today(), F = S.food[d] || { meals: {}, extras: [], water: 0, wins: {} }, mode = dietMode(d);
  const tot = dietTotals(d), pt = proteinTarget(d), wheyOn = d >= DIET.wheyFrom;
  const pp = Math.min(100, tot.p / pt * 100), kp = Math.min(100, tot.k / DIET.kcal * 100);
  const kLeft = DIET.kcal - tot.k;
  let h = `<div class="top"><div><div class="eyebrow">${fmt(d)}${wheyOn ? '' : ' · whey starts 1 Jan'}</div><h1>Diet</h1><div class="sub">~${DIET.kcal.toLocaleString('en-IN')} kcal · ${pt} g protein · no sugar</div></div></div>`;
  h += `<div class="seg"><button class="${mode === 'home' ? 'on' : ''}" data-act="d-mode" data-m="home">🏠 Home</button><button class="${mode === 'office' ? 'on' : ''}" data-act="d-mode" data-m="office">💼 Office + PG</button></div>`;

  h += `<div class="card"><div class="row between"><b>Protein</b><span><b>${tot.p}</b> / ${pt} g</span></div><div class="bar"><i style="width:${pp}%;background:${tot.p >= pt ? 'var(--good)' : 'var(--accent)'}"></i></div>
    <div class="row between" style="margin-top:12px"><b>Calories</b><span><b>${tot.k.toLocaleString('en-IN')}</b> / ${DIET.kcal.toLocaleString('en-IN')}</span></div><div class="bar"><i style="width:${kp}%;background:${tot.k > DIET.kcal + 100 ? 'var(--bad)' : 'var(--warn)'}"></i></div>
    <div class="small muted" style="margin-top:8px">${tot.k === 0 ? 'Tap what you eat below. Bars fill as you go.' : kLeft > 0 ? `${kLeft} kcal left today.` : `${-kLeft} kcal over. No stress, just be tighter tomorrow.`}${tot.p < pt && tot.k > 1200 ? ` Need ${pt - tot.p} g more protein: eggs, hung curd or whey.` : ''}</div>
    <div class="row between" style="margin-top:14px"><b>Water</b><span class="small muted">${((F.water || 0) * 0.5).toFixed(1)} / ${DIET.waterTarget * 0.5} L</span></div>
    <div class="rounds water">${Array.from({ length: DIET.waterTarget }, (_, i) => `<button class="round ${i < (F.water || 0) ? 'done' : ''}" data-act="d-water" data-n="${i + 1}">💧</button>`).join('')}</div></div>`;

  h += `<div class="section-title">Today's menu ★</div><div class="card">${MEALS[mode].filter(m => ROTATE.includes(m.id)).map(m => {
    const i = todaysPick(d, m), o = m.opts[i], done = F.meals[m.id] !== undefined;
    return `<div class="list-ex"><div><div class="rp">${esc(m.time)} · ${esc(m.name)}</div><div class="nm">${esc(o.t)}</div></div>${done ? `<span class="chip" style="background:var(--good-soft);color:var(--good)">✓ eaten</span>` : `<button class="chip" data-act="d-meal" data-m="${m.id}" data-i="${i}">Ate it</button>`}</div>`;
  }).join('')}
    <div class="row" style="margin-top:10px"><button class="btn ghost" data-act="d-share">${mode === 'home' ? 'Send to Mummy' : 'Share menu'}</button><span class="small muted">A new menu every day. Swap any meal below.</span></div></div>`;

  MEALS[mode].forEach(m => {
    const sel = F.meals[m.id], pick = todaysPick(d, m);
    h += `<div class="section-title">${esc(m.time)} · ${esc(m.name)}</div><div class="card meal">${m.note ? `<div class="small muted" style="margin:-2px 0 6px">${esc(m.note)}</div>` : ''}`;
    m.opts.forEach((o, i) => {
      const s = sumItems(o.items), on = sel === i, soon = o.whey && !wheyOn;
      h += `<button class="opt ${on ? 'on' : ''}" data-act="d-meal" data-m="${m.id}" data-i="${i}"><span class="tick">${I.check}</span>
        <span class="otx"><b>${esc(o.t)}${i === pick ? ' <em class="pick">★ today</em>' : ''}${soon ? ' <em>from Jan</em>' : ''}</b>${o.d ? `<span>${esc(o.d)}</span>` : ''}</span>
        <span class="onum">${s.p} g<small>${s.k} kcal</small></span></button>`;
    });
    h += '</div>';
  });

  h += `<div class="section-title">Extras & slips</div><div class="card"><div class="small muted" style="margin-bottom:10px">Ate something off-plan? Tap it. Honest logging beats perfect eating.</div>
    <div class="chips">${QUICK.map(id => `<button class="chip ${['sweet', 'icecream', 'coke', 'namkeen'].includes(id) ? 'slip' : ''}" data-act="d-add" data-f="${id}">+ ${esc(FOOD[id].n)}</button>`).join('')}</div>
    ${(F.extras || []).length ? `<div style="margin-top:12px">${F.extras.map((id, i) => `<div class="log-row"><span>${esc(FOOD[id].n)}</span><span class="muted">${FOOD[id].p} g · ${FOOD[id].k} kcal <button class="x" data-act="d-del" data-i="${i}" aria-label="Remove">✕</button></span></div>`).join('')}</div>` : ''}</div>`;

  const wins = F.wins || {}, auto = [[tot.p >= pt, `Protein ${pt} g`], [(F.water || 0) >= DIET.waterTarget, 'Water 3.5 L']];
  const score = WINS.filter(([k]) => wins[k]).length + auto.filter(a => a[0]).length;
  h += `<div class="section-title">Daily wins · ${score}/6</div><div class="card">${WINS.map(([k, t]) => `<div class="check ${wins[k] ? 'done' : ''}"><button class="tick" data-act="d-win" data-k="${k}">${I.check}</button><div class="lbl"><b>${esc(t)}</b></div></div>`).join('')}
    ${auto.map(([ok, t]) => `<div class="check ${ok ? 'done' : ''}"><span class="tick">${I.check}</span><div class="lbl"><b>${t}</b><span>fills in automatically</span></div></div>`).join('')}</div>`;

  h += `<div class="section-title">Diet guide</div>` + DIET_GUIDE.map(([t, b], i) => `<details class="g" ${i === 0 ? 'open' : ''}><summary>${t}</summary><div class="body">${b}</div></details>`).join('');
  h += `<div class="small muted" style="margin:14px 4px">This is a general fat-loss plan, not medical advice. If you have a health condition, check with a doctor first.</div>`;
  $('#diet').innerHTML = h;
}

function dietAct(a) {
  const d = today(), F = food(d), act = a.dataset.act;
  if (act === 'd-share') {
    const text = menuText(d);
    if (navigator.share) navigator.share({ text }).catch(() => { });
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Menu copied'));
    return;
  }
  if (act === 'd-mode') { F.mode = a.dataset.m; F.meals = {}; }
  else if (act === 'd-meal') { const m = a.dataset.m, i = +a.dataset.i; if (F.meals[m] === i) delete F.meals[m]; else F.meals[m] = i; }
  else if (act === 'd-add') { F.extras.push(a.dataset.f); toast(`Added: ${FOOD[a.dataset.f].n}`); }
  else if (act === 'd-del') { F.extras.splice(+a.dataset.i, 1); }
  else if (act === 'd-water') { const n = +a.dataset.n; F.water = F.water === n ? n - 1 : n; }
  else if (act === 'd-win') { F.wins = F.wins || {}; F.wins[a.dataset.k] = !F.wins[a.dataset.k]; }
  save(); render();
}
