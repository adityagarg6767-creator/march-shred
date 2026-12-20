// March Shred — program data. Edit here to change the plan.
const PLAN = {
  week1Mon: '2026-12-21',   // Monday of week 1 (used for week numbers)
  start: '2026-12-22',      // Day 1
  functions: '2027-03-05',  // wedding functions begin → pump mode
  wedding: '2027-03-10',
  end: '2027-03-15',
};

// Phases by week number. sets.main = first (heavy) lift, sets.acc = everything else.
const PHASES = [
  { weeks: [1, 2], key: 're', name: 'Re-entry', color: '#12a150',
    sets: { main: 2, acc: 2 }, rir: 3, walk: 15, steps: 7000, rounds: 2, intervals: 0, steady: 20,
    note: 'Re-learn the movements. Light weights, stop with 3 good reps left. Soreness in week 1 is normal.' },
  { weeks: [3, 4], key: 'b1', name: 'Build', color: '#1f5eff',
    sets: { main: 3, acc: 3 }, rir: 2, walk: 20, steps: 8500, rounds: 3, intervals: 10, steady: 0,
    note: 'Office starts. Add weight whenever you hit the top of the rep range. Stop 2 reps before failure.' },
  { weeks: [5, 6], key: 'b2', name: 'Build', color: '#1f5eff',
    sets: { main: 3, acc: 3 }, rir: 2, walk: 20, steps: 10000, rounds: 3, intervals: 10, steady: 0,
    note: 'Same as last two weeks, more steps. Keep beating your logbook.' },
  { weeks: [7], key: 'dl', name: 'Recharge', color: '#8b5cf6',
    sets: { main: 2, acc: 2 }, rir: 3, walk: 20, steps: 10000, rounds: 2, intervals: 0, steady: 25,
    note: 'Lighter week: fewer sets, same weights. Your joints recover so the last push hits harder. Keep steps and diet strict.' },
  { weeks: [8], key: 's1', name: 'Shred', color: '#e0661b',
    sets: { main: 4, acc: 3 }, rir: '1–2', walk: 25, steps: 11000, rounds: 4, intervals: 12, steady: 0,
    note: 'Hardest block. 4 sets on the first lift, 1–2 reps from failure, more cardio.' },
  { weeks: [9, 10], key: 's2', name: 'Shred', color: '#e0661b',
    sets: { main: 4, acc: 3 }, rir: '1–2', walk: 30, steps: 12000, rounds: 4, intervals: 12, steady: 0,
    note: 'Final push. Hit every session, 12k steps, sleep 7+ hours. This is where the belly goes.' },
  { weeks: [11], key: 'pk', name: 'Peak', color: '#d4a017',
    sets: { main: 2, acc: 2 }, rir: '2–3', walk: 20, steps: 10000, rounds: 2, intervals: 0, steady: 20,
    note: 'Taper: fewer sets so you look full and fresh for the functions, not flat and tired.' },
  { weeks: [12, 13], key: 'fn', name: 'Functions', color: '#e5484d',
    sets: { main: 2, acc: 2 }, rir: 3, walk: 0, steps: 8000, rounds: 0, intervals: 0, steady: 0,
    note: 'Wedding mode. 15-min pump before events, dance a lot, enjoy.' },
];

const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

