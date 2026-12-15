/* TropGym — Gym programs, food plans and a workout log. Data stays in this browser (localStorage "tropgym.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgym.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  /* =====================================================================
     DATA
     ===================================================================== */
  // equipment: g = full gym, b = home barbell+rack+dumbbells, d = dumbbells+bench, w = bodyweight; "bar" needs a pull-up bar, "band" needs bands
  // flags: k = hard on knees, l = hard on lower back, s = hard on shoulders, r = hard on wrists
  const EX = [
    // squat pattern
    ["Back squat", "squat", "gb", "kl", "Bar on upper back, sit down between your heels, knees follow your toes."],
    ["Box squat", "squat", "gb", "", "Squat to a box at a depth that feels good, sit down softly and stand up."],
    ["Leg press", "squat", "g", "", "Feet shoulder-width, lower until your knees are near 90°, don't lock out hard."],
    ["Goblet squat", "squat", "gbd", "", "Hold one dumbbell at your chest, elbows inside your knees."],
    ["Hack squat (machine)", "squat", "g", "k", "Feet a bit forward on the platform, control the way down."],
    ["Bodyweight squat (slow)", "squat", "w", "", "3 seconds down, 1 second pause, stand up. Add a backpack for weight."],
    ["Box squat to a chair", "squat", "w", "", "Sit back to a chair, touch lightly, stand up without rocking."],
    // hinge
    ["Deadlift", "hinge", "gb", "l", "Bar over mid-foot, flat back, push the floor away."],
    ["Romanian deadlift", "hinge", "gbd", "l", "Soft knees, push your hips back until you feel your hamstrings, flat back."],
    ["Hip thrust", "hinge", "gbd", "", "Upper back on a bench, drive your hips up, squeeze your glutes at the top."],
    ["Back extension (45°)", "hinge", "g", "", "Round slightly over the pad, come up with your glutes, don't over-arch."],
    ["Single-leg Romanian deadlift", "hinge", "dw", "", "Hinge on one leg, hips square, touch the floor or a dumbbell to a low point."],
    ["Glute bridge", "hinge", "w", "", "Lie on your back, feet flat, push your hips up and hold 1 second."],
    // horizontal push
    ["Bench press", "hpush", "gb", "s", "Shoulder blades pulled back, bar to your lower chest, feet planted."],
    ["Dumbbell bench press", "hpush", "gbd", "", "Neutral grip (palms facing) is kinder on the shoulders."],
    ["Machine chest press", "hpush", "g", "", "Handles at mid-chest height, push without shrugging."],
    ["Incline dumbbell press", "ipush", "gbd", "", "Bench at 30°, lower to your upper chest."],
    ["Incline bench press", "ipush", "gb", "s", "Bench at 30°, bar to your upper chest."],
    ["Push-up", "hpush", "gbdw", "r", "Body in a straight line. Too hard? Hands on a table. Too easy? Feet on a chair."],
    ["Push-up on handles or fists", "hpush", "gbdw", "", "Same as a push-up but with straight wrists."],
    ["Incline push-up on fists (hands on a table)", "ipush", "w", "", "Easier angle, straight wrists; lower your chest to the table edge."],
    ["Floor press with backpack", "hpush", "w", "", "Lie on your back holding a loaded backpack, press up; elbows stop on the floor, easy on shoulders."],
    ["Decline push-up (feet up)", "ipush", "w", "r", "Feet on a chair, hits the upper chest."],
    // vertical push
    ["Overhead press", "vpush", "gb", "sl", "Squeeze glutes, press the bar up and slightly back over your head."],
    ["Seated dumbbell shoulder press", "vpush", "gbd", "s", "Back on the bench, press up without banging the dumbbells."],
    ["Landmine press", "vpush", "gb", "", "Press the end of a bar up and forward; very shoulder-friendly."],
    ["Pike push-up", "vpush", "w", "sr", "Hips high, lower your head between your hands."],
    ["Half-kneeling dumbbell press", "vpush", "d", "", "One knee down, press one dumbbell up at a slight angle."],
    // horizontal pull
    ["Barbell row", "hpull", "gb", "l", "Hinge forward, pull the bar to your belly, no swinging."],
    ["One-arm dumbbell row", "hpull", "gbd", "", "Hand and knee on a bench, pull the dumbbell to your hip."],
    ["Seated cable row", "hpull", "g", "", "Chest up, pull to your belly, let your shoulders stretch forward."],
    ["Chest-supported row", "hpull", "gbd", "", "Lie face-down on an incline bench and row; protects the lower back."],
    ["Inverted row (under a table or bar)", "hpull", "w", "", "Lie under a sturdy table or low bar and pull your chest up."],
    ["Band row", "hpull", "band", "", "Band around a door anchor, pull to your belly."],
    // vertical pull
    ["Pull-up", "vpull", "gbar", "", "Full hang to chin over bar. Can't do one yet? Do slow negatives: jump up, lower in 5 seconds."],
    ["Lat pulldown", "vpull", "g", "", "Pull to your upper chest, elbows down and in."],
    ["Assisted pull-up", "vpull", "g", "", "Machine or band assistance; reduce it over time."],
    ["Chin-up", "vpull", "gbar", "", "Palms facing you, also hits the biceps."],
    ["Band pulldown", "vpull", "band", "", "Band anchored high, pull down to your chest."],
    ["Prone W-raise (floor pulldown)", "vpull", "w", "", "Lie face-down, arms overhead, pull your elbows down to your sides and squeeze your back."],
    ["Dumbbell pullover", "vpull", "d", "s", "Lie across a bench, lower one dumbbell behind your head with slightly bent arms."],
    // single-leg
    ["Bulgarian split squat", "lunge", "gbdw", "k", "Back foot on a bench, go straight down."],
    ["Reverse lunge", "lunge", "gbdw", "", "Step back, front shin vertical; easier on the knees than forward lunges."],
    ["Walking lunge", "lunge", "gd", "k", "Long steps, torso upright."],
    ["Step-up (low box)", "lunge", "gbdw", "", "Push through the whole front foot, control the way down."],
    // isolation
    ["Leg extension", "quad", "g", "k", "Slow and controlled, pause at the top."],
    ["Spanish squat (band)", "quad", "band", "", "Band behind your knees, sit back: quad work that's gentle on the knee."],
    ["Wall sit", "quad", "dw", "", "Back on a wall, thighs parallel, hold for time (count seconds as reps)."],
    ["Leg curl", "ham", "g", "", "Hips down, curl and lower slowly."],
    ["Towel / slider leg curl", "ham", "dw", "", "Lie on your back, heels on a towel, lift hips and curl in."],
    ["Nordic curl (assisted)", "ham", "bw", "k", "Feet anchored, lower yourself slowly, push back up with your hands."],
    ["Cable kickback", "glute", "g", "", "Kick back and slightly out, squeeze the glute."],
    ["Frog pump", "glute", "w", "", "Soles together, knees out, short fast hip bridges."],
    ["Standing calf raise", "calf", "gbdw", "", "Full stretch at the bottom, pause at the top. On a step for more range."],
    ["Cable fly", "fly", "g", "", "Slight bend in the elbows, hug a big tree."],
    ["Dumbbell fly", "fly", "bd", "s", "Lower only to where your chest stretches, not further."],
    ["Lateral raise", "side", "gbd", "", "Raise to shoulder height, lead with the elbows, light weight."],
    ["Cable lateral raise", "side", "g", "", "Cable from the side, smooth and constant tension."],
    ["Band lateral raise", "side", "band", "", "Stand on the band, raise to shoulder height."],
    ["Lateral raise with water bottles", "side", "w", "", "Two full 1.5 L bottles or a light bag in each hand; slow and controlled."],
    ["Face pull", "rear", "g", "", "Rope to your forehead, pull apart; great for posture."],
    ["Reverse dumbbell fly", "rear", "bd", "", "Hinge forward, raise the dumbbells out to the sides."],
    ["Band pull-apart", "rear", "band", "", "Arms straight, pull the band apart to your chest."],
    ["Prone Y-raise", "rear", "w", "", "Lie face-down, raise your arms in a Y, thumbs up."],
    ["Dumbbell curl", "bi", "gbd", "", "Elbows still, no swinging."],
    ["Hammer curl", "bi", "gbd", "", "Palms facing each other; also builds the forearm."],
    ["Cable curl", "bi", "g", "", "Constant tension, squeeze at the top."],
    ["Barbell curl", "bi", "gb", "r", "Elbows pinned to your sides."],
    ["Band curl", "bi", "band", "", "Stand on the band, curl up slowly."],
    ["Backpack curl", "bi", "w", "", "Curl a loaded backpack by the handle, elbows still."],
    ["Chin-up (slow lowering)", "bi", "bar", "", "Use a chin-up for biceps: lower in 4 seconds."],
    ["Triceps pushdown", "tri", "g", "", "Elbows pinned, push down and squeeze."],
    ["Overhead dumbbell extension", "tri", "gbd", "s", "One dumbbell with both hands behind your head, elbows forward."],
    ["Skull crusher", "tri", "gbd", "r", "Lower the weight to your forehead or just behind, elbows still."],
    ["Close-grip push-up", "tri", "w", "r", "Hands under your shoulders, elbows close to your body."],
    ["Bench dip", "tri", "dw", "s", "Hands on a bench behind you, lower until elbows reach 90°."],
    ["Band pushdown", "tri", "band", "", "Band anchored high, push down."],
    ["Triceps kickback with a bottle", "tri", "w", "", "Hinge forward, elbow by your side, straighten your arm back."],
    ["Plank", "core", "gbdw", "", "Straight line from head to heels; count seconds as reps."],
    ["Dead bug", "core", "gbdw", "", "Lower back pressed into the floor, move opposite arm and leg slowly."],
    ["Hanging knee raise", "core", "gbar", "", "Hang from the bar, bring your knees up without swinging."],
    ["Cable crunch", "core", "g", "l", "Kneel, crunch your ribs towards your hips."],
    ["Pallof press", "core", "gband", "", "Resist the cable or band pulling you sideways; great for the lower back."],
    ["Side plank", "core", "gbdw", "", "Hips high, hold each side."],
  ].map(([name, pat, eq, fl, cue]) => ({ name, pat, eq, fl, cue }));
  const PATNAME = { squat: "squat", hinge: "hinge", hpush: "chest press", ipush: "incline press", vpush: "shoulder press", hpull: "row", vpull: "pull-down / pull-up", lunge: "single-leg", quad: "quads", ham: "hamstrings", glute: "glutes", calf: "calves", fly: "chest", side: "side delts", rear: "rear delts", bi: "biceps", tri: "triceps", core: "core" };
  // slot: [pattern, tier(1 main / 2 secondary / 3 accessory), priority (lower = cut last)]
  const DAYS = {
    fullA: ["Full body A", [["squat", 1, 1], ["hpush", 1, 2], ["hpull", 2, 3], ["hinge", 2, 4], ["side", 3, 7], ["bi", 3, 8], ["core", 3, 6]]],
    fullB: ["Full body B", [["hinge", 1, 1], ["vpush", 1, 2], ["vpull", 2, 3], ["lunge", 2, 4], ["rear", 3, 7], ["tri", 3, 8], ["core", 3, 6]]],
    fullC: ["Full body C", [["squat", 1, 1], ["ipush", 2, 2], ["hpull", 1, 3], ["glute", 3, 5], ["ham", 3, 6], ["bi", 3, 8], ["tri", 3, 8]]],
    upper: ["Upper body", [["hpush", 1, 1], ["hpull", 1, 2], ["vpush", 2, 3], ["vpull", 2, 4], ["side", 3, 5], ["bi", 3, 6], ["tri", 3, 6], ["rear", 3, 7]]],
    lower: ["Lower body", [["squat", 1, 1], ["hinge", 2, 2], ["lunge", 2, 3], ["ham", 3, 4], ["quad", 3, 5], ["calf", 3, 6], ["core", 3, 6]]],
    push: ["Push (chest, shoulders, triceps)", [["hpush", 1, 1], ["vpush", 2, 2], ["ipush", 2, 3], ["side", 3, 4], ["fly", 3, 5], ["tri", 3, 5], ["tri", 3, 7]]],
    pull: ["Pull (back, biceps)", [["vpull", 1, 1], ["hpull", 2, 2], ["hpull", 3, 3], ["rear", 3, 4], ["bi", 3, 4], ["bi", 3, 6], ["core", 3, 7]]],
    legs: ["Legs", [["squat", 1, 1], ["hinge", 2, 2], ["lunge", 2, 3], ["ham", 3, 4], ["quad", 3, 5], ["calf", 3, 6], ["core", 3, 7]]],
    circuit: ["Full-body circuit", [["squat", 2, 1], ["hpush", 2, 2], ["hpull", 2, 3], ["hinge", 2, 4], ["lunge", 3, 5], ["core", 3, 6], ["rear", 3, 7]]],
  };
  const SPLITS = {
    1: [["fullA"]],
    2: [["fullA", "fullB"]],
    3: [["fullA", "fullB", "fullC"], ["push", "pull", "legs"]],
    4: [["upper", "lower", "upper", "lower"]],
    5: [["upper", "lower", "push", "pull", "legs"]],
    6: [["push", "pull", "legs", "push", "pull", "legs"]],
    7: [["push", "pull", "legs", "push", "pull", "legs", "circuit"]],
  };
  const FOCUS_PATS = { chest: ["hpush", "fly"], back: ["vpull", "hpull"], shoulders: ["side", "rear"], arms: ["bi", "tri"], legs: ["quad", "ham"], glutes: ["glute", "hinge"], core: ["core"] };
  const WEEKDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  // per 100 g: kcal, protein, carbs, fat · tags: m meat, f fish, d dairy, e egg, g gluten, n nuts, s soy, w whey
  const FOOD = {
    chicken: ["Chicken breast (raw)", 120, 22.5, 0, 2.6, "m"], turkey: ["Turkey breast slices", 105, 22, 1, 1.5, "m"], beef: ["Lean beef mince 5% (raw)", 137, 21, 0, 5, "m"],
    salmon: ["Salmon (raw)", 208, 20, 0, 13, "f"], tuna: ["Tuna in water (drained)", 116, 26, 0, 1, "f"], cod: ["White fish, e.g. cod (raw)", 82, 18, 0, 0.7, "f"], shrimp: ["Prawns / shrimp (raw)", 85, 20, 0.2, 0.5, "f"],
    eggs: ["Eggs", 143, 12.6, 0.7, 9.5, "e"], skyr: ["Skyr or low-fat quark", 62, 11, 4, 0.2, "d"], cottage: ["Cottage cheese", 98, 11, 3.4, 4.3, "d"], cheese: ["Cheese (e.g. Gouda)", 356, 25, 2.2, 27, "d"], feta: ["Feta", 264, 14, 4, 21, "d"], milk: ["Semi-skimmed milk", 46, 3.4, 4.8, 1.5, "d"],
    whey: ["Whey protein powder", 400, 78, 8, 6, "dw"], pea: ["Vegan protein powder (pea/soy)", 380, 75, 5, 6, ""], tofu: ["Firm tofu", 144, 17.3, 2.8, 8.7, "s"], tempeh: ["Tempeh", 192, 20, 7.6, 10.8, "s"], soymilk: ["Soy milk (unsweetened)", 39, 3.3, 0.6, 1.8, "s"], soyog: ["Soy yoghurt (plain)", 55, 4, 2.5, 2.7, "s"],
    lentils: ["Lentils (cooked)", 116, 9, 20, 0.4, ""], chickpeas: ["Chickpeas (cooked)", 164, 8.9, 27.4, 2.6, ""], hummus: ["Hummus", 166, 7.9, 14, 9.6, ""], beans: ["Kidney beans (cooked)", 127, 8.7, 22.8, 0.5, ""],
    oats: ["Oats", 389, 16.9, 66, 6.9, ""], rice: ["Rice (dry)", 360, 7, 79, 0.6, ""], pasta: ["Pasta (dry)", 371, 13, 75, 1.5, "g"], quinoa: ["Quinoa (dry)", 368, 14, 64, 6, ""], potato: ["Potatoes", 77, 2, 17, 0.1, ""], sweetpot: ["Sweet potato", 86, 1.6, 20, 0.1, ""], bread: ["Wholegrain bread", 247, 13, 41, 3.4, "g"], wrap: ["Wholewheat wraps", 310, 8, 52, 8, "g"], ricecake: ["Rice cakes", 387, 8, 81, 2.8, ""],
    banana: ["Banana", 89, 1.1, 23, 0.3, ""], berries: ["Berries (fresh or frozen)", 50, 0.7, 12, 0.3, ""], apple: ["Apple", 52, 0.3, 14, 0.2, ""], veg: ["Mixed vegetables", 35, 2, 6, 0.3, ""], broccoli: ["Broccoli", 34, 2.8, 7, 0.4, ""], salad: ["Salad and tomato", 18, 1, 3, 0.2, ""],
    oil: ["Olive oil", 884, 0, 0, 100, ""], pb: ["Peanut butter", 588, 25, 20, 50, "n"], almonds: ["Almonds", 579, 21, 22, 50, "n"], avocado: ["Avocado", 160, 2, 9, 15, ""], seeds: ["Pumpkin seeds", 559, 30, 11, 49, ""],
  };
  // meal templates: slot, name, [food, role, min g, max g] · roles: p protein, c carbs, f fat, x fixed amount
  const MEALS = [
    ["breakfast", "Overnight oats with skyr and berries", [["oats", "c", 30, 140], ["skyr", "p", 150, 400], ["berries", "x", 100], ["pb", "f", 0, 30]]],
    ["breakfast", "Eggs on toast with avocado", [["eggs", "p", 120, 240], ["bread", "c", 35, 210], ["avocado", "f", 0, 80], ["salad", "x", 60]]],
    ["breakfast", "Protein oats with banana", [["oats", "c", 30, 140], ["whey", "p", 15, 40], ["milk", "x", 250], ["banana", "x", 100], ["almonds", "f", 0, 25]]],
    ["breakfast", "Vegan protein oats", [["oats", "c", 30, 140], ["pea", "p", 15, 40], ["soymilk", "x", 250], ["banana", "x", 100], ["seeds", "f", 0, 25]]],
    ["breakfast", "Tofu scramble with potatoes", [["tofu", "p", 120, 300], ["potato", "c", 100, 400], ["veg", "x", 120], ["oil", "f", 0, 15]]],
    ["breakfast", "Cottage cheese, rice cakes and fruit", [["cottage", "p", 150, 350], ["ricecake", "c", 20, 80], ["apple", "x", 150], ["almonds", "f", 0, 25]]],
    ["lunch", "Chicken and hummus wrap", [["chicken", "p", 80, 220], ["wrap", "c", 60, 240], ["hummus", "f", 0, 60], ["salad", "x", 80]]],
    ["lunch", "Tuna rice bowl", [["tuna", "p", 80, 200], ["rice", "c", 40, 200], ["veg", "x", 150], ["oil", "f", 0, 15]]],
    ["lunch", "Lentil and quinoa salad with feta", [["lentils", "p", 120, 300], ["quinoa", "c", 30, 150], ["feta", "f", 0, 60], ["salad", "x", 120]]],
    ["lunch", "Turkey and cheese sandwiches", [["turkey", "p", 60, 180], ["bread", "c", 70, 245], ["cheese", "f", 0, 40], ["salad", "x", 80]]],
    ["lunch", "Chickpea and lentil bowl", [["lentils", "p", 120, 350], ["chickpeas", "c", 60, 250], ["veg", "x", 150], ["oil", "f", 0, 15]]],
    ["lunch", "Egg and potato salad", [["eggs", "p", 120, 240], ["potato", "c", 150, 450], ["salad", "x", 120], ["oil", "f", 0, 15]]],
    ["dinner", "Chicken, rice and broccoli", [["chicken", "p", 100, 280], ["rice", "c", 40, 220], ["broccoli", "x", 200], ["oil", "f", 0, 20]]],
    ["dinner", "Salmon with potatoes and veg", [["salmon", "p", 100, 220], ["potato", "c", 150, 650], ["veg", "x", 200], ["oil", "f", 0, 10]]],
    ["dinner", "Pasta bolognese", [["beef", "p", 100, 250], ["pasta", "c", 50, 210], ["veg", "x", 200], ["oil", "f", 0, 15]]],
    ["dinner", "Tofu stir-fry with rice", [["tofu", "p", 150, 350], ["rice", "c", 40, 220], ["veg", "x", 250], ["oil", "f", 0, 20]]],
    ["dinner", "Lentil curry with rice", [["lentils", "p", 150, 400], ["rice", "c", 40, 210], ["veg", "x", 200], ["oil", "f", 0, 20]]],
    ["dinner", "White fish with sweet potato", [["cod", "p", 120, 300], ["sweetpot", "c", 150, 650], ["broccoli", "x", 200], ["oil", "f", 0, 20]]],
    ["dinner", "Tempeh and quinoa bowl", [["tempeh", "p", 100, 250], ["quinoa", "c", 40, 180], ["veg", "x", 200], ["oil", "f", 0, 15]]],
    ["dinner", "Prawn and veg rice", [["shrimp", "p", 120, 300], ["rice", "c", 40, 220], ["veg", "x", 250], ["oil", "f", 0, 20]]],
    ["dinner", "Chilli with beans and rice", [["beef", "p", 100, 220], ["beans", "c", 80, 200], ["rice", "c", 30, 120], ["veg", "x", 150]]],
    ["snack", "Skyr with berries", [["skyr", "p", 150, 350], ["berries", "x", 100]]],
    ["snack", "Protein shake and a banana", [["whey", "p", 20, 40], ["banana", "x", 120]]],
    ["snack", "Vegan protein shake and a banana", [["pea", "p", 20, 40], ["banana", "x", 120]]],
    ["snack", "Apple and almonds", [["apple", "x", 150], ["almonds", "f", 15, 40]]],
    ["snack", "Rice cakes with peanut butter", [["ricecake", "c", 20, 50], ["pb", "f", 10, 30]]],
    ["snack", "Cottage cheese and fruit", [["cottage", "p", 150, 300], ["apple", "x", 150]]],
    ["snack", "Hummus with veg sticks and rice cakes", [["hummus", "f", 40, 100], ["veg", "x", 150], ["ricecake", "c", 15, 40]]],
    ["snack", "Soy yoghurt with seeds and fruit", [["soyog", "p", 150, 300], ["berries", "x", 100], ["seeds", "f", 0, 20]]],
  ].map(([slot, name, items]) => ({ slot, name, items }));

  /* =====================================================================
     STATE
     ===================================================================== */
  const DEF = { sex: "m", age: "", height: "", weight: "", job: "1.2", goal: "", level: "beg", mins: "60", equip: "gym", cardio: "some", bar: false, bands: false, days: [0, 2, 4], focus: [], limits: [], diet: "omni", meals: "4", wake: "07:00", bed: "23:00", train: "18:00", avoid: [], note: "", units: "metric" };
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.workouts)) state = { workouts: [], unit: "kg", rest: "auto", prog: "" };
  state.profile = { ...DEF, ...(state.profile || {}) };
  state.tab = state.tab || (state.plan ? "plan" : "plan");
  if (state.rest === undefined) state.rest = "auto";
  const save = () => TV.save(KEY, state);
  const P = () => state.profile;
  const num = (v) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) ? x : 0; };
  const toMin = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
  const hhmm = (m) => { m = ((Math.round(m / 15) * 15) % 1440 + 1440) % 1440; return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`; };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* =====================================================================
     READING THE FREE-TEXT NOTE
     ===================================================================== */
  function readNote(text) {
    const t = " " + String(text || "").toLowerCase().replace(/[’']/g, "'") + " ";
    const out = { focus: [], limits: [], avoid: [], diet: null, noRun: false, run: false, fasting: false, pullup: false, equip: null, posture: false, excludeFoods: [], said: [] };
    const has = (re) => re.test(t);
    const add = (arr, v, label) => { if (!arr.includes(v)) { arr.push(v); out.said.push(label); } };
    if (has(/\b(back|spine|disc|hernia)\b[^.]{0,20}\b(pain|hurt|injur|problem|issue)|(pain|hurt|injur|problem)[^.]{0,20}\b(lower )?back\b|\bsciatica\b/)) add(out.limits, "back", "Care for your lower back");
    if (has(/\bknee/)) add(out.limits, "knee", "Care for your knees");
    if (has(/\bshoulder[^.]{0,20}(pain|hurt|injur|impinge|problem|issue)|(pain|hurt|injur)[^.]{0,20}shoulder|\brotator cuff/)) add(out.limits, "shoulder", "Care for your shoulders");
    if (has(/\bwrist/)) add(out.limits, "wrist", "Care for your wrists");
    if (has(/\b(arms?|biceps?|triceps?|guns)\b/) && !has(/arm (pain|hurt|injur)/)) add(out.focus, "arms", "Extra arm work");
    if (has(/\b(chest|pecs?)\b/)) add(out.focus, "chest", "Extra chest work");
    if (has(/\b(shoulders|delts?|boulder)\b/) && !out.limits.includes("shoulder")) add(out.focus, "shoulders", "Extra shoulder work");
    if (has(/\b(wider|v-?taper|lats?)\b|\bbigger back\b|\bback muscles?\b/)) add(out.focus, "back", "Extra back work");
    if (has(/\b(legs|quads?|thighs?|hamstrings?|calves)\b/)) add(out.focus, "legs", "Extra leg work");
    if (has(/\b(glutes?|butt|booty|bum)\b/)) add(out.focus, "glutes", "Extra glute work");
    if (has(/\b(abs|six ?pack|core|belly|stomach)\b/)) add(out.focus, "core", "Extra core work");
    if (has(/\bposture|hunch|rounded shoulders/)) { out.posture = true; out.said.push("Posture work (rows, face pulls)"); }
    if (has(/\b(first )?(pull|chin)[- ]?ups?\b/)) { out.pullup = true; out.said.push("Pull-up practice"); }
    if (has(/\b(no|hate|don't like|dont like|can't|cannot|without)\b[^.]{0,12}\brun/)) { out.noRun = true; out.said.push("No running"); }
    else if (has(/\b(run|running|marathon|5k|10k|half marathon|jog)/)) { out.run = true; out.said.push("Running in the plan"); }
    if (has(/\bvegan\b/)) { out.diet = "vegan"; out.said.push("Vegan"); }
    else if (has(/\bvegetarian\b|\bno meat\b|\bdon'?t eat meat\b/)) { out.diet = "veg"; out.said.push("Vegetarian"); }
    else if (has(/\bpescatarian\b/)) { out.diet = "pesc"; out.said.push("Pescatarian"); }
    if (has(/\bhalal\b|\bno pork\b|\bmuslim\b/)) add(out.avoid, "halal", "Halal");
    if (has(/\blactose|dairy[- ]free|no dairy|no milk\b/)) add(out.avoid, "dairy", "No dairy");
    if (has(/\bgluten|coeliac|celiac/)) add(out.avoid, "gluten", "Gluten-free");
    if (has(/\b(nut|peanut)s?\b[^.]{0,10}(allerg|free)|allergic to (pea)?nuts|no (pea)?nuts/)) add(out.avoid, "nuts", "No nuts");
    if (has(/\bno eggs?\b|allergic to eggs?|don'?t eat eggs?|hate eggs?/)) add(out.avoid, "egg", "No eggs");
    if (has(/\bno soy|soy allerg|allergic to soy/)) add(out.avoid, "soy", "No soy");
    if (has(/\bno fish|hate fish|allergic to fish|don'?t (like|eat) fish/)) add(out.avoid, "fish", "No fish");
    if (has(/\b(16[:/]8|18[:/]6|intermittent fasting|fasting|skip breakfast|no breakfast|don'?t eat breakfast)\b/)) { out.fasting = true; out.said.push("No breakfast (eating window)"); }
    if (has(/\b(no equipment|bodyweight|body weight|no gym|at home with nothing)\b/)) { out.equip = "bw"; out.said.push("Bodyweight only"); }
    else if (has(/\bdumbbells?\b/) && has(/\bhome\b/)) { out.equip = "db"; out.said.push("Home with dumbbells"); }
    // "no X" / "hate X" / "allergic to X" for specific foods
    Object.entries(FOOD).forEach(([k, f]) => {
      const word = f[0].toLowerCase().split(/[ (,]/)[0].replace(/s$/, "");
      if (word.length < 4) return;
      if (new RegExp(`\\b(no|hate|don'?t like|dont like|allergic to|not)\\b[^.]{0,14}\\b${word}`).test(t)) { out.excludeFoods.push(k); out.said.push(`No ${f[0].toLowerCase().split(" (")[0]}`); }
    });
    return out;
  }

  /* =====================================================================
     PROGRAM
     ===================================================================== */
  function equipOK(e, p) {
    const eq = p.equip;
    if (e.eq === "band") return p.bands;
    if (e.eq === "bar") return p.bar || eq === "gym";
    if (e.eq === "gbar") return eq === "gym" || p.bar;
    if (e.eq === "gband") return eq === "gym" || p.bands;
    return e.eq.includes({ gym: "g", bb: "b", db: "d", bw: "w" }[eq]);
  }
  function candidates(pat, p, limits) {
    const flagOf = { knee: "k", back: "l", shoulder: "s", wrist: "r" };
    const bad = limits.map((l) => flagOf[l]);
    let list = EX.filter((e) => e.pat === pat && equipOK(e, p));
    const safe = list.filter((e) => !bad.some((f) => e.fl.includes(f)));
    return safe.length ? safe : [];
  }
  function scheme(goal, level, tier) {
    const beg = level === "beg";
    const T = {
      muscle: [[beg ? 3 : 4, "6–10", 150], [3, "8–12", 90], [3, "10–15", 60]],
      recomp: [[beg ? 3 : 4, "6–10", 120], [3, "8–12", 90], [3, "10–15", 60]],
      fatloss: [[beg ? 3 : 4, "6–10", 120], [3, "8–12", 75], [2, "12–15", 45]],
      strength: [[beg ? 3 : 5, beg ? "5" : "3–5", 180], [3, "6–8", 120], [3, "8–12", 75]],
      general: [[3, "8–12", 90], [3, "10–12", 75], [2, "12–15", 60]],
      endurance: [[3, "12–15", 60], [3, "12–15", 45], [2, "15–20", 30]],
    }[goal] || [[3, "8–12", 90], [3, "10–12", 75], [2, "12–15", 60]];
    const [sets, reps, rest] = T[tier - 1];
    return { sets, reps, rest };
  }
  const estMin = (exs) => 8 + exs.reduce((a, x) => a + x.sets * (0.75 + x.rest / 60), 0);
  function buildProgram(p, notes) {
    const goal = p.goal, days = [...p.days].sort((a, b) => a - b), n = days.length;
    const limits = [...new Set([...p.limits, ...notes.limits])];
    const focus = [...new Set([...p.focus, ...notes.focus, ...(notes.posture ? ["back"] : [])])];
    const pe = { ...p, equip: notes.equip || p.equip };
    let split;
    if (goal === "endurance" || (goal === "general" && n >= 4)) split = days.map((_, i) => (i % 2 ? "circuit" : n >= 4 ? (i % 4 === 0 ? "upper" : "lower") : "fullA"));
    else if (n === 3) split = SPLITS[3][(p.level !== "beg" && (goal === "muscle" || goal === "recomp")) ? 1 : 0];
    else split = SPLITS[Math.max(1, Math.min(7, n))][0];
    if (goal === "endurance") split = days.map((_, i) => ["fullA", "circuit", "fullB", "circuit", "fullC", "circuit", "fullA"][i]);
    const seenKind = {};
    const out = days.map((d, i) => {
      const kind = split[i];
      const variant = (seenKind[kind] = (seenKind[kind] ?? -1) + 1);
      const [title, slots0] = DAYS[kind];
      let slots = slots0.map(([pat, tier, prio]) => ({ pat, tier, prio }));
      // focus: one extra accessory slot per focused area that fits this day
      focus.forEach((f) => {
        const pats = FOCUS_PATS[f];
        let here = pats.filter((x) => slots.some((s) => s.pat === x && !s.focus));
        if (!here.length && (kind.startsWith("full") || kind === "circuit")) here = [pats[0]];
        here.slice(0, 2).forEach((pat) => { if (slots.filter((s) => s.pat === pat).length < 3) slots.push({ pat, tier: 3, prio: 2.5, focus: true }); });
      });
      if (notes.pullup && slots.some((s) => s.pat === "vpull")) slots.find((s) => s.pat === "vpull").forcePull = true;
      if (notes.posture) slots.push({ pat: "rear", tier: 3, prio: 3.5, focus: true });
      const used = new Set();
      let exs = slots.map((s, k) => {
        let list = candidates(s.pat, pe, limits).filter((e) => !used.has(e.name));
        if (s.forcePull) { const pu = list.find((e) => /Pull-up|Assisted pull-up/.test(e.name)); if (pu) list = [pu, ...list.filter((e) => e !== pu)]; }
        if (!list.length) return null;
        // variant days rotate exercises; main lifts prefer the first (best) choice
        const e = s.forcePull ? list[0] : list[(variant + (s.tier === 1 ? 0 : k)) % list.length];
        used.add(e.name);
        const sc = scheme(goal, p.level, s.tier);
        if (num(p.mins) <= 45) sc.rest = Math.min(sc.rest, num(p.mins) <= 30 ? 75 : 120);
        if (s.focus) sc.sets = Math.max(sc.sets, 3);
        let reps = sc.reps;
        if (/Plank|Side plank|Wall sit/.test(e.name)) reps = goal === "strength" ? "30–45 s" : "30–60 s";
        if (/Pull-up/.test(e.name) && p.level === "beg") reps = "3–6 (or negatives)";
        return { name: e.name, cue: e.cue, sets: sc.sets, reps, rest: sc.rest, tier: s.tier, prio: s.prio, focus: !!s.focus, pat: s.pat };
      }).filter(Boolean);
      // trim the least important accessories until it fits the time
      const hasFin = goal === "fatloss" || goal === "endurance" || (goal === "general" && p.cardio !== "low");
      const limit = num(p.mins) - (hasFin ? 10 : 0);
      while (exs.length > 3 && estMin(exs) > limit) { const worst = exs.reduce((a, b) => (b.prio > a.prio ? b : a)); exs = exs.filter((x) => x !== worst); }
      while (exs.length > 2 && estMin(exs) > limit) { const big = exs.reduce((a, b) => (b.sets > a.sets ? b : a)); if (big.sets <= 2) break; big.sets--; }
      while (exs.length > 3 && estMin(exs) > limit + 2) { const worst = exs.reduce((a, b) => (b.prio > a.prio ? b : a)); exs = exs.filter((x) => x !== worst); }
      exs.sort((a, b) => a.tier - b.tier || a.prio - b.prio);
      const finisher = hasFin ? cardioBlock(p, notes, "finisher") : null;
      return { wd: d, title: kind === "circuit" ? "Full-body circuit" : title + (split.filter((x) => x === kind).length > 1 ? ` (${"ABC"[variant]})` : ""), kind, exs, finisher, est: Math.round(estMin(exs) + (finisher ? 10 : 0)), circuit: kind === "circuit" };
    });
    return { days: out, made: Date.now(), goal, level: p.level, limits, focus, notes, cardio: cardioPlan(p, notes, n) };
  }
  function cardioBlock(p, notes, type) {
    const knees = p.limits.includes("knee") || notes.limits.includes("knee");
    const opts = notes.noRun || knees ? ["bike", "rower", "incline walk"] : ["bike", "rower", "incline walk", "running"];
    if (type === "finisher") return p.goal === "endurance" ? "10 min intervals: 1 min hard, 1 min easy (" + (notes.run ? "running" : opts[0]) + ")" : `8–10 min ${opts[hash(p.goal + p.level) % opts.length]}: 30 s hard, 60 s easy`;
    return opts;
  }
  function cardioPlan(p, notes, n) {
    const opts = cardioBlock(p, notes, "list");
    const what = notes.run ? "running" : opts.join(", ");
    const steps = p.goal === "fatloss" || p.goal === "recomp" ? "8,000–10,000" : "7,000–9,000";
    const lines = [];
    if (p.goal === "endurance") lines.push(notes.run ? "Running: 3 runs a week on non-lifting days or after lifting: one easy long run (talk pace), one tempo run (comfortably hard, 15–25 min), one interval session (e.g. 6 × 2 min hard, 2 min easy). Add no more than ~10% distance per week." : `Cardio (${what}): 3 sessions a week: one long easy session (40–60 min), one tempo session (20–30 min comfortably hard), one interval session.`);
    else if (p.cardio === "lots") lines.push(`Cardio (${what}): 3–4 sessions of 25–40 min on rest days or after lifting. Keep most of it easy (you can still talk).`);
    else if (p.cardio === "some" || p.goal === "fatloss" || p.goal === "general") lines.push(`Cardio (${what}): 2 sessions of 20–30 min a week, easy to moderate. Good for your heart and recovery.`);
    else lines.push("Cardio: you asked for as little as possible, so just walk. Walking counts more than people think.");
    lines.push(`Steps: aim for ${steps} a day. It's the easiest way to burn more without tiring your legs for the gym.`);
    return lines;
  }
  /* =====================================================================
     NUTRITION
     ===================================================================== */
  function targets(p, notes) {
    const w = num(p.weight), h = num(p.height), a = num(p.age);
    const bmr = 10 * w + 6.25 * h - 5 * a + (p.sex === "f" ? -161 : 5);
    const days = p.days.length;
    const factor = Math.min(1.95, num(p.job) + 0.035 * days + (p.cardio === "lots" ? 0.05 : 0));
    const tdee = bmr * factor;
    const bmi = w / Math.pow(h / 100, 2);
    let kcal = tdee, why = "", warn = "";
    const goal = p.goal;
    if (goal === "muscle") { kcal = tdee + (p.level === "beg" ? 300 : 200); why = `a small surplus (+${p.level === "beg" ? 300 : 200} kcal) to build muscle with little fat gain`; }
    else if (goal === "strength") { kcal = tdee + 150; why = "a small surplus to support strength"; }
    else if (goal === "fatloss") { kcal = tdee * 0.8; why = "a 20% deficit: about 0.5–1% of your bodyweight a week"; }
    else if (goal === "recomp") { kcal = tdee * 0.92; why = "a small deficit with high protein, so you can lose fat and still build muscle"; }
    else { kcal = tdee; why = "maintenance: fuel your training and stay at this weight"; }
    if ((goal === "fatloss" || goal === "recomp") && bmi < 18.5) { kcal = tdee; why = "maintenance"; warn = "Your BMI is under 18.5, so this plan does not put you in a calorie deficit. If you still want to lose weight, please talk to a doctor or dietitian first."; }
    const floor = Math.max(bmr, p.sex === "f" ? 1300 : 1600);
    if (kcal < floor) { kcal = floor; warn = warn || "Your deficit was limited so you never eat below a safe minimum. Slow and steady keeps your muscle and energy."; }
    // protein: 1.6–2.2 g/kg; with a high BMI use a healthier reference weight
    const ref = bmi > 30 ? 25 * Math.pow(h / 100, 2) : w;
    const pk = { fatloss: 2.2, recomp: 2.2, muscle: 1.8, strength: 1.8, general: 1.6, endurance: 1.6 }[goal] || 1.6;
    const protein = Math.round(ref * pk);
    const fat = Math.round(Math.max(0.7 * w, (kcal * (goal === "endurance" ? 0.25 : 0.28)) / 9));
    const carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
    kcal = Math.round((protein * 4 + carbs * 4 + fat * 9) / 10) * 10;
    const water = Math.round((w * 0.035 + (days * num(p.mins)) / 60 / 7 * 0.5) * 10) / 10;
    const weekly = ((kcal - tdee) * 7) / 7700;
    return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, fat, carbs, fibre: Math.round((kcal / 1000) * 14), water, why, warn, weekly, bmi };
  }
  function allowedFood(k, p, notes) {
    const tags = FOOD[k][5];
    const diet = notes.diet || p.diet;
    const avoid = [...new Set([...p.avoid, ...notes.avoid])];
    if (notes.excludeFoods.includes(k)) return false;
    if (diet === "vegan" && /[mfdew]/.test(tags)) return false;
    if (diet === "veg" && /[mf]/.test(tags)) return false;
    if (diet === "pesc" && /m/.test(tags)) return false;
    if (avoid.includes("dairy") && /d/.test(tags)) return false;
    if (avoid.includes("gluten") && /g/.test(tags)) return false;
    if (avoid.includes("nuts") && /n/.test(tags)) return false;
    if (avoid.includes("egg") && /e/.test(tags)) return false;
    if (avoid.includes("soy") && /s/.test(tags)) return false;
    if (avoid.includes("fish") && /f/.test(tags)) return false;
    return true;
  }
  function solveMeal(tpl, target, ok) {
    // pick grams so the meal hits its protein, carb and fat share (a few passes, clamped to sane portions)
    const g = {};
    tpl.items.forEach(([k, role, a, b]) => (g[k] = role === "x" ? a : a));
    const idx = { p: 2, c: 3, f: 4 };
    for (let it = 0; it < 8; it++) {
      ["p", "c", "f"].forEach((role) => {
        const mine = tpl.items.filter((x) => x[1] === role);
        if (!mine.length) return;
        const o = { p: 0, c: 0, f: 0 };
        tpl.items.forEach(([k, r]) => { if (r === role) return; const fd = FOOD[k]; o.p += (fd[2] * g[k]) / 100; o.c += (fd[3] * g[k]) / 100; o.f += (fd[4] * g[k]) / 100; });
        const need = (target[role] - o[role]) / mine.length;
        mine.forEach(([k, , a, b]) => { const per = FOOD[k][idx[role]]; g[k] = Math.max(a, Math.min(b, per > 0 ? (need / per) * 100 : a)); });
      });
    }
    const items0 = tpl.items.map(([k, role]) => { let grams = g[k]; grams = k === "eggs" ? Math.max(1, Math.round(grams / 55)) * 55 : grams < 40 ? Math.round(grams / 5) * 5 : Math.round(grams / 10) * 10; return { k, grams }; }).filter((x) => x.grams > 0);
    const items = items0.slice();
    const kc = () => items.reduce((a, { k, grams }) => a + (FOOD[k][1] * grams) / 100, 0);
    if (ok && kc() < target.kcal * 0.9) {
      const add = ["banana", "ricecake", "oats", "bread", "apple"].find((k) => ok(k) && !items.some((x) => x.k === k));
      if (add) { const per = FOOD[add][1]; let grams = ((target.kcal - kc()) / per) * 100; const cap = { banana: 240, ricecake: 60, oats: 60, bread: 105, apple: 300 }[add]; grams = Math.min(cap, grams); grams = add === "banana" || add === "apple" ? Math.max(1, Math.round(grams / 120)) * 120 : Math.round(grams / 10) * 10; if (grams > 0) items.push({ k: add, grams, extra: true }); }
    }
    const t = { kcal: 0, p: 0, c: 0, f: 0 }; items.forEach(({ k, grams }) => { const f = FOOD[k]; t.kcal += (f[1] * grams) / 100; t.p += (f[2] * grams) / 100; t.c += (f[3] * grams) / 100; t.f += (f[4] * grams) / 100; });
    return { items, tot: t };
  }
  function amount(k, grams) {
    if (k === "banana" && grams > 120) return `${Math.round(grams / 120)} bananas`;
    if (k === "apple" && grams > 160) return `${Math.round(grams / 150)} apples`;
    if (k === "eggs") { const n = Math.round(grams / 55); return `${n} egg${n === 1 ? "" : "s"}`; }
    if (k === "banana") return grams >= 100 ? "1 banana" : "½ banana";
    if (k === "apple") return "1 apple";
    if (k === "oil") return `${grams} g (≈ ${Math.max(1, Math.round(grams / 10))} tbsp)`;
    if (k === "milk" || k === "soymilk") return `${grams} ml`;
    if (k === "bread") return `${grams} g (≈ ${Math.max(1, Math.round(grams / 35))} slice${Math.round(grams / 35) === 1 ? "" : "s"})`;
    if (k === "wrap") return `${grams} g (≈ ${Math.max(1, Math.round(grams / 60))} wrap${Math.round(grams / 60) === 1 ? "" : "s"})`;
    if (k === "whey" || k === "pea") return `${grams} g (≈ ${Math.max(1, Math.round(grams / 30))} scoop${Math.round(grams / 30) === 1 ? "" : "s"})`;
    return `${grams} g`;
  }
  function schedule(p, notes) {
    const wake = toMin(p.wake), bed = toMin(p.bed) <= wake ? toMin(p.bed) + 1440 : toMin(p.bed), train = (() => { let t = toMin(p.train); if (t < wake) t += 1440; return t; })();
    const n = num(p.meals);
    let start = wake + (notes.fasting ? Math.max(240, (bed - wake) - 8 * 60 - 120) : 45);
    let end = bed - 150;
    if (notes.fasting) end = Math.min(end, start + 8 * 60);
    const names = n === 3 ? ["breakfast", "lunch", "dinner"] : n === 4 ? ["breakfast", "lunch", "snack", "dinner"] : ["breakfast", "snack", "lunch", "snack", "dinner"];
    if (notes.fasting) names[0] = "lunch";
    const step = (end - start) / Math.max(1, n - 1);
    let times = names.map((_, i) => start + i * step);
    // nudge the meal before training to ~2 h before, and make sure one meal lands within ~1.5 h after
    const trainingDay = p.days.length > 0;
    const pre = times.reduce((best, t, i) => (t <= train - 60 && (best < 0 || t > times[best]) ? i : best), -1);
    if (pre >= 0 && train - times[pre] > 180) times[pre] = Math.max(times[pre], train - 120);
    const post = times.findIndex((t) => t >= train + 60);
    if (post >= 0 && times[post] - train > 120 && train + 90 < end + 60) times[post] = train + 90;
    for (let i = 1; i < times.length; i++) if (times[i] < times[i - 1] + 120) times[i] = times[i - 1] + 120;
    times = times.map((t) => Math.min(t, bed - 60));
    return names.map((slot, i) => ({ slot: notes.fasting && i === 0 ? "lunch" : slot, time: times[i], pre: trainingDay && i === pre, post: trainingDay && i === post }));
  }
  function buildFood(p, notes, seed = 0) {
    const tg = targets(p, notes);
    const sched = schedule(p, notes);
    const share = { breakfast: 1, lunch: 1.15, dinner: 1.25, snack: 0.55 };
    const totalShare = sched.reduce((a, s) => a + share[s.slot], 0);
    const usedNames = new Set(), usedProtein = new Set();
    const meals = sched.map((s, i) => {
      const fr = share[s.slot] / totalShare;
      const target = { kcal: tg.kcal * fr, p: tg.protein * fr, c: tg.carbs * fr * (s.pre || s.post ? 1.15 : 0.95), f: tg.fat * fr * (s.pre ? 0.6 : 1.05) };
      const pool = MEALS.filter((m) => m.slot === s.slot && m.items.every(([k]) => allowedFood(k, p, notes)));
      if (!pool.length) return { ...s, empty: true, target };
      const fresh = pool.filter((m) => !usedNames.has(m.name));
      const okFn = (k) => allowedFood(k, p, notes);
      const diet = notes.diet || p.diet;
      // score every option by how close it gets to this meal's calories and protein; meat-eaters get mostly meat/fish lunches and dinners
      const scored = (fresh.length ? fresh : pool).map((m) => {
        const r = solveMeal(m, target, okFn);
        let sc = Math.abs(r.tot.kcal - target.kcal) / target.kcal + 1.5 * Math.max(0, target.p - r.tot.p) / Math.max(1, target.p) + 0.5 * Math.max(0, r.tot.p - target.p * 1.4) / Math.max(1, target.p);
        if (r.items.some((x) => x.extra)) sc += 0.08;
        const main = m.items.find((x) => x[1] === "p");
        if (main && usedProtein.has(main[0])) sc += 0.2;
        const animal = m.items.some(([k]) => /[mf]/.test(FOOD[k][5]));
        if ((diet === "omni" || diet === "pesc") && (s.slot === "lunch" || s.slot === "dinner") && !animal) sc += 0.12;
        return { m, r, sc };
      }).sort((x, y) => x.sc - y.sc);
      const top = scored.filter((x) => x.sc <= scored[0].sc + 0.12).slice(0, 4);
      const pick = top[(hash(p.goal + diet + i) + seed) % top.length];
      usedNames.add(pick.m.name);
      const mp = pick.m.items.find((x) => x[1] === "p"); if (mp) usedProtein.add(mp[0]);
      return { ...s, name: pick.m.name, target, ...pick.r };
    });
    return { tg, meals, seed };
  }
  /* =====================================================================
     QUESTIONNAIRE UI
     ===================================================================== */
  const ask = $("ask");
  function fillAsk() {
    const p = P();
    ask.querySelectorAll("[data-p]").forEach((el) => { const v = p[el.dataset.p]; if (el.type === "checkbox") el.checked = !!v; else el.value = v ?? ""; });
    ask.querySelectorAll("[data-one]").forEach((g) => g.querySelectorAll("[data-val]").forEach((b) => b.setAttribute("aria-pressed", p[g.dataset.one] === b.dataset.val)));
    ask.querySelectorAll("[data-many]").forEach((g) => g.querySelectorAll("[data-val]").forEach((b) => { const arr = p[g.dataset.many] || []; const v = g.dataset.many === "days" ? +b.dataset.val : b.dataset.val; b.setAttribute("aria-pressed", arr.includes(v)); }));
    const imp = p.units === "imperial";
    $("units").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === p.units));
    $("hMetric").hidden = imp; $("hImp").hidden = !imp;
    $("wLabel").textContent = imp ? "Weight (lb)" : "Weight (kg)";
    $("wIn").value = p.weight ? (imp ? Math.round(num(p.weight) * 2.20462) : p.weight) : "";
    if (imp && p.height) { const inch = num(p.height) / 2.54; $("hFt").value = Math.floor(inch / 12); $("hIn").value = Math.round(inch % 12); }
    showPicked();
  }
  function showPicked() { const n = readNote(P().note); $("picked").innerHTML = n.said.length ? `<span style="background:none;padding-left:0;color:var(--tv-text-3)">From your note:</span>` + n.said.map((s) => `<span>✓ ${esc(s)}</span>`).join("") : ""; }
  ask.addEventListener("input", (e) => {
    const el = e.target, p = P();
    if (el.dataset.p) { p[el.dataset.p] = el.type === "checkbox" ? el.checked : el.value; if (el.dataset.p === "note") showPicked(); }
    if (el.id === "wIn") p.weight = el.value ? String(p.units === "imperial" ? Math.round((num(el.value) / 2.20462) * 10) / 10 : num(el.value)) : "";
    if (el.id === "hFt" || el.id === "hIn") p.height = String(Math.round((num($("hFt").value) * 12 + num($("hIn").value)) * 2.54));
    save(); if (state.plan) renderPlan();
  });
  ask.addEventListener("change", (e) => { if (e.target.type === "checkbox" && e.target.dataset.p) { P()[e.target.dataset.p] = e.target.checked; save(); } });
  ask.addEventListener("click", (e) => {
    const b = e.target.closest("[data-val]"); if (!b) return;
    const one = b.closest("[data-one]"), many = b.closest("[data-many]"), p = P();
    if (one) p[one.dataset.one] = b.dataset.val;
    if (many) { const key = many.dataset.many, v = key === "days" ? +b.dataset.val : b.dataset.val, arr = p[key] || []; p[key] = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]; }
    save(); fillAsk(); if (state.plan) renderPlan();
  });
  $("units").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { P().units = b.dataset.v; save(); fillAsk(); } });
  function validate() {
    const p = P(), errs = [];
    if (!p.goal) errs.push("pick a goal");
    if (!(num(p.age) >= 13 && num(p.age) <= 90)) errs.push("fill in your age");
    if (!(num(p.height) >= 120 && num(p.height) <= 230)) errs.push("fill in your height");
    if (!(num(p.weight) >= 30 && num(p.weight) <= 300)) errs.push("fill in your weight");
    if (!p.days.length) errs.push("pick at least one training day");
    return errs;
  }
  $("build").addEventListener("click", () => {
    const errs = validate();
    if (errs.length) { $("askErr").textContent = "Please " + errs.join(", ") + "."; return; }
    $("askErr").textContent = "";
    const notes = readNote(P().note);
    state.plan = buildProgram(P(), notes);
    state.food = { seed: 0 };
    state.editAsk = false;
    state.planFor = JSON.stringify(P());
    save(); TV.log("tropgym", "Made a plan", `${state.plan.days.length} days a week`);
    tab("plan"); renderPlan(); renderFood();
    $("plan-tab").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  /* =====================================================================
     PROGRAM + FOOD RENDER
     ===================================================================== */
  const GOALNAME = { muscle: "Build muscle", fatloss: "Lose fat", recomp: "Lose fat and build muscle", strength: "Get stronger", general: "Fit and healthy", endurance: "Endurance" };
  function renderPlan() {
    const pl = state.plan;
    if (!pl) { $("plan-tab").innerHTML = `<div class="tv-empty">Fill in the questions above and press <b>Make my plan</b>.</div>`; return; }
    const p = P(), changed = state.planFor !== JSON.stringify(p);
    const byDay = Object.fromEntries(pl.days.map((d) => [d.wd, d]));
    const beg = pl.level === "beg";
    const restTxt = (s) => (s >= 120 ? `${s / 60} min` : `${s} s`);
    $("plan-tab").innerHTML = `
      ${changed ? `<div class="note noprint" style="margin-bottom:12px">You changed your answers. Press <b>Make my plan</b> again to update the plan.</div>` : ""}
      <section class="tv-card tv-card--pad">
        <div class="tv-card__head" style="margin:0 0 6px"><h2>Your week · ${esc(GOALNAME[pl.goal] || "")}</h2><div class="tv-row noprint"><button class="tv-btn tv-btn--sm" type="button" id="editAns">✎ Change my answers</button><button class="tv-btn tv-btn--sm tv-send-btn" type="button" id="sendPlan">↗ Send to…</button><button class="tv-btn tv-btn--sm" type="button" id="reshuffle">🔁 Other exercises</button><button class="tv-btn tv-btn--sm" type="button" onclick="print()">Print</button></div></div>
        <p class="tv-small" style="margin:0 0 12px">${pl.days.length} training day${pl.days.length === 1 ? "" : "s"} · about ${Math.round(pl.days.reduce((a, d) => a + d.est, 0) / pl.days.length)} min each${pl.limits.length ? ` · avoiding exercises that are hard on your ${pl.limits.map((l) => ({ knee: "knees", back: "lower back", shoulder: "shoulders", wrist: "wrists" })[l]).join(", ")}` : ""}${pl.focus.length ? ` · extra ${pl.focus.join(", ")}` : ""}</p>
        <div class="week">${[0, 1, 2, 3, 4, 5, 6].map((wd) => { const d = byDay[wd]; if (!d) return `<div class="day rest"><h3>${WEEKDAY[wd]} <small>rest</small></h3><p class="tip" style="margin:0">Rest day. Walk, stretch${pl.goal === "endurance" || p.cardio === "lots" ? " or do your cardio" : ""}.</p></div>`;
          return `<div class="day"><h3>${WEEKDAY[wd]} <small>${esc(d.title)} · ~${d.est} min</small></h3>${d.circuit ? `<p class="tip" style="margin:0">Do the exercises back to back, rest ${restTxt(60)} after each round.</p>` : ""}
            ${d.exs.map((x) => `<div class="exr"><b>${esc(x.name)}${x.focus ? `<span class="tag">focus</span>` : ""}</b><span class="sr">${x.sets} × ${esc(x.reps)}</span><small>${esc(x.cue)}${d.circuit ? "" : ` Rest ${restTxt(x.rest)}.`}</small></div>`).join("")}
            ${d.finisher ? `<div class="exr"><b>Finisher</b><span class="sr">10 min</span><small>${esc(d.finisher)}</small></div>` : ""}
            <button class="tv-btn tv-btn--sm noprint" type="button" data-start="${wd}" style="margin-top:auto">▶ Start this workout</button></div>`; }).join("")}</div>
      </section>
      <div class="wrap" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))">
        <section class="tv-card tv-card--pad tip"><h2 style="margin:0 0 8px;font-size:17px;color:var(--tv-text)">How to progress</h2><ul style="padding-left:18px;margin:0">
          <li><b>Warm up</b> 5 minutes (bike, rowing or brisk walk), then 2 light sets of your first exercise.</li>
          <li><b>Leave 1–3 reps in the tank</b> on most sets. Only the last set of an exercise may go close to failure.</li>
          <li><b>Double progression:</b> when you hit the top of the rep range (e.g. 10 of “6–10”) on all sets, add the smallest weight step next time (${beg ? "2.5 kg on big lifts, 1–2 kg on dumbbells" : "1–2.5 kg"}) and build the reps back up.</li>
          ${pl.goal === "strength" ? "<li><b>Strength:</b> on the main lifts add 2.5 kg a week while the bar moves well. When you miss reps twice, drop 10% and build back up.</li>" : ""}
          <li><b>${beg ? "Every 8–10 weeks" : "Every 5–7 weeks"}</b> take an easier week: same exercises, half the sets, lighter weights.</li>
          <li><b>Pain is a stop sign.</b> Muscle burn and soreness are fine; sharp or joint pain isn't. Swap the exercise and, if it lasts, see a physio.</li>
          ${pl.notes.pullup ? "<li><b>First pull-up:</b> 3× a week do 3 sets of slow negatives (jump to the top, lower in 5 seconds) plus your rows. Most people get their first rep in 4–8 weeks.</li>" : ""}
          ${pl.focus.includes("core") || pl.notes.focus.includes("core") ? "<li><b>Abs:</b> you can't burn fat from one spot. Visible abs come from overall fat loss; the core work makes them stronger and thicker.</li>" : ""}
        </ul><p class="tv-small" style="margin-top:8px">Track everything in the Log tab: the app remembers last time's weights so you know what to beat.</p></section>
        <section class="tv-card tv-card--pad tip"><h2 style="margin:0 0 8px;font-size:17px;color:var(--tv-text)">Cardio and recovery</h2><ul style="padding-left:18px;margin:0">${pl.cardio.map((l) => `<li>${esc(l)}</li>`).join("")}
          <li><b>Sleep 7–9 hours.</b> It's when you actually build muscle and recover.</li>
          <li><b>Eat enough protein</b> every day; see the Food tab.</li></ul></section>
      </div>`;
  }
  function renderFood() {
    if (!state.plan) { $("food-tab").innerHTML = `<div class="tv-empty">Fill in the questions above and press <b>Make my plan</b> to get your food plan.</div>`; return; }
    const p = P(), notes = readNote(p.note);
    const young = num(p.age) < 18;
    const F = buildFood(p, notes, state.food?.seed || 0);
    const tg = F.tg;
    const diet = notes.diet || p.diet, avoid = [...new Set([...p.avoid, ...notes.avoid])];
    const dietTxt = { omni: "everything", pesc: "pescatarian", veg: "vegetarian", vegan: "vegan" }[diet] + (avoid.length ? ", " + avoid.map((a) => ({ halal: "halal", dairy: "no dairy", gluten: "gluten-free", nuts: "no nuts", egg: "no eggs", soy: "no soy", fish: "no fish" })[a]).join(", ") : "");
    const mealsHTML = F.meals.map((m) => m.empty ? `<div class="meal"><header><b>${m.slot[0].toUpperCase() + m.slot.slice(1)}</b><span class="tm">${hhmm(m.time)}</span></header><p class="tip">No ready meal fits all your food choices for this slot. Aim for about ${Math.round(m.target.p)} g protein${young ? "" : ` and ${Math.round(m.target.kcal)} kcal`}.</p></div>`
      : `<div class="meal"><header><b>${hhmm(m.time)} · ${esc(m.name)}${m.pre ? `<span class="tag">before training</span>` : ""}${m.post ? `<span class="tag">after training</span>` : ""}</b><span class="tm">${m.slot}</span></header>
        <ul>${m.items.map(({ k, grams, extra }) => `<li>${extra ? "Extra: " : ""}${esc(FOOD[k][0])}${young ? "" : ` — ${amount(k, grams)}`}</li>`).join("")}</ul>
        ${young ? "" : `<div class="mac">${Math.round(m.tot.kcal)} kcal · ${Math.round(m.tot.p)} g protein · ${Math.round(m.tot.c)} g carbs · ${Math.round(m.tot.f)} g fat</div>`}</div>`).join("");
    const sum = F.meals.reduce((a, m) => (m.tot ? { kcal: a.kcal + m.tot.kcal, p: a.p + m.tot.p, c: a.c + m.tot.c, f: a.f + m.tot.f } : a), { kcal: 0, p: 0, c: 0, f: 0 });
    // weekly shopping list (same day plan × 7, rounded up to sensible units)
    const shop = {};
    F.meals.forEach((m) => (m.items || []).forEach(({ k, grams }) => (shop[k] = (shop[k] || 0) + grams * 7)));
    const shopList = Object.entries(shop).map(([k, g]) => { const name = FOOD[k][0].replace(/ \((raw|dry|cooked|drained)\)/, ""); if (k === "eggs") return `${name}: ${Math.ceil(g / 55)}`; if (k === "milk" || k === "soymilk") return `${name}: ${Math.ceil(g / 1000)} L`; if (k === "banana" || k === "apple") return `${name}s: ${Math.ceil(g / 120)}`; return `${name}: ${g >= 1000 ? (Math.ceil(g / 100) / 10) + " kg" : Math.ceil(g / 50) * 50 + " g"}`; });
    $("food-tab").innerHTML = `
      ${young ? `<div class="note" style="margin-bottom:12px"><b>You're under 18</b>, so TropGym doesn't set calorie targets. Your body is still growing: eat regular meals, plenty of protein, fruit and vegetables, and enough to fuel sport. If you want to change your weight, talk to a doctor or dietitian. Below is a meal schedule with ideas.</div>` : ""}
      ${tg.warn && !young ? `<div class="warn" style="margin-bottom:12px">${esc(tg.warn)}</div>` : ""}
      ${young ? "" : `<section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>Your daily targets</h2><span class="tv-small">${esc(dietTxt)}</span></div>
        <div class="tv-kpis"><div class="tv-kpi"><span>Calories</span><b>${tg.kcal.toLocaleString()}</b></div><div class="tv-kpi"><span>Protein</span><b>${tg.protein} g</b></div><div class="tv-kpi"><span>Carbs</span><b>${tg.carbs} g</b></div><div class="tv-kpi"><span>Fat</span><b>${tg.fat} g</b></div><div class="tv-kpi"><span>Water</span><b>${tg.water} L</b></div></div>
        <p class="tip" style="margin:10px 0 0">You burn about <b>${tg.tdee.toLocaleString()} kcal</b> a day (resting ${tg.bmr.toLocaleString()} kcal × your activity). This plan is ${esc(tg.why)}${Math.abs(tg.weekly) >= 0.05 ? `, about ${tg.weekly > 0 ? "+" : ""}${tg.weekly.toFixed(2)} kg a week` : ""}. Fibre: about ${tg.fibre} g a day.</p>
        <p class="tv-small" style="margin:6px 0 0">These are estimates. Weigh yourself 3–4 mornings a week and compare 2-week averages: if it's not moving the way you want, change by 100–200 kcal a day.</p></section>`}
      <section class="tv-card tv-card--pad" style="margin-top:16px"><div class="tv-card__head" style="margin:0 0 10px"><h2>A day of eating</h2><div class="tv-row noprint"><button class="tv-btn tv-btn--sm" type="button" id="editAns">✎ Change my answers</button><button class="tv-btn tv-btn--sm" type="button" id="otherMeals">🔁 Other meals</button><button class="tv-btn tv-btn--sm" type="button" onclick="print()">Print</button></div></div>
        <p class="tv-small" style="margin:0 0 10px">Wake ${esc(p.wake)} · train ${esc(p.train)} · bed ${esc(p.bed)}${notes.fasting ? " · 8-hour eating window" : ""}. Swap any meal for something similar with about the same protein.</p>
        <div class="meals">${mealsHTML}</div>
        ${young ? "" : `<p class="mac" style="margin-top:10px">Day total: ${Math.round(sum.kcal)} kcal · ${Math.round(sum.p)} g protein · ${Math.round(sum.c)} g carbs · ${Math.round(sum.f)} g fat (target ${tg.kcal} · ${tg.protein} · ${tg.carbs} · ${tg.fat})</p>`}
      </section>
      <div class="wrap" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))">
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>Shopping list for 7 days</h2></div><div class="shop">${shopList.map((s) => `<div>${esc(s)}</div>`).join("")}</div>
          <div class="tv-row noprint" style="margin-top:10px"><button class="tv-btn tv-btn--primary" type="button" id="toShop">Send to TropShop →</button><button class="tv-btn tv-send-btn" type="button" id="sendFood">↗ Other tools…</button><button class="tv-btn" type="button" id="copyShop">Copy</button></div></section>
        <section class="tv-card tv-card--pad tip"><h2 style="margin:0 0 8px;font-size:17px;color:var(--tv-text)">Good to know</h2><ul style="padding-left:18px;margin:0">
          <li><b>Protein</b> spread over the day (${young ? "a palm-sized portion" : `about ${Math.round(tg.protein / F.meals.length)} g`} per meal) builds more muscle than one big serving.</li>
          <li><b>Before training</b> eat carbs and some protein 1.5–3 hours before. <b>After</b>, a normal meal with protein within a couple of hours is enough.</li>
          <li><b>Weekends count</b>: the weekly average matters more than one perfect day.</li>
          ${diet === "vegan" ? "<li><b>Vegan:</b> take vitamin B12, and consider vitamin D and an algae omega-3.</li>" : ""}
          ${avoid.includes("halal") ? "<li><b>Halal:</b> buy halal-certified chicken, turkey and beef; the plan has no pork or alcohol.</li>" : ""}
          <li>This is general guidance, not medical advice. With a health condition, pregnancy or an eating disorder history, talk to a doctor or dietitian first.</li></ul></section>
      </div>`;
    state.lastShop = shopList;
  }
  /* =====================================================================
     LOG (workout tracker)
     ===================================================================== */
  const LIB = [...new Set(EX.map((e) => e.name))];
  let date = dayKey();
  const e1rm = (w, r) => (r > 0 && w > 0 ? (r === 1 ? w : w * (1 + r / 30)) : 0);
  const workout = (d, create) => { let w = state.workouts.find((x) => x.date === d); if (!w && create) { w = { id: uid(), date: d, items: [] }; state.workouts.push(w); } return w; };
  const allNames = () => [...new Set([...LIB, ...state.workouts.flatMap((w) => w.items.map((i) => i.ex))])].sort();
  function lastTime(ex, before) { const ws = state.workouts.filter((w) => w.date < before && w.items.some((i) => i.ex === ex)).sort((a, b) => (a.date < b.date ? 1 : -1)); return ws.length ? ws[0].items.find((i) => i.ex === ex) : null; }
  function bests(ex, before) { let w = 0, r = 0, e = 0; state.workouts.filter((x) => !before || x.date < before).forEach((wk) => wk.items.filter((i) => i.ex === ex).forEach((i) => i.sets.filter((s) => s.done).forEach((s) => { w = Math.max(w, num(s.w)); r = Math.max(r, num(s.r)); e = Math.max(e, e1rm(num(s.w), num(s.r))); }))); return { w, r, e }; }
  function renderWorkout() {
    const w = workout(date);
    const rel = Math.round((parseDay(dayKey()) - parseDay(date)) / 864e5);
    $("wTitle").textContent = rel === 0 ? "Today's workout" : rel === 1 ? "Yesterday's workout" : `Workout · ${parseDay(date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}`;
    $("exNames").innerHTML = allNames().map((n) => `<option value="${esc(n)}">`).join("");
    const wd = (parseDay(date).getDay() + 6) % 7, pd = state.plan && state.plan.days.find((d) => d.wd === wd);
    $("startBar").innerHTML = state.plan ? `<span class="tv-small">From your program:</span>${state.plan.days.map((d) => `<button class="tv-btn tv-btn--sm${pd === d ? " tv-btn--primary" : ""}" type="button" data-start="${d.wd}">${WEEKDAY[d.wd].slice(0, 3)} · ${esc(d.title)}</button>`).join("")}` : "";
    const items = w ? w.items : [];
    $("exlist").innerHTML = items.map((it, k) => {
      const last = lastTime(it.ex, date), pb = bests(it.ex, date);
      return `<div class="ex" data-k="${k}"><div class="ex__top"><b>${esc(it.ex)}</b><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-act="copy" ${last ? "" : "disabled"}>Same as last time</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="delex" aria-label="Remove exercise">✕</button></div>
        <div class="last">${it.target ? `Target ${esc(it.target)} reps · ` : ""}${last ? `Last time: ${last.sets.filter((s) => s.done || s.r).map((s) => `${s.r}×${s.w || 0}`).join(", ")}` : "First time logging this one"}${pb.e ? ` · best e1RM ${pb.e.toFixed(1)} ${state.unit}` : ""}</div>
        <div class="set sethead"><span>Set</span><span>Reps</span><span>${state.unit}</span><span>Done</span><span></span></div>
        ${it.sets.map((s, j) => { const isPr = s.done && pb.e && e1rm(num(s.w), num(s.r)) > pb.e + 1e-9; return `<div class="set ${isPr ? "pr" : ""}" data-j="${j}"><span class="n">${j + 1}${isPr ? "🏆" : ""}</span><input class="tv-input" inputmode="numeric" data-f="r" value="${esc(s.r)}" placeholder="${last && last.sets[j] ? esc(last.sets[j].r) : esc((it.target || "8").split(/[–-]/).pop().replace(/\D.*/, "") || "8")}" aria-label="Reps"><input class="tv-input" inputmode="decimal" data-f="w" value="${esc(s.w)}" placeholder="${last && last.sets[j] ? esc(last.sets[j].w) : "0"}" aria-label="Weight"><button type="button" class="chk ${s.done ? "on" : ""}" data-act="done" aria-label="Set done" aria-pressed="${!!s.done}">✓</button><button class="tv-icon-btn" type="button" data-act="delset" aria-label="Remove set">−</button></div>`; }).join("")}
        <button class="tv-btn tv-btn--sm" type="button" data-act="addset">＋ Set</button></div>`;
    }).join("");
    $("noEx").hidden = items.length > 0;
  }
  function renderSide() {
    const today = parseDay(dayKey());
    const wk = (d) => { const x = parseDay(d); const m = new Date(x); m.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(m); };
    const done = state.workouts.filter((w) => w.items.some((i) => i.sets.some((s) => s.done)));
    const thisWeek = done.filter((w) => wk(w.date) === wk(dayKey())).length;
    const weeks = new Set(done.map((w) => wk(w.date)));
    let streak = 0; const c = new Date(today); c.setDate(c.getDate() - ((c.getDay() + 6) % 7));
    if (!weeks.has(dayKey(c))) c.setDate(c.getDate() - 7);
    while (weeks.has(dayKey(c))) { streak++; c.setDate(c.getDate() - 7); }
    const vol = done.filter((w) => (today - parseDay(w.date)) / 864e5 < 30).reduce((a, w) => a + w.items.reduce((b, i) => b + i.sets.filter((s) => s.done).reduce((x, s) => x + num(s.r) * num(s.w), 0), 0), 0);
    const goal = state.plan ? state.plan.days.length : null;
    $("kpis").innerHTML = `<div class="tv-kpi"><span>Workouts this week</span><b>${thisWeek}${goal ? ` / ${goal}` : ""}</b></div><div class="tv-kpi"><span>Weeks in a row</span><b>${streak}</b></div><div class="tv-kpi"><span>Volume, last 30 days</span><b>${Math.round(vol).toLocaleString()} ${state.unit}</b></div><div class="tv-kpi"><span>Workouts logged</span><b>${done.length}</b></div>`;
    const names = [...new Set(state.workouts.flatMap((w) => w.items.map((i) => i.ex)))].sort();
    if (!names.includes(state.prog)) state.prog = names[0] || "";
    $("progEx").innerHTML = names.map((n) => `<option ${n === state.prog ? "selected" : ""}>${esc(n)}</option>`).join("") || `<option>No data yet</option>`;
    const b = bests(state.prog);
    $("prs").innerHTML = `<div><span>Heaviest</span><b>${b.w || "—"} ${b.w ? state.unit : ""}</b></div><div><span>Most reps</span><b>${b.r || "—"}</b></div><div><span>Est. 1RM</span><b>${b.e ? b.e.toFixed(1) : "—"}</b></div>`;
    const pts = state.workouts.filter((w) => w.items.some((i) => i.ex === state.prog)).sort((a, b) => (a.date < b.date ? -1 : 1)).map((w) => ({ d: w.date, v: Math.max(0, ...w.items.filter((i) => i.ex === state.prog).flatMap((i) => i.sets.filter((s) => s.done).map((s) => e1rm(num(s.w), num(s.r))))) })).filter((p) => p.v > 0);
    if (pts.length) {
      const lo = Math.min(...pts.map((p) => p.v)) * 0.95, hi = Math.max(...pts.map((p) => p.v)) * 1.03;
      const X = (i) => (pts.length === 1 ? 170 : 14 + (i / (pts.length - 1)) * 312), Y = (v) => 150 - ((v - lo) / Math.max(1e-9, hi - lo)) * 130;
      $("chart").innerHTML = `<polyline fill="none" stroke="var(--tv-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${pts.map((p, i) => `${X(i)},${Y(p.v)}`).join(" ")}"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3.5" fill="var(--tv-accent)"><title>${p.d}: ${p.v.toFixed(1)}</title></circle>`).join("")}<text x="4" y="14" font-size="11" fill="var(--tv-text-3)">${hi.toFixed(0)}</text><text x="4" y="164" font-size="11" fill="var(--tv-text-3)">${lo.toFixed(0)}</text>`;
    } else $("chart").innerHTML = `<text x="170" y="90" text-anchor="middle" font-size="13" fill="var(--tv-text-3)">Finish some sets to see your progress</text>`;
    $("hist").innerHTML = done.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 12).map((w) => `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title">${parseDay(w.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</div><div class="tv-item__meta">${w.items.filter((i) => i.sets.some((s) => s.done)).map((i) => esc(i.ex)).join(" · ")}</div></div><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-open="${w.date}">Open</button></li>`).join("") || `<li class="tv-small">Your workouts appear here.</li>`;
  }
  const renderLog = () => { renderWorkout(); renderSide(); };
  function addExercise(name, opts = {}) {
    name = name.trim().slice(0, 60);
    if (!name) return;
    const w = workout(date, true);
    if (w.items.some((i) => i.ex.toLowerCase() === name.toLowerCase())) { if (!opts.quiet) TV.toast("Already in this workout"); return; }
    const known = allNames().find((n) => n.toLowerCase() === name.toLowerCase());
    w.items.push({ ex: known || name, target: opts.target || "", rest: opts.rest || 0, sets: Array.from({ length: opts.sets || 3 }, () => ({ r: "", w: "", done: false })) });
    $("exIn").value = "";
    save(); renderLog();
  }
  function startDay(wd) {
    const d = state.plan && state.plan.days.find((x) => x.wd === +wd); if (!d) return;
    d.exs.forEach((x) => addExercise(x.name, { sets: x.sets, target: x.reps, rest: x.rest, quiet: true }));
    TV.toast(`${d.title} added to ${date === dayKey() ? "today" : "this day"}`);
    tab("log");
  }
  $("addEx").addEventListener("click", () => addExercise($("exIn").value));
  $("exIn").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addExercise($("exIn").value); } });
  $("exlist").addEventListener("input", (e) => { const f = e.target.dataset.f; if (!f) return; const w = workout(date); const it = w.items[+e.target.closest("[data-k]").dataset.k]; it.sets[+e.target.closest("[data-j]").dataset.j][f] = e.target.value.slice(0, 8); save(); });
  $("exlist").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const w = workout(date), k = +b.closest("[data-k]").dataset.k, it = w.items[k], act = b.dataset.act;
    if (act === "delex") { if (it.sets.some((s) => s.done) && !confirm(`Remove ${it.ex} from this workout?`)) return; w.items.splice(k, 1); if (!w.items.length) state.workouts = state.workouts.filter((x) => x !== w); }
    if (act === "addset") { const prev = it.sets[it.sets.length - 1] || { r: "", w: "" }; it.sets.push({ r: prev.r, w: prev.w, done: false }); }
    if (act === "delset") { it.sets.splice(+b.closest("[data-j]").dataset.j, 1); if (!it.sets.length) it.sets.push({ r: "", w: "", done: false }); }
    if (act === "copy") { const last = lastTime(it.ex, date); if (last) it.sets = last.sets.map((s) => ({ r: s.r, w: s.w, done: false })); }
    if (act === "done") {
      const j = +b.closest("[data-j]").dataset.j, s = it.sets[j], last = lastTime(it.ex, date);
      if (!s.r && last && last.sets[j]) { s.r = last.sets[j].r; s.w = last.sets[j].w; }
      if (!s.r) { TV.toast("Fill in the reps first"); return; }
      s.done = !s.done;
      if (s.done) { startRest(state.rest === "auto" ? it.rest || 90 : +state.rest); const pb = bests(it.ex, date); if (pb.e && e1rm(num(s.w), num(s.r)) > pb.e + 1e-9) TV.toast(`🏆 New record on ${it.ex}!`); TV.log("tropgym", "Trained", it.ex); }
    }
    save(); renderLog();
  });
  let restEnd = 0, restIv = 0;
  function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.25, 0.5].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.15, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.18); o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.2); }); } catch (e) {} if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
  function startRest(secs) {
    if (!secs) return;
    restEnd = Date.now() + secs * 1000; $("timer").hidden = false; clearInterval(restIv);
    const tick = () => { const s = Math.ceil((restEnd - Date.now()) / 1000); if (s <= 0) { clearInterval(restIv); $("tLeft").textContent = "Go!"; beep(); setTimeout(() => { $("timer").hidden = true; }, 3000); return; } $("tLeft").textContent = `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
    tick(); restIv = setInterval(tick, 250);
  }
  $("timer").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) restEnd += +b.dataset.t * 1000; });
  $("tStop").addEventListener("click", () => { clearInterval(restIv); $("timer").hidden = true; });
  const seg = (id, v) => $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === String(v)));
  $("restSel").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.rest = b.dataset.v === "auto" ? "auto" : +b.dataset.v; save(); seg("restSel", state.rest); } });
  $("unitSel").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.unit = b.dataset.v; save(); seg("unitSel", state.unit); renderLog(); } });
  $("progEx").addEventListener("change", () => { state.prog = $("progEx").value; save(); renderSide(); });
  $("wDate").value = date;
  $("wDate").addEventListener("change", () => { if ($("wDate").value) { date = $("wDate").value; renderLog(); } });
  $("hist").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) { date = b.dataset.open; $("wDate").value = date; renderLog(); window.scrollTo({ top: 0, behavior: "smooth" }); } });
  $("csvBtn").addEventListener("click", () => { const rows = []; state.workouts.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((w) => w.items.forEach((i) => i.sets.forEach((s, j) => { if (s.done) rows.push([w.date, `"${i.ex.replace(/"/g, '""')}"`, j + 1, s.r, s.w, state.unit].join(",")); }))); TV.download("workouts.csv", "date,exercise,set,reps,weight,unit\r\n" + rows.join("\r\n"), "text/csv"); });
  $("backupBtn").addEventListener("click", () => TV.download(`tropgym-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.workouts)) throw 0; state = { unit: "kg", rest: "auto", prog: "", ...j }; state.profile = { ...DEF, ...(state.profile || {}) }; save(); fillAsk(); renderPlan(); renderFood(); renderLog(); TV.toast("Imported"); } catch (err) { TV.toast("That file isn't a TropGym backup"); } });
  /* =====================================================================
     TABS + GLOBAL EVENTS
     ===================================================================== */
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    $("plan-tab").hidden = t !== "plan"; $("food-tab").hidden = t !== "food"; $("log-tab").hidden = t !== "log";
    ask.hidden = t === "log" || (!!state.plan && !state.editAsk) || (t === "food" && !!state.plan);
    if (t === "log") renderLog();
    if (t === "food") renderFood();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) tab(b.dataset.v); });
  document.addEventListener("click", (e) => {
    const s = e.target.closest("[data-start]"); if (s) { if (state.tab !== "log") { date = dayKey(); $("wDate").value = date; } startDay(s.dataset.start); return; }
    if (e.target.closest("#reshuffle")) { const notes = readNote(P().note); const v = (state.shuffle = (state.shuffle || 0) + 1); const p = { ...P() }; const pl = buildProgram(p, notes); pl.days.forEach((d, i) => { /* rotate accessory choices */ d.exs = d.exs.map((x) => { if (x.tier === 1) return x; const list = candidates(x.pat, { ...p, equip: notes.equip || p.equip }, pl.limits).filter((c) => !d.exs.some((y) => y !== x && y.name === c.name)); const c = list[(list.findIndex((y) => y.name === x.name) + v) % list.length] || { name: x.name, cue: x.cue }; return { ...x, name: c.name, cue: c.cue }; }); }); state.plan = pl; state.planFor = JSON.stringify(P()); save(); renderPlan(); return; }
    const sp = e.target.closest("#sendPlan");
    if (sp) { TV.sendMenu(sp, () => { const pl = state.plan; if (!pl) return null; return { kind: "text", title: "My training week", text: pl.days.map((d) => `## ${WEEKDAY[d.wd]} · ${d.title}\n` + d.exs.map((x) => `- [ ] ${x.name}: ${x.sets} × ${x.reps}`).join("\n") + (d.finisher ? `\n- [ ] Finisher: ${d.finisher}` : "")).join("\n\n") }; }, ["text"]); return; }
    const sf = e.target.closest("#sendFood");
    if (sf) { TV.sendMenu(sf, () => ({ kind: "items", title: "Food for the week", items: (state.lastShop || []).map((x) => { const [n, q] = x.split(": "); return `${q} ${n}`; }) }), ["items"]); return; }
    if (e.target.closest("#editAns")) { state.editAsk = !state.editAsk; save(); tab(state.tab === "log" ? "plan" : state.tab === "food" ? "plan" : "plan"); if (state.editAsk) ask.scrollIntoView({ behavior: "smooth" }); return; }
    if (e.target.closest("#otherMeals")) { state.food = { seed: (state.food?.seed || 0) + 1 }; save(); renderFood(); return; }
    if (e.target.closest("#copyShop")) { navigator.clipboard?.writeText((state.lastShop || []).map((x) => "- " + x).join("\n")).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy")); return; }
    if (e.target.closest("#toShop")) {
      const items = (state.lastShop || []).map((x) => { const [n, q] = x.split(": "); return `${q} ${n}`; });
      TV.send("tropshop", { kind: "items", title: "Food for the week", items });
    }
  });
  seg("restSel", state.rest); seg("unitSel", state.unit);
  window.TropGym = { e1rm, readNote, buildProgram, targets, buildFood, schedule, EX, MEALS, state: () => state };
  fillAsk(); renderPlan();
  tab(["plan", "food", "log"].includes(state.tab) ? state.tab : "plan");
})();