// type: weight | assist | bw | time.  inc = kg to add when you hit the top of the range.
const EX = {
  // ---------- Upper A ----------
  db_bench: { name: 'Flat Dumbbell Bench Press', type: 'weight', reps: '8–10', lo: 8, top: 10, rest: 120, inc: 2, unit: 'kg / dumbbell',
    cues: ['Squeeze shoulder blades together and down, feet flat on the floor', 'Lower to mid-chest, elbows about 45° from your body', 'Press up and slightly in. Don\'t bang the dumbbells together'],
    swap: 'Machine Chest Press', q: 'dumbbell bench press proper form' },
  cable_row: { name: 'Seated Cable Row', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 90, inc: 5,
    cues: ['Sit tall, knees slightly bent', 'Pull the handle to your belly button, elbows close to your body', 'Squeeze your shoulder blades for 1 sec. Don\'t rock backwards'],
    swap: 'Chest-supported Machine Row', q: 'seated cable row proper form' },
  db_shoulder_press: { name: 'Seated Dumbbell Shoulder Press', type: 'weight', reps: '8–10', lo: 8, top: 10, rest: 90, inc: 2, unit: 'kg / dumbbell',
    cues: ['Bench almost upright, back flat on the pad', 'Start with dumbbells at ear level, palms forward', 'Press straight up without arching your lower back'],
    swap: 'Machine Shoulder Press', q: 'seated dumbbell shoulder press proper form' },
  lat_pulldown: { name: 'Lat Pulldown', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 90, inc: 5,
    cues: ['Grip a little wider than your shoulders', 'Pull the bar to your upper chest, elbows driving down to your sides', 'Go up slowly and get a full stretch at the top'],
    swap: 'Assisted Pull-up', q: 'lat pulldown proper form' },
  db_lateral: { name: 'Dumbbell Lateral Raise', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 1, unit: 'kg / dumbbell',
    cues: ['Go light. You should feel this, not fight it', 'Raise out to the sides up to shoulder height, leading with your elbows', 'Take about 2 seconds to lower'],
    swap: 'Cable Lateral Raise', q: 'dumbbell lateral raise proper form' },
  pushdown: { name: 'Cable Triceps Pushdown', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 2.5,
    cues: ['Elbows pinned to your sides', 'Push down until your arms are straight, then squeeze', 'Only your forearms move'],
    swap: 'Rope or straight bar, either works', q: 'cable triceps pushdown proper form' },
  db_curl: { name: 'Dumbbell Biceps Curl', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 1, unit: 'kg / dumbbell',
    cues: ['Elbows stay by your sides', 'Curl up and turn your pinky up at the top', 'No swinging. Lower slowly'],
    swap: 'Cable Curl', q: 'dumbbell bicep curl proper form' },

  // ---------- Upper B ----------
  incline_db: { name: 'Incline Dumbbell Press', type: 'weight', reps: '8–10', lo: 8, top: 10, rest: 120, inc: 2, unit: 'kg / dumbbell',
    cues: ['Set the bench to about 30° (2nd–3rd notch)', 'Lower to your upper chest, elbows slightly tucked', 'Press up over your shoulders'],
    swap: 'Smith Machine Incline Press', q: 'incline dumbbell press proper form' },
  assisted_pullup: { name: 'Assisted Pull-up', type: 'assist', reps: '6–10', lo: 6, top: 10, rest: 120, inc: 5,
    cues: ['Knees on the pad, grip slightly wider than your shoulders', 'Pull your chest toward the bar, elbows down to your ribs', 'Hang all the way down on every rep'],
    note: 'Log the ASSIST weight. Less assist means you got stronger.',
    swap: 'Close-grip Lat Pulldown', q: 'assisted pull up machine proper form' },
  db_row: { name: 'One-Arm Dumbbell Row', type: 'weight', reps: '10–12 / side', lo: 10, top: 12, rest: 90, inc: 2,
    cues: ['One hand and one knee on the bench, back flat like a table', 'Pull the dumbbell to your hip, not your chest', 'Stretch at the bottom. Don\'t twist your torso'],
    swap: 'Seated Cable Row', q: 'one arm dumbbell row proper form' },
  pushups: { name: 'Push-ups', type: 'bw', reps: 'max, stop 1–2 short of failure', lo: 8, top: null, rest: 90,
    cues: ['Hands just outside your shoulders, body in one straight line', 'Lower your chest to about a fist above the floor', 'Squeeze your glutes so your hips don\'t sag'],
    swap: 'Knee push-ups once your form breaks', q: 'push up proper form beginners' },
  face_pull: { name: 'Cable Face Pull', type: 'weight', reps: '15–20', lo: 15, top: 20, rest: 45, inc: 2.5,
    cues: ['Rope at face height, thumbs pointing back at you', 'Pull the rope to your forehead and spread your hands apart', 'Go light. This fixes desk posture'],
    swap: 'Reverse Pec Deck', q: 'cable face pull proper form' },
  cable_lateral: { name: 'Cable Lateral Raise', type: 'weight', reps: '12–15 / side', lo: 12, top: 15, rest: 60, inc: 2.5,
    cues: ['Cable at the lowest setting, stand side-on to it', 'Raise to shoulder height, arm slightly bent', 'Lower slowly over 2 seconds'],
    swap: 'Dumbbell Lateral Raise', q: 'cable lateral raise proper form' },
  oh_triceps: { name: 'Overhead Cable Triceps Extension', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 2.5,
    cues: ['Face away from the cable, rope behind your head', 'Elbows point forward and stay still', 'Straighten fully and feel the stretch at the bottom'],
    swap: 'Dumbbell Overhead Extension', q: 'overhead cable tricep extension proper form' },
  hammer_curl: { name: 'Hammer Curl', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 1, unit: 'kg / dumbbell',
    cues: ['Palms face each other', 'Elbows stay at your sides', 'Control the way down'],
    swap: 'Rope Cable Curl', q: 'hammer curl proper form' },

  // ---------- Lower A ----------
  squat: { name: 'Barbell Back Squat', type: 'weight', reps: '6–8', lo: 6, top: 8, rest: 150, inc: 5, unit: 'kg total',
    cues: ['Bar on your upper back. Take a big breath and brace your belly', 'Sit down between your heels, knees following your toes', 'Go as low as you can with a flat back, then drive up through mid-foot'],
    swap: 'Smith Machine Squat or Hack Squat', q: 'barbell back squat proper form beginner', p1: 'goblet_squat' },
  goblet_squat: { name: 'Goblet Squat', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 120, inc: 2,
    cues: ['Hold one dumbbell at your chest, elbows pointing down', 'Sit down between your heels, chest up', 'Pause 1 sec at the bottom, then stand up strong'],
    swap: 'Leg Press', q: 'goblet squat proper form' },
  leg_press: { name: 'Leg Press', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 120, inc: 10,
    cues: ['Feet shoulder-width apart, middle of the platform', 'Lower until your knees are at about 90°, lower back stays on the pad', 'Push through your whole foot and don\'t lock your knees'],
    swap: 'Hack Squat', q: 'leg press proper form' },
  hip_thrust: { name: 'Barbell Hip Thrust', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 90, inc: 5, unit: 'kg total',
    cues: ['Upper back on the bench edge, bar on your hip crease (use a pad)', 'Tuck your chin and drive your hips up until your body is flat', 'Squeeze your glutes for 1 sec at the top'],
    swap: 'Smith Machine or Machine Hip Thrust', q: 'barbell hip thrust proper form' },
  lying_leg_curl: { name: 'Lying Leg Curl', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 75, inc: 2.5,
    cues: ['Pad just above your heels', 'Keep your hips pressed into the bench', 'Curl up, then lower slowly'],
    swap: 'Seated Leg Curl', q: 'lying leg curl proper form' },
  calf_raise: { name: 'Standing Calf Raise', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 45, inc: 5,
    cues: ['Pause 1 sec in the full stretch at the bottom', 'Rise all the way up onto your toes', 'No bouncing'],
    swap: 'Calf Press on the leg press machine', q: 'standing calf raise proper form' },
  plank: { name: 'Plank', type: 'time', reps: '30–45 s', lo: 30, top: 45, rest: 45, inc: 5,
    cues: ['Elbows under your shoulders', 'Squeeze your glutes and pull your belly button in', 'Keep your body straight. Don\'t let your hips sag or pike up'],
    swap: 'Knee plank', q: 'plank proper form' },

  // ---------- Lower B ----------
  rdl: { name: 'Romanian Deadlift', type: 'weight', reps: '8–10', lo: 8, top: 10, rest: 150, inc: 5, unit: 'kg total',
    cues: ['Soft knees. Push your hips BACK, like closing a car door with your butt', 'The bar slides down your thighs and your back stays flat', 'Stop at mid-shin or a big hamstring stretch, then squeeze your glutes to stand up'],
    swap: 'Dumbbell RDL', q: 'romanian deadlift proper form', p1: 'db_rdl' },
  db_rdl: { name: 'Dumbbell Romanian Deadlift', type: 'weight', reps: '10–12', lo: 10, top: 12, rest: 120, inc: 2, unit: 'kg / dumbbell',
    cues: ['Soft knees. Push your hips BACK', 'The dumbbells slide down your thighs and your back stays flat', 'Stop when you feel a big hamstring stretch, then squeeze your glutes to stand up'],
    swap: 'Back Extension', q: 'dumbbell romanian deadlift proper form' },
  bss: { name: 'Bulgarian Split Squat', type: 'weight', reps: '8–10 / leg', lo: 8, top: 10, rest: 90, inc: 2, unit: 'kg / dumbbell',
    cues: ['Back foot on the bench, front foot about 2 steps forward', 'Drop straight down, front knee over the middle of your foot', 'Start with bodyweight only (log 0 kg). Get your balance first'],
    swap: 'Reverse Lunges', q: 'bulgarian split squat proper form' },
  leg_ext: { name: 'Leg Extension', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 5,
    cues: ['Pad on your lower shins, knees lined up with the machine pivot', 'Straighten fully and squeeze your quads for 1 sec', 'Lower slowly'],
    swap: 'Goblet Squat', q: 'leg extension machine proper form' },
  seated_leg_curl: { name: 'Seated Leg Curl', type: 'weight', reps: '12–15', lo: 12, top: 15, rest: 60, inc: 5,
    cues: ['Lock the thigh pad down tight', 'Curl your heels under the seat', 'Lower slowly over 2 seconds'],
    swap: 'Lying Leg Curl', q: 'seated leg curl proper form' },
  seated_calf: { name: 'Seated Calf Raise', type: 'weight', reps: '15–20', lo: 15, top: 20, rest: 45, inc: 5,
    cues: ['Pad on your lower thighs', 'Pause in the deep stretch at the bottom', 'Squeeze hard at the top'],
    swap: 'Standing Calf Raise', q: 'seated calf raise proper form' },
  hanging_knee: { name: 'Hanging Knee Raise', type: 'bw', reps: '10–15', lo: 10, top: 15, rest: 45,
    cues: ['Hang from a bar (or use the captain\'s chair)', 'Bring your knees up to your chest and curl your pelvis up', 'No swinging. Go slow'],
    swap: 'Lying Leg Raise', q: 'hanging knee raise proper form' },

  // ---------- Conditioning ----------
  kb_swing: { name: 'Kettlebell Swing', type: 'bw', reps: '15', cues: ['Hinge at your hips. This is not a squat', 'Snap your hips forward to float the bell up to chest height', 'Your arms are just ropes'], swap: 'Dumbbell Swing', q: 'kettlebell swing proper form beginner' },
  farmer: { name: 'Farmer\'s Carry', type: 'bw', reps: '40 m', cues: ['Heavy dumbbells, stand tall', 'Short quick steps, shoulders back', 'Walk about 40 m, or 45 sec'], swap: 'Hold the dumbbells standing still', q: 'farmers carry proper form' },
  mountain: { name: 'Mountain Climbers', type: 'bw', reps: '30 s', cues: ['Hands under your shoulders, plank position', 'Drive your knees to your chest one at a time', 'Keep your hips low'], swap: 'High knees', q: 'mountain climbers proper form' },
  dead_bug: { name: 'Dead Bug', type: 'bw', reps: '10 / side', cues: ['Lower back pressed flat into the floor', 'Lower the opposite arm and leg slowly', 'Breathe out as you extend'], swap: 'Plank', q: 'dead bug exercise proper form' },
  side_plank: { name: 'Side Plank', type: 'bw', reps: '30 s / side', cues: ['Elbow under your shoulder', 'Lift your hips into a straight line', 'Works the "love handle" area (but won\'t burn fat there by itself)'], swap: 'Knee side plank', q: 'side plank proper form' },
  treadmill: { name: 'Incline Treadmill Walk', type: 'time', reps: '', cues: ['Incline 8–12%, speed 4.8–5.5 km/h', 'Don\'t hold the rails. Swing your arms', 'Pace: you can talk but not sing'], swap: 'Cycle is fine too if your knees are sore', q: 'incline treadmill walking proper form' },
  pike_pushup: { name: 'Pike Push-up', type: 'bw', reps: '8–10', cues: ['Hips high, body in an upside-down V', 'Lower your head between your hands', 'Press back up. Hits the shoulders'], swap: 'Push-ups', q: 'pike push up proper form' },
  bw_squat: { name: 'Bodyweight Squat', type: 'bw', reps: '20', cues: ['Feet shoulder-width apart', 'Sit back and down, chest up', 'Stand tall and squeeze your glutes'], swap: 'Walking', q: 'bodyweight squat proper form' },
};

// Workouts. A block is either an exercise id or { ss: [id, id] } for a superset.
const WORKOUTS = {
  UA: { code: 'UA', name: 'Upper A', sub: 'Chest · Back · Shoulders · Arms', mins: 60,
    blocks: [{ ex: 'db_bench', main: true }, 'cable_row', 'db_shoulder_press', 'lat_pulldown', 'db_lateral', { ss: ['pushdown', 'db_curl'] }] },
  LA: { code: 'LA', name: 'Lower A', sub: 'Quads · Glutes · Core', mins: 60,
    blocks: [{ ex: 'squat', main: true }, 'leg_press', 'hip_thrust', 'lying_leg_curl', { ss: ['calf_raise', 'plank'] }] },
  CD: { code: 'CD', name: 'Conditioning', sub: 'Fat-burn circuit · Intervals · Core', mins: 55 },
  UB: { code: 'UB', name: 'Upper B', sub: 'Upper chest · Back width · Shoulders', mins: 60,
    blocks: [{ ex: 'incline_db', main: true }, 'assisted_pullup', 'db_row', 'pushups', { ss: ['face_pull', 'cable_lateral'] }, { ss: ['oh_triceps', 'hammer_curl'] }] },
  LB: { code: 'LB', name: 'Lower B', sub: 'Hamstrings · Glutes · Abs', mins: 60,
    blocks: [{ ex: 'rdl', main: true }, 'bss', { ss: ['leg_ext', 'seated_leg_curl'] }, { ss: ['seated_calf', 'hanging_knee'] }] },
  WALK: { code: 'W', name: 'Active Recovery', sub: 'Long walk + stretch (optional, but it helps)', mins: 50 },
  REST: { code: '–', name: 'Rest Day', sub: 'Recover. Still hit your steps.', mins: 0 },
  PUMP: { code: 'P', name: 'Function Pump', sub: '15 min, no equipment. Do it before getting ready', mins: 15 },
  PRE: { code: '', name: 'Starts Tomorrow', sub: 'Day 0: get ready', mins: 0 },
  DONE: { code: '', name: 'Plan Complete', sub: 'You did it.', mins: 0 },
};

const CIRCUIT = [
  { ex: 'goblet_squat', reps: '12' },
  { ex: 'pushups', reps: '8–12 (knees ok)' },
  { ex: 'db_row', reps: '12 / side' },
  { ex: 'kb_swing', reps: '15' },
  { ex: 'farmer', reps: '40 m' },
  { ex: 'mountain', reps: '30 s' },
];
const CORE = [{ ex: 'dead_bug', reps: '10 / side', sets: 2 }, { ex: 'side_plank', reps: '30 s / side', sets: 2 }];
const PUMP = [
  { ex: 'pushups', reps: 'max − 2', sets: 3 },
  { ex: 'pike_pushup', reps: '8–10', sets: 2 },
  { ex: 'bw_squat', reps: '20', sets: 2 },
  { ex: 'plank', reps: '40 s', sets: 2 },
];

const WARMUP = [
  '5 min brisk treadmill walk',
  '10 arm circles each way + 10 band pull-aparts (or light face pulls)',
  '10 bodyweight squats + 10 hip hinges',
  'First exercise: 2 warm-up sets, about 50% × 10 and then 75% × 5',
];
