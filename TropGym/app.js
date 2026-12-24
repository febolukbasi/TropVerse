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
  // flags: k = hard on knees, l = hard on lower back, s = hard on shoulders, r = hard on wrists, e = hard on elbows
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
    ["Cable pull-through", "hinge", "g", "", "Face away from a low cable, hinge back, then drive your hips forward."],
    ["Single-leg Romanian deadlift", "hinge", "dw", "", "Hinge on one leg, hips square, reach a dumbbell to a low point."],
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
    ["Machine shoulder press", "vpush", "g", "", "Handles at shoulder height, press up without arching your back."],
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
    ["Hip abduction machine", "glute", "g", "", "Lean slightly forward, push your knees out, pause."],
    ["Frog pump", "glute", "w", "", "Soles together, knees out, short fast hip bridges."],
    ["Standing calf raise", "calf", "gbdw", "", "Full stretch at the bottom, pause at the top. On a step for more range."],
    ["Seated calf raise", "calf", "g", "", "Knees under the pad, full stretch, pause at the top."],
    ["Cable fly", "fly", "g", "", "Slight bend in the elbows, hug a big tree."],
    ["Pec deck", "fly", "g", "", "Elbows slightly bent, squeeze your chest in the middle."],
    ["Dumbbell fly", "fly", "bd", "s", "Lower only to where your chest stretches, not further."],
    ["Lateral raise", "side", "gbd", "", "Raise to shoulder height, lead with the elbows, light weight."],
    ["Cable lateral raise", "side", "g", "", "Cable from the side, smooth and constant tension."],
    ["Band lateral raise", "side", "band", "", "Stand on the band, raise to shoulder height."],
    ["Lateral raise with water bottles", "side", "w", "", "Two full 1.5 L bottles or a light bag in each hand; slow and controlled."],
    ["Face pull", "rear", "g", "", "Rope to your forehead, pull apart; great for posture."],
    ["Reverse pec deck", "rear", "g", "", "Arms almost straight, open out to the sides, squeeze your shoulder blades."],
    ["Reverse dumbbell fly", "rear", "bd", "", "Hinge forward, raise the dumbbells out to the sides."],
    ["Band pull-apart", "rear", "band", "", "Arms straight, pull the band apart to your chest."],
    ["Prone Y-raise", "rear", "w", "", "Lie face-down, raise your arms in a Y, thumbs up."],
    ["Dumbbell curl", "bi", "gbd", "", "Elbows still, no swinging."],
    ["Hammer curl", "bi", "gbd", "", "Palms facing each other; also builds the forearm."],
    ["Incline dumbbell curl", "bi", "gbd", "", "Lie back on an incline bench, arms hanging, curl without moving your elbows forward."],
    ["Cable curl", "bi", "g", "", "Constant tension, squeeze at the top."],
    ["Preacher curl", "bi", "g", "", "Upper arms on the pad, lower all the way down slowly."],
    ["Barbell curl", "bi", "gb", "re", "Elbows pinned to your sides."],
    ["Band curl", "bi", "band", "", "Stand on the band, curl up slowly."],
    ["Backpack curl", "bi", "w", "", "Curl a loaded backpack by the handle, elbows still."],
    ["Chin-up (slow lowering)", "bi", "bar", "", "Use a chin-up for biceps: lower in 4 seconds."],
    ["Triceps pushdown", "tri", "g", "", "Elbows pinned, push down and squeeze."],
    ["Overhead cable extension", "tri", "g", "e", "Face away from the cable, elbows by your head, straighten your arms."],
    ["Overhead dumbbell extension", "tri", "gbd", "se", "One dumbbell with both hands behind your head, elbows forward."],
    ["Skull crusher", "tri", "gbd", "re", "Lower the weight to your forehead or just behind, elbows still."],
    ["Dip", "tri", "g", "se", "Lean slightly forward, lower until your shoulders are level with your elbows."],
    ["Close-grip push-up", "tri", "w", "re", "Hands under your shoulders, elbows close to your body."],
    ["Bench dip", "tri", "dw", "se", "Hands on a bench behind you, lower until elbows reach 90°."],
    ["Band pushdown", "tri", "band", "", "Band anchored high, push down."],
    ["Triceps kickback with a bottle", "tri", "w", "", "Hinge forward, elbow by your side, straighten your arm back."],
    ["Plank", "core", "gbdw", "", "Straight line from head to heels; count seconds as reps."],
    ["Dead bug", "core", "gbdw", "", "Lower back pressed into the floor, move opposite arm and leg slowly."],
    ["Hanging knee raise", "core", "gbar", "", "Hang from the bar, bring your knees up without swinging."],
    ["Cable crunch", "core", "g", "l", "Kneel, crunch your ribs towards your hips."],
    ["Ab wheel rollout", "core", "gbd", "l", "From your knees, roll out only as far as your back stays flat."],
    ["Pallof press", "obl", "gband", "", "Resist the cable or band pulling you sideways; great for the lower back."],
    ["Side plank", "obl", "gbdw", "", "Hips high, hold each side."],
    ["Cable woodchopper", "obl", "g", "", "Rotate from your hips and upper back with long arms, control it back."],
    ["Suitcase carry", "obl", "gbd", "", "Heavy dumbbell in one hand, walk tall without leaning to the side."],
    ["Bicycle crunch", "obl", "gbdw", "", "Slowly: elbow towards the opposite knee, lower back pressed down."],
    ["Hanging oblique knee raise", "obl", "gbar", "", "Hang and raise your knees up to one side, then the other."],
  ].map(([name, pat, eq, fl, cue]) => ({ name, pat, eq, fl, cue }));
  const PATNAME = { squat: "squat", hinge: "hinge", hpush: "chest press", ipush: "incline press", vpush: "shoulder press", hpull: "row", vpull: "pull-down / pull-up", lunge: "single-leg", quad: "quads", ham: "hamstrings", glute: "glutes", calf: "calves", fly: "chest", side: "side delts", rear: "rear delts", bi: "biceps", tri: "triceps", core: "core", obl: "obliques" };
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
    chest: ["Chest and triceps", [["hpush", 1, 1], ["ipush", 1, 2], ["fly", 3, 3], ["hpush", 2, 4], ["tri", 3, 5], ["tri", 3, 6]]],
    back: ["Back and biceps", [["vpull", 1, 1], ["hpull", 1, 2], ["hpull", 2, 3], ["vpull", 2, 4], ["rear", 3, 5], ["bi", 3, 6]]],
    shoulders: ["Shoulders and core", [["vpush", 1, 1], ["side", 2, 2], ["rear", 3, 3], ["side", 3, 4], ["core", 3, 5], ["obl", 3, 6]]],
    arms: ["Arms", [["bi", 2, 1], ["tri", 2, 2], ["bi", 3, 3], ["tri", 3, 4], ["rear", 3, 5], ["core", 3, 6]]],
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
  const LOWER = new Set(["lower", "legs", "fullA", "fullB", "fullC", "circuit"]);
  const FOCUS_PATS = { chest: ["hpush", "fly"], back: ["vpull", "hpull"], shoulders: ["side", "rear"], arms: ["bi", "tri"], legs: ["quad", "ham"], glutes: ["glute", "hinge"], core: ["core", "obl"] };
  // areas you're already strong in: these patterns get fewer sets and are cut first
  const STRONG_PATS = { chest: ["fly", "ipush"], back: ["rear"], shoulders: ["side", "rear"], arms: ["bi", "tri"], legs: ["quad", "ham", "calf", "lunge"], glutes: ["glute"], core: ["core", "obl"] };
  const AREA = { chest: "chest", back: "back", shoulders: "shoulders", arms: "arms", legs: "legs", glutes: "glutes", core: "core" };
  const LOOKS = {
    belly: { label: "Flatter stomach", focus: ["core"], cardio: 1, steps: 1000, said: "Flatter stomach: fat loss first, plus core and obliques", tip: "You can't burn fat from one spot: belly and side fat (love handles) go as your overall body fat drops, and for most people it's the last place to go. That's why your plan puts calories, steps and cardio first. The extra core and oblique work (side planks, Pallof presses, woodchoppers, knee raises) makes the muscles underneath stronger and more visible once the fat comes off. Track your waist, not just the scale." },
    lean: { label: "Lean and defined", focus: [], cardio: 1, steps: 1000, said: "Look lean: fat loss, steps and cardio", tip: "Looking lean is mostly about body fat: a calorie deficit, plenty of protein, steps and cardio do the work. Keep lifting heavy so the muscle you have stays; that's what makes you look “toned” instead of just smaller." },
    jacked: { label: "Jacked", focus: ["shoulders", "chest", "arms", "back"], said: "Look jacked: extra shoulders, chest, arms and back", tip: "The “jacked” look comes from the muscles people see first: side delts (shoulder width), upper chest, arms and upper back. Your plan adds sets for them. Aim for 10–20 hard sets per muscle a week, train each twice a week, and eat enough: muscle needs at least maintenance calories, ideally a small surplus." },
    vtaper: { label: "V-taper", focus: ["back", "shoulders"], said: "V-taper: extra back and shoulders", tip: "A V-taper is wide lats and side delts over a tight waist. Pull-ups or pulldowns, rows and lateral raises get extra sets, and a lower body fat makes the shape show." },
    glutes: { label: "Bigger glutes", focus: ["glutes"], said: "Bigger glutes: extra hip thrusts, RDLs and glute work", tip: "Glutes grow from heavy hip work: hip thrusts, Romanian deadlifts, split squats and abduction, 2–3 times a week, 10–20 sets a week. Push the weight up over time and go deep on split squats and lunges." },
    posture: { label: "Better posture", focus: ["back"], posture: true, said: "Posture: rows, face pulls, rear delts", tip: "Rows, face pulls and rear-delt work strengthen your upper back; the chest and hip-flexor stretches in your cool-downs undo sitting. Set a reminder to stand up every hour." },
  };
  const WEEKDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // per 100 g: name, kcal, protein, carbs, fat, tags, picker group, log-only
  // tags: m meat, p pork, f fish, c shellfish, d dairy, e egg, g gluten, n nuts, s soy, w whey
  const FOOD = {
    chicken: ["Chicken breast (raw)", 120, 22.5, 0, 2.6, "m", "meat"], chickthigh: ["Chicken thigh, skinless (raw)", 121, 19.7, 0, 4.1, "m", "meat"], chickcooked: ["Chicken breast (cooked)", 165, 31, 0, 3.6, "m", "meat"],
    turkey: ["Turkey breast slices", 105, 22, 1, 1.5, "m", "meat"], turkeymince: ["Turkey mince, 5% fat (raw)", 130, 21, 0, 5, "m", "meat"],
    beef: ["Lean beef mince 5% (raw)", 137, 21, 0, 5, "m", "meat"], steak: ["Lean beef steak, e.g. sirloin (raw)", 140, 22, 0, 5.5, "m", "meat"], ham: ["Cooked ham slices", 107, 18, 1.5, 3.5, "mp", "meat"],
    salmon: ["Salmon (raw)", 208, 20, 0, 13, "f", "fish"], smokedsalmon: ["Smoked salmon", 117, 18.3, 0, 4.3, "f", "fish"], tuna: ["Tuna in water (drained)", 116, 26, 0, 1, "f", "fish"], cod: ["White fish, e.g. cod (raw)", 82, 18, 0, 0.7, "f", "fish"], sardines: ["Sardines in olive oil (drained)", 208, 24.6, 0, 11.5, "f", "fish"], shrimp: ["Prawns / shrimp (raw)", 85, 20, 0.2, 0.5, "fc", "fish"],
    eggs: ["Eggs", 143, 12.6, 0.7, 9.5, "e", "dairy"], eggwhite: ["Egg whites (carton)", 52, 10.9, 0.7, 0.2, "e", "dairy"],
    skyr: ["Skyr (plain)", 62, 11, 4, 0.2, "d", "dairy"], quark: ["Low-fat quark", 66, 12, 4, 0.2, "d", "dairy"], greekyog: ["Greek yoghurt 0% fat", 59, 10.2, 3.6, 0.4, "d", "dairy"], cottage: ["Cottage cheese", 98, 11, 3.4, 4.3, "d", "dairy"],
    cheese: ["Cheese, e.g. Gouda or cheddar", 356, 25, 2.2, 27, "d", "dairy"], feta: ["Feta", 264, 14, 4, 21, "d", "dairy"], mozz: ["Mozzarella, light", 165, 19, 1, 9.5, "d", "dairy"], halloumi: ["Halloumi", 321, 21, 2.2, 25, "d", "dairy"], milk: ["Semi-skimmed milk", 46, 3.4, 4.8, 1.5, "d", "dairy"],
    whey: ["Whey protein powder", 400, 78, 8, 6, "dw", "dairy"], butter: ["Butter", 717, 0.9, 0.1, 81, "d", "fat"],
    pea: ["Vegan protein powder (pea)", 380, 75, 5, 6, "", "plant"], oatmilk: ["Oat milk (unsweetened)", 45, 1, 6.5, 1.5, "", "plant"], bakedbeans: ["Baked beans in tomato sauce", 78, 4.7, 12.9, 0.2, "", "plant"], tofu: ["Firm tofu", 144, 17.3, 2.8, 8.7, "s", "plant"], tempeh: ["Tempeh", 192, 20, 7.6, 10.8, "s", "plant"], edamame: ["Edamame beans (frozen, shelled)", 121, 11.9, 8.9, 5.2, "s", "plant"], seitan: ["Seitan", 140, 25, 6, 2, "g", "plant"],
    soymilk: ["Soy milk (unsweetened)", 39, 3.3, 0.6, 1.8, "s", "plant"], soyog: ["Soy yoghurt (plain)", 55, 4, 2.5, 2.7, "s", "plant"],
    lentils: ["Lentils (cooked)", 116, 9, 20, 0.4, "", "plant"], chickpeas: ["Chickpeas (cooked)", 164, 8.9, 27.4, 2.6, "", "plant"], blackbeans: ["Black beans (cooked)", 132, 8.9, 23.7, 0.5, "", "plant"], beans: ["Kidney beans (cooked)", 127, 8.7, 22.8, 0.5, "", "plant"], hummus: ["Hummus", 166, 7.9, 14, 9.6, "", "plant"],
    oats: ["Oats", 389, 16.9, 66, 6.9, "", "carb"], rice: ["Rice (dry)", 360, 7, 79, 0.6, "", "carb"], ricecooked: ["Rice (cooked, or a microwave pouch)", 130, 2.7, 28, 0.3, "", "carb"], pasta: ["Pasta (dry)", 371, 13, 75, 1.5, "g", "carb"], quinoa: ["Quinoa (dry)", 368, 14, 64, 6, "", "carb"], couscous: ["Couscous (dry)", 376, 12.8, 77, 0.6, "g", "carb"], ricenoodles: ["Rice noodles (dry)", 364, 6, 80, 0.6, "", "carb"],
    potato: ["Potatoes", 77, 2, 17, 0.1, "", "carb"], sweetpot: ["Sweet potato", 86, 1.6, 20, 0.1, "", "carb"], bread: ["Wholegrain bread", 247, 13, 41, 3.4, "g", "carb"], bagel: ["Bagel (plain)", 257, 10, 50, 1.6, "g", "carb"], wrap: ["Wholewheat wraps", 310, 8, 52, 8, "g", "carb"], ricecake: ["Rice cakes", 387, 8, 81, 2.8, "", "carb"],
    banana: ["Banana", 89, 1.1, 23, 0.3, "", "fruit"], berries: ["Berries (fresh or frozen)", 50, 0.7, 12, 0.3, "", "fruit"], apple: ["Apple", 52, 0.3, 14, 0.2, "", "fruit"], orange: ["Orange", 47, 0.9, 12, 0.1, "", "fruit"], dates: ["Dates", 282, 2.5, 75, 0.4, "", "fruit"], honey: ["Honey", 304, 0.3, 82, 0, "", "fruit"],
    veg: ["Mixed vegetables", 35, 2, 6, 0.3, "", "fruit"], broccoli: ["Broccoli", 34, 2.8, 7, 0.4, "", "fruit"], spinach: ["Spinach", 23, 2.9, 3.6, 0.4, "", "fruit"], peppers: ["Peppers", 26, 1, 6, 0.3, "", "fruit"], mushrooms: ["Mushrooms", 22, 3.1, 3.3, 0.3, "", "fruit"], salad: ["Salad and tomato", 18, 1, 3, 0.2, "", "fruit"], passata: ["Passata / chopped tomatoes", 30, 1.4, 5, 0.2, "", "fruit"],
    oil: ["Olive oil", 884, 0, 0, 100, "", "fat"], pb: ["Peanut butter", 588, 25, 20, 50, "n", "fat"], almonds: ["Almonds", 579, 21, 22, 50, "n", "fat"], avocado: ["Avocado", 160, 2, 9, 15, "", "fat"], seeds: ["Pumpkin seeds", 559, 30, 11, 49, "", "fat"], chia: ["Chia seeds", 486, 16.5, 42, 31, "", "fat"], choc: ["Dark chocolate (70%+)", 598, 7.8, 46, 43, "", "fat"], coconut: ["Coconut milk, light", 73, 0.6, 1.6, 7, "", "fat"],
    // only for the food log
    pastacooked: ["Pasta (cooked)", 158, 5.8, 31, 0.9, "g", "", 1], fries: ["Chips / fries", 312, 3.4, 41, 15, "", "", 1], pizza: ["Pizza (cheese)", 266, 11, 33, 10, "gd", "", 1], burger: ["Burger in a bun", 254, 13, 28, 10, "gm", "", 1],
    cereal: ["Breakfast cereal (cornflakes)", 357, 7.5, 84, 0.4, "g", "", 1], croissant: ["Croissant", 406, 8.2, 46, 21, "gd", "", 1], crisps: ["Crisps / potato chips", 536, 7, 53, 35, "", "", 1], icecream: ["Ice cream", 207, 3.5, 24, 11, "d", "", 1], milkchoc: ["Milk chocolate", 535, 7.7, 59, 30, "d", "", 1],
    probar: ["Protein bar (typical)", 360, 30, 38, 12, "dw", "", 1], oj: ["Orange juice", 45, 0.7, 10.4, 0.2, "", "", 1], cola: ["Cola (regular)", 42, 0, 10.6, 0, "", "", 1], beer: ["Beer (5%)", 43, 0.5, 3.6, 0, "g", "", 1], wine: ["Wine", 83, 0.1, 2.6, 0, "", "", 1], latte: ["Latte / cappuccino", 45, 3, 4.5, 1.6, "d", "", 1],
  };
  // handy units for logging and for the meal plan
  const UNIT = { eggs: [55, "egg"], banana: [120, "banana"], apple: [150, "apple"], orange: [140, "orange"], bread: [35, "slice"], bagel: [85, "bagel"], wrap: [60, "wrap"], whey: [30, "scoop"], pea: [30, "scoop"], oil: [10, "tbsp"], butter: [10, "tsp"], pb: [16, "tbsp"], ricecake: [9, "rice cake"], milk: [250, "glass"], soymilk: [250, "glass"], oatmilk: [250, "glass"], bakedbeans: [415, "tin"], dates: [8, "date"], honey: [20, "tbsp"], pizza: [110, "slice"], croissant: [60, "croissant"], beer: [330, "can"], cola: [330, "can"], wine: [150, "glass"], oj: [250, "glass"], latte: [300, "mug"], probar: [60, "bar"], burger: [220, "burger"], choc: [10, "square"], milkchoc: [45, "bar"] };
  const FGROUP = { meat: "Meat", fish: "Fish and seafood", dairy: "Dairy and eggs", plant: "Plant protein", carb: "Carbs", fruit: "Fruit and veg", fat: "Fats, nuts and extras" };
  // words people use → the exact foods they mean (the longest matching phrase wins, so "cottage cheese" never also means "cheese")
  const FALIAS = [
    ["chicken breasts?", ["chicken", "chickcooked"]], ["chicken thighs?", ["chickthigh"]], ["chicken", ["chicken", "chickthigh", "chickcooked"]],
    ["turkey mince|minced turkey|ground turkey", ["turkeymince"]], ["turkey", ["turkey", "turkeymince"]],
    ["beef mince|minced beef|ground beef|mince", ["beef"]], ["steaks?", ["steak"]], ["beef", ["beef", "steak"]], ["red meat", ["beef", "steak", "ham"]], ["ham|pork|bacon", ["ham"]],
    ["meat", ["chicken", "chickthigh", "chickcooked", "turkey", "turkeymince", "beef", "steak", "ham"]],
    ["smoked salmon", ["smokedsalmon"]], ["salmon", ["salmon", "smokedsalmon"]], ["tuna", ["tuna"]], ["cod|white fish|haddock|pollock|tilapia|hake", ["cod"]], ["sardines?", ["sardines"]],
    ["prawns?|shrimps?|shellfish", ["shrimp"]], ["seafood", ["salmon", "smokedsalmon", "tuna", "cod", "sardines", "shrimp"]], ["fish", ["salmon", "smokedsalmon", "tuna", "cod", "sardines"]],
    ["egg whites?", ["eggwhite"]], ["eggs?", ["eggs", "eggwhite"]],
    ["skyr", ["skyr"]], ["quark", ["quark"]], ["greek yog(?:h)?urts?", ["greekyog"]], ["soya? yog(?:h)?urts?", ["soyog"]], ["yog(?:h)?urts?", ["greekyog", "soyog", "skyr"]],
    ["cottage cheese|cottage", ["cottage"]], ["feta", ["feta"]], ["mozzarella", ["mozz"]], ["halloumi", ["halloumi"]], ["cheddar|gouda|hard cheese", ["cheese"]], ["cheese", ["cheese", "feta", "mozz", "halloumi"]],
    ["soya? milk", ["soymilk"]], ["oat milk", ["oatmilk"]], ["milk", ["milk"]], ["dairy", ["skyr", "quark", "greekyog", "cottage", "cheese", "feta", "mozz", "halloumi", "milk", "whey", "butter"]],
    ["whey|protein powder|protein shakes?|shakes", ["whey", "pea"]], ["tofu", ["tofu"]], ["tempeh", ["tempeh"]], ["edamame", ["edamame"]], ["seitan", ["seitan"]], ["soya?", ["tofu", "tempeh", "edamame", "soymilk", "soyog"]],
    ["lentils?", ["lentils"]], ["hummus|houmous", ["hummus"]], ["chickpeas?|garbanzos?", ["chickpeas", "hummus"]], ["baked beans", ["bakedbeans"]], ["black beans?", ["blackbeans"]], ["kidney beans?", ["beans"]], ["beans", ["beans", "blackbeans", "bakedbeans"]], ["legumes|pulses", ["lentils", "chickpeas", "beans", "blackbeans"]],
    ["oats|oatmeal|porridge", ["oats"]], ["rice cakes?", ["ricecake"]], ["rice noodles?|noodles", ["ricenoodles"]], ["rice", ["rice", "ricecooked"]], ["pasta|spaghetti|penne", ["pasta"]], ["quinoa", ["quinoa"]], ["couscous", ["couscous"]],
    ["sweet potato(?:es)?", ["sweetpot"]], ["potato(?:es)?", ["potato"]], ["bread|toast|sandwich(?:es)?", ["bread"]], ["bagels?", ["bagel"]], ["wraps?|tortillas?", ["wrap"]],
    ["bananas?", ["banana"]], ["berries|blueberries|strawberries|raspberries", ["berries"]], ["apples?", ["apple"]], ["oranges?", ["orange"]], ["dates", ["dates"]], ["honey", ["honey"]], ["fruit", ["banana", "berries", "apple", "orange"]],
    ["broccoli", ["broccoli"]], ["spinach", ["spinach"]], ["peppers?|capsicums?", ["peppers"]], ["mushrooms?", ["mushrooms"]], ["salads?|lettuce", ["salad"]], ["tomato(?:es)?|tomato sauce|passata", ["passata"]], ["vegetables|veggies|veg|greens", ["veg", "broccoli", "spinach", "peppers", "mushrooms"]],
    ["olive oil", ["oil"]], ["peanut butter|peanuts?", ["pb"]], ["butter", ["butter"]], ["almonds?", ["almonds"]], ["nuts", ["pb", "almonds"]], ["avocados?|avo", ["avocado"]], ["pumpkin seeds", ["seeds"]], ["chia(?: seeds)?", ["chia"]], ["seeds", ["seeds", "chia"]], ["chocolate", ["choc"]], ["coconut(?: milk)?", ["coconut"]],
  ].map(([src, keys]) => ({ re: new RegExp(`\\b(?:${src})\\b`, "g"), keys }));

  // meal templates: slots (b breakfast, l lunch, d dinner, s snack), name, [food, role, min g, max g] (roles: p protein, c carbs, f fat, x fixed), minutes, method, flags (n no cooking, b batch-friendly)
  const MEALS = [
    ["b", "Overnight oats with skyr and berries", [["oats", "c", 30, 120], ["skyr", "p", 150, 400], ["berries", "x", 100], ["chia", "f", 0, 20]], 5, "Mix the oats, skyr, chia and berries in a jar with a splash of water or milk. Leave it in the fridge overnight. Make 3 jars at once.", "nb"],
    ["b", "Eggs on toast with avocado", [["eggs", "p", 110, 275], ["bread", "c", 35, 175], ["avocado", "f", 0, 80], ["spinach", "x", 50]], 10, "Scramble or fry the eggs, toast the bread and mash the avocado on top. Wilt the spinach in the egg pan for 30 seconds.", ""],
    ["b", "Protein oats with banana", [["oats", "c", 30, 120], ["whey", "p", 15, 40], ["milk", "x", 250], ["banana", "x", 120], ["pb", "f", 0, 25]], 5, "Microwave the oats with the milk for 2 minutes. Stir in the protein powder after cooking (it clumps if you cook it), then top with banana and peanut butter.", ""],
    ["b", "Vegan protein oats", [["oats", "c", 30, 120], ["pea", "p", 15, 40], ["soymilk", "x", 250], ["banana", "x", 120], ["seeds", "f", 0, 25]], 5, "Microwave the oats with the soy milk for 2 minutes, stir in the protein powder, top with banana and seeds.", ""],
    ["b", "Tofu scramble with potatoes", [["tofu", "p", 120, 300], ["potato", "c", 100, 400], ["peppers", "x", 100], ["spinach", "x", 50], ["oil", "f", 0, 15]], 20, "Dice and microwave the potatoes for 6 minutes, then crisp them in a pan with half the oil. Crumble the tofu into the pan with a pinch of turmeric, salt and pepper; add the peppers and spinach for the last 3 minutes.", "b"],
    ["b", "Cottage cheese, rice cakes and fruit", [["cottage", "p", 150, 350], ["ricecake", "c", 18, 72], ["apple", "x", 150], ["almonds", "f", 0, 25]], 3, "Spoon the cottage cheese onto the rice cakes, slice the apple, almonds on the side.", "n"],
    ["b", "Greek yoghurt bowl with berries", [["greekyog", "p", 150, 450], ["oats", "c", 0, 70], ["berries", "x", 100], ["almonds", "f", 0, 25]], 3, "Yoghurt in a bowl, top with berries, a handful of oats and chopped almonds.", "n"],
    ["b", "Smoked salmon bagel", [["smokedsalmon", "p", 50, 150], ["bagel", "c", 85, 170], ["avocado", "f", 0, 60], ["spinach", "x", 30]], 5, "Toast the bagel, layer avocado, smoked salmon and spinach. Lemon and black pepper on top.", "n"],
    ["b", "Ham and cheese omelette with toast", [["eggs", "p", 110, 220], ["ham", "p", 30, 90], ["cheese", "f", 0, 30], ["bread", "c", 35, 140]], 10, "Whisk the eggs, pour into a hot non-stick pan, add ham and grated cheese, fold when the top is almost set. Toast on the side.", ""],
    ["b", "Veggie omelette with feta", [["eggs", "p", 110, 275], ["mushrooms", "x", 80], ["peppers", "x", 80], ["bread", "c", 35, 140], ["feta", "f", 0, 40]], 12, "Fry the mushrooms and peppers for 3 minutes, pour in the whisked eggs, crumble feta on top and fold. Toast on the side.", ""],
    ["b", "Banana protein pancakes", [["eggwhite", "p", 100, 300], ["eggs", "x", 55], ["oats", "c", 40, 110], ["banana", "x", 120], ["pb", "f", 0, 20]], 15, "Blend the oats, banana, egg and egg whites into a batter. Cook small pancakes in a non-stick pan, about 2 minutes per side. Peanut butter on top.", ""],
    ["b", "Quark with banana and honey", [["quark", "p", 200, 500], ["banana", "x", 120], ["honey", "c", 0, 25], ["almonds", "f", 0, 20]], 3, "Stir the honey into the quark, slice the banana on top, sprinkle chopped almonds.", "n"],
    ["b", "Protein smoothie", [["whey", "p", 20, 45], ["milk", "x", 300], ["banana", "x", 120], ["berries", "x", 100], ["oats", "c", 0, 60], ["pb", "f", 0, 25]], 5, "Blend everything with a few ice cubes for 30 seconds.", "n"],
    ["b", "Vegan berry smoothie", [["pea", "p", 20, 45], ["soymilk", "x", 300], ["banana", "x", 120], ["berries", "x", 100], ["oats", "c", 0, 60], ["seeds", "f", 0, 20]], 5, "Blend everything with ice for 30 seconds.", "n"],
    ["b", "Breakfast burritos (make 5, freeze)", [["eggs", "p", 110, 220], ["wrap", "c", 60, 120], ["blackbeans", "x", 60], ["peppers", "x", 60], ["cheese", "f", 0, 30]], 15, "Scramble the eggs with peppers and beans, add cheese and roll into wraps. Wrap each in foil and freeze; reheat 2 minutes in the microwave.", "b"],
    ["b", "Soy yoghurt with oats and berries", [["soyog", "p", 200, 450], ["oats", "c", 20, 80], ["berries", "x", 100], ["seeds", "f", 0, 20]], 3, "Yoghurt in a bowl, oats, berries and seeds on top.", "n"],
    ["b", "Peanut butter toast and a shake", [["bread", "c", 35, 140], ["pb", "f", 10, 30], ["whey", "p", 20, 40], ["banana", "x", 120]], 5, "Toast, spread the peanut butter, banana slices on top. Shake the protein powder with 300 ml water.", "n"],
    ["b", "Turkey and egg muffins (batch)", [["eggs", "p", 110, 220], ["turkey", "p", 30, 90], ["spinach", "x", 50], ["peppers", "x", 60], ["bread", "c", 35, 140]], 25, "Whisk the eggs with chopped turkey, spinach and peppers, pour into a muffin tin and bake 20 minutes at 180°C. They keep 4 days in the fridge. Toast on the side.", "b"],
    ["l", "Chicken and hummus wrap", [["chickcooked", "p", 70, 200], ["wrap", "c", 60, 240], ["hummus", "f", 0, 60], ["salad", "x", 80]], 5, "Spread hummus on the wraps, add the chicken and salad, roll up. Cook a batch of chicken on Sunday or buy ready-cooked chicken.", "n"],
    ["ld", "Tuna rice bowl", [["tuna", "p", 80, 200], ["rice", "c", 40, 200], ["veg", "x", 150], ["oil", "f", 0, 15]], 15, "Cook the rice (or use a pouch), top with tuna and steamed veg, a drizzle of oil and soy sauce or lemon.", "b"],
    ["ld", "Lentil and quinoa salad with feta", [["lentils", "p", 120, 300], ["quinoa", "c", 30, 150], ["feta", "f", 0, 60], ["salad", "x", 120]], 20, "Cook the quinoa for 15 minutes, mix with drained lentils, salad and crumbled feta. Dress with lemon and olive oil. Keeps 3 days.", "b"],
    ["l", "Turkey and cheese sandwiches", [["turkey", "p", 60, 180], ["bread", "c", 70, 245], ["cheese", "f", 0, 40], ["salad", "x", 80]], 5, "Two or three sandwiches with turkey, a slice of cheese, salad and mustard.", "n"],
    ["ld", "Chickpea and lentil bowl", [["lentils", "p", 120, 350], ["chickpeas", "c", 60, 250], ["veg", "x", 150], ["oil", "f", 0, 15]], 15, "Warm the chickpeas and lentils with cumin and paprika, serve over steamed veg with a drizzle of oil and lemon.", "b"],
    ["l", "Egg and potato salad", [["eggs", "p", 110, 275], ["potato", "c", 150, 450], ["salad", "x", 120], ["oil", "f", 0, 15]], 25, "Boil the potatoes for 15 minutes and the eggs for 9. Cool, chop and mix with salad, oil, mustard and herbs.", "b"],
    ["ld", "Chicken, rice and broccoli", [["chicken", "p", 100, 280], ["rice", "c", 40, 220], ["broccoli", "x", 200], ["oil", "f", 0, 20]], 25, "Season and pan-fry the chicken 6–7 minutes per side (or bake 20 minutes at 200°C). Rice and steamed broccoli on the side. Classic meal prep: make 4 boxes.", "b"],
    ["d", "Salmon with potatoes and veg", [["salmon", "p", 100, 220], ["potato", "c", 150, 650], ["veg", "x", 200], ["oil", "f", 0, 10]], 30, "Roast halved potatoes for 25 minutes at 200°C, then add the salmon and veg to the same tray for the last 12–15 minutes.", ""],
    ["ld", "Pasta bolognese", [["beef", "p", 100, 250], ["pasta", "c", 50, 210], ["passata", "x", 200], ["veg", "x", 100], ["oil", "f", 0, 15]], 30, "Brown the mince with onion and garlic, add passata and veg, simmer 15 minutes. Serve with pasta. Freezes well.", "b"],
    ["ld", "Tofu stir-fry with rice", [["tofu", "p", 150, 350], ["rice", "c", 40, 220], ["veg", "x", 250], ["oil", "f", 0, 20]], 20, "Press and cube the tofu, fry until golden, add veg and a splash of soy sauce, garlic and ginger. Serve over rice.", ""],
    ["ld", "Lentil curry with rice", [["lentils", "p", 150, 400], ["rice", "c", 40, 210], ["spinach", "x", 80], ["passata", "x", 150], ["coconut", "f", 0, 150]], 35, "Fry onion, garlic and curry powder, add lentils, passata and coconut milk, simmer 20 minutes and stir in the spinach. Serve with rice. Freezes well.", "b"],
    ["d", "White fish with sweet potato", [["cod", "p", 120, 300], ["sweetpot", "c", 150, 650], ["broccoli", "x", 200], ["oil", "f", 0, 20]], 25, "Roast sweet potato wedges for 25 minutes at 200°C. Bake the fish with lemon for the last 12 minutes. Steam the broccoli.", ""],
    ["ld", "Tempeh and quinoa bowl", [["tempeh", "p", 100, 250], ["quinoa", "c", 40, 180], ["veg", "x", 200], ["oil", "f", 0, 15]], 20, "Slice and pan-fry the tempeh with soy sauce until crisp. Serve with quinoa and roasted or steamed veg.", "b"],
    ["ld", "Prawn fried rice", [["shrimp", "p", 120, 300], ["rice", "c", 40, 220], ["veg", "x", 250], ["eggs", "x", 55], ["oil", "f", 0, 20]], 15, "Fry the veg, push it aside and scramble the egg, add the prawns for 3 minutes and the cooked rice (day-old is best). Soy sauce to finish.", ""],
    ["ld", "Chilli con carne with rice", [["beef", "p", 100, 220], ["beans", "x", 100], ["rice", "c", 30, 160], ["passata", "x", 150], ["peppers", "x", 80]], 40, "Brown the mince with onion, add peppers, chilli, cumin, passata and beans. Simmer 25 minutes. Freezes well.", "b"],
    ["ld", "Chicken fajitas", [["chicken", "p", 100, 250], ["wrap", "c", 60, 240], ["peppers", "x", 150], ["avocado", "f", 0, 60]], 20, "Slice the chicken and peppers, fry with fajita spice for 8–10 minutes. Fill the wraps with avocado and a squeeze of lime.", ""],
    ["d", "Turkey meatballs with pasta", [["turkeymince", "p", 100, 250], ["pasta", "c", 50, 210], ["passata", "x", 200], ["oil", "f", 0, 15]], 30, "Roll the mince into meatballs with garlic and herbs, brown them, then simmer in passata for 15 minutes. Serve with pasta.", "b"],
    ["d", "Steak with potatoes and salad", [["steak", "p", 120, 280], ["potato", "c", 150, 550], ["salad", "x", 120], ["oil", "f", 0, 15]], 25, "Boil or roast the potatoes. Pat the steak dry, salt it and cook in a very hot pan 2–4 minutes per side; rest it 5 minutes before slicing.", ""],
    ["d", "Chicken thigh traybake", [["chickthigh", "p", 120, 280], ["sweetpot", "c", 150, 600], ["veg", "x", 200], ["oil", "f", 0, 15]], 40, "Toss everything with oil, paprika and garlic on one tray and roast 35 minutes at 200°C. Only 10 minutes of actual work.", "b"],
    ["ld", "Salmon rice bowl with edamame", [["salmon", "p", 100, 200], ["rice", "c", 40, 200], ["edamame", "x", 60], ["salad", "x", 80]], 20, "Bake or pan-fry the salmon for 12 minutes and flake it over rice with edamame, cucumber, soy sauce and sesame.", ""],
    ["l", "Tuna pasta salad", [["tuna", "p", 80, 200], ["pasta", "c", 50, 200], ["salad", "x", 120], ["oil", "f", 0, 15]], 15, "Cook and cool the pasta, mix with tuna, chopped salad, sweetcorn, olive oil and lemon. Keeps 3 days.", "b"],
    ["ld", "Chicken couscous salad", [["chickcooked", "p", 80, 220], ["couscous", "c", 40, 160], ["peppers", "x", 100], ["feta", "f", 0, 50]], 15, "Pour boiling water over the couscous, cover for 5 minutes and fluff. Mix with chicken, peppers, feta, lemon and herbs.", "b"],
    ["ld", "Black bean burrito bowl", [["blackbeans", "p", 120, 350], ["rice", "c", 40, 200], ["peppers", "x", 100], ["avocado", "f", 0, 80]], 25, "Warm the beans with cumin and paprika, serve over rice with fried peppers, avocado, salsa and lime.", "b"],
    ["d", "Halloumi, couscous and roasted veg", [["halloumi", "p", 60, 150], ["couscous", "c", 40, 160], ["veg", "x", 200], ["chickpeas", "x", 80]], 25, "Roast the veg for 20 minutes at 200°C. Fry halloumi slices 2 minutes per side. Serve on couscous with the chickpeas.", ""],
    ["ld", "Seitan stir-fry with noodles", [["seitan", "p", 80, 220], ["ricenoodles", "c", 40, 180], ["veg", "x", 250], ["oil", "f", 0, 15]], 15, "Fry sliced seitan until crisp, add veg and a soy, garlic and ginger sauce, toss with the cooked noodles.", ""],
    ["ld", "Peanut tofu noodle bowl", [["tofu", "p", 120, 300], ["ricenoodles", "c", 40, 180], ["veg", "x", 200], ["pb", "f", 0, 30]], 20, "Fry cubed tofu until golden. Whisk peanut butter with soy sauce, lime and hot water into a sauce. Toss with the noodles and veg.", ""],
    ["ld", "Shakshuka with bread", [["eggs", "p", 110, 275], ["passata", "x", 250], ["peppers", "x", 100], ["bread", "c", 35, 175], ["feta", "f", 0, 40]], 25, "Soften peppers and onion, add passata, cumin and paprika and simmer 10 minutes. Make wells, crack in the eggs, cover until set. Bread for dipping.", ""],
    ["l", "Sardines on toast", [["sardines", "p", 90, 200], ["bread", "c", 35, 175], ["salad", "x", 100]], 5, "Toast the bread, mash the sardines with lemon and pepper on top. Salad on the side.", "n"],
    ["ld", "Fish tacos", [["cod", "p", 120, 280], ["wrap", "c", 60, 240], ["salad", "x", 100], ["avocado", "f", 0, 60]], 20, "Season the fish with paprika and cumin, pan-fry 3 minutes per side and flake into warm wraps with shredded salad, avocado and lime.", ""],
    ["d", "Creamy chicken and mushroom pasta", [["chicken", "p", 100, 250], ["pasta", "c", 50, 200], ["quark", "x", 100], ["mushrooms", "x", 100], ["spinach", "x", 50], ["oil", "f", 0, 10]], 20, "Fry the chicken pieces and mushrooms. Off the heat, stir in the quark and a splash of pasta water for a light creamy sauce. Toss with the pasta and spinach.", ""],
    ["d", "Beef and broccoli stir-fry", [["steak", "p", 100, 250], ["rice", "c", 40, 200], ["broccoli", "x", 200], ["oil", "f", 0, 15]], 20, "Slice the beef thinly, sear in a very hot pan for 2 minutes, add the broccoli and a soy-garlic sauce. Serve over rice.", ""],
    ["d", "Turkey burgers with potato wedges", [["turkeymince", "p", 100, 250], ["potato", "c", 150, 550], ["salad", "x", 100], ["oil", "f", 0, 15]], 35, "Shape the mince into burgers with salt, pepper and garlic. Roast potato wedges for 30 minutes at 210°C; pan-fry the burgers 5 minutes per side.", ""],
    ["ld", "Lentil bolognese", [["lentils", "p", 150, 400], ["pasta", "c", 50, 200], ["passata", "x", 200], ["veg", "x", 100], ["oil", "f", 0, 15]], 30, "Soften onion, carrot and garlic, add the lentils and passata, simmer 15 minutes. Serve with pasta. Freezes well.", "b"],
    ["ld", "Chickpea and spinach curry", [["chickpeas", "p", 150, 350], ["rice", "c", 40, 200], ["spinach", "x", 80], ["passata", "x", 150], ["coconut", "f", 0, 120]], 30, "Fry onion, garlic and curry paste, add chickpeas, passata and coconut milk, simmer 15 minutes, stir in the spinach. Freezes well.", "b"],
    ["ld", "Tempeh tacos", [["tempeh", "p", 100, 250], ["wrap", "c", 60, 240], ["peppers", "x", 100], ["avocado", "f", 0, 60]], 20, "Crumble the tempeh and fry with taco spice and a splash of water until crisp. Fill the wraps with peppers, avocado and salsa.", ""],
    ["l", "Edamame and quinoa salad", [["edamame", "p", 120, 300], ["quinoa", "c", 30, 150], ["salad", "x", 100], ["seeds", "f", 0, 25]], 15, "Cook and cool the quinoa, mix with edamame, chopped salad, seeds and a soy-lime dressing. Keeps 3 days.", "b"],
    ["l", "Tuna and bean salad", [["tuna", "p", 80, 200], ["beans", "x", 100], ["salad", "x", 120], ["bread", "c", 0, 140], ["oil", "f", 0, 15]], 5, "Mix the tuna, drained beans, salad, red onion, olive oil and lemon. Bread on the side.", "n"],
    ["ld", "5-minute chicken rice bowl", [["chickcooked", "p", 80, 220], ["ricecooked", "c", 125, 500], ["veg", "x", 150], ["avocado", "f", 0, 60]], 5, "Microwave a rice pouch and frozen veg, top with ready-cooked chicken, avocado and your favourite sauce.", "n"],
    ["l", "Tuna and microwave rice", [["tuna", "p", 80, 200], ["ricecooked", "c", 125, 500], ["veg", "x", 120], ["oil", "f", 0, 15]], 5, "Microwave the rice and frozen veg, stir through the tuna and a drizzle of oil or sriracha.", "n"],
    ["l", "Chickpea and hummus wrap", [["chickpeas", "p", 100, 250], ["wrap", "c", 60, 180], ["hummus", "f", 0, 60], ["salad", "x", 80]], 5, "Lightly mash the chickpeas with lemon and paprika, spread hummus on the wraps, add the chickpeas and salad.", "n"],
    ["ld", "Egg fried rice with edamame", [["eggs", "p", 110, 275], ["edamame", "x", 80], ["ricecooked", "c", 125, 450], ["veg", "x", 150], ["oil", "f", 0, 15]], 15, "Fry the veg and edamame, push aside and scramble the eggs, add the cooked rice and soy sauce, toss 2 minutes.", ""],
    ["l", "Jacket potato with tuna", [["tuna", "p", 80, 200], ["potato", "c", 200, 500], ["salad", "x", 100], ["butter", "f", 0, 15]], 10, "Prick the potato and microwave it 8–10 minutes until soft. Fill with tuna mixed with lemon and pepper, a little butter, salad on the side.", ""],
    ["l", "Jacket potato with cottage cheese", [["cottage", "p", 150, 350], ["potato", "c", 200, 500], ["salad", "x", 100]], 10, "Microwave the potato 8–10 minutes, split it and fill with cottage cheese, chives and black pepper.", ""],
    ["d", "Mozzarella chicken traybake", [["chicken", "p", 100, 250], ["mozz", "f", 0, 60], ["passata", "x", 150], ["potato", "c", 150, 500], ["veg", "x", 150]], 35, "Put the chicken on a tray with passata and herbs, top with mozzarella, potatoes and veg around it. Bake 30 minutes at 200°C.", ""],
    ["b", "Vegan porridge with oat milk", [["oats", "c", 30, 120], ["pea", "p", 15, 40], ["oatmilk", "x", 250], ["berries", "x", 100], ["pb", "f", 0, 25]], 5, "Microwave the oats with the oat milk for 2 minutes, stir in the protein powder, top with berries and peanut butter.", ""],
    ["b", "Beans on toast", [["bakedbeans", "p", 200, 415], ["bread", "c", 35, 140], ["spinach", "x", 50], ["avocado", "f", 0, 60]], 5, "Heat the beans for 2 minutes in the microwave, pile them on toast with wilted spinach and avocado.", "n"],
    ["l", "Jacket potato with baked beans", [["bakedbeans", "p", 200, 415], ["potato", "c", 200, 450], ["cheese", "f", 0, 30], ["salad", "x", 80]], 10, "Microwave the potato 8–10 minutes until soft, fill with hot beans and a little grated cheese.", ""],
    ["ld", "Bean and veg chilli (vegan)", [["beans", "p", 150, 350], ["blackbeans", "x", 100], ["rice", "c", 40, 200], ["passata", "x", 150], ["peppers", "x", 100], ["avocado", "f", 0, 60]], 35, "Fry onion, garlic, peppers, chilli and cumin, add both beans and passata, simmer 20 minutes. Serve with rice and avocado. Freezes well.", "b"],
    ["s", "Oat milk protein shake", [["pea", "p", 20, 40], ["oatmilk", "x", 300], ["banana", "x", 120]], 1, "Shake or blend the powder with the oat milk; banana on the side.", "n"],
    ["s", "Crunchy roasted chickpeas", [["chickpeas", "p", 80, 200]], 3, "Buy them roasted, or roast a drained tin with oil and paprika for 25 minutes at 200°C and keep them in a jar.", "n"],
    ["s", "Skyr with berries", [["skyr", "p", 150, 350], ["berries", "x", 100]], 2, "Skyr in a bowl, berries on top.", "n"],
    ["s", "Protein shake and a banana", [["whey", "p", 20, 40], ["banana", "x", 120]], 1, "Shake the powder with 300 ml water or milk.", "n"],
    ["s", "Vegan protein shake and a banana", [["pea", "p", 20, 40], ["banana", "x", 120]], 1, "Shake the powder with 300 ml water or soy milk.", "n"],
    ["s", "Apple and almonds", [["apple", "x", 150], ["almonds", "f", 15, 40]], 1, "Easy to take with you.", "n"],
    ["s", "Rice cakes with peanut butter", [["ricecake", "c", 18, 45], ["pb", "f", 10, 30]], 2, "Spread and eat. Good 1–2 hours before training.", "n"],
    ["s", "Cottage cheese and fruit", [["cottage", "p", 150, 300], ["apple", "x", 150]], 2, "Cottage cheese with apple slices and cinnamon.", "n"],
    ["s", "Hummus, veg sticks and rice cakes", [["hummus", "f", 40, 100], ["veg", "x", 150], ["ricecake", "c", 9, 36]], 3, "Cut carrots, cucumber and peppers into sticks for dipping.", "n"],
    ["s", "Soy yoghurt with seeds and fruit", [["soyog", "p", 150, 300], ["berries", "x", 100], ["seeds", "f", 0, 20]], 2, "Yoghurt, berries and seeds.", "n"],
    ["s", "Greek yoghurt with honey", [["greekyog", "p", 150, 350], ["honey", "c", 0, 20]], 2, "A drizzle of honey and cinnamon on top.", "n"],
    ["s", "Boiled eggs and fruit", [["eggs", "p", 55, 165], ["orange", "x", 140]], 10, "Boil 9 minutes and peel. Make 6 at once; they keep 5 days in the fridge.", "nb"],
    ["s", "Turkey slices and rice cakes", [["turkey", "p", 50, 150], ["ricecake", "c", 9, 36]], 2, "Roll the turkey slices, mustard on the rice cakes.", "n"],
    ["s", "Salted edamame", [["edamame", "p", 100, 250]], 4, "Microwave frozen edamame 3 minutes, sprinkle with salt.", "n"],
    ["s", "Chocolate quark with berries", [["quark", "p", 150, 350], ["berries", "x", 100], ["choc", "f", 0, 15]], 3, "Stir a spoon of cocoa and a little sweetener into the quark, berries on top, a square of dark chocolate.", "n"],
    ["s", "Dates and almonds (pre-workout)", [["dates", "c", 20, 60], ["almonds", "f", 0, 20]], 1, "Quick carbs before training: 2–4 dates, a few almonds.", "n"],
    ["s", "Banana and peanut butter", [["banana", "x", 120], ["pb", "f", 10, 25]], 1, "Dip the banana in a spoon of peanut butter.", "n"],
    ["s", "Glass of milk and a banana", [["milk", "p", 250, 500], ["banana", "x", 120]], 1, "Simple and cheap, with about 9 g protein per glass.", "n"],
  ].map(([slots, name, items, mins, method, flags]) => ({ slots, name, items, mins, method, flags }));
  const SLOTCODE = { breakfast: "b", lunch: "l", dinner: "d", snack: "s" };

  // cardio types: what to do for easy, hard and tempo work, and net calories (MET above resting)
  const MOD = {
    walk: { name: "Incline walk", easy: "treadmill at 4.5–5.5 km/h and 6–12% incline, or a brisk walk with hills", hard: "fast walk at 12–15% incline", tempo: "fast walk at 10% incline or more", met: 4 },
    run: { name: "Running", easy: "easy run or run/walk, slow enough to chat", hard: "fast running (not an all-out sprint)", tempo: "a steady pace you could hold for about an hour", met: 8 },
    bike: { name: "Bike", easy: "steady cycling, light to medium resistance, 80–90 rpm", hard: "high resistance, fast pedalling", tempo: "medium-hard resistance", met: 5.5 },
    row: { name: "Rower", easy: "steady rowing at 20–24 strokes a minute, push with your legs first", hard: "hard strokes at 26–30 a minute", tempo: "steady 24–26 strokes a minute", met: 6 },
    swim: { name: "Swimming", easy: "relaxed laps of any stroke, rest 20 s every 100 m if you need to", hard: "fast 50 m", tempo: "steady laps with short rests", met: 6 },
    stairs: { name: "Stair climber", easy: "slow steady pace, don't lean on the rails", hard: "fast pace", tempo: "brisk pace", met: 7 },
    elliptical: { name: "Cross-trainer", easy: "steady pace, medium resistance", hard: "high resistance, fast", tempo: "brisk pace", met: 5 },
    rope: { name: "Jump rope", easy: "easy skipping in 2-minute blocks with short breaks", hard: "fast skipping", tempo: "steady skipping", met: 9 },
    sport: { name: "Sport or a class", easy: "a casual game, a dance or spin class", hard: "a hard class or match", tempo: "a hard training session", met: 6 },
  };

  /* =====================================================================
     STATE
     ===================================================================== */
  const DEF = { sex: "m", age: "", height: "", weight: "", job: "1.2", steps: "", goal: "", target: "", pace: "", tdate: "", rateKg: "", looks: [], level: "beg", mins: "60", equip: "gym", split: "auto", cardio: "some", cardioLikes: [], bar: false, bands: false, days: [0, 2, 4], focus: [], strong: [], limits: [], lifts: {}, diet: "omni", meals: "4", cook: "30", cookWe: "60", prep: false, wake: "07:00", bed: "23:00", train: "18:00", avoid: [], foods: {}, exPref: {}, kcalAdj: 0, note: "", units: "metric" };
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.workouts)) state = { workouts: [], unit: "kg", rest: "auto", prog: "" };
  function normalise() {
    state.profile = { ...DEF, ...(state.profile || {}) };
    ["cardioLikes", "focus", "strong", "limits", "avoid", "days", "looks"].forEach((k) => { if (!Array.isArray(state.profile[k])) state.profile[k] = []; });
    ["foods", "exPref", "lifts"].forEach((k) => { if (!state.profile[k] || typeof state.profile[k] !== "object") state.profile[k] = {}; });
    if (!Array.isArray(state.weights)) state.weights = [];
    if (!state.flog || typeof state.flog !== "object") state.flog = {};
    if (!Array.isArray(state.custom)) state.custom = [];
    if (!state.mealPref || typeof state.mealPref !== "object") state.mealPref = {};
    if (!state.extras || typeof state.extras !== "object") state.extras = {};
    if (!state.food || typeof state.food !== "object") state.food = { seed: 0 };
    if (!state.food.swaps) state.food.swaps = {};
    if (state.rest === undefined) state.rest = "auto";
    if (!state.unit) state.unit = "kg";
    if (state.tab === "food" && !state.plan) state.tab = "today";
  }
  normalise();
  state.tab = state.tab || "today";
  const save = () => TV.save(KEY, state);
  const P = () => state.profile;
  const num = (v) => { const x = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(x) ? x : 0; };
  const toMin = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
  const hhmm = (m) => { m = ((Math.round(m / 15) * 15) % 1440 + 1440) % 1440; return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`; };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const r1 = (x) => Math.round(x * 10) / 10;
  const todayWd = () => (new Date().getDay() + 6) % 7;
  const wdOf = (key) => (parseDay(key).getDay() + 6) % 7;
  const addDays = (key, n) => { const d = parseDay(key); d.setDate(d.getDate() + n); return dayKey(d); };
  const fmtDate = (d, opt = { day: "numeric", month: "short", year: "numeric" }) => d.toLocaleDateString(undefined, opt);
  const imp = () => P().units === "imperial";
  const kgTxt = (kg, d = 1) => (imp() ? `${(kg * 2.20462).toFixed(d === 1 ? 1 : 0)} lb` : `${kg.toFixed(d)} kg`);
  const fromUser = (v) => (imp() ? num(v) / 2.20462 : num(v));
  const toUser = (kg) => (imp() ? r1(kg * 2.20462) : r1(kg));

  /* =====================================================================
     READING THE FREE-TEXT NOTE
     Splits the note into sentences and parts, finds the exact things you
     mention (longest phrase first) and reads what you said about each one.
     ===================================================================== */
  const NEG_RE = /\b(?:no|not|none|never|without|avoid(?:ing)?|hate[sd]?|dislike[sd]?|can'?t stand|cannot stand|don'?t (?:like|eat|want|do|enjoy)|do not (?:like|eat|want|enjoy)|doesn'?t (?:like|agree with)|not (?:a )?(?:big |huge )?fan of|skip|zero|stay away from|sick of|tired of|rather not|leave out)\b/g;
  const ALG_RE = /\b(?:allergic(?: to)?|allerg(?:y|ies)(?: to)?|intoleran(?:t|ce)(?: to)?|can'?t (?:have|eat|digest)|cannot (?:have|eat)|coeliac|celiac)\b/g;
  const POS_RE = /\b(?:love[sd]?|like[sd]?|enjoy(?:s|ed)?|prefer(?:s|red)?|favou?rites?|fan of|really into|crave|always eat|fine with|ok with|okay with|good with|can eat|want)\b/g;
  const POSTNEG_RE = /\b(?:(?:is|are|tastes?) (?:gross|disgusting|horrible|awful|nasty|bad|not for me)|makes? me (?:sick|bloated|feel sick)|(?:upsets?|hurts?) my stomach|not for me|i can'?t stand (?:it|them))\b/g;
  const POSTPOS_RE = /\b(?:(?:is|are) (?:fine|ok|okay|good|great|my favou?rite|the best|amazing)|i love (?:it|them))\b/g;
  const FILLER_RE = /\b(?:and|or|nor|also|any|some|the|a|an|too|either|plus|really|much|especially|all|of|kinds?|types?|stuff|things|etc|i|me)\b|[&/+\-–—()'"!:]/g;
  function findAll(re, s, type) { const out = []; re.lastIndex = 0; let m; while ((m = re.exec(s))) { out.push({ s: m.index, e: m.index + m[0].length, type, t: m[0] }); if (m[0].length === 0) re.lastIndex++; } return out; }
  function pieces(text) {
    // sentences → parts split by commas and contrast words; remembers what separated each part
    const out = [];
    String(text || "").toLowerCase().replace(/[’']/g, "'").split(/[.!?;\n]+/).forEach((sent) => {
      const parts = sent.split(/(,|\bbut\b|\bhowever\b|\balthough\b|\bthough\b|\bwhereas\b|\bexcept\b|\bwhile\b)/);
      let sep = "start";
      for (let i = 0; i < parts.length; i += 2) { const seg = parts[i] || ""; if (seg.trim()) out.push({ seg: " " + seg + " ", sep }); sep = parts[i + 1] === "," ? "," : "contrast"; }
      out.push({ seg: "", sep: "end" });
    });
    return out;
  }
  function pickItems(seg, items) {
    // longest match wins; no overlaps
    const all = [];
    items.forEach((it, idx) => { it.re.lastIndex = 0; let m; while ((m = it.re.exec(seg))) { all.push({ s: m.index, e: m.index + m[0].length, idx, t: m[0] }); } });
    all.sort((a, b) => (b.e - b.s) - (a.e - a.s) || a.s - b.s);
    const taken = [];
    all.forEach((m) => { if (!taken.some((x) => m.s < x.e && m.e > x.s)) taken.push(m); });
    return taken.sort((a, b) => a.s - b.s);
  }
  // food-style polarity: what's the nearest trigger before the item (or a "…is gross" after it)?
  function scanPolarity(text, items) {
    const res = [];
    let prev = null;
    pieces(text).forEach(({ seg, sep }) => {
      if (sep === "end") { prev = null; return; }
      const found = pickItems(seg, items);
      let trig = [...findAll(NEG_RE, seg, "no"), ...findAll(ALG_RE, seg, "allergy"), ...findAll(POS_RE, seg, "like")];
      // "don't like" is a no, not a like; "not allergic" cancels the allergy
      trig = trig.filter((t) => !(t.type === "like" && trig.some((o) => o.type !== "like" && o.s <= t.s && o.e >= t.e)));
      trig = trig.filter((t) => !(t.type === "allergy" && /(?:not|n't|no longer|\bno)\s*$/.test(seg.slice(Math.max(0, t.s - 12), t.s))));
      trig = trig.filter((t) => !(t.type === "no" && t.t === "not" && trig.some((o) => o.type === "allergy" && o.s > t.e && o.s - t.e < 6)) && !(t.type === "no" && /^\s*(?:allerg|intoler)/.test(seg.slice(t.e))));
      trig = trig.filter((t) => !found.some((f) => t.s < f.e && t.e > f.s));
      const post = [...findAll(POSTNEG_RE, seg, "no"), ...findAll(POSTPOS_RE, seg, "like")];
      let rest = seg; found.forEach((f) => (rest = rest.slice(0, f.s) + " ".repeat(f.e - f.s) + rest.slice(f.e)));
      const listOnly = !rest.replace(FILLER_RE, " ").trim();
      let last = null;
      found.forEach((f) => {
        const before = trig.filter((t) => t.e <= f.s).pop();
        let pol = before ? before.type : null;
        if (!pol) { const after = post.find((t) => t.s >= f.e); if (after) pol = after.type; }
        if (!pol && listOnly && sep === "," && prev) pol = prev;
        if (pol) { res.push({ idx: f.idx, phrase: f.t.trim(), pol, len: f.e - f.s }); last = pol; }
      });
      prev = last || (trig.length && !found.length ? trig[trig.length - 1].type : null);
    });
    return res;
  }
  // body parts: nearest "good/strong" vs "weak/small/want bigger" word on either side
  const STRONG_RE = /\b(?:good|great|strong|big|huge|massive|solid|well[- ]developed|developed|strength|strongest|best|plenty|enough|genetic(?:s|ally)?|naturally)\b/g;
  const WEAK_RE = /\b(?:weak|weakest|small|smaller|skinny|thin|tiny|lagging|lag|behind|flat|bigger|grow|growing|bring up|improve|work on|focus(?: on)?|more|build|tone|toned|tighter|wider|thicker|stronger|need|want|wish)\b/g;
  const PAIN_RE = /\b(?:pain|painful|hurts?|hurting|injur(?:y|ed|ies)|sore|strain(?:ed)?|sprain(?:ed)?|torn|tear|surgery|operation|tendon\w*|impinge\w*|sciatica|herniat\w*|disc|bad|problems?|issues?|niggle|achy|aches?)\b/g;
  const BODY = [
    { re: /\b(?:upper body|upper half)\b/g, keys: ["chest", "back", "shoulders", "arms"] }, { re: /\b(?:lower body|lower half)\b/g, keys: ["legs", "glutes"] },
    { re: /\b(?:arms?|biceps?|bis|triceps?|tris|guns|forearms?)\b/g, keys: ["arms"] }, { re: /\b(?:chest|pecs?)\b/g, keys: ["chest"] },
    { re: /\b(?:shoulders?|delts?|deltoids?)\b/g, keys: ["shoulders"] }, { re: /\b(?:upper back|back|lats?|traps?)\b/g, keys: ["back"] },
    { re: /\b(?:legs?|quads?|thighs?|hamstrings?|hammies|calf|calves)\b/g, keys: ["legs"] }, { re: /\b(?:glutes?|butt|booty|bum)\b/g, keys: ["glutes"] },
    { re: /\b(?:abs|six[- ]?pack|core|obliques)\b/g, keys: ["core"] },
  ];
  function scanBody(text) {
    const strong = new Set(), weak = new Set();
    let prev = null;
    pieces(text).forEach(({ seg, sep }) => {
      if (sep === "end") { prev = null; return; }
      if (PAIN_RE.test(seg)) { PAIN_RE.lastIndex = 0; prev = null; return; }
      PAIN_RE.lastIndex = 0;
      const found = pickItems(seg, BODY);
      const flip = (t) => /\b(?:not|n't|never|no longer|don'?t|do not)\s+(?:\w+\s+){0,1}$/.test(seg.slice(Math.max(0, t.s - 16), t.s));
      const trig = [...findAll(STRONG_RE, seg, "strong"), ...findAll(WEAK_RE, seg, "weak")].filter((t) => !found.some((f) => t.s < f.e && t.e > f.s)).map((t) => (flip(t) ? { ...t, type: t.type === "strong" ? "weak" : "strong" } : t));
      let rest = seg; found.forEach((f) => (rest = rest.slice(0, f.s) + " ".repeat(f.e - f.s) + rest.slice(f.e)));
      const listOnly = !rest.replace(FILLER_RE, " ").replace(/\bmy\b/g, " ").trim();
      let last = null;
      found.forEach((f) => {
        let best = null, dist = 1e9;
        trig.forEach((t) => { const d = t.e <= f.s ? f.s - t.e : t.s >= f.e ? t.s - f.e + 0.5 : 1e9; if (d < dist) { dist = d; best = t; } });
        let pol = best ? best.type : null;
        if (!pol && listOnly && sep === "," && prev) pol = prev;
        if (pol) { BODY[f.idx].keys.forEach((k) => (pol === "strong" ? strong : weak).add(k)); last = pol; }
      });
      prev = last;
    });
    weak.forEach((k) => { if (strong.has(k)) weak.delete(k); });
    return { strong: [...strong], weak: [...weak] };
  }
  // exercises you love or hate (keys are matched against exercise names when the program is built)
  const EXALIAS = [
    ["bulgarian(?: split squats?)?|split squats?", (e) => /split squat/i.test(e.name)], ["lunges?", (e) => /lunge|split squat/i.test(e.name)],
    ["front squats?|back squats?|squats?|squatting", (e) => /squat/i.test(e.name) && !/split|spanish/i.test(e.name)],
    ["romanian deadlifts?|rdls?", (e) => /romanian/i.test(e.name)], ["deadlifts?|deadlifting", (e) => /deadlift/i.test(e.name)],
    ["bench(?: press(?:ing)?)?|benching", (e) => /bench press/i.test(e.name)], ["push[- ]?ups?|press[- ]?ups?", (e) => /push-up/i.test(e.name)],
    ["pull[- ]?ups?|chin[- ]?ups?", (e) => /pull-up|chin-up/i.test(e.name)], ["dips?", (e) => /\bdip\b/i.test(e.name)], ["planks?", (e) => /plank/i.test(e.name)],
    ["hip thrusts?", (e) => /hip thrust/i.test(e.name)], ["leg press", (e) => /leg press/i.test(e.name)], ["leg curls?|hamstring curls?", (e) => /leg curl/i.test(e.name)],
    ["leg extensions?", (e) => /leg extension/i.test(e.name)], ["(?:bicep|biceps) curls?|curls", (e) => e.pat === "bi"], ["overhead press|ohp|shoulder press|military press", (e) => e.pat === "vpush"],
    ["(?:barbell |cable |dumbbell )?rows", (e) => e.pat === "hpull"], ["lat pull[- ]?downs?|pulldowns?", (e) => /pulldown/i.test(e.name)], ["nordics?(?: curls?)?", (e) => /nordic/i.test(e.name)],
    ["lateral raises?|side raises?", (e) => e.pat === "side"], ["flyes|flys|fly", (e) => e.pat === "fly"], ["skull ?crushers?", (e) => /skull/i.test(e.name)], ["calf raises?|calves", (e) => e.pat === "calf"], ["machines?", (e) => /machine|press \(machine\)|leg press|pec deck|pushdown/i.test(e.name)],
  ].map(([src, test], i) => ({ re: new RegExp(`\\b(?:${src})\\b`, "g"), test, id: "x" + i }));
  const CARDIOALIAS = [
    ["walk(?:ing|s)?|hik(?:e|ing)|incline walk(?:ing)?", "walk"], ["run(?:s|ning)?|jog(?:s|ging)?|5k|10k|marathons?|half marathon", "run"], ["cycl(?:e|ing)|bikes?|biking|spin(?:ning)?(?: class(?:es)?)?", "bike"],
    ["rowing|rower|rowing machine", "row"], ["swim(?:s|ming)?", "swim"], ["stairs|stair ?master|stair climber|step machine", "stairs"], ["ellipticals?|cross[- ]?trainers?", "elliptical"],
    ["skipping|jump(?:ing)? ?rope", "rope"], ["football|soccer|basketball|tennis|padel|squash|boxing|martial arts|dance|dancing|classes|sports?", "sport"],
  ].map(([src, key]) => ({ re: new RegExp(`\\b(?:${src})\\b`, "g"), keys: [key] }));
  const CARDIONAME = { walk: "walking", run: "running", bike: "cycling", row: "rowing", swim: "swimming", stairs: "the stair climber", elliptical: "the cross-trainer", rope: "jump rope", sport: "sport and classes" };
  function readNote(text) {
    const t = " " + String(text || "").toLowerCase().replace(/[’']/g, "'") + " ";
    const out = { looks: [], focus: [], strong: [], limits: [], avoid: [], diet: null, noRun: false, run: false, fasting: false, pullup: false, equip: null, posture: false, foods: {}, exLike: [], exHate: [], cardioLike: [], cardioHate: [], target: null, said: [] };
    const has = (re) => re.test(t);
    const say = (txt, cls = "") => out.said.push({ txt, cls });
    // injuries (only when a pain word is near the joint)
    const LIM = [["knee", /\bknees?\b/, "knees"], ["back", /\b(?:lower back|back|spine|sciatica|disc|herniat\w*)\b/, "lower back"], ["shoulder", /\b(?:shoulders?|rotator cuff)\b/, "shoulders"], ["elbow", /\b(?:elbows?|tennis elbow|golfer'?s elbow)\b/, "elbows"], ["wrist", /\bwrists?\b/, "wrists"]];
    pieces(t).forEach(({ seg }) => { if (!seg) return; PAIN_RE.lastIndex = 0; const pain = PAIN_RE.test(seg) || /\bsciatica|herniat|tennis elbow|rotator cuff/.test(seg); PAIN_RE.lastIndex = 0; if (!pain) return; LIM.forEach(([k, re, label]) => { if (re.test(seg) && !out.limits.includes(k) && !(k === "back" && /\b(?:want|bigger|wider|build)\b/.test(seg) && !/\b(?:pain|hurt|injur|sciatica|disc|bad)\w*/.test(seg))) { out.limits.push(k); say(`Care for your ${label}`, "no"); } }); });
    // strong vs weak areas
    const body = scanBody(t);
    body.weak.forEach((k) => { out.focus.push(k); say(`Extra ${AREA[k]} work`, "lk"); });
    body.strong.forEach((k) => { out.strong.push(k); say(`${AREA[k][0].toUpperCase() + AREA[k].slice(1)} already strong: less extra work`); });
    if (has(/\bposture|hunch|rounded shoulders/)) { out.posture = true; say("Posture work (rows, face pulls)"); }
    out.looks = [];
    const LOOKRE = { belly: /\b(?:belly fat|lose (?:my |the )?belly|flat(?:ter)? (?:stomach|belly|tummy)|love handles|muffin top|stomach fat|tummy fat|side fat|swimming (?:ring|band)|spare tyre|smaller waist)\b/, lean: /\b(?:look )?(?:lean|toned|shredded|ripped|defined|definition)\b/, jacked: /\b(?:jacked|aesthetic|bulky|buff|muscular|swole)\b/, vtaper: /\bv[- ]?taper|wider shoulders|broad(?:er)? shoulders|wider back\b/, glutes: /\b(?:bigger|grow(?: my)?|build(?: my)?|round(?:er)?) (?:my )?(?:butt|booty|bum|glutes)\b|\bglute (?:gains|growth)\b/ };
    Object.entries(LOOKRE).forEach(([k, re]) => { const m = t.match(re); if (m && !/(?:not|n't|never|no)\s+(?:\w+\s+){0,3}$/.test(t.slice(Math.max(0, m.index - 30), m.index))) { out.looks.push(k); say(LOOKS[k].said, "lk"); } });
    if (has(/\b(?:first|more|my|get|do|a|unassisted) (?:pull|chin)[- ]?ups?\b|\b(?:pull|chin)[- ]?ups? (?:goal|is my goal)\b/)) { out.pullup = true; say("Pull-up practice", "lk"); }
    // exercises
    scanPolarity(t, EXALIAS).forEach((r) => { const id = EXALIAS[r.idx].id; if (r.pol === "like") { if (!out.exLike.includes(id)) { out.exLike.push(id); say(`👍 ${r.phrase}`, "lk"); } } else if (!out.exHate.includes(id)) { out.exHate.push(id); say(`🚫 ${r.phrase}`, "no"); } });
    // cardio
    scanPolarity(t, CARDIOALIAS).forEach((r) => { const k = CARDIOALIAS[r.idx].keys[0]; if (r.pol === "like") { if (!out.cardioLike.includes(k)) { out.cardioLike.push(k); say(`👍 ${CARDIONAME[k]}`, "lk"); } } else if (!out.cardioHate.includes(k)) { out.cardioHate.push(k); say(`🚫 ${CARDIONAME[k]}`, "no"); } });
    out.noRun = out.cardioHate.includes("run");
    if (!out.noRun && has(/\b(?:5k|10k|marathon|half marathon|running race|triathlon)\b/)) { out.run = true; if (!out.cardioLike.includes("run")) { out.cardioLike.push("run"); say("Running in the plan", "lk"); } }
    if (out.cardioLike.includes("run")) out.run = true;
    // diet words
    if (has(/\bvegan\b|\bplant[- ]based\b/)) { out.diet = "vegan"; say("Vegan"); }
    else if (has(/\bvegetarian\b|\bveggie\b/)) { out.diet = "veg"; say("Vegetarian"); }
    else if (has(/\bpescatarian\b|\bpescetarian\b/)) { out.diet = "pesc"; say("Pescatarian"); }
    if (has(/\bhalal\b|\bmuslim\b/)) { out.avoid.push("halal"); say("Halal"); }
    if (has(/\blactose\b|\bdairy[- ]free\b/)) { out.avoid.push("dairy"); say("No dairy", "al"); }
    if (has(/\bgluten\b|\bcoeliac\b|\bceliac\b/)) { out.avoid.push("gluten"); say("Gluten-free", "al"); }
    // foods: exact phrases with likes, dislikes and allergies (more specific words win)
    const spec = {};
    scanPolarity(t, FALIAS).forEach((r) => {
      const keys = FALIAS[r.idx].keys, v = r.pol === "like" ? 1 : r.pol === "allergy" ? -2 : -1;
      keys.forEach((k) => { if (spec[k] === undefined || r.len >= spec[k] || v === -2) { if (out.foods[k] === -2 && v !== -2) return; out.foods[k] = v; spec[k] = r.len; } });
      const names = [...new Set(keys.map((k) => FOOD[k][0].replace(/ \(.*\)$/, "")))].join(", ");
      say(`${v === 1 ? "👍" : v === -2 ? "⚠️ Allergy:" : "🚫"} ${r.phrase}${keys.length > 1 || names.toLowerCase() !== r.phrase ? ` (${names})` : ""}`, v === 1 ? "lk" : v === -2 ? "al" : "no");
    });
    if (has(/\b(?:16[:/]8|18[:/]6|20[:/]4|intermittent fasting|skip breakfast|no breakfast|don'?t eat breakfast|not a breakfast person)\b/)) { out.fasting = true; say("No breakfast (eating window)"); }
    if (has(/\b(?:no equipment|bodyweight|body weight|no gym|at home with nothing)\b/)) { out.equip = "bw"; say("Bodyweight only"); }
    else if (has(/\bdumbbells?\b/) && has(/\bhome\b/)) { out.equip = "db"; say("Home with dumbbells"); }
    // numbers: "lose 8 kg", "get to 75 kg"
    const unit = (u) => (/^(?:lb|lbs|pound|pounds)$/.test(u) ? 1 / 2.20462 : 1);
    let m = t.match(/\b(?:lose|drop|cut|shed)\s+(?:about\s+|around\s+)?(\d+(?:[.,]\d+)?)\s*(kg|kgs|kilos?|lbs?|pounds?)\b/);
    if (m) { out.target = { delta: -num(m[1]) * unit(m[2]) }; say(`Lose ${m[1]} ${m[2]}`, "lk"); }
    m = t.match(/\b(?:gain|put on|add)\s+(?:about\s+|around\s+)?(\d+(?:[.,]\d+)?)\s*(kg|kgs|kilos?|lbs?|pounds?)\b/);
    if (m) { out.target = { delta: num(m[1]) * unit(m[2]) }; say(`Gain ${m[1]} ${m[2]}`, "lk"); }
    m = t.match(/\b(?:get to|reach|weigh|down to|up to|goal(?: weight)?(?: is| of)?|target(?: weight)?(?: is| of)?)\s+(?:about\s+)?(\d{2,3}(?:[.,]\d)?)\s*(kg|kgs|kilos?|lbs?|pounds?)\b/);
    if (m) { out.target = { abs: num(m[1]) * unit(m[2]) }; say(`Goal weight ${m[1]} ${m[2]}`, "lk"); }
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
  function exPrefs(p, notes) {
    const like = new Set(), hate = new Set();
    Object.entries(p.exPref || {}).forEach(([n, v]) => (v > 0 ? like : hate).add(n));
    EX.forEach((e) => {
      if (notes.exHate.some((id) => EXALIAS.find((a) => a.id === id).test(e)) && !(p.exPref || {})[e.name]) hate.add(e.name);
      if (notes.exLike.some((id) => EXALIAS.find((a) => a.id === id).test(e)) && !(p.exPref || {})[e.name]) like.add(e.name);
    });
    like.forEach((n) => hate.delete(n));
    return { like, hate };
  }
  function candidates(pat, p, limits, prefs) {
    const flagOf = { knee: "k", back: "l", shoulder: "s", wrist: "r", elbow: "e" };
    const bad = limits.map((l) => flagOf[l]).filter(Boolean);
    let list = EX.filter((e) => e.pat === pat && equipOK(e, p) && !bad.some((f) => e.fl.includes(f)));
    if (prefs) {
      const ok = list.filter((e) => !prefs.hate.has(e.name));
      if (ok.length) list = ok;
      list = [...list.filter((e) => prefs.like.has(e.name)), ...list.filter((e) => !prefs.like.has(e.name))];
    }
    return list;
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
  function pickSplit(p, n) {
    const days = Array.from({ length: n }, (_, i) => i);
    const rot = (arr) => days.map((i) => arr[i % arr.length]);
    if (p.split === "full") return rot(["fullA", "fullB", "fullC"]);
    if (p.split === "ul") return n === 1 ? ["fullA"] : rot(["upper", "lower"]);
    if (p.split === "ppl") return n < 3 ? rot(["fullA", "fullB"]) : rot(["push", "pull", "legs"]);
    if (p.split === "bro") return n < 3 ? rot(["fullA", "fullB"]) : n === 3 ? ["push", "pull", "legs"] : rot(["chest", "back", "legs", "shoulders", "arms"]);
    const goal = p.goal;
    if (goal === "endurance") return days.map((i) => ["fullA", "circuit", "fullB", "circuit", "fullC", "circuit", "fullA"][i]);
    if (goal === "general" && n >= 4) return days.map((i) => (i % 2 ? "circuit" : i % 4 === 0 ? "upper" : "lower"));
    if (n === 3) return SPLITS[3][(p.level !== "beg" && (goal === "muscle" || goal === "recomp")) ? 1 : 0];
    return SPLITS[Math.max(1, Math.min(7, n))][0];
  }
  const looksOf = (p, notes) => [...new Set([...(p.looks || []), ...((notes && notes.looks) || [])])].filter((k) => LOOKS[k]);
  function areas(p, notes) {
    const lookFocus = looksOf(p, notes).flatMap((k) => LOOKS[k].focus);
    const strong = new Set([...p.strong, ...notes.strong.filter((x) => !p.focus.includes(x) && !lookFocus.includes(x))]);
    const focus = new Set([...p.focus, ...notes.focus, ...lookFocus, ...(notes.posture ? ["back"] : [])].filter((x) => !strong.has(x) || p.focus.includes(x)));
    p.focus.forEach((x) => strong.delete(x));
    return { focus: [...focus], strong: [...strong] };
  }
  function buildProgram(p, notes) {
    const looks = looksOf(p, notes);
    if (looks.some((k) => LOOKS[k].posture)) notes = { ...notes, posture: true };
    const goal = p.goal, days = [...p.days].sort((a, b) => a - b), n = days.length;
    const limits = [...new Set([...p.limits, ...notes.limits])];
    const { focus, strong } = areas(p, notes);
    const pe = { ...p, equip: notes.equip || p.equip };
    const prefs = exPrefs(p, notes);
    const split = pickSplit(p, n);
    const strongPats = new Set(strong.flatMap((a) => STRONG_PATS[a] || []));
    const seenKind = {};
    const out = days.map((d, i) => {
      const kind = split[i];
      const variant = (seenKind[kind] = (seenKind[kind] ?? -1) + 1);
      const [title, slots0] = DAYS[kind];
      let slots = slots0.map(([pat, tier, prio]) => ({ pat, tier, prio }));
      // focus: one or two extra accessory slots per area that fits this day
      focus.forEach((f) => {
        const pats = FOCUS_PATS[f];
        let here = pats.filter((x) => slots.some((s) => s.pat === x && !s.focus));
        if (!here.length && (kind.startsWith("full") || kind === "circuit")) here = [pats[0]];
        if (f === "core" && here.length) here = ["obl", "core"];
        here.slice(0, 2).forEach((pat) => { if (slots.filter((s) => s.pat === pat).length < 3) slots.push({ pat, tier: 3, prio: 2.5, focus: true }); });
      });
      // strong areas: keep the main lifts, trim the extras
      slots.forEach((s) => { if (strongPats.has(s.pat) && !s.focus) { s.maint = true; if (s.tier === 3) s.prio += 3; } });
      if (notes.pullup && slots.some((s) => s.pat === "vpull")) slots.find((s) => s.pat === "vpull").forcePull = true;
      if (notes.posture) slots.push({ pat: "rear", tier: 3, prio: 3.5, focus: true });
      const used = new Set();
      let exs = slots.map((s, k) => {
        let list = candidates(s.pat, pe, limits, prefs).filter((e) => !used.has(e.name));
        if (s.forcePull) { const pu = list.find((e) => /Pull-up|Assisted pull-up/.test(e.name)); if (pu) list = [pu, ...list.filter((e) => e !== pu)]; }
        if (!list.length) return null;
        const liked = list.filter((e) => prefs.like.has(e.name));
        const e = s.forcePull || liked.length ? list[0] : list[(variant + (s.tier === 1 ? 0 : k)) % list.length];
        used.add(e.name);
        const sc = scheme(goal, p.level, s.tier);
        if (num(p.mins) <= 45) sc.rest = Math.min(sc.rest, num(p.mins) <= 30 ? 75 : 120);
        if (s.focus) sc.sets = Math.max(sc.sets, 3);
        if (s.maint) sc.sets = Math.max(2, sc.sets - 1);
        let reps = sc.reps;
        if (/Plank|Side plank|Wall sit/.test(e.name)) reps = goal === "strength" ? "30–45 s" : "30–60 s";
        if (/carry/i.test(e.name)) reps = "30–45 s each side";
        if (/Pull-up/.test(e.name) && p.level === "beg") reps = "3–6 (or negatives)";
        return { name: e.name, cue: e.cue, sets: sc.sets, reps, rest: sc.rest, tier: s.tier, prio: s.prio, focus: !!s.focus, maint: !!s.maint, pat: s.pat };
      }).filter(Boolean);
      const limit = num(p.mins);
      while (exs.length > 3 && estMin(exs) > limit) { const worst = exs.reduce((a, b) => (b.prio > a.prio ? b : a)); exs = exs.filter((x) => x !== worst); }
      while (exs.length > 2 && estMin(exs) > limit) { const big = exs.reduce((a, b) => (b.sets > a.sets ? b : a)); if (big.sets <= 2) break; big.sets--; }
      exs.sort((a, b) => a.tier - b.tier || a.prio - b.prio);
      const name = kind === "circuit" ? "Full-body circuit" : title + (split.filter((x) => x === kind).length > 1 ? ` (${"ABC"[variant] || variant + 1})` : "");
      return { wd: d, title: name, kind, exs, est: Math.round(estMin(exs)), circuit: kind === "circuit" };
    });
    const cw = cardioWeek(p, notes);
    return { days: out, made: Date.now(), goal, level: p.level, limits, focus, strong, looks, notes, cardioWeek: cw, cardio: cardioSummary(p, cw) };
  }
  function warmup(d, p) {
    const lower = /squat|hinge|lunge/.test(d.exs[0]?.pat || "") || ["lower", "legs"].includes(d.kind);
    const first = d.exs.find((x) => x.tier === 1) || d.exs[0];
    const moves = lower ? "leg swings ×10 each side, hip circles, 10 bodyweight squats, 10 glute bridges" : "arm circles, 15 band pull-aparts or wall slides, 10 push-ups (or on a bench), 10 scapular pull-ups or hangs";
    const ramp = first ? `Then ramp up on ${window.TropI18n ? first.name : first.name.toLowerCase()}: about 40% × 10, 60% × 5, 80% × 2–3 of your work weight, then start your work sets.` : "";
    return `5 min easy cardio to get warm, then ${moves}. ${ramp}`;
  }
  function cooldown(d) {
    const lower = ["lower", "legs", "fullA", "fullB", "fullC", "circuit"].includes(d.kind);
    return lower ? "3–5 min: hip flexor stretch, hamstring stretch, couch stretch or pigeon, 30–45 s each side. Breathe slowly." : "3–5 min: doorway chest stretch, lat stretch on a bench or rack, cross-body shoulder stretch, 30–45 s each.";
  }
  // where you are in your training block: easy start, harder each week, then a lighter week
  function blockInfo(made, level, when = Date.now()) {
    const w = Math.max(0, Math.floor((when - (made || when)) / (7 * 864e5)));
    if (level === "beg") {
      const c = w % 10;
      if (c < 2) return { w: w + 1, label: `Week ${w + 1}: learn the moves`, rir: "3", tip: "Pick weights that feel easy-ish: stop each set with about 3 reps left. Focus on form and getting into a routine." };
      if (c === 9) return { w: w + 1, label: `Week ${w + 1}: lighter week`, rir: "4", tip: "Recovery week: half the sets, about 10% less weight. You come back stronger next week.", deload: true };
      return { w: w + 1, label: `Week ${w + 1}: add a little each week`, rir: "1–2", tip: "Stop each set with 1–2 reps left. When you reach the top of the rep range on all sets, add weight next time." };
    }
    const c = w % 5;
    const L = [["3", "start of the block: leave about 3 reps in the tank"], ["2", "a bit harder: about 2 reps left"], ["1–2", "harder still: 1–2 reps left"], ["0–1", "peak week: last set of each exercise close to failure"], ["4", "lighter week: half the sets, ~10% less weight"]][c];
    return { w: w + 1, label: `Week ${w + 1} (block week ${c + 1} of 5)`, rir: L[0], tip: L[1][0].toUpperCase() + L[1].slice(1) + ".", deload: c === 4 };
  }
  // suggested working weight from your log or your entered lifts (Epley, rounded to plate steps)
  const LIFTS = [["squat", "Back squat"], ["bench", "Bench press"], ["dead", "Deadlift"], ["ohp", "Overhead press"]];
  function e1rmFor(name) {
    let best = 0;
    state.workouts.forEach((wk) => wk.items.filter((i) => i.ex === name).forEach((i) => i.sets.filter((s) => s.done).forEach((s) => { best = Math.max(best, e1rm(num(s.w), num(s.r))); })));
    if (state.unit === "lb") best /= 2.20462;
    const L = LIFTS.find(([, n]) => n === name);
    if (L) { const v = P().lifts[L[0]]; if (v && num(v.w) > 0 && num(v.r) > 0) best = Math.max(best, e1rm(fromUser(v.w), num(v.r))); }
    return best;
  }
  function startWeight(x, rir) {
    const e = e1rmFor(x.name);
    if (!e) return 0;
    const lo = parseInt(String(x.reps), 10);
    if (!lo) return 0;
    const r = Math.max(0, parseFloat(String(rir)) || 2);
    const w = e / (1 + (lo + r) / 30);
    const step = /dumbbell|Dumbbell/.test(x.name) ? 2 : 2.5;
    return Math.max(step, Math.round(w / step) * step);
  }

  /* =====================================================================
     CARDIO
     ===================================================================== */
  function cardioMods(p, notes) {
    const limits = [...new Set([...p.limits, ...notes.limits])];
    let mods = [...new Set([...(p.cardioLikes || []), ...notes.cardioLike])].filter((m) => !notes.cardioHate.includes(m) || (p.cardioLikes || []).includes(m));
    const bad = (m) => (limits.includes("knee") && ["run", "rope", "stairs"].includes(m)) || (limits.includes("back") && m === "row") || (limits.includes("shoulder") && m === "swim");
    let kept = mods.filter((m) => !bad(m));
    const dropped = mods.filter(bad);
    if (!kept.length) kept = ["walk", "bike", "row", "elliptical"].filter((m) => !bad(m) && !notes.cardioHate.includes(m));
    if (!kept.length) kept = ["walk"];
    return { mods: kept, dropped };
  }
  function cardioWeek(p, notes) {
    const age = num(p.age) || 30, hrmax = Math.round(208 - 0.7 * age);
    const z = (a, b) => `${Math.round(hrmax * a)}–${Math.round(hrmax * b)} bpm`;
    const { mods, dropped } = cardioMods(p, notes);
    const goal = p.goal, beg = p.level === "beg", lots = p.cardio === "lots", low = p.cardio === "low";
    const lossy = goal === "fatloss" || goal === "recomp";
    let types;
    if (goal === "endurance") types = ["long", "tempo", "hiit"];
    else if (lots) types = beg ? ["easy", "easy", "easy"] : ["easy", "hiit", "easy", "easy"];
    else if (low) types = lossy ? ["easy"] : [];
    else if (lossy) types = beg ? ["easy", "easy"] : ["easy", "hiit"];
    else if (goal === "strength") types = ["easy"];
    else types = ["easy", "easy"];
    const looks = looksOf(p, notes);
    if (!low && types.length < 4 && looks.some((k) => LOOKS[k].cardio)) types.push("easy");
    const easyMin = goal === "endurance" ? 40 : lossy ? 35 : goal === "general" ? 30 : 25;
    const training = new Set(p.days), rest = [0, 1, 2, 3, 4, 5, 6].filter((d) => !training.has(d));
    // spread over rest days first, then after lifting
    const sessions = [];
    const usedDays = new Set();
    const hardFirst = [...types].sort((a, b) => (a === "easy" ? 1 : 0) - (b === "easy" ? 1 : 0));
    hardFirst.forEach((type, i) => {
      let day = null, when = "rest";
      const free = rest.filter((d) => !usedDays.has(d));
      if (free.length) {
        // pick the free rest day furthest from other sessions (and not the day before a leg day for hard work)
        const score = (d) => { const ds = [...usedDays].map((u) => { const x = Math.abs(d - u); return Math.min(x, 7 - x); }); return (ds.length ? Math.min(...ds) : 3.5) - (type !== "easy" && training.has((d + 1) % 7) ? 0.5 : 0); };
        day = free.sort((a, b) => score(b) - score(a))[0];
      } else {
        when = "after";
        const tdays = p.days.filter((d) => !usedDays.has(d));
        day = (tdays.length ? tdays : p.days)[i % Math.max(1, (tdays.length ? tdays : p.days).length)];
      }
      if (day === null || day === undefined) return;
      usedDays.add(day);
      const mod = mods[i % mods.length];
      const M = MOD[mod];
      let mins = type === "long" ? (notes.run || mod === "run" ? 45 : 50) : type === "tempo" ? 25 : type === "hiit" ? 20 : easyMin - (beg ? 5 : 0);
      if (when === "after" && type === "easy") mins = Math.min(mins, 20);
      const s = { wd: day, type, mod, mins, when, met: type === "hiit" ? M.met * 1.3 : type === "tempo" ? M.met * 1.15 : M.met };
      if (type === "easy") { s.title = `Easy ${M.name.toLowerCase()} · ${mins} min`; s.how = `${M.easy[0].toUpperCase() + M.easy.slice(1)}.`; s.hr = `Zone 2: ${z(0.6, 0.7)}. You can still talk in full sentences.`; }
      if (type === "long") { s.title = `Long easy ${M.name.toLowerCase()} · ${mins} min`; s.how = `${M.easy[0].toUpperCase() + M.easy.slice(1)}. Add about 5 minutes a week (no more than 10% a week).`; s.hr = `${z(0.6, 0.72)}, conversation pace.`; }
      if (type === "tempo") { s.title = `Tempo ${M.name.toLowerCase()} · ${mins} min`; s.how = `5 min easy, then 15 min ${M.tempo} ("comfortably hard"), 5 min easy.`; s.hr = `Middle part ${z(0.8, 0.87)}: you can say a few words, not chat.`; }
      if (type === "hiit") { const rounds = beg ? 6 : 8; s.title = `Intervals on the ${M.name.toLowerCase()} · ${mins} min`; s.how = mod === "run" ? `10 min easy jog, then ${beg ? 5 : 6} × 1 min fast / 2 min walk or easy jog, 5 min easy.` : `5 min easy, then ${rounds} × 30 s ${M.hard} / 90 s easy, 5 min easy.`; s.hr = `Hard parts ${z(0.85, 0.95)}; let it drop under ${Math.round(hrmax * 0.7)} before the next one.`; }
      if (when === "after") s.title += " (after lifting)";
      sessions.push(s);
    });
    const cur = num(p.steps);
    const base = cur ? Math.min(12000, Math.max(lossyStepsMin(goal), Math.round((cur + 2000) / 500) * 500)) : lossy ? 9000 : 8000;
    const stepsTrain = Math.min(14000, Math.max(cur || 0, base + Math.max(0, ...looks.map((k) => LOOKS[k].steps || 0)))), stepsRest = Math.min(15000, stepsTrain + 2000);
    const stepsTxt = `${stepsTrain.toLocaleString()} on training days, ${stepsRest.toLocaleString()} on rest days${cur && cur < stepsTrain ? ` (you do about ${cur.toLocaleString()} now: add about 1,000 a week until you get there)` : ""}`;
    return { sessions: sessions.sort((a, b) => a.wd - b.wd), steps: stepsTxt, stepsTrain, stepsRest, hrmax, mods, dropped };
  }
  const lossyStepsMin = (goal) => (goal === "fatloss" || goal === "recomp" ? 8000 : 7000);
  function cardioSummary(p, cw) {
    const lines = [];
    if (!cw.sessions.length) lines.push("Cardio: you asked for as little as possible, so the plan uses steps instead. Walking counts more than people think.");
    else lines.push(`${cw.sessions.length} cardio session${cw.sessions.length === 1 ? "" : "s"} a week (${[...new Set(cw.sessions.map((s) => MOD[s.mod].name.toLowerCase()))].join(", ")}), placed on the days below. Easy sessions build your heart and burn calories without hurting recovery; intervals are short and hard.`);
    lines.push(`Your estimated max heart rate is ${cw.hrmax} bpm (208 − 0.7 × age). Zone 2 is ${Math.round(cw.hrmax * 0.6)}–${Math.round(cw.hrmax * 0.7)} bpm. No watch? Use the talk test.`);
    lines.push(`Steps: ${cw.steps}. It's the easiest way to burn more without tiring your legs for the gym.`);
    if (cw.dropped.length) lines.push(`Left out because of your ${p.limits.length ? "injury" : "notes"}: ${cw.dropped.map((m) => MOD[m].name.toLowerCase()).join(", ")}.`);
    return lines;
  }

  /* =====================================================================
     NUTRITION AND GOAL
     ===================================================================== */
  const LOSS_PACE = { gentle: 0.25, steady: 0.5, faster: 0.75, max: 1 };
  const GAIN_PACE = { lean: 0.5, steady: 1, faster: 1.5 };
  const PACE_NAME = { gentle: "Gentle", steady: "Steady", faster: "Faster", max: "Fastest safe", lean: "Lean", date: "By my date", auto: "Recommended" };
  function weightTrend(days = 7) {
    const ws = state.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!ws.length) return null;
    const last = ws[ws.length - 1];
    if ((parseDay(dayKey()) - parseDay(last.date)) / 864e5 > 14) return null;
    const cut = addDays(last.date, -(days - 1));
    const rec = ws.filter((w) => w.date >= cut);
    return { kg: rec.reduce((a, w) => a + w.kg, 0) / rec.length, n: rec.length, date: last.date };
  }
  const curWeight = (p) => { const t = weightTrend(); return t ? t.kg : num(p.weight); };
  function targetKg(p, notes) {
    if (num(p.target) > 0) return num(p.target);
    if (notes && notes.target) return notes.target.abs || (num(p.weight) + notes.target.delta);
    return 0;
  }
  function paceList(p) {
    if (p.goal === "fatloss") return ["gentle", "steady", "faster", "max"];
    if (p.goal === "recomp") return ["gentle", "steady"];
    if (p.goal === "muscle") return p.level === "beg" ? ["lean", "steady", "faster"] : ["lean", "steady"];
    return [];
  }
  const defPace = (p) => (p.goal === "fatloss" ? "steady" : p.goal === "recomp" ? "gentle" : p.goal === "muscle" ? (p.level === "beg" ? "steady" : "lean") : "");
  // the two goal sliders work in kg per week
  const RATE = (p) => (p.goal === "muscle" ? { min: 0.05, max: 0.5, step: 0.05 } : p.goal === "recomp" ? { min: 0.1, max: 0.5, step: 0.05 } : { min: 0.2, max: 1.6, step: 0.05 });
  const clampStep = (v, R) => r1(Math.min(R.max, Math.max(R.min, Math.round(v / R.step) * R.step)) * 100) / 100;
  function recRate(p) { const w = curWeight(p) || 70, R = RATE(p); return clampStep(p.goal === "muscle" ? (w * (p.level === "beg" ? 0.01 : 0.005) * 7) / 30.44 : w * (p.goal === "recomp" ? 0.0025 : 0.005), R); }
  const rateOf = (p) => (num(p.rateKg) > 0 ? clampStep(num(p.rateKg), RATE(p)) : recRate(p));
  function zoneOf(p, kgw, w) {
    if (p.goal === "muscle") { const m = (kgw * 30.44) / 7 / w * 100; return m <= 0.6 ? ["Lean bulk", 1] : m <= 1.2 ? ["Steady", 2] : ["Fast: more of it will be fat", 3]; }
    const pc = (kgw / w) * 100;
    return pc < 0.5 ? ["Gentle", 1] : pc < 0.8 ? ["Steady", 2] : pc <= 1 ? ["Fast", 3] : ["Aggressive", 4];
  }
  function energy(p, notes) {
    const w = curWeight(p), h = num(p.height), a = num(p.age);
    const bmr = 10 * w + 6.25 * h - 5 * a + (p.sex === "f" ? -161 : 5);
    const life = bmr * num(p.job || 1.2);
    const lift = (p.days.length * num(p.mins) / 60 * 3.5 * w) / 7;
    const cw = cardioWeek(p, notes);
    const cardio = cw.sessions.reduce((s, x) => s + x.met * w * x.mins / 60, 0) / 7;
    return { w, h, a, bmr, life, lift, cardio, tdee: life + lift + cardio };
  }
  function targets(p, notes, paceOverride) {
    const E = energy(p, notes), { w, h, bmr, tdee } = E;
    const bmi = w / Math.pow(h / 100, 2);
    const goal = p.goal, tgt = targetKg(p, notes);
    let pace = paceOverride || p.pace || defPace(p);
    if (paceList(p).length && pace !== "date" && !paceList(p).includes(pace)) pace = defPace(p);
    let kcal = tdee, why = "", warn = "", rate = 0, note = "";
    const lossMax = bmi >= 25 ? 1 : 0.75;
    let kgw = 0;
    pace = num(p.rateKg) > 0 ? "custom" : "auto";
    if (goal === "fatloss" || goal === "recomp") {
      kgw = rateOf(p); rate = r1((kgw / w) * 1000) / 10;
      kcal = tdee - (kgw * 7700) / 7;
      why = goal === "recomp" ? `a small deficit to lose about ${kgTxt(kgw, 2)} a week with high protein, so you lose fat and still build muscle` : `a deficit to lose about ${kgTxt(kgw, 2)} a week (${((kgw / w) * 100).toFixed(2)}% of your weight)`;
      if (kgw / w > 0.01) note = `Aggressive pace (over 1% of your weight a week). It can work for experienced lifters with more fat to lose, for a few weeks at a time: keep protein high, keep lifting heavy and expect more hunger and lower energy. If you're already lean, you'll lose muscle too.`;
    } else if (goal === "muscle") {
      kgw = rateOf(p); rate = r1(((kgw * 30.44) / 7 / w) * 1000) / 10;
      kcal = tdee + (kgw * 7700) / 7;
      why = `a surplus to gain about ${kgTxt(kgw, 2)} a week (${rate}% of your weight a month), mostly muscle`;
      if (rate > 1.5) note = "That's faster than muscle can grow (even beginners gain about 1–1.5% a month), so much of the extra will be fat.";
    } else if (goal === "strength") { kcal = tdee + 150; why = "a small surplus to support strength"; }
    else { kcal = tdee; why = "maintenance: fuel your training and stay at this weight"; }
    if ((goal === "fatloss" || goal === "recomp") && bmi < 18.5) { kcal = tdee; rate = 0; why = "maintenance"; warn = "Your BMI is under 18.5, so this plan does not put you in a calorie deficit. If you still want to lose weight, please talk to a doctor or dietitian first."; }
    kcal += num(p.kcalAdj);
    // safe minimum: never below 1,300 / 1,600 kcal or a 35% deficit
    const floor = Math.max(p.sex === "f" ? 1300 : 1600, tdee * 0.65);
    let floored = false;
    const wanted = kcal;
    if (kcal < floor) { kcal = floor; floored = true; warn = warn || "Your calories were kept at a safe minimum, so you'll lose a bit slower than the pace you picked. Slow and steady keeps your muscle and energy."; }
    const ref = bmi > 30 ? 25 * Math.pow(h / 100, 2) : w;
    const pk = { fatloss: 2.0, recomp: 2.0, muscle: 1.8, strength: 1.8, general: 1.6, endurance: 1.6 }[goal] || 1.6;
    const protein = Math.round(ref * pk);
    const fat = Math.round(Math.max(0.7 * w, (kcal * (goal === "endurance" ? 0.25 : 0.28)) / 9));
    const carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
    kcal = Math.round((protein * 4 + carbs * 4 + fat * 9) / 10) * 10;
    const water = Math.round((w * 0.035 + (p.days.length * num(p.mins)) / 60 / 7 * 0.5) * 10) / 10;
    const weekly = ((kcal - tdee) * 7) / 7700;
    // when do you get there? (pace as a share of your weight, as the plan re-adjusts while you go)
    let eta = null;
    const pct = Math.abs(weekly) / w;
    if (tgt && pct > 0.0004 && ((weekly < 0 && tgt < w) || (weekly > 0 && tgt > w))) {
      const weeks = Math.abs(tgt - w) / Math.abs(weekly);
      const d = new Date(); d.setDate(d.getDate() + Math.round(weeks * 7));
      eta = { weeks, date: d };
    }
    const lo = 18.5 * Math.pow(h / 100, 2), hi = 24.9 * Math.pow(h / 100, 2);
    let tgtWarn = "";
    if (tgt && tgt < lo) tgtWarn = `A goal of ${kgTxt(tgt)} is under a healthy weight for your height (BMI 18.5 = ${kgTxt(lo)}). The plan won't take you below that; please talk to a doctor if you want to go lower.`;
    if (tgt && tgtWarn && eta && tgt < w) eta = null;
    const gap = floored ? Math.round(floor - wanted) : 0;
    return { ...E, kgw, floored, gap, walkMin: gap ? Math.round(gap / (4 * w / 60) / 5) * 5 : 0, extraSteps: gap ? Math.round((gap / (0.5 * w)) * 1000 / 500) * 500 : 0, bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, fat, carbs, fibre: Math.round((kcal / 1000) * 14), water, why, warn, note, weekly, bmi, rate, pace, tgt, eta, healthy: [lo, hi], tgtWarn };
  }

  // food rules: diet, allergies, your 👍/🚫 list and your note
  function foodPrefs(p, notes) {
    const pref = { ...notes.foods };
    Object.entries(p.foods || {}).forEach(([k, v]) => { if (pref[k] === -2 && v !== -2) return; pref[k] = v; });
    return pref;
  }
  function allowedFood(k, p, notes, pref) {
    pref = pref || foodPrefs(p, notes);
    if (pref[k] === -2 || pref[k] === -1) return false;
    return tagsOK(FOOD[k][5], p, notes);
  }
  function tagsOK(tags, p, notes) {
    const diet = notes.diet || p.diet;
    const avoid = new Set([...p.avoid, ...notes.avoid]);
    if (diet === "vegan" && /[mpfcdew]/.test(tags)) return false;
    if (diet === "veg" && /[mpfc]/.test(tags)) return false;
    if (diet === "pesc" && /[mp]/.test(tags)) return false;
    if (avoid.has("halal") && /p/.test(tags)) return false;
    if (avoid.has("dairy") && /d/.test(tags)) return false;
    if (avoid.has("gluten") && /g/.test(tags)) return false;
    if (avoid.has("nuts") && /n/.test(tags)) return false;
    if (avoid.has("egg") && /e/.test(tags)) return false;
    if (avoid.has("soy") && /s/.test(tags)) return false;
    if (avoid.has("fish") && /[fc]/.test(tags)) return false;
    if (avoid.has("shellfish") && /c/.test(tags)) return false;
    return true;
  }
  function solveMeal(tpl, target, ok) {
    const g = {};
    tpl.items.forEach(([k, role, a]) => (g[k] = a));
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
    const rnd = roundG;
    const items = tpl.items.map(([k, role, a, b]) => ({ k, role, min: role === "x" ? a : a, max: role === "x" ? a : b, grams: g[k] > 0 ? rnd(k, g[k]) : 0 })).filter((x) => x.grams > 0);
    const kc = () => items.reduce((a, { k, grams }) => a + (FOOD[k][1] * grams) / 100, 0);
    if (ok && kc() < target.kcal * 0.9) {
      const add = ["banana", "ricecake", "oats", "bread", "apple", "dates"].find((k) => ok(k) && !items.some((x) => x.k === k));
      if (add) { const per = FOOD[add][1]; let grams = ((target.kcal - kc()) / per) * 100; const cap = { banana: 240, ricecake: 54, oats: 60, bread: 105, apple: 300, dates: 48 }[add]; grams = Math.min(cap, grams); grams = rnd(add, grams); if (grams > 0) items.push({ k: add, grams, extra: true, role: "c", min: 0, max: cap }); }
    }
    return { items, tot: totals(items) };
  }
  function roundG(k, grams) { const u = UNIT[k]; if (u && ["eggs", "bagel", "wrap", "banana", "apple", "orange"].includes(k)) return Math.max(1, Math.round(grams / u[0])) * u[0]; if (k === "ricecake") return Math.max(0, Math.round(grams / 9)) * 9; return grams < 40 ? Math.round(grams / 5) * 5 : Math.round(grams / 10) * 10; }
  function totals(items) { const t = { kcal: 0, p: 0, c: 0, f: 0 }; items.forEach(({ k, grams }) => { const f = FOOD[k]; t.kcal += (f[1] * grams) / 100; t.p += (f[2] * grams) / 100; t.c += (f[3] * grams) / 100; t.f += (f[4] * grams) / 100; }); return t; }
  // whole-day correction: scale the carb and fat portions so the day lands on its calorie target (protein stays)
  function fitDay(meals, kcal) {
    for (let it = 0; it < 4; it++) {
      const real = meals.filter((m) => !m.empty);
      const tot = real.reduce((a, m) => a + m.tot.kcal, 0), diff = kcal - tot;
      if (Math.abs(diff) < kcal * 0.03) break;
      const adj = real.flatMap((m) => m.items.filter((x) => x.role === "c" || x.role === "f"));
      const A = adj.reduce((a, x) => a + (FOOD[x.k][1] * x.grams) / 100, 0);
      if (A < 50) break;
      const f = Math.max(0.4, Math.min(1.8, 1 + diff / A));
      adj.forEach((x) => { x.grams = roundG(x.k, Math.max(x.min, Math.min(x.max, x.grams * f))); });
      real.forEach((m) => { m.items = m.items.filter((x) => x.grams > 0); m.tot = totals(m.items); });
    }
  }
  function amount(k, grams) {
    const u = UNIT[k];
    if (k === "eggs") { const n = Math.round(grams / 55); return `${n} egg${n === 1 ? "" : "s"}`; }
    if (["banana", "apple", "orange", "bagel"].includes(k)) { const n = grams / u[0]; return `${n === 0.5 ? "½" : Math.round(n)} ${u[1]}${Math.round(n) > 1 ? "s" : ""}`; }
    if (k === "ricecake") { const n = Math.round(grams / 9); return `${n} rice cake${n === 1 ? "" : "s"} (${grams} g)`; }
    if (k === "oil") return `${grams} g (≈ ${Math.max(1, Math.round(grams / 10))} tbsp)`;
    if (k === "pb") return `${grams} g (≈ ${Math.max(1, Math.round(grams / 16))} tbsp)`;
    if (k === "milk" || k === "soymilk" || k === "coconut") return `${grams} ml`;
    if (k === "eggwhite") return `${grams} g (≈ ${Math.round(grams / 33)} egg whites)`;
    if (k === "bread") { const n = Math.max(1, Math.round(grams / 35)); return `${grams} g (≈ ${n} slice${n === 1 ? "" : "s"})`; }
    if (k === "wrap") { const n = Math.max(1, Math.round(grams / 60)); return `${n} wrap${n === 1 ? "" : "s"}`; }
    if (k === "whey" || k === "pea") { const n = Math.max(1, Math.round(grams / 30)); return `${grams} g (≈ ${n} scoop${n === 1 ? "" : "s"})`; }
    if (k === "dates") return `${Math.max(1, Math.round(grams / 8))} dates`;
    return `${grams} g`;
  }
  function schedule(p, notes, training) {
    const wake = toMin(p.wake), bed = toMin(p.bed) <= wake ? toMin(p.bed) + 1440 : toMin(p.bed), train = (() => { let t = toMin(p.train); if (t < wake) t += 1440; return t; })();
    const n = num(p.meals) || 4;
    let start = wake + (notes.fasting ? Math.max(240, (bed - wake) - 8 * 60 - 120) : 45);
    let end = bed - 150;
    if (notes.fasting) end = Math.min(end, start + 8 * 60);
    const names = n === 3 ? ["breakfast", "lunch", "dinner"] : n === 4 ? ["breakfast", "lunch", "snack", "dinner"] : ["breakfast", "snack", "lunch", "snack", "dinner"];
    if (notes.fasting) names[0] = "lunch";
    if (notes.fasting && names[1] === "lunch") names[1] = "snack";
    const step = (end - start) / Math.max(1, n - 1);
    let times = names.map((_, i) => start + i * step);
    let pre = -1, post = -1;
    if (training) {
      pre = times.reduce((best, t, i) => (t <= train - 60 && (best < 0 || t > times[best]) ? i : best), -1);
      if (pre >= 0 && train - times[pre] > 180) times[pre] = Math.max(times[pre], train - 120);
      post = times.findIndex((t) => t >= train + 60);
      if (post >= 0 && times[post] - train > 120 && train + 90 < end + 60) times[post] = train + 90;
    }
    for (let i = 1; i < times.length; i++) if (times[i] < times[i - 1] + 120) times[i] = times[i - 1] + 120;
    times = times.map((t) => Math.min(t, bed - 60));
    return names.map((slot, i) => ({ slot, time: times[i], pre: i === pre, post: i === post }));
  }
  // a meal still works without an optional extra you can't have (e.g. almonds on yoghurt); a missing main ingredient rules it out
  function adapt(m, ok) {
    const items = [], without = [];
    for (const it of m.items) {
      if (ok(it[0])) items.push(it);
      else if ((it[1] === "f" || it[1] === "c") && it[2] === 0) without.push(FOOD[it[0]][0].replace(/ \(.*\)$/, "").toLowerCase());
      else return null;
    }
    if (!items.some((x) => x[1] === "p" || x[1] === "c")) return null;
    return without.length ? { ...m, items, without } : m;
  }
  function mealPool(slot, p, notes, pref, wd) {
    const code = SLOTCODE[slot];
    const lim = num(wd >= 5 ? p.cookWe : p.cook) || 30;
    const ok = (k) => allowedFood(k, p, notes, pref);
    const base = MEALS.filter((m) => m.slots.includes(code) && state.mealPref[m.name] !== -1).map((m) => adapt(m, ok)).filter(Boolean);
    const fits = (m) => m.mins <= lim || (p.prep && m.flags.includes("b") && slot !== "snack");
    const timed = base.filter(fits);
    if (timed.length >= 3) return { timed, base };
    // too few quick options: add the next quickest ones
    const extra = base.filter((m) => !fits(m)).sort((a, b) => a.mins - b.mins).slice(0, 3 - timed.length + 1);
    return { timed: [...timed, ...extra], base };
  }
  function buildWeek(p, notes, seed = 0) {
    const tg = targets(p, notes);
    const pref = foodPrefs(p, notes);
    const okFn = (k) => allowedFood(k, p, notes, pref);
    const diet = notes.diet || p.diet;
    const share = { breakfast: 1, lunch: 1.15, dinner: 1.25, snack: 0.55 };
    const usedWeek = {};
    const swaps = state.food.swaps || {};
    const days = [0, 1, 2, 3, 4, 5, 6].map((wd) => {
      const training = p.days.includes(wd);
      const sched = schedule(p, notes, training);
      const totalShare = sched.reduce((a, s) => a + share[s.slot], 0);
      const usedDay = new Set(), usedProtein = new Set();
      const meals = sched.map((s, i) => {
        const fr = share[s.slot] / totalShare;
        const target = { kcal: tg.kcal * fr, p: tg.protein * fr, c: tg.carbs * fr * (s.pre || s.post ? 1.15 : 0.95), f: tg.fat * fr * (s.pre ? 0.6 : 1.05) };
        const MP = mealPool(s.slot, p, notes, pref, wd);
        let pool = MP.timed.filter((m) => !usedDay.has(m.name));
        if (!pool.length) pool = MP.base.filter((m) => !usedDay.has(m.name)).sort((a, b) => a.mins - b.mins).slice(0, 4);
        if (!pool.length) pool = MP.timed;
        if (!pool.length) return { ...s, empty: true, target };
        const scored = pool.map((m) => {
          const r = solveMeal(m, target, okFn);
          const dev = (r.tot.kcal - target.kcal) / target.kcal;
          let sc = (dev > 0 ? 1.4 : 1) * Math.abs(dev) + 1.5 * Math.max(0, target.p - r.tot.p) / Math.max(1, target.p) + 0.5 * Math.max(0, r.tot.p - target.p * 1.4) / Math.max(1, target.p);
          if (r.items.some((x) => x.extra)) sc += 0.08;
          if (s.pre && r.tot.c < target.c * 0.6) sc += 0.3;
          const main = m.items.find((x) => x[1] === "p");
          if (main && usedProtein.has(main[0])) sc += 0.2;
          const animal = m.items.some(([k]) => /[mfc]/.test(FOOD[k][5]));
          if ((diet === "omni" || diet === "pesc") && (s.slot === "lunch" || s.slot === "dinner") && !animal) sc += 0.1;
          sc += 0.22 * (usedWeek[m.name] || 0);
          const likes = m.items.filter(([k]) => pref[k] === 1).length;
          sc -= Math.min(0.24, likes * 0.1);
          if (state.mealPref[m.name] === 1) sc -= 0.25;
          return { m, r, sc };
        }).sort((x, y) => x.sc - y.sc);
        const alts = scored.filter((x) => x.sc <= scored[0].sc + 0.45).slice(0, 8);
        const base = (hash(p.goal + diet + wd + i) + seed) % Math.min(2, alts.length);
        const sw = swaps[`${wd}-${i}`] || 0;
        const pick = alts[(base + sw) % alts.length];
        usedDay.add(pick.m.name);
        usedWeek[pick.m.name] = (usedWeek[pick.m.name] || 0) + 1;
        const mp = pick.m.items.find((x) => x[1] === "p"); if (mp) usedProtein.add(mp[0]);
        return { ...s, items: pick.r.items.map((x) => ({ ...x })), tot: pick.r.tot, name: pick.m.name + (pick.m.without ? ` (no ${pick.m.without.join(", ")})` : ""), base: pick.m.name, mins: pick.m.mins, method: pick.m.method, flags: pick.m.flags, target, alts: alts.length };
      });
      fitDay(meals, tg.kcal);
      // still short on protein (strict plant-based rules)? top up with a shake, then re-fit the calories
      const real = meals.filter((m) => !m.empty), prot = real.reduce((a, m) => a + m.tot.p, 0);
      const powder = ["whey", "pea"].find((k) => okFn(k));
      if (real.length && powder && prot < tg.protein * 0.88) {
        const m = real.reduce((a, b) => (b.tot.p < a.tot.p ? b : a));
        const ex = m.items.find((x) => x.k === powder);
        const g = roundG(powder, Math.min(40, (tg.protein - prot) / (FOOD[powder][2] / 100)));
        if (ex) ex.grams = Math.min(80, ex.grams + g); else m.items.push({ k: powder, grams: g, role: "x", min: g, max: g, extra: true });
        m.tot = totals(m.items); m.shake = true;
        fitDay(meals, tg.kcal);
      }
      return { wd, training, meals };
    });
    return { tg, days, pref };
  }

  /* =====================================================================
     QUESTIONNAIRE UI
     ===================================================================== */
  const ask = $("ask");
  const GOALNAME = { muscle: "Build muscle", fatloss: "Lose fat", recomp: "Lose fat and build muscle", strength: "Get stronger", general: "Fit and healthy", endurance: "Endurance" };
  function fillAsk() {
    const p = P();
    ask.querySelectorAll("[data-p]").forEach((el) => { const v = p[el.dataset.p]; if (el.type === "checkbox") el.checked = !!v; else if (document.activeElement !== el) el.value = v ?? ""; });
    ask.querySelectorAll("[data-one]").forEach((g) => g.querySelectorAll("[data-val]").forEach((b) => b.setAttribute("aria-pressed", p[g.dataset.one] === b.dataset.val)));
    ask.querySelectorAll("[data-many]").forEach((g) => g.querySelectorAll("[data-val]").forEach((b) => { const arr = p[g.dataset.many] || []; const v = g.dataset.many === "days" ? +b.dataset.val : b.dataset.val; b.setAttribute("aria-pressed", arr.includes(v)); }));
    const im = imp();
    $("units").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === p.units));
    $("hMetric").hidden = im; $("hImp").hidden = !im;
    $("wLabel").textContent = im ? "Weight (lb)" : "Weight (kg)";
    $("tLabel").textContent = im ? "Goal weight (lb)" : "Goal weight (kg)";
    if (document.activeElement !== $("wIn")) $("wIn").value = p.weight ? (im ? Math.round(num(p.weight) * 2.20462) : p.weight) : "";
    if (document.activeElement !== $("tIn")) $("tIn").value = p.target ? (im ? Math.round(num(p.target) * 2.20462) : p.target) : "";
    if (im && p.height && document.activeElement !== $("hFt") && document.activeElement !== $("hIn")) { const inch = num(p.height) / 2.54; $("hFt").value = Math.floor(inch / 12); $("hIn").value = Math.round(inch % 12); }
    $("lifts").innerHTML = LIFTS.map(([k, n]) => { const v = p.lifts[k] || {}; return `<label class="tv-field"><span class="tv-label">${n} (${im ? "lb" : "kg"} × reps)</span><span class="tv-row" style="gap:6px;flex-wrap:nowrap"><input class="tv-input" data-lift="${k}" data-lf="w" type="number" min="0" step="0.5" inputmode="decimal" value="${esc(v.w || "")}" aria-label="${n} weight"><input class="tv-input" data-lift="${k}" data-lf="r" type="number" min="1" max="20" inputmode="numeric" value="${esc(v.r || "")}" aria-label="${n} reps"></span></label>`; }).join("");
    renderGoalBox();
    renderFoodPick();
    showPicked();
  }
  function renderGoalBox() {
    const p = P(), show = ["fatloss", "recomp", "muscle"].includes(p.goal);
    $("goalBox").hidden = !show;
    if (!show) return;
    const box = $("goalBox"), parts = box.querySelectorAll(".slide, #paceReset");
    if (num(p.age) && num(p.age) < 18) { parts.forEach((x) => (x.hidden = true)); $("goalPrev").innerHTML = `<div class="note">You're under 18, so TropGym doesn't set a weight-change pace. Train, eat well and grow; talk to a doctor if you want to change your weight.</div>`; return; }
    if (!(num(p.weight) && num(p.height) && num(p.age))) { parts.forEach((x) => (x.hidden = true)); $("goalPrev").innerHTML = `<span class="tv-small">Fill in your age, height and weight to see your timeline.</span>`; return; }
    parts.forEach((x) => (x.hidden = false));
    const notes = readNote(p.note), R = RATE(p), kgw = rateOf(p), T = targets(p, notes), tgt = T.tgt, w = T.w;
    const rs = $("rateS");
    rs.min = R.min; rs.max = R.max; rs.step = R.step;
    if (document.activeElement !== rs) rs.value = kgw;
    const per = (v) => (imp() ? `${r1(v * 2.20462)} lb` : `${v} kg`);
    $("rateLbl").textContent = p.goal === "muscle" ? "How fast to gain" : "How fast to lose";
    $("rateMin").textContent = per(R.min) + " a week"; $("rateMax").textContent = per(R.max) + " a week";
    const [zn, zl] = zoneOf(p, kgw, w);
    $("rateV").innerHTML = `${esc(kgTxt(kgw, 2))} / week <span class="zone z${zl}">${esc(zn)}</span>`;
    const dirOk = tgt && Math.abs(tgt - w) > 0.2 && (p.goal === "muscle" ? tgt > w : tgt < w);
    $("weeksWrap").hidden = !dirOk;
    if (dirOk) {
      const wk = Math.abs(tgt - w) / kgw;
      if (document.activeElement !== $("weeksS")) $("weeksS").value = Math.max(2, Math.min(104, Math.round(wk)));
      const d = new Date(); d.setDate(d.getDate() + Math.round(wk * 7));
      $("weeksV").textContent = `${wk > 104 ? "104+" : Math.round(wk)} weeks · ${fmtDate(d)}`;
    }
    const bits = [];
    bits.push(`<b>${T.kcal.toLocaleString()} kcal a day</b> (you burn about ${T.tdee.toLocaleString()}). ${p.goal === "muscle" ? "" : `That's ${((kgw / w) * 100).toFixed(2)}% of your weight a week. `}Recommended for you: ${kgTxt(recRate(p), 2)} a week.`);
    if (T.floored) bits.push(`<span style="color:var(--tv-danger)">Your calories stop at the safe minimum (${T.kcal.toLocaleString()} kcal), so from food alone expect about <b>${kgTxt(Math.abs(T.weekly), 2)} a week</b>${T.eta ? ` and your goal around <b>${fmtDate(T.eta.date)}</b>` : ""}. To go faster, add steps and cardio instead of eating less.</span>`);
    if (T.floored && T.gap > 50) bits.push(`To really hit ${kgTxt(kgw, 2)} a week you'd have to burn about <b>${T.gap.toLocaleString()} kcal a day more</b>: roughly <b>${T.walkMin} minutes of brisk walking</b> (≈ ${T.extraSteps.toLocaleString()} extra steps) or ${Math.round(T.walkMin * 4 / 7 / 5) * 5} minutes of harder cardio, every day. ${T.walkMin > 90 ? "That's a lot, which is why very fast paces rarely last: they work best as a short push of 2–4 weeks." : "Doable if you plan it in."}`);
    else if (T.eta) bits.push(`📅 Goal <b>${kgTxt(tgt)}</b> around <b>${fmtDate(T.eta.date)}</b>.`);
    bits.push(`Now: <b>${kgTxt(w)}</b>${weightTrend() ? " (from your weight log)" : ""}${tgt ? ` → goal <b>${kgTxt(tgt)}</b> (${tgt < w ? "−" : "+"}${kgTxt(Math.abs(tgt - w))})` : " · add a goal weight to see the date"}. Healthy range for your height: ${kgTxt(T.healthy[0], 0)}–${kgTxt(T.healthy[1], 0)} (BMI 18.5–25; muscular people can be above it and still be lean).`);
    if (tgt && p.goal !== "muscle" && tgt > w) bits.push("Your goal weight is above your current weight: pick “Build muscle” to gain.");
    if (tgt && p.goal === "muscle" && tgt < w) bits.push("Your goal weight is below your current weight: pick “Lose fat” to lose weight.");
    if (p.goal === "recomp") bits.push("Recomposition is slow on the scale on purpose: you lose fat and add muscle at the same time, so also watch your waist and your lifts.");
    if (T.note) bits.push(`<b>${esc(T.note)}</b>`);
    if (T.tgtWarn) bits.push(`<span style="color:var(--tv-danger)">${esc(T.tgtWarn)}</span>`);
    $("goalPrev").innerHTML = bits.map((b) => `<p style="margin:4px 0">${b}</p>`).join("");
  }
  function renderFoodPick() {
    const p = P(), notes = readNote(p.note), pref = foodPrefs(p, notes);
    const groups = {};
    Object.entries(FOOD).forEach(([k, f]) => { if (f[7] || !f[6]) return; (groups[f[6]] = groups[f[6]] || []).push(k); });
    $("fpick").innerHTML = Object.entries(FGROUP).map(([g, label]) => groups[g] ? `<div><h4>${label}</h4><div class="chips">${groups[g].map((k) => { const v = pref[k] || 0, fromNote = notes.foods[k] !== undefined && p.foods[k] === undefined; return `<button type="button" class="tv-chip" data-food="${k}" data-fs="${v}" aria-label="${esc(FOOD[k][0])}: ${v === 1 ? "love it" : v === -1 ? "won't eat" : v === -2 ? "allergy" : "neutral"}" title="${fromNote ? "From your note" : ""}">${v === 1 ? "👍 " : v < 0 ? "🚫 " : ""}${esc(FOOD[k][0].replace(/ \((raw|dry|cooked|drained)\)$/, ""))}${fromNote ? " ✎" : ""}</button>`; }).join("")}</div></div>` : "").join("");
    const likes = Object.values(pref).filter((v) => v === 1).length, nos = Object.values(pref).filter((v) => v < 0).length;
    $("fpCount").textContent = likes || nos ? `· ${likes} 👍 · ${nos} 🚫` : "";
  }
  function showPicked() {
    const n = readNote(P().note);
    $("picked").innerHTML = n.said.length ? `<span class="lbl">I understood:</span>` + n.said.map((s) => `<span class="${s.cls}">${esc(s.txt)}</span>`).join("") : "";
  }
  let noteTimer = 0;
  ask.addEventListener("input", (e) => {
    const el = e.target, p = P();
    if (el.dataset.p) { p[el.dataset.p] = el.type === "checkbox" ? el.checked : el.value; if (el.dataset.p === "note") { clearTimeout(noteTimer); noteTimer = setTimeout(() => { showPicked(); renderFoodPick(); renderGoalBox(); }, 250); } }
    if (el.id === "wIn") p.weight = el.value ? String(r1(fromUser(el.value))) : "";
    if (el.id === "tIn") p.target = el.value ? String(r1(fromUser(el.value))) : "";
    if (el.id === "rateS") { p.rateKg = String(num(el.value)); save(); renderGoalBox(); if (state.plan) markChanged(); return; }
    if (el.id === "weeksS") { const T = targets(p, readNote(p.note)); if (T.tgt) { p.rateKg = String(clampStep(Math.abs(T.tgt - T.w) / Math.max(1, num(el.value)), RATE(p))); save(); renderGoalBox(); $("weeksV").textContent = `${el.value} weeks · ${fmtDate(new Date(Date.now() + num(el.value) * 7 * 864e5))}${Math.abs(num(p.rateKg) - Math.abs(T.tgt - T.w) / num(el.value)) > 0.03 ? " (closest the pace slider allows)" : ""}`; if (state.plan) markChanged(); } return; }
    if (el.id === "hFt" || el.id === "hIn") p.height = String(Math.round((num($("hFt").value) * 12 + num($("hIn").value)) * 2.54));
    if (el.dataset.lift) { const v = (p.lifts[el.dataset.lift] = p.lifts[el.dataset.lift] || {}); v[el.dataset.lf] = el.value; }
    save();
    if (["wIn", "tIn", "hFt", "hIn"].includes(el.id) || ["age", "height", "tdate", "job", "steps", "mins", "cardio", "sex"].includes(el.dataset.p)) renderGoalBox();
    if (state.plan) markChanged();
  });
  ask.addEventListener("change", (e) => { if (e.target.type === "checkbox" && e.target.dataset.p) { P()[e.target.dataset.p] = e.target.checked; save(); } if (e.target.dataset.p === "level" || e.target.dataset.p === "tdate") renderGoalBox(); });
  ask.addEventListener("click", (e) => {
    if (e.target.closest("#paceReset")) { P().rateKg = ""; save(); renderGoalBox(); if (state.plan) markChanged(); return; }
    const pc = e.target.closest("[data-pace]");
    if (pc) { P().pace = pc.dataset.pace; save(); renderGoalBox(); if (state.plan) markChanged(); return; }
    const fd = e.target.closest("[data-food]");
    if (fd) {
      const p = P(), k = fd.dataset.food, notes = readNote(p.note);
      if (notes.foods[k] === -2 && p.foods[k] === undefined) { TV.toast("Your note says you're allergic to this. Change the note to remove it."); return; }
      const cur = p.foods[k] !== undefined ? p.foods[k] : notes.foods[k] || 0;
      const next = cur === 0 ? 1 : cur === 1 ? -1 : 0;
      if (next === 0 && notes.foods[k] === undefined) delete p.foods[k]; else p.foods[k] = next;
      save(); renderFoodPick(); if (state.plan) markChanged(); return;
    }
    const b = e.target.closest("[data-val]"); if (!b) return;
    const one = b.closest("[data-one]"), many = b.closest("[data-many]"), p = P();
    if (one) { if (one.dataset.one === "goal" && p.goal !== b.dataset.val) p.rateKg = ""; p[one.dataset.one] = b.dataset.val; }
    if (many) { const key = many.dataset.many, v = key === "days" ? +b.dataset.val : b.dataset.val, arr = p[key] || []; p[key] = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]; if (key === "focus") p.strong = p.strong.filter((x) => x !== v || !p.focus.includes(v)); if (key === "strong") p.focus = p.focus.filter((x) => x !== v || !p.strong.includes(v)); }
    save(); fillAsk(); if (state.plan) markChanged();
  });
  $("units").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { P().units = b.dataset.v; save(); fillAsk(); renderCurrent(); } });
  function markChanged() { const n = $("changedNote"); if (n) n.hidden = state.planFor === JSON.stringify(P()); }
  function validate() {
    const p = P(), errs = [];
    if (!p.goal) errs.push("pick a goal");
    if (!(num(p.age) >= 13 && num(p.age) <= 90)) errs.push("fill in your age (13–90)");
    if (!(num(p.height) >= 120 && num(p.height) <= 230)) errs.push("fill in your height");
    if (!(num(p.weight) >= 30 && num(p.weight) <= 300)) errs.push("fill in your weight");
    if (p.target && !(num(p.target) >= 30 && num(p.target) <= 300)) errs.push("check your goal weight");
    if (!p.days.length) errs.push("pick at least one training day");
    return errs;
  }
  $("build").addEventListener("click", () => {
    const errs = validate();
    if (errs.length) { $("askErr").textContent = window.TropI18n ? errs.map((e) => TropI18n.t(e[0].toUpperCase() + e.slice(1) + ".")).join(" ") : "Please " + errs.join(", ") + "."; return; }
    $("askErr").textContent = "";
    const p = P(), notes = readNote(p.note);
    if (!p.target && notes.target) { p.target = String(r1(notes.target.abs || num(p.weight) + notes.target.delta)); }
    const keepMade = state.plan && state.plan.made;
    state.plan = buildProgram(p, notes);
    if (keepMade && state.planFor && JSON.parse(state.planFor).goal === p.goal) state.plan.made = keepMade;
    state.food = { seed: 0, swaps: {} };
    state.editAsk = false;
    state.planFor = JSON.stringify(p);
    if (!state.weights.length && num(p.weight)) state.weights.push({ date: dayKey(), kg: num(p.weight) });
    save(); TV.log("tropgym", "Made a plan", `${state.plan.days.length} days a week`);
    tab("today");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* =====================================================================
     TODAY
     ===================================================================== */
  const TIPS = [
    "Protein at every meal makes hitting your target easy: a palm or two of meat, fish, tofu, eggs or yoghurt.",
    "Sleep is training too. 7–9 hours is when muscle is actually built.",
    "Write your weights down every set. What gets measured gets beaten.",
    "Soreness isn't a sign of a good workout. Getting stronger over weeks is.",
    "Your scale weight can jump 1–2 kg overnight from salt, carbs and water. Trust the weekly average.",
    "Fill half your plate with vegetables: big volume, few calories, lots of fibre.",
    "Creatine monohydrate (3–5 g a day) is the best-studied supplement for strength. Optional, cheap and safe for healthy adults.",
    "Missed a workout? Don't double up. Just do the next one.",
    "Drink a glass of water with every meal and you'll get most of your water without thinking.",
    "Walking after a meal helps your blood sugar and adds steps for free.",
    "The best program is the one you actually do. Consistency beats perfection.",
    "If a weight goes up easily for all sets, add a little next time. That's progressive overload.",
    "Plan tomorrow's food tonight. Most bad food choices happen when you're hungry and unprepared.",
    "Alcohol slows recovery and adds calories you don't notice. If you drink, plan it into your day.",
  ];
  function dayFood(key) { const d = state.flog[key]; return d && Array.isArray(d.items) ? d : { items: [], water: 0 }; }
  const sumItems = (items) => items.reduce((a, x) => ({ kcal: a.kcal + num(x.kcal), p: a.p + num(x.p), c: a.c + num(x.c), f: a.f + num(x.f) }), { kcal: 0, p: 0, c: 0, f: 0 });
  function bar(label, v, t, unit = "") { const pct = t ? Math.min(100, (v / t) * 100) : 0; return `<div class="barrow"><span>${label}</span><div class="tr"><div class="fl ${t && v > t * 1.05 ? "over" : ""}" style="width:${pct}%"></div></div><span class="v">${Math.round(v).toLocaleString()}${t ? ` / ${Math.round(t).toLocaleString()}` : ""}${unit}</span></div>`; }
  function cardioHTML(s) { return `<div class="cardio"><b>🫀 ${esc(s.title)}</b>${esc(s.how)}<small>${esc(s.hr)}</small></div>`; }
  function renderToday() {
    const el = $("today-tab");
    if (!state.plan) { el.innerHTML = `<div class="tv-empty">Answer the questions above and press <b>Make my plan</b>. Your day will show up here: today's workout, cardio, meals and what's left to eat.</div>`; return; }
    const p = P(), notes = readNote(p.note), wd = todayWd(), key = dayKey();
    const pl = state.plan, d = pl.days.find((x) => x.wd === wd), blk = blockInfo(pl.made, pl.level);
    const cw = pl.cardioWeek && pl.cardioWeek.stepsRest ? pl.cardioWeek : cardioWeek(p, notes);
    const sess = cw.sessions.filter((s) => s.wd === wd);
    const wk = state.workouts.find((w) => w.date === key);
    const trained = wk && wk.items.some((i) => i.sets.some((s) => s.done));
    const young = num(p.age) < 18;
    const F = cachedWeek(), fd = dayFood(key), tot = sumItems(fd.items), tg = F.tg;
    const todayMeals = F.days[wd].meals;
    const trend = weightTrend(), todayW = state.weights.find((w) => w.date === key);
    el.innerHTML = `
      <div class="tv-card tv-card--pad" style="margin-bottom:16px"><div class="tv-card__head" style="margin:0"><h2>${fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" })}</h2><div class="tv-row noprint"><button class="tv-btn tv-btn--sm" type="button" data-edit>✎ Change my answers</button></div></div>
        <p class="tip" style="margin:6px 0 0"><b>${esc(blk.label)}.</b> ${esc(blk.tip)}</p></div>
      <div class="todo">
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>🏋️ Training</h2>${trained ? `<span class="tag ok">Done ✓</span>` : ""}</div>
          ${d ? `<p style="margin:0 0 8px"><b>${esc(d.title)}</b> · ~${d.est} min · ${d.exs.length} exercises</p><ul class="tip" style="margin:0 0 10px;padding-left:18px">${d.exs.map((x) => `<li>${esc(x.name)} <span style="color:var(--tv-text-3)">${x.sets} × ${esc(x.reps)}</span></li>`).join("")}</ul><button class="tv-btn tv-btn--primary" type="button" data-start="${wd}">▶ ${trained ? "Open today's workout" : "Start today's workout"}</button>`
            : `<p class="tip" style="margin:0 0 8px"><b>Rest day.</b> Recovery is when you get stronger.</p><details class="more"><summary>10-minute mobility routine</summary><ol class="tip" style="margin:0;padding-left:18px"><li>Cat-cow × 10</li><li>World's greatest stretch × 5 each side</li><li>90/90 hip switches × 10</li><li>Thoracic rotations × 8 each side</li><li>Couch stretch 45 s each side</li><li>${p.bar || p.equip === "gym" ? "Dead hang 30 s" : "Doorway chest stretch 30 s"}</li></ol></details><p class="tip" style="margin:8px 0 0">Same protein as on training days, 7–9 hours of sleep. ${d ? "" : `Tomorrow: ${(() => { const nx = pl.days.find((x) => x.wd === (wd + 1) % 7); return nx ? esc(nx.title) : "another rest day"; })()}.`}</p>`}
        </section>
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>🫀 Cardio and steps</h2></div>
          <div class="tv-stack" style="gap:8px">${sess.map(cardioHTML).join("") || `<p class="tip" style="margin:0">No cardio session today.</p>`}
          <p class="tip" style="margin:0">👣 Steps today: <b>${(d ? cw.stepsTrain : cw.stepsRest).toLocaleString()}</b>${d ? "" : " (rest days get more)"}.</p></div>
        </section>
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>🍽️ Food today</h2><button class="tv-btn tv-btn--sm" type="button" data-goto="flog">Food log →</button></div>
          ${young ? "" : `<div class="bars" style="margin-bottom:10px">${bar("Calories", tot.kcal, tg.kcal)}${bar("Protein", tot.p, tg.protein, " g")}</div>
          <p class="tv-small" style="margin:0 0 10px">${tot.kcal ? `${Math.max(0, Math.round(tg.kcal - tot.kcal)).toLocaleString()} kcal and ${Math.max(0, Math.round(tg.protein - tot.p))} g protein to go.` : "Tick a meal when you eat it, or log what you had."}</p>`}
          <div class="tv-stack" style="gap:6px">${todayMeals.map((m, i) => m.empty ? "" : `<div class="wbar" style="justify-content:space-between"><span><b style="font:700 13px var(--tv-mono);color:var(--tv-text-3)">${hhmm(m.time)}</b> ${esc(m.name)}</span>${ateBtn(key, wd, i)}</div>`).join("")}</div>
        </section>
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>📈 Weight</h2><button class="tv-btn tv-btn--sm" type="button" data-goto="body">Body &amp; goal →</button></div>
          <div class="wbar"><input class="tv-input" id="qW" type="number" step="0.1" inputmode="decimal" placeholder="${imp() ? "lb" : "kg"}" value="${todayW ? toUser(todayW.kg) : ""}" style="width:110px" aria-label="Today's weight"><button class="tv-btn" type="button" id="qWsave">${todayW ? "Update" : "Log today's weight"}</button></div>
          <p class="tip" style="margin:8px 0 0">${trend ? `7-day average: <b>${kgTxt(trend.kg)}</b>.` : "Weigh yourself in the morning after the toilet, before eating. 3–4 times a week is enough."}${goalLine()}</p>
        </section>
      </div>
      <p class="note" style="margin-top:16px">💡 ${esc(TIPS[hash(key) % TIPS.length])}</p>`;
  }
  function goalLine() {
    const p = P(); if (!["fatloss", "recomp", "muscle"].includes(p.goal) || num(p.age) < 18) return "";
    const T = targets(p, readNote(p.note));
    return T.eta ? ` Goal ${kgTxt(T.tgt)} around <b>${fmtDate(T.eta.date)}</b>.` : "";
  }
  function ateBtn(key, wd, i) {
    const on = dayFood(key).items.some((x) => x.ref === `${wd}-${i}`);
    return `<button class="tv-btn tv-btn--sm ${on ? "tv-btn--primary" : ""}" type="button" data-ate="${wd}-${i}" data-date="${key}" aria-pressed="${on}">${on ? "✓ Eaten" : "Ate it"}</button>`;
  }

  /* =====================================================================
     PROGRAM VIEW
     ===================================================================== */
  function renderPlan() {
    const pl = state.plan;
    if (!pl) { $("plan-tab").innerHTML = `<div class="tv-empty">Fill in the questions above and press <b>Make my plan</b>.</div>`; return; }
    const p = P();
    const byDay = Object.fromEntries(pl.days.map((d) => [d.wd, d]));
    const beg = pl.level === "beg";
    const blk = blockInfo(pl.made, pl.level);
    const cw = pl.cardioWeek && pl.cardioWeek.stepsRest ? pl.cardioWeek : cardioWeek(p, readNote(p.note));
    const restTxt = (s) => (s >= 120 ? `${s / 60} min` : `${s} s`);
    const area = (a) => a.map((x) => AREA[x]).join(", ");
    const wdNow = todayWd();
    $("plan-tab").innerHTML = `
      <div class="note noprint" id="changedNote" style="margin-bottom:12px" ${state.planFor === JSON.stringify(p) ? "hidden" : ""}>You changed your answers. Press <b>Make my plan</b> again to update the plan.</div>
      <section class="tv-card tv-card--pad">
        <div class="tv-card__head" style="margin:0 0 6px"><h2>Your week · ${esc(GOALNAME[pl.goal] || "")}</h2><div class="tv-row noprint"><button class="tv-btn tv-btn--sm" type="button" data-edit>✎ Change my answers</button><button class="tv-btn tv-btn--sm" type="button" data-guide="">📖 Exercise guide</button><button class="tv-btn tv-btn--sm tv-send-btn" type="button" id="sendPlan">↗ Send to…</button><button class="tv-btn tv-btn--sm" type="button" id="reshuffle">🔁 Other exercises</button><button class="tv-btn tv-btn--sm" type="button" onclick="print()">Print</button></div></div>
        <p class="tv-small" style="margin:0 0 8px">${pl.days.length} training day${pl.days.length === 1 ? "" : "s"} · about ${Math.round(pl.days.reduce((a, d) => a + d.est, 0) / pl.days.length)} min of lifting each${pl.limits.length ? ` · avoiding exercises that are hard on your ${pl.limits.map((l) => ({ knee: "knees", back: "lower back", shoulder: "shoulders", wrist: "wrists", elbow: "elbows" })[l]).join(", ")}` : ""}${pl.focus.length ? ` · extra ${area(pl.focus)}` : ""}${(pl.strong || []).length ? ` · less extra ${area(pl.strong)} (already strong)` : ""}${(pl.looks || []).length ? ` · look: ${pl.looks.map((k) => LOOKS[k].label.toLowerCase()).join(", ")}` : ""}</p>
        <p class="note" style="margin:0 0 12px"><b>${esc(blk.label)}:</b> aim for <b>${esc(blk.rir)} reps in reserve</b> (RIR: how many more reps you could have done). ${esc(blk.tip)}</p>
        <div class="week">${[0, 1, 2, 3, 4, 5, 6].map((wd) => {
          const d = byDay[wd], sess = cw.sessions.filter((s) => s.wd === wd);
          if (!d) return `<div class="day rest ${wd === wdNow ? "today" : ""}"><h3>${WEEKDAY[wd]} <small>rest${wd === wdNow ? " · today" : ""}</small></h3>${restHTML(p, cw, sess)}</div>`;
          return `<div class="day ${wd === wdNow ? "today" : ""}"><h3>${WEEKDAY[wd]} <small>${esc(d.title)} · ~${d.est} min${wd === wdNow ? " · today" : ""}</small></h3>
            <details class="more"><summary>Warm-up (8 min)</summary><p class="tip" style="margin:0">${esc(warmup(d, p))}</p></details>
            ${d.circuit ? `<p class="tip" style="margin:0">Do the exercises back to back, rest ${restTxt(60)} after each round.</p>` : ""}
            ${d.exs.map((x, k) => { const sw = startWeight(x, blk.rir); return `<div class="exr"><b>${esc(x.name)}${x.focus ? `<span class="tag">focus</span>` : ""}${x.maint ? `<span class="tag">maintain</span>` : ""}</b><span class="sr">${x.sets} × ${esc(x.reps)}</span><small>${esc(x.cue)}${d.circuit ? "" : ` Rest ${restTxt(x.rest)}.`} ${x.tier === 1 ? `RIR ${esc(blk.rir)}.` : "Last set can go close to failure."}${sw ? ` <b>Start around ${esc(kgTxt(sw))}.</b>` : ""}</small><span class="acts noprint"><button type="button" data-guide="${esc(x.name)}">📖 how to</button><button type="button" data-swap="${wd}-${k}" title="Swap for another ${esc(PATNAME[x.pat])} exercise">🔁 swap</button><button type="button" data-never="${wd}-${k}" title="Never suggest this one">🚫 not for me</button>${(p.exPref || {})[x.name] === 1 ? `<button type="button" data-unlove="${esc(x.name)}">💚 favourite</button>` : `<button type="button" data-love="${esc(x.name)}">♡ keep</button>`}</span></div>`; }).join("")}
            ${sess.map(cardioHTML).join("")}
            <p class="tip" style="margin:0">👣 ${(cw.stepsTrain || 8000).toLocaleString()} steps today.</p>
            <details class="more"><summary>Cool-down</summary><p class="tip" style="margin:0">${esc(cooldown(d))}</p></details>
            <button class="tv-btn tv-btn--sm noprint" type="button" data-start="${wd}" style="margin-top:auto">▶ Start this workout</button></div>`; }).join("")}</div>
      </section>
      <div class="grid2" style="margin-top:16px">
        <section class="tv-card tv-card--pad tip"><h2>How to progress</h2><ul style="padding-left:18px;margin:0">
          <li><b>Double progression:</b> when you hit the top of the rep range (e.g. 10 of “6–10”) on all sets, add the smallest weight step next time (${beg ? "2.5 kg on big lifts, 1–2 kg on dumbbells" : "1–2.5 kg"}) and build the reps back up. The Workouts tab tells you what to try.</li>
          <li><b>Reps in reserve (RIR):</b> stop a set when you could still do ${esc(blk.rir)} more good reps. This week's target is in the box above.</li>
          ${pl.goal === "strength" ? "<li><b>Strength:</b> on the main lifts add 2.5 kg a week while the bar moves well. When you miss reps twice, drop 10% and build back up.</li>" : ""}
          <li><b>${beg ? "Every 10th week" : "Every 5th week"}</b> is lighter: same exercises, half the sets, about 10% less weight. It's built into the plan.</li>
          <li><b>Pain is a stop sign.</b> Muscle burn and soreness are fine; sharp or joint pain isn't. Tap 🔁 swap on that exercise and, if it lasts, see a physio.</li>
          ${pl.notes.pullup ? "<li><b>First pull-up:</b> 3 times a week do 3 sets of slow negatives (jump to the top, lower in 5 seconds) plus your rows. Most people get their first rep in 4–8 weeks.</li>" : ""}
          ${pl.focus.includes("core") ? "<li><b>Abs:</b> you can't burn fat from one spot. Visible abs come from overall fat loss; the core work makes them stronger and thicker.</li>" : ""}
          ${(pl.strong || []).length ? `<li><b>Already strong ${esc(area(pl.strong))}:</b> the main lifts stay (so you keep it), the extra isolation sets go to the areas you want to improve.</li>` : ""}
        </ul></section>
        <section class="tv-card tv-card--pad tip"><h2>Cardio and recovery</h2><ul style="padding-left:18px;margin:0">${(pl.cardio || []).map((l) => `<li>${esc(l)}</li>`).join("")}
          <li><b>Sleep 7–9 hours.</b> It's when you actually build muscle and recover.</li>
          <li><b>Eat enough protein</b> every day; see the Meal plan tab.</li></ul></section>
        ${(pl.looks || []).length ? `<section class="tv-card tv-card--pad tip"><h2>For the look you want</h2>${pl.looks.map((k) => `<p style="margin:0 0 8px"><b>${esc(LOOKS[k].label)}:</b> ${esc(LOOKS[k].tip)}</p>`).join("")}</section>` : ""}
        <details class="tv-card tv-card--pad tip more" ${beg ? "open" : ""}><summary style="font-size:17px;color:var(--tv-text)">New to the gym? Start here</summary><ul style="padding-left:18px;margin:0">
          <li><b>Week 1 is for learning.</b> Use light weights, tap 📖 how to on each exercise, and write down what you lift.</li>
          <li><b>Choosing a weight:</b> pick one you can lift for the reps with good form and 2–3 reps left. Too easy? Go up next set. Too hard? Go down. Two sessions in, you'll know.</li>
          <li><b>Sets × reps:</b> “3 × 8–12” means 3 rounds of 8 to 12 repetitions, resting the time shown in between.</li>
          <li><b>Soreness</b> for 1–3 days after the first sessions is normal and fades quickly. Keep moving.</li>
          <li><b>Machines vs free weights:</b> both build muscle. Machines are easier to learn; free weights train balance too.</li>
          <li><b>Gym manners:</b> re-rack your weights, wipe the bench, and ask “how many sets do you have left?” if you want to share.</li>
          <li><b>Bring</b> water, a towel, your phone with this plan, and shoes with a flat sole for squats and deadlifts.</li>
        </ul></details>
      </div>`;
  }

  /* =====================================================================
     SUPPLEMENTS, EXTRAS AND REST DAYS
     ===================================================================== */
  function extrasList(p, notes, tg, pref) {
    const young = num(p.age) < 18, diet = notes.diet || p.diet, L = [];
    const okWhey = allowedFood("whey", p, notes, pref), okPea = allowedFood("pea", p, notes, pref);
    const lossy = p.goal === "fatloss" || p.goal === "recomp";
    if (okWhey || okPea) L.push({ id: "powder", icon: "🥤", name: okWhey ? "Whey protein powder" : "Vegan protein powder (pea, or pea and rice)", dose: "1 scoop (about 25 g protein) on days you're short; most people need 0–2 a day.", why: `Food first, but a shake makes ${tg.protein} g of protein a day much easier, after training or as a snack.`, extra: "Flavour tip: chocolate or vanilla also works in oats, skyr or quark and smoothies; unflavoured goes into cooking.", shop: okWhey ? "Whey protein powder (1 kg, about 33 scoops)" : "Vegan protein powder (1 kg)" });
    if (lossy || p.goal === "general") L.push({ id: "flavour", icon: "🍫", name: "Flavour drops or sugar-free flavour powder", dose: "A few drops or a teaspoon.", why: "Turns plain quark, skyr, oats and water into dessert for almost 0 kcal. It helps a lot in a deficit.", shop: "Flavour drops (chocolate, vanilla or strawberry)" });
    if (!young) L.push({ id: "creatine", icon: "💪", name: "Creatine monohydrate", dose: "3–5 g every day, any time, with water. No loading phase or breaks needed.", why: "The best-researched supplement for strength and muscle. You may gain 1–2 kg of water in your muscles at the start: that's not fat.", extra: "Skip it with kidney disease, and check with your doctor if you take medication.", shop: "Creatine monohydrate (300 g, about 2 months)" });
    L.push({ id: "vitd", icon: "☀️", name: "Vitamin D3", dose: "10–25 µg (400–1,000 IU) a day from October to March.", why: "In northern Europe the winter sun is too weak to make enough, and low vitamin D is common.", shop: "Vitamin D3 (10–25 µg)" });
    if (!["salmon", "sardines", "smokedsalmon"].some((k) => allowedFood(k, p, notes, pref))) L.push({ id: "omega", icon: "🐟", name: diet === "vegan" || diet === "veg" ? "Algae omega-3" : "Omega-3 (fish oil or algae)", dose: "250–500 mg EPA + DHA a day.", why: "Your plan has no oily fish, the main source of these fats.", shop: diet === "vegan" || diet === "veg" ? "Algae omega-3 capsules" : "Omega-3 capsules (fish oil or algae)" });
    if (diet === "vegan") L.push({ id: "b12", icon: "🌱", name: "Vitamin B12", dose: "25–100 µg a day, or 2,000 µg once a week.", why: "Essential on a vegan diet: plants don't contain it.", shop: "Vitamin B12" });
    const cw = cardioWeek(p, notes);
    if (p.goal === "endurance" || p.cardio === "lots" || cw.sessions.some((x) => x.mins >= 45)) L.push({ id: "electro", icon: "🧂", name: "Electrolytes", dose: "1 serving in your bottle for sessions over an hour or in the heat.", why: "Replaces the salt you sweat out; helps against cramps and feeling drained.", shop: "Electrolyte tablets or powder" });
    if (!young) { const bed = toMin(p.bed), tr = toMin(p.train), gap = (bed <= tr ? bed + 1440 : bed) - tr; L.push({ id: "caffeine", icon: "☕", name: "Caffeine before training (optional)", dose: gap < 480 ? `You train at ${p.train} and sleep at ${p.bed}, less than 8 hours apart: skip it or go decaf. Sleep matters more.` : "A coffee, or 1–3 mg per kg of bodyweight, 30–60 minutes before training.", why: "Makes training feel easier and can add a rep or two. Most pre-workouts are mostly caffeine at a higher price." }); }
    if (["fatloss", "recomp", "muscle"].includes(p.goal)) L.push({ id: "scale", icon: "⚖️", name: "Kitchen scale", dose: "Weigh rice, pasta, oil and peanut butter for a week or two.", why: "Portions by eye are often 20–30% off. A cheap scale makes the food log and this plan accurate.", shop: "Digital kitchen scale" });
    if (L.some((x) => x.id === "powder")) L.push({ id: "shaker", icon: "🧴", name: "Shaker bottle", dose: "", why: "Lump-free shakes in 10 seconds, also for creatine.", shop: "Shaker bottle" });
    if (p.prep) L.push({ id: "boxes", icon: "🥡", name: "Meal-prep containers", dose: "8–10 boxes with lids, microwave- and freezer-safe.", why: "For your batch-cooked lunches and dinners.", shop: "Meal-prep containers (8–10)" });
    if (p.level !== "beg" && p.equip !== "bw") L.push({ id: "straps", icon: "🏋️", name: "Lifting straps", dose: "Only for heavy pulls (deadlifts, rows) once your grip gives out before your back.", why: "Lets the target muscles do the work instead of your grip.", shop: "Lifting straps" });
    return L;
  }
  function restHTML(p, cw, sess) {
    return `${sess.map(cardioHTML).join("")}
      <p class="tip" style="margin:0"><b>👣 ${(cw.stepsRest || 10000).toLocaleString()} steps</b> today: rest days are for moving gently, not for the sofa.${sess.length ? "" : " Optional: a 30–45 min walk or easy bike ride if you feel fresh."}</p>
      <details class="more"><summary>10-minute mobility routine</summary><ol class="tip" style="margin:0;padding-left:18px"><li>Cat-cow × 10</li><li>World's greatest stretch × 5 each side</li><li>90/90 hip switches × 10</li><li>Thoracic rotations × 8 each side</li><li>Couch stretch 45 s each side</li><li>${p.bar || p.equip === "gym" ? "Dead hang 30 s" : "Doorway chest stretch 30 s"}</li></ol></details>
      <p class="tip" style="margin:0">🍽️ Same protein as on training days. 😴 7–9 hours of sleep. Sore? Light movement helps more than sitting still.</p>`;
  }

  /* =====================================================================
     MEAL PLAN VIEW
     ===================================================================== */
  let weekCache = { k: "", v: null };
  function cachedWeek() {
    const p = P(), k = JSON.stringify([p, state.food, state.mealPref, weightTrend()]);
    if (weekCache.k !== k) weekCache = { k, v: buildWeek(p, readNote(p.note), state.food.seed || 0) };
    return weekCache.v;
  }
  function shopping(F) {
    const shop = {};
    F.days.forEach((d) => d.meals.forEach((m) => (m.items || []).forEach(({ k, grams }) => (shop[k] = (shop[k] || 0) + grams))));
    const groups = {};
    Object.entries(shop).forEach(([k, g]) => {
      const name = FOOD[k][0].replace(/ \((raw|dry|cooked|drained|cooked, or a microwave pouch)\)$/, "");
      let q;
      if (k === "eggs") q = `${Math.ceil(g / 55)}`;
      else if (k === "milk" || k === "soymilk") q = `${Math.ceil(g / 1000)} L`;
      else if (["banana", "apple", "orange", "bagel"].includes(k)) q = `${Math.ceil(g / UNIT[k][0])}`;
      else if (k === "wrap") q = `${Math.ceil(g / 60)}`;
      else if (k === "bread") q = `${Math.ceil(g / 35)} slices`;
      else q = g >= 1000 ? `${Math.ceil(g / 100) / 10} kg` : `${Math.ceil(g / 50) * 50} g`;
      const grp = FGROUP[FOOD[k][6]] || "Other";
      (groups[grp] = groups[grp] || []).push(`${name}: ${q}`);
    });
    return groups;
  }
  function renderFood() {
    if (!state.plan) { $("food-tab").innerHTML = `<div class="tv-empty">Fill in the questions and press <b>Make my plan</b> to get your meal plan.</div>`; return; }
    const p = P(), notes = readNote(p.note);
    const young = num(p.age) < 18;
    const F = cachedWeek(), tg = F.tg;
    const diet = notes.diet || p.diet, avoid = [...new Set([...p.avoid, ...notes.avoid])];
    const dietTxt = { omni: "everything", pesc: "pescatarian", veg: "vegetarian", vegan: "vegan" }[diet] + (avoid.length ? ", " + avoid.map((a) => ({ halal: "halal", dairy: "no dairy", gluten: "gluten-free", nuts: "no nuts", egg: "no eggs", soy: "no soy", fish: "no fish", shellfish: "no shellfish" })[a]).join(", ") : "");
    const nos = [...new Set(Object.entries(F.pref).filter(([, v]) => v < 0).map(([k]) => FOOD[k][0].replace(/ \(.*\)$/, "").replace(/,.*$/, "").toLowerCase()))];
    const likes = [...new Set(Object.entries(F.pref).filter(([, v]) => v === 1).map(([k]) => FOOD[k][0].replace(/ \(.*\)$/, "").replace(/,.*$/, "").toLowerCase()))];
    const sel = state.food.day ?? todayWd();
    const D = F.days[sel];
    const realKey = (() => { const t = todayWd(); return addDays(dayKey(), sel - t); })();
    const mealsHTML = D.meals.map((m, i) => m.empty ? `<div class="meal"><header><b>${hhmm(m.time)} · ${m.slot}</b></header><p class="tip">No meal fits all your food rules for this slot. Aim for about ${Math.round(m.target.p)} g protein${young ? "" : ` and ${Math.round(m.target.kcal)} kcal`}.</p></div>`
      : `<div class="meal ${dayFood(realKey).items.some((x) => x.ref === `${sel}-${i}`) ? "ate" : ""}"><header><b>${hhmm(m.time)} · ${esc(m.name)}${m.pre ? `<span class="tag">before training</span>` : ""}${m.post ? `<span class="tag">after training</span>` : ""}${state.mealPref[m.base] === 1 ? `<span class="tag ok">favourite</span>` : ""}</b><span class="tm">${m.slot} · ⏱ ${m.mins} min${m.flags.includes("b") && p.prep ? " · 🥡 batch" : ""}</span></header>
        <ul>${m.items.map(({ k, grams, extra }) => `<li>${extra ? (k === "whey" || k === "pea" ? "Protein top-up: " : "Extra: ") : ""}${esc(FOOD[k][0])}${young ? "" : ` — ${amount(k, grams)}`}${F.pref[k] === 1 ? " 👍" : ""}</li>`).join("")}</ul>
        ${young ? "" : `<div class="mac">${Math.round(m.tot.kcal)} kcal · ${Math.round(m.tot.p)} g protein · ${Math.round(m.tot.c)} g carbs · ${Math.round(m.tot.f)} g fat</div>`}
        <details><summary>How to make it</summary>${esc(m.method)}</details>
        <div class="macts noprint"><button class="tv-btn tv-btn--sm" type="button" data-mswap="${sel}-${i}" ${m.alts > 1 ? "" : "disabled"}>🔁 Swap${m.alts > 1 ? ` (${m.alts - 1} more)` : ""}</button><button class="tv-btn tv-btn--sm" type="button" data-mlove="${esc(m.base)}">${state.mealPref[m.base] === 1 ? "💚 Favourite" : "♡ Love it"}</button><button class="tv-btn tv-btn--sm" type="button" data-mhate="${esc(m.base)}">🚫 Never</button>${realKey <= dayKey() ? ateBtn(realKey, sel, i) : ""}</div></div>`).join("");
    const sum = D.meals.reduce((a, m) => (m.tot ? { kcal: a.kcal + m.tot.kcal, p: a.p + m.tot.p, c: a.c + m.tot.c, f: a.f + m.tot.f } : a), { kcal: 0, p: 0, c: 0, f: 0 });
    const groups = shopping(F);
    const XL = extrasList(p, notes, tg, F.pref);
    const xsel = XL.filter((x) => x.shop && state.extras[x.id]);
    if (xsel.length) groups["Supplements and extras"] = xsel.map((x) => x.shop);
    state.lastShop = Object.values(groups).flat();
    const goalTxt = tg.eta ? ` You reach ${kgTxt(tg.tgt)} around <b>${fmtDate(tg.eta.date)}</b> (${Math.round(tg.eta.weeks)} weeks).` : "";
    $("food-tab").innerHTML = `
      ${young ? `<div class="note" style="margin-bottom:12px"><b>You're under 18</b>, so TropGym doesn't set calorie targets. Your body is still growing: eat regular meals, plenty of protein, fruit and vegetables, and enough to fuel sport. If you want to change your weight, talk to a doctor or dietitian. Below is a meal schedule with ideas.</div>` : ""}
      ${tg.warn && !young ? `<div class="warn" style="margin-bottom:12px">${esc(tg.warn)}</div>` : ""}
      ${young ? "" : `<section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>Your daily targets</h2><span class="tv-small">${esc(dietTxt)}</span></div>
        <div class="tv-kpis"><div class="tv-kpi"><span>Calories</span><b>${tg.kcal.toLocaleString()}</b></div><div class="tv-kpi"><span>Protein</span><b>${tg.protein} g</b></div><div class="tv-kpi"><span>Carbs</span><b>${tg.carbs} g</b></div><div class="tv-kpi"><span>Fat</span><b>${tg.fat} g</b></div><div class="tv-kpi"><span>Fibre</span><b>${tg.fibre} g</b></div><div class="tv-kpi"><span>Water</span><b>${tg.water} L</b></div></div>
        <p class="tip" style="margin:10px 0 0">You burn about <b>${tg.tdee.toLocaleString()} kcal</b> a day: ${Math.round(tg.bmr).toLocaleString()} at rest, ${Math.round(tg.life - tg.bmr).toLocaleString()} for daily life and digestion, ${Math.round(tg.lift).toLocaleString()} for lifting and ${Math.round(tg.cardio).toLocaleString()} for cardio (averaged over the week). This plan is ${esc(tg.why)}${Math.abs(tg.weekly) >= 0.05 ? `, about ${tg.weekly > 0 ? "+" : "−"}${kgTxt(Math.abs(tg.weekly), 2)} a week` : ""}.${goalTxt}${num(p.kcalAdj) ? ` Includes your coach adjustment of ${num(p.kcalAdj) > 0 ? "+" : ""}${num(p.kcalAdj)} kcal.` : ""}</p>
        <p class="tv-small" style="margin:6px 0 0">These are estimates. Log your weight 3–4 mornings a week in Body &amp; goal: after 2 weeks TropGym compares your real trend with the plan and suggests a correction.</p></section>`}
      <section class="tv-card tv-card--pad" style="margin-top:16px"><div class="tv-card__head" style="margin:0 0 10px"><h2>7-day meal plan</h2><div class="tv-row noprint"><button class="tv-btn tv-btn--sm" type="button" data-edit>✎ Food preferences</button><button class="tv-btn tv-btn--sm" type="button" id="otherMeals">🔁 New week</button><button class="tv-btn tv-btn--sm" type="button" onclick="print()">Print</button></div></div>
        <div class="daypick noprint">${[0, 1, 2, 3, 4, 5, 6].map((wd) => `<button type="button" class="tv-chip" data-mday="${wd}" aria-pressed="${wd === sel}">${WEEKDAY[wd].slice(0, 3)}${F.days[wd].training ? " 🏋️" : ""}${wd === todayWd() ? " · today" : ""}</button>`).join("")}</div>
        <p class="tv-small" style="margin:0 0 10px">${WEEKDAY[sel]} · ${D.training ? `training day (train ${esc(p.train)})` : "rest day"} · wake ${esc(p.wake)} · bed ${esc(p.bed)}${notes.fasting ? " · 8-hour eating window" : ""} · cooking up to ${num(sel >= 5 ? p.cookWe : p.cook)} min${p.prep ? " (batch meals cooked ahead)" : ""}${likes.length ? ` · favourites: ${esc(likes.slice(0, 6).join(", "))}` : ""}${nos.length ? ` · never: ${esc(nos.slice(0, 8).join(", "))}${nos.length > 8 ? "…" : ""}` : ""}</p>
        <div class="meals">${mealsHTML}</div>
        ${young ? "" : `<p class="mac" style="margin-top:10px">Day total: ${Math.round(sum.kcal)} kcal · ${Math.round(sum.p)} g protein · ${Math.round(sum.c)} g carbs · ${Math.round(sum.f)} g fat (target ${tg.kcal} · ${tg.protein} · ${tg.carbs} · ${tg.fat})</p>`}
      </section>
      <div class="grid2" style="margin-top:16px">
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>Shopping list for the week</h2></div><div class="shop">${Object.entries(groups).map(([g, l]) => `<h4>${esc(g)}</h4>${l.map((s) => `<div>${esc(s)}</div>`).join("")}`).join("")}</div>
          <div class="tv-row noprint" style="margin-top:10px"><button class="tv-btn tv-btn--primary" type="button" id="toShop">Send to TropShop →</button><button class="tv-btn tv-send-btn" type="button" id="sendFood">↗ Other tools…</button><button class="tv-btn" type="button" id="copyShop">Copy</button></div></section>
        <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 4px"><h2>🧴 Supplements and extras</h2></div><p class="tv-small" style="margin:0 0 6px">All optional and picked for your plan. Tick what you want on your shopping list.</p>
          ${XL.map((x) => `<div class="xtra"><span class="ic">${x.icon}</span><div><b>${esc(x.name)}</b><small>${esc(x.dose)}</small><span class="tip">${esc(x.why)}</span>${x.extra ? `<small>${esc(x.extra)}</small>` : ""}</div>${x.shop ? `<label class="tv-check noprint" title="Add to shopping list"><input type="checkbox" data-extra="${x.id}" ${state.extras[x.id] ? "checked" : ""}> 🛒</label>` : "<span></span>"}</div>`).join("")}
          <p class="tv-small" style="margin:8px 0 0">Not medical advice. Pregnant, on medication or with a health condition? Ask your doctor or pharmacist first.</p></section>
        <section class="tv-card tv-card--pad tip"><h2>Good to know</h2><ul style="padding-left:18px;margin:0">
          <li><b>Protein</b> spread over the day (${young ? "a palm-sized portion" : `about ${Math.round(tg.protein / D.meals.length)} g`} per meal) builds more muscle than one big serving.</li>
          <li><b>Before training</b> eat carbs and some protein 1.5–3 hours before. <b>After</b>, a normal meal with protein within a couple of hours is enough.</li>
          <li><b>Swapping:</b> any meal with similar protein and calories works. 🔁 shows options that fit your numbers.</li>
          <li><b>Weekends count</b>: the weekly average matters more than one perfect day.</li>
          ${p.prep ? "<li><b>Meal prep:</b> cook the 🥡 batch meals on Sunday (and Wednesday) in 3–4 portions. Cooked rice, chicken and mince keep 3–4 days in the fridge; freeze the rest.</li>" : ""}
          ${diet === "vegan" ? "<li><b>Vegan:</b> take vitamin B12, and consider vitamin D and an algae omega-3.</li>" : ""}
          ${avoid.includes("gluten") ? "<li><b>Gluten-free:</b> oats are often contaminated with wheat, so buy oats labelled gluten-free. Use tamari instead of soy sauce.</li>" : ""}
          ${avoid.includes("halal") ? "<li><b>Halal:</b> buy halal-certified chicken, turkey and beef; the plan leaves out pork and ham.</li>" : ""}
          <li>This is general guidance, not medical advice. With a health condition, pregnancy or an eating disorder history, talk to a doctor or dietitian first.</li></ul></section>
      </div>`;
  }

  /* =====================================================================
     FOOD LOG
     ===================================================================== */
  let flDate = dayKey();
  const allFoods = () => [...Object.entries(FOOD).map(([k, f]) => ({ k, name: f[0], per: f })), ...state.custom.map((c) => ({ k: "c:" + c.id, name: c.name, per: [c.name, c.kcal, c.p, c.c, c.f] }))];
  const foodByName = (name) => allFoods().find((f) => f.name.toLowerCase() === String(name).trim().toLowerCase());
  const mealOfNow = () => { const h = new Date().getHours(); return h < 11 ? "breakfast" : h < 15 ? "lunch" : h < 17 ? "snack" : h < 22 ? "dinner" : "snack"; };
  function renderFlog() {
    const p = P(), el = $("flog-tab");
    const ok = !validate().length;
    const tg = ok ? targets(p, readNote(p.note)) : null;
    const young = num(p.age) < 18;
    const fd = dayFood(flDate), tot = sumItems(fd.items);
    const rel = Math.round((parseDay(dayKey()) - parseDay(flDate)) / 864e5);
    const title = rel === 0 ? "Today" : rel === 1 ? "Yesterday" : fmtDate(parseDay(flDate), { weekday: "short", day: "numeric", month: "short" });
    const recent = [...new Set(Object.keys(state.flog).sort().reverse().flatMap((d) => (state.flog[d].items || []).map((x) => x.name)).filter(Boolean))].slice(0, 10);
    const groups = ["breakfast", "lunch", "snack", "dinner"].map((g) => [g, fd.items.filter((x) => (x.meal || "snack") === g)]).filter(([, l]) => l.length);
    const last7 = Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i - 6)).map((d) => ({ d, t: sumItems(dayFood(d).items) }));
    const logged = last7.filter((x) => x.t.kcal > 0);
    const avg = logged.length ? { kcal: logged.reduce((a, x) => a + x.t.kcal, 0) / logged.length, p: logged.reduce((a, x) => a + x.t.p, 0) / logged.length } : null;
    const maxK = Math.max(tg ? tg.kcal * 1.15 : 0, ...last7.map((x) => x.t.kcal), 1);
    const planDay = state.plan ? cachedWeek().days[wdOf(flDate)] : null;
    el.innerHTML = `
      <div class="wrap">
        <section class="tv-stack">
          <div class="tv-card tv-card--pad tv-stack">
            <div class="wbar"><button class="tv-icon-btn" type="button" data-fday="-1" aria-label="Previous day">‹</button><h2 style="margin:0;font-size:19px;flex:1;text-align:center">${esc(title)}</h2><button class="tv-icon-btn" type="button" data-fday="1" aria-label="Next day" ${rel <= 0 ? "disabled" : ""}>›</button><input class="tv-input" type="date" id="flDate" value="${flDate}" aria-label="Date"></div>
            ${tg && !young ? `<div class="bars">${bar("Calories", tot.kcal, tg.kcal)}${bar("Protein", tot.p, tg.protein, " g")}${bar("Carbs", tot.c, tg.carbs, " g")}${bar("Fat", tot.f, tg.fat, " g")}</div>
              <p class="tip" style="margin:0">${tot.kcal ? (tot.kcal <= tg.kcal ? `<b>${Math.round(tg.kcal - tot.kcal).toLocaleString()} kcal</b> left` : `<b>${Math.round(tot.kcal - tg.kcal).toLocaleString()} kcal</b> over`) + (tot.p < tg.protein ? ` · <b>${Math.round(tg.protein - tot.p)} g protein</b> to go` : " · protein target hit 💪") : "Nothing logged yet."}</p>`
              : `<p class="tip" style="margin:0">${young ? "" : "Make a plan to see your targets. "}Total: ${Math.round(tot.kcal)} kcal · ${Math.round(tot.p)} g protein.</p>`}
            <div class="addrow" id="addFood">
              <label class="tv-field"><span class="tv-label">Food</span><input class="tv-input" id="fName" list="fList" placeholder="Search: chicken, rice, pizza…" autocomplete="off"><datalist id="fList">${allFoods().map((f) => `<option value="${esc(f.name)}">`).join("")}</datalist></label>
              <label class="tv-field"><span class="tv-label">Amount</span><input class="tv-input" id="fAmt" type="number" min="0" step="any" inputmode="decimal" value="100"></label>
              <label class="tv-field"><span class="tv-label">Unit</span><select class="tv-select" id="fUnit"><option value="g">g / ml</option></select></label>
              <label class="tv-field"><span class="tv-label">Meal</span><select class="tv-select" id="fMeal">${["breakfast", "lunch", "snack", "dinner"].map((m) => `<option ${m === mealOfNow() ? "selected" : ""}>${m}</option>`).join("")}</select></label>
              <button class="tv-btn tv-btn--primary" type="button" id="fAdd" style="height:40px">Add</button>
            </div>
            <p class="tv-small" id="fPrev" style="margin:0"></p>
            ${recent.length ? `<div class="chips"><span class="tv-small" style="align-self:center">Recent:</span>${recent.map((n) => `<button type="button" class="tv-chip" data-recent="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : ""}
            ${planDay ? `<div class="chips"><span class="tv-small" style="align-self:center">From your meal plan:</span>${planDay.meals.map((m, i) => m.empty ? "" : (() => { const on = fd.items.some((x) => x.ref === `${planDay.wd}-${i}`); return `<button type="button" class="tv-chip" data-ate="${planDay.wd}-${i}" data-date="${flDate}" aria-pressed="${on}">${on ? "✓ " : "＋ "}${esc(m.name)}</button>`; })()).join("")}</div>` : ""}
            <div class="flog">${groups.map(([g, l]) => { const s = sumItems(l); return `<div class="fgrp"><span>${g}</span><span>${Math.round(s.kcal)} kcal · ${Math.round(s.p)} g P</span></div>` + l.map((x) => `<div class="fitem"><div>${esc(x.name)}<small>${esc(x.amt || "")}${x.amt ? " · " : ""}${Math.round(x.kcal)} kcal · P ${Math.round(x.p)} · C ${Math.round(x.c)} · F ${Math.round(x.f)}</small></div><span></span><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-fdel="${x.id}" aria-label="Remove ${esc(x.name)}">✕</button></div>`).join(""); }).join("") || `<p class="tv-small" style="margin:6px 0 0">Add what you eat above. Pick a food, type the amount (or choose a unit like “slice” or “egg”) and press Add.</p>`}</div>
            <div class="wbar"><button class="tv-btn tv-btn--sm" type="button" id="fCopy">Copy yesterday</button><span class="tv-spacer"></span><span class="tv-small">Water</span><div class="water" id="water">${Array.from({ length: 10 }, (_, i) => `<button type="button" data-w="${i + 1}" class="${i < (fd.water || 0) ? "on" : ""}" aria-label="${i + 1} glasses">💧</button>`).join("")}</div><span class="tv-small">${((fd.water || 0) * 0.25).toFixed(2).replace(/0$/, "")} L${tg ? ` / ${tg.water} L` : ""}</span></div>
          </div>
        </section>
        <aside class="tv-stack">
          <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>Last 7 days</h2></div>
            <div class="wk7">${last7.map((x) => `<div title="${x.d}: ${Math.round(x.t.kcal)} kcal"><i class="${tg && x.t.kcal > tg.kcal * 1.05 ? "over" : ""}" style="height:${(x.t.kcal / maxK) * 100}%"></i>${WEEKDAY[wdOf(x.d)].slice(0, 2)}</div>`).join("")}</div>
            <p class="tip" style="margin:8px 0 0">${avg ? `Average on ${logged.length} logged day${logged.length === 1 ? "" : "s"}: <b>${Math.round(avg.kcal).toLocaleString()} kcal</b>, <b>${Math.round(avg.p)} g protein</b>${tg ? ` (target ${tg.kcal.toLocaleString()} · ${tg.protein} g)` : ""}.` : "Log a few days to see your weekly average."}</p></section>
          <section class="tv-card tv-card--pad"><button class="tv-btn" type="button" data-eatout style="width:100%">🍔 Eating out: quick picks</button></section>
          <section class="tv-card tv-card--pad"><details class="more"><summary>Quick add (restaurant, takeaway…)</summary>
            <div class="qs"><label class="tv-field"><span class="tv-label">What</span><input class="tv-input" id="qName" placeholder="e.g. Sushi lunch"></label><label class="tv-field"><span class="tv-label">kcal</span><input class="tv-input" id="qK" type="number" min="0" inputmode="numeric"></label><label class="tv-field"><span class="tv-label">Protein (g)</span><input class="tv-input" id="qP" type="number" min="0" inputmode="numeric"></label></div>
            <button class="tv-btn" type="button" id="qAdd" style="margin-top:8px">Add</button></details></section>
          <section class="tv-card tv-card--pad"><details class="more"><summary>Your own foods (${state.custom.length})</summary>
            <p class="tv-small" style="margin:0 0 8px">From the label, per 100 g.</p>
            <div class="qs"><label class="tv-field"><span class="tv-label">Name</span><input class="tv-input" id="cName"></label><label class="tv-field"><span class="tv-label">kcal</span><input class="tv-input" id="cK" type="number" min="0" step="any"></label><label class="tv-field"><span class="tv-label">Protein</span><input class="tv-input" id="cP" type="number" min="0" step="any"></label><label class="tv-field"><span class="tv-label">Carbs</span><input class="tv-input" id="cC" type="number" min="0" step="any"></label><label class="tv-field"><span class="tv-label">Fat</span><input class="tv-input" id="cF" type="number" min="0" step="any"></label></div>
            <button class="tv-btn" type="button" id="cAdd" style="margin-top:8px">Save food</button>
            <ul class="tv-list" style="margin-top:8px">${state.custom.map((c) => `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title">${esc(c.name)}</div><div class="tv-item__meta">${c.kcal} kcal · P ${c.p} · C ${c.c} · F ${c.f} per 100 g</div></div><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-cdel="${c.id}" aria-label="Delete ${esc(c.name)}">✕</button></li>`).join("")}</ul></details></section>
        </aside>
      </div>`;
    updateUnits();
  }
  function selectedFood() { return foodByName($("fName") ? $("fName").value : ""); }
  function updateUnits() {
    const f = selectedFood(), sel = $("fUnit"); if (!sel) return;
    const k = f && f.k, u = k && UNIT[k];
    const cur = sel.value;
    sel.innerHTML = `<option value="g">g / ml</option>${u ? `<option value="u">${u[1]} (${u[0]} g)</option>` : ""}`;
    if (u && cur !== "g") sel.value = "u";
    preview();
  }
  function preview() {
    const f = selectedFood(), el = $("fPrev"); if (!el) return;
    if (!f) { el.textContent = $("fName") && $("fName").value ? "Not in the list: pick one from the suggestions, or save it under “Your own foods”." : ""; return; }
    const g = gramsOf(f);
    el.textContent = `${Math.round(f.per[1] * g / 100)} kcal · ${r1(f.per[2] * g / 100)} g protein · ${r1(f.per[3] * g / 100)} g carbs · ${r1(f.per[4] * g / 100)} g fat`;
  }
  function gramsOf(f) { const a = num($("fAmt").value); return $("fUnit").value === "u" && UNIT[f.k] ? a * UNIT[f.k][0] : a; }
  function logItem(date, item) { const d = (state.flog[date] = state.flog[date] || { items: [], water: 0 }); if (!Array.isArray(d.items)) d.items = []; d.items.push({ id: uid(), ...item }); save(); }
  function toggleAte(ref, date) {
    const d = (state.flog[date] = state.flog[date] || { items: [], water: 0 });
    const i = d.items.findIndex((x) => x.ref === ref);
    if (i >= 0) { d.items.splice(i, 1); save(); return; }
    const [wd, k] = ref.split("-").map(Number), m = cachedWeek().days[wd].meals[k];
    if (!m || m.empty) return;
    d.items.push({ id: uid(), ref, name: m.name, amt: "planned meal", meal: m.slot, kcal: Math.round(m.tot.kcal), p: r1(m.tot.p), c: r1(m.tot.c), f: r1(m.tot.f) });
    save(); TV.log("tropgym", "Ate", m.name);
  }
  $("flog-tab").addEventListener("input", (e) => { if (e.target.id === "fName") updateUnits(); if (e.target.id === "fAmt") preview(); });
  $("flog-tab").addEventListener("change", (e) => {
    if (e.target.id === "fUnit") { const f = selectedFood(); if (f && UNIT[f.k]) $("fAmt").value = e.target.value === "u" ? 1 : UNIT[f.k][0]; preview(); }
    if (e.target.id === "flDate" && e.target.value) { flDate = e.target.value > dayKey() ? dayKey() : e.target.value; renderFlog(); }
  });
  $("flog-tab").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.target.id === "fName" || e.target.id === "fAmt")) { e.preventDefault(); $("fAdd").click(); } });
  $("flog-tab").addEventListener("click", (e) => {
    const t = e.target;
    const fdy = t.closest("[data-fday]"); if (fdy) { const n = addDays(flDate, +fdy.dataset.fday); if (n <= dayKey()) { flDate = n; renderFlog(); } return; }
    if (t.closest("#fAdd")) {
      const f = selectedFood(); if (!f) { TV.toast("Pick a food from the list"); return; }
      const g = gramsOf(f); if (!(g > 0)) { TV.toast("Type an amount"); return; }
      const u = UNIT[f.k], amt = $("fUnit").value === "u" && u ? `${num($("fAmt").value)} ${u[1]}${num($("fAmt").value) === 1 ? "" : "s"}` : `${Math.round(g)} g`;
      logItem(flDate, { name: f.name, k: f.k, grams: g, amt, meal: $("fMeal").value, kcal: Math.round(f.per[1] * g / 100), p: r1(f.per[2] * g / 100), c: r1(f.per[3] * g / 100), f: r1(f.per[4] * g / 100) });
      TV.log("tropgym", "Logged food", f.name); renderFlog(); setTimeout(() => $("fName") && $("fName").focus(), 0); return;
    }
    const rc = t.closest("[data-recent]"); if (rc) { $("fName").value = rc.dataset.recent; const last = Object.keys(state.flog).sort().reverse().map((d) => (state.flog[d].items || []).find((x) => x.name === rc.dataset.recent)).find(Boolean); updateUnits(); if (last && last.grams) { const u = last.k && UNIT[last.k]; if (u && /\b(?:egg|slice|banana|apple|orange|bagel|wrap|scoop|tbsp|tsp|rice cake|glass|date|can|mug|bar|burger|croissant|square)s?\b/.test(last.amt || "")) { $("fUnit").value = "u"; $("fAmt").value = r1(last.grams / u[0]); } else { $("fUnit").value = "g"; $("fAmt").value = Math.round(last.grams); } preview(); } else if (last && !last.k) { logItem(flDate, { ...last, id: undefined, ref: undefined }); renderFlog(); } return; }
    const del = t.closest("[data-fdel]"); if (del) { const d = dayFood(flDate); d.items = d.items.filter((x) => x.id !== del.dataset.fdel); state.flog[flDate] = d; save(); renderFlog(); return; }
    const w = t.closest("[data-w]"); if (w) { const d = (state.flog[flDate] = state.flog[flDate] || { items: [], water: 0 }); d.water = d.water === +w.dataset.w ? +w.dataset.w - 1 : +w.dataset.w; save(); renderFlog(); return; }
    if (t.closest("#fCopy")) { const y = dayFood(addDays(flDate, -1)); if (!y.items.length) { TV.toast("Nothing logged the day before"); return; } y.items.forEach((x) => logItem(flDate, { ...x, id: undefined, ref: undefined })); TV.toast(`Copied ${y.items.length} item${y.items.length === 1 ? "" : "s"}`); renderFlog(); return; }
    if (t.closest("#qAdd")) { const k = num($("qK").value); if (!k) { TV.toast("Type the calories"); return; } logItem(flDate, { name: $("qName").value.trim().slice(0, 60) || "Quick add", amt: "quick add", meal: mealOfNow(), kcal: Math.round(k), p: r1(num($("qP").value)), c: 0, f: 0 }); renderFlog(); return; }
    if (t.closest("#cAdd")) { const name = $("cName").value.trim().slice(0, 60); if (!name || !num($("cK").value)) { TV.toast("Give it a name and calories"); return; } state.custom.push({ id: uid(), name, kcal: num($("cK").value), p: num($("cP").value), c: num($("cC").value), f: num($("cF").value) }); save(); TV.toast("Saved"); renderFlog(); return; }
    const cd = t.closest("[data-cdel]"); if (cd) { state.custom = state.custom.filter((c) => c.id !== cd.dataset.cdel); save(); renderFlog(); return; }
  });

  /* =====================================================================
     BODY & GOAL
     ===================================================================== */
  let bDate = dayKey();
  function trendSeries() {
    const ws = state.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    return ws.map((w) => { const from = addDays(w.date, -6); const rec = ws.filter((x) => x.date >= from && x.date <= w.date); return { ...w, avg: rec.reduce((a, x) => a + x.kg, 0) / rec.length }; });
  }
  function coach(p) {
    // compares your real weekly change (last 14+ days of the 7-day average) with the plan
    const s = trendSeries(); if (s.length < 4) return null;
    const last = s[s.length - 1], startKey = addDays(last.date, -21);
    const first = s.find((x) => x.date >= startKey) || s[0];
    const days = (parseDay(last.date) - parseDay(first.date)) / 864e5;
    if (days < 13) return { wait: Math.ceil(14 - days) };
    const actual = ((last.avg - first.avg) / days) * 7;
    const T = targets(p, readNote(p.note));
    const planned = T.weekly;
    const diff = planned - actual;
    let adj = Math.round(((diff * 7700) / 7) / 50) * 50;
    adj = Math.max(-300, Math.min(300, adj));
    return { actual, planned, adj: Math.abs(diff) < 0.1 ? 0 : T.floored && adj < 0 ? "floor" : adj, days };
  }
  function renderBody() {
    const p = P(), el = $("body-tab"), notes = readNote(p.note);
    const ok = !validate().length, T = ok ? targets(p, notes) : null;
    const s = trendSeries(), young = num(p.age) < 18;
    const last = s[s.length - 1];
    const tgt = T ? T.tgt : 0;
    // chart
    const W = 640, H = 220, pad = 30;
    let chart = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="var(--tv-text-3)">Log your weight to see your trend</text>`;
    if (s.length) {
      const t0 = parseDay(s[0].date).getTime();
      let tEnd = Math.max(parseDay(last.date).getTime(), t0 + 14 * 864e5);
      const proj = T && T.eta && !young ? { t: Math.min(T.eta.date.getTime(), parseDay(last.date).getTime() + 365 * 864e5), kg: tgt } : null;
      if (proj) tEnd = Math.max(tEnd, proj.t);
      const vals = [...s.map((x) => x.kg), ...(proj ? [tgt] : [])];
      const lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
      const X = (t) => pad + ((t - t0) / Math.max(1, tEnd - t0)) * (W - pad - 10), Y = (v) => H - 22 - ((v - lo) / (hi - lo)) * (H - 40);
      const tx = (d) => X(parseDay(d).getTime());
      chart = `${proj ? `<line x1="${tx(last.date)}" y1="${Y(last.avg)}" x2="${X(proj.t)}" y2="${Y(tgt)}" stroke="var(--tv-ok)" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/><circle cx="${X(proj.t)}" cy="${Y(tgt)}" r="5" fill="var(--tv-ok)"><title>Goal ${kgTxt(tgt)} around ${fmtDate(new Date(proj.t))}</title></circle><text x="${Math.min(W - 60, X(proj.t))}" y="${Y(tgt) - 10}" font-size="11" fill="var(--tv-ok)" text-anchor="middle">goal ${fmtDate(new Date(proj.t), { day: "numeric", month: "short" })}</text>` : ""}
        ${s.map((x) => `<circle cx="${tx(x.date)}" cy="${Y(x.kg)}" r="3" fill="var(--tv-text-3)" opacity=".55"><title>${x.date}: ${kgTxt(x.kg)}</title></circle>`).join("")}
        <polyline fill="none" stroke="var(--tv-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${s.map((x) => `${tx(x.date)},${Y(x.avg)}`).join(" ")}"/>
        <text x="2" y="14" font-size="11" fill="var(--tv-text-3)">${toUser(hi)}</text><text x="2" y="${H - 24}" font-size="11" fill="var(--tv-text-3)">${toUser(lo)}</text>
        <text x="${pad}" y="${H - 4}" font-size="11" fill="var(--tv-text-3)">${fmtDate(new Date(t0), { day: "numeric", month: "short" })}</text><text x="${W - 10}" y="${H - 4}" font-size="11" fill="var(--tv-text-3)" text-anchor="end">${fmtDate(new Date(tEnd), { day: "numeric", month: "short", year: "2-digit" })}</text>`;
    }
    const C = ok && !young && ["fatloss", "recomp", "muscle"].includes(p.goal) ? coach(p) : null;
    const ch = (days) => { if (s.length < 2) return null; const ref = s.slice().reverse().find((x) => x.date <= addDays(last.date, -days)); return ref ? last.avg - ref.avg : null; };
    const c7 = ch(7), c28 = ch(28);
    const waists = state.weights.filter((w) => w.waist).sort((a, b) => (a.date < b.date ? -1 : 1));
    el.innerHTML = `
      <div class="wrap">
        <section class="tv-stack">
          <div class="tv-card tv-card--pad tv-stack">
            <div class="tv-card__head" style="margin:0"><h2>Your weight</h2><span class="tv-small">Morning, after the toilet, before eating</span></div>
            <div class="wbar"><input class="tv-input" type="date" id="bDate" value="${bDate}" aria-label="Date"><input class="tv-input" id="bW" type="number" step="0.1" inputmode="decimal" placeholder="Weight (${imp() ? "lb" : "kg"})" style="width:140px" aria-label="Weight"><input class="tv-input" id="bWaist" type="number" step="0.5" inputmode="decimal" placeholder="Waist (cm, optional)" style="width:170px" aria-label="Waist in cm"><button class="tv-btn tv-btn--primary" type="button" id="bSave">Save</button></div>
            <svg class="bchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" data-chart aria-label="Weight over time">${chart}</svg>
            <p class="tv-small" style="margin:0">Dots: daily weigh-ins · line: 7-day average (this is the number that matters) · dashed: your plan to the goal.</p>
            <div class="tv-kpis"><div class="tv-kpi"><span>7-day average</span><b>${last ? kgTxt(last.avg) : "—"}</b></div><div class="tv-kpi"><span>Last 7 days</span><b>${c7 === null ? "—" : (c7 > 0 ? "+" : "") + kgTxt(c7)}</b></div><div class="tv-kpi"><span>Last 4 weeks</span><b>${c28 === null ? "—" : (c28 > 0 ? "+" : "") + kgTxt(c28)}</b></div><div class="tv-kpi"><span>Goal</span><b>${tgt ? kgTxt(tgt) : "—"}</b></div></div>
          </div>
          <div class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 8px"><h2>History</h2></div>
            <ul class="tv-list">${s.slice().reverse().slice(0, 30).map((x) => `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title">${kgTxt(x.kg)}${x.waist ? ` · waist ${x.waist} cm` : ""}</div><div class="tv-item__meta">${fmtDate(parseDay(x.date), { weekday: "short", day: "numeric", month: "short" })} · 7-day avg ${kgTxt(x.avg)}</div></div><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-bdel="${x.date}" aria-label="Delete">✕</button></li>`).join("") || `<li class="tv-small">No weigh-ins yet.</li>`}</ul></div>
        </section>
        <aside class="tv-stack">
          <section class="tv-card tv-card--pad tip"><h2>Goal timeline</h2>
            ${young ? "<p>You're under 18, so TropGym doesn't plan weight loss or gain. Focus on training, sleep and good food.</p>"
              : !ok ? "<p>Fill in your details and press <b>Make my plan</b>.</p>"
              : !["fatloss", "recomp", "muscle"].includes(p.goal) ? `<p>Your goal is <b>${esc(GOALNAME[p.goal] || "")}</b>, so the plan keeps your weight about the same. Pick “Lose fat”, “Lose fat and build muscle” or “Build muscle” to set a goal weight and a timeline.</p>`
              : `<p>Pace: <b>${T.weekly < 0 ? "−" : "+"}${kgTxt(Math.abs(T.weekly), 2)} a week</b> <span class="zone z${zoneOf(p, Math.abs(T.weekly), T.w)[1]}">${esc(zoneOf(p, Math.abs(T.weekly), T.w)[0])}</span> · ${T.kcal.toLocaleString()} kcal a day.</p>
                ${tgt ? (T.eta ? `<p>📅 You reach <b>${kgTxt(tgt)}</b> around <b>${fmtDate(T.eta.date)}</b>, in about ${Math.round(T.eta.weeks)} weeks.</p>${milestones(T)}` : `<p>Goal ${kgTxt(tgt)}: ${T.tgtWarn ? esc(T.tgtWarn) : "this pace doesn't move you towards it. Check your goal in the questions."}</p>`) : `<p>Add a goal weight in the questions to get a date.</p>`}
                <p class="tv-small">Healthy weight for your height: ${kgTxt(T.healthy[0], 0)}–${kgTxt(T.healthy[1], 0)} (BMI 18.5–25).</p>
                <button class="tv-btn tv-btn--sm" type="button" data-edit>Change goal or pace (sliders)</button>`}
          </section>
          ${C ? `<section class="tv-card tv-card--pad tip"><h2>Coach check-in</h2>${C.wait ? `<p>Keep weighing in: ${C.wait} more day${C.wait === 1 ? "" : "s"} of data and I'll compare your real trend with the plan.</p>`
            : `<p>Over the last ${Math.round(C.days)} days your average moved <b>${C.actual > 0 ? "+" : "−"}${kgTxt(Math.abs(C.actual), 2)} a week</b>; the plan expects ${C.planned > 0 ? "+" : "−"}${kgTxt(Math.abs(C.planned), 2)}.</p>
              ${C.adj === 0 ? `<div class="good">Right on track. Keep going exactly as you are.</div>` : C.adj === "floor" ? `<div class="note">You're losing slower than planned, but your calories are already at the safe minimum. Don't eat less: add 2,000 steps a day or one extra easy cardio session, and check you're logging everything (oil, drinks, weekends).</div>` : `<div class="note">${C.adj < 0 ? "You're moving slower than planned" : "You're moving faster than planned"}. Suggested change: <b>${C.adj > 0 ? "+" : "−"}${Math.abs(C.adj)} kcal a day</b>.${C.adj < 0 ? " First check you're logging everything (oil, drinks, weekends count)." : ""}</div><div class="tv-row" style="margin-top:8px"><button class="tv-btn tv-btn--primary tv-btn--sm" type="button" id="applyAdj" data-adj="${C.adj}">Apply ${C.adj > 0 ? "+" : "−"}${Math.abs(C.adj)} kcal</button>${num(p.kcalAdj) ? `<button class="tv-btn tv-btn--sm" type="button" id="resetAdj">Reset adjustment (${num(p.kcalAdj) > 0 ? "+" : ""}${num(p.kcalAdj)})</button>` : ""}</div>`}`}
            </section>` : ""}
          <section class="tv-card tv-card--pad tip"><h2>Weekly check</h2>${weeklyCheck(T)}</section>
          ${waists.length >= 2 ? `<section class="tv-card tv-card--pad tip"><h2>Waist</h2><p>${waists[waists.length - 1].waist} cm now, ${(waists[waists.length - 1].waist - waists[0].waist > 0 ? "+" : "") + r1(waists[waists.length - 1].waist - waists[0].waist)} cm since ${fmtDate(parseDay(waists[0].date), { day: "numeric", month: "short" })}. A shrinking waist with a steady weight means you're losing fat and gaining muscle.</p></section>` : ""}
        </aside>
      </div>`;
  }
  function milestones(T) {
    const w = T.w, tgt = T.tgt, dir = tgt < w ? -1 : 1, pct = Math.abs(T.weekly) / w;
    const steps = []; const gap = Math.abs(tgt - w); const step = gap > 12 ? 5 : gap > 5 ? 2 : 1;
    for (let k = step; k < gap - 0.2 && steps.length < 5; k += step) steps.push(w + dir * k);
    if (!steps.length || !pct) return "";
    return `<ul style="padding-left:18px;margin:6px 0">${steps.map((v) => { const weeks = Math.abs(v - w) / Math.abs(T.weekly); const d = new Date(); d.setDate(d.getDate() + Math.round(weeks * 7)); return `<li>${kgTxt(v)} around ${fmtDate(d, { day: "numeric", month: "short" })}</li>`; }).join("")}</ul>`;
  }
  function weeklyCheck(T) {
    const keys = Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i - 6));
    const done = state.workouts.filter((w) => keys.includes(w.date) && w.items.some((i) => i.sets.some((s) => s.done))).length;
    const planned = state.plan ? state.plan.days.length : 0;
    const logged = keys.filter((k) => dayFood(k).items.length);
    const protHit = T ? logged.filter((k) => sumItems(dayFood(k).items).p >= T.protein * 0.9).length : 0;
    const weighs = state.weights.filter((w) => keys.includes(w.date)).length;
    const li = (ok, txt) => `<li>${ok ? "✅" : "⬜"} ${txt}</li>`;
    return `<ul style="list-style:none;padding:0;margin:0">${li(planned && done >= planned, `Workouts: ${done}${planned ? ` of ${planned}` : ""}`)}${li(logged.length >= 5, `Food logged on ${logged.length} of 7 days`)}${T ? li(protHit >= 5, `Protein target hit on ${protHit} day${protHit === 1 ? "" : "s"}`) : ""}${li(weighs >= 3, `Weigh-ins: ${weighs} (aim for 3–4)`)}</ul>`;
  }
  $("body-tab").addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("#bSave")) {
      const kg = fromUser($("bW").value), waist = num($("bWaist").value);
      if (!(kg >= 30 && kg <= 300)) { TV.toast("Type your weight"); return; }
      const d = $("bDate").value || dayKey();
      state.weights = state.weights.filter((w) => w.date !== d); state.weights.push({ date: d, kg: r1(kg), ...(waist ? { waist } : {}) });
      if (d === dayKey() || !state.weights.some((w) => w.date > d)) P().weight = String(r1(kg));
      save(); TV.log("tropgym", "Weighed in", kgTxt(kg)); renderBody(); return;
    }
    const del = t.closest("[data-bdel]"); if (del) { if (!confirm("Delete this weigh-in?")) return; state.weights = state.weights.filter((w) => w.date !== del.dataset.bdel); save(); renderBody(); return; }
    const ap = t.closest("#applyAdj"); if (ap) { const same = state.planFor === JSON.stringify(P()); P().kcalAdj = num(P().kcalAdj) + num(ap.dataset.adj); if (same) state.planFor = JSON.stringify(P()); save(); TV.toast(`Calories ${num(ap.dataset.adj) > 0 ? "up" : "down"} ${Math.abs(num(ap.dataset.adj))} kcal a day`); renderBody(); return; }
    if (t.closest("#resetAdj")) { const same = state.planFor === JSON.stringify(P()); P().kcalAdj = 0; if (same) state.planFor = JSON.stringify(P()); save(); renderBody(); return; }
  });
  $("body-tab").addEventListener("change", (e) => { if (e.target.id === "bDate" && e.target.value) { bDate = e.target.value > dayKey() ? dayKey() : e.target.value; const w = state.weights.find((x) => x.date === bDate); $("bW").value = w ? toUser(w.kg) : ""; $("bWaist").value = w && w.waist ? w.waist : ""; } });
  $("body-tab").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.target.id === "bW" || e.target.id === "bWaist")) { e.preventDefault(); $("bSave").click(); } });

  /* =====================================================================
     WORKOUT LOG
     ===================================================================== */
  const LIB = [...new Set(EX.map((e) => e.name))];
  let date = dayKey();
  const e1rm = (w, r) => (r > 0 && w > 0 ? (r === 1 ? w : w * (1 + r / 30)) : 0);
  const workout = (d, create) => { let w = state.workouts.find((x) => x.date === d); if (!w && create) { w = { id: uid(), date: d, items: [] }; state.workouts.push(w); } return w; };
  const allNames = () => [...new Set([...LIB, ...state.workouts.flatMap((w) => w.items.map((i) => i.ex))])].sort();
  function lastTime(ex, before) { const ws = state.workouts.filter((w) => w.date < before && w.items.some((i) => i.ex === ex && i.sets.some((s) => s.done))).sort((a, b) => (a.date < b.date ? 1 : -1)); return ws.length ? ws[0].items.find((i) => i.ex === ex) : null; }
  function bests(ex, before) { let w = 0, r = 0, e = 0; state.workouts.filter((x) => !before || x.date < before).forEach((wk) => wk.items.filter((i) => i.ex === ex).forEach((i) => i.sets.filter((s) => s.done).forEach((s) => { w = Math.max(w, num(s.w)); r = Math.max(r, num(s.r)); e = Math.max(e, e1rm(num(s.w), num(s.r))); }))); return { w, r, e }; }
  // progression coach: hit the top of the range on every set → add weight; otherwise beat your reps
  function nextTime(it, last) {
    if (!last) return "";
    const done = last.sets.filter((s) => s.done && num(s.r) > 0);
    if (!done.length) return "";
    const range = String(it.target || "").match(/(\d+)\s*[–-]\s*(\d+)/);
    const top = range ? +range[2] : parseInt(it.target, 10) || 0;
    const w = Math.max(...done.map((s) => num(s.w)));
    if (/\bs\b|sec/.test(it.target || "")) return `Next: hold a little longer than last time.`;
    if (!w) return `Next: ${top ? `aim for ${top} reps on every set` : "one more rep than last time"}, or make it harder.`;
    const allTop = top && done.every((s) => num(s.r) >= top);
    const kgUnit = state.unit === "kg";
    const step = /dumbbell|Dumbbell|curl|raise|fly|extension|kickback/i.test(it.ex) ? (kgUnit ? 1 : 2.5) : /squat|deadlift|leg press|hip thrust|Romanian/i.test(it.ex) ? (kgUnit ? 5 : 10) : (kgUnit ? 2.5 : 5);
    if (allTop) return `Next: <span class="nx">${r1(w + step)} ${state.unit}</span>, start at the bottom of the range again.`;
    const best = Math.max(...done.map((s) => num(s.r)));
    return `Next: same ${w} ${state.unit}, beat ${best} reps${top ? ` (move up at ${top} reps on all sets)` : ""}.`;
  }
  function renderWorkout() {
    const w = workout(date);
    const rel = Math.round((parseDay(dayKey()) - parseDay(date)) / 864e5);
    $("wTitle").textContent = rel === 0 ? "Today's workout" : rel === 1 ? "Yesterday's workout" : `Workout · ${parseDay(date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}`;
    $("exNames").innerHTML = allNames().map((n) => `<option value="${esc(n)}">`).join("");
    const wd = wdOf(date), pd = state.plan && state.plan.days.find((d) => d.wd === wd);
    $("startBar").innerHTML = state.plan ? `<span class="tv-small">From your program:</span>${state.plan.days.map((d) => `<button class="tv-btn tv-btn--sm${pd === d ? " tv-btn--primary" : ""}" type="button" data-start="${d.wd}">${WEEKDAY[d.wd].slice(0, 3)} · ${esc(d.title)}</button>`).join("")}` : "";
    if (state.plan) { const b = blockInfo(state.plan.made, state.plan.level, parseDay(date).getTime() + 12 * 36e5); $("blockNote").hidden = false; $("blockNote").innerHTML = `<b>${esc(b.label)}:</b> about ${esc(b.rir)} reps in reserve. ${esc(b.tip)}`; } else $("blockNote").hidden = true;
    const items = w ? w.items : [];
    const cue = (n) => (EX.find((e) => e.name === n) || {}).cue || "";
    $("exlist").innerHTML = items.map((it, k) => {
      const last = lastTime(it.ex, date), pb = bests(it.ex, date), nx = nextTime(it, last);
      return `<div class="ex" data-k="${k}"><div class="ex__top"><b>${esc(it.ex)}</b>${EX.some((e) => e.name === it.ex) ? `<button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-guide="${esc(it.ex)}">📖 How to</button>` : ""}<button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-act="copy" ${last ? "" : "disabled"}>Same as last time</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="delex" aria-label="Remove exercise">✕</button></div>
        <div class="last">${it.target ? `Target ${esc(it.target)} reps · ` : ""}${last ? `Last time: ${last.sets.filter((s) => s.done || s.r).map((s) => `${esc(s.r)}×${esc(s.w || 0)}`).join(", ")}` : "First time logging this one"}${pb.e ? ` · best e1RM ${pb.e.toFixed(1)} ${state.unit}` : ""}${nx ? `<br>${nx}` : ""}${cue(it.ex) ? `<br>💡 ${esc(cue(it.ex))}` : ""}</div>
        <div class="set sethead"><span>Set</span><span>Reps</span><span>${state.unit}</span><span>Done</span><span></span></div>
        ${it.sets.map((s, j) => { const isPr = s.done && pb.e && e1rm(num(s.w), num(s.r)) > pb.e + 1e-9; return `<div class="set ${isPr ? "pr" : ""}" data-j="${j}"><span class="n">${j + 1}${isPr ? "🏆" : ""}</span><input class="tv-input" inputmode="numeric" data-f="r" value="${esc(s.r)}" placeholder="${last && last.sets[j] ? esc(last.sets[j].r) : esc((it.target || "8").split(/[–-]/).pop().replace(/\D.*/, "") || "8")}" aria-label="Reps"><input class="tv-input" inputmode="decimal" data-f="w" value="${esc(s.w)}" placeholder="${last && last.sets[j] ? esc(last.sets[j].w) : it.start ? esc(it.start) : "0"}" aria-label="Weight"><button type="button" class="chk ${s.done ? "on" : ""}" data-act="done" aria-label="Set done" aria-pressed="${!!s.done}">✓</button><button class="tv-icon-btn" type="button" data-act="delset" aria-label="Remove set">−</button></div>`; }).join("")}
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
  const renderLog = () => { renderWorkout(); renderSide(); renderMuscles(); };
  function addExercise(name, opts = {}) {
    name = name.trim().slice(0, 60);
    if (!name) return;
    const w = workout(date, true);
    if (w.items.some((i) => i.ex.toLowerCase() === name.toLowerCase())) { if (!opts.quiet) TV.toast("Already in this workout"); return; }
    const known = allNames().find((n) => n.toLowerCase() === name.toLowerCase());
    w.items.push({ ex: known || name, target: opts.target || "", rest: opts.rest || 0, ...(opts.start ? { start: opts.start } : {}), sets: Array.from({ length: opts.sets || 3 }, () => ({ r: "", w: "", done: false })) });
    $("exIn").value = "";
    save(); renderLog();
  }
  function startDay(wd) {
    const d = state.plan && state.plan.days.find((x) => x.wd === +wd); if (!d) return;
    const b = blockInfo(state.plan.made, state.plan.level, parseDay(date).getTime() + 12 * 36e5);
    d.exs.forEach((x) => { const sw = startWeight(x, b.rir); const start = sw ? r1(state.unit === "lb" ? sw * 2.20462 : sw) : 0; addExercise(x.name, { sets: b.deload ? Math.max(1, Math.ceil(x.sets / 2)) : x.sets, target: x.reps, rest: x.rest, start, quiet: true }); });
    TV.toast(`${d.title} added to ${date === dayKey() ? "today" : "this day"}${b.deload ? " (lighter week: half the sets)" : ""}`);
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
      if (!s.w && it.start && !last) s.w = String(it.start);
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
  $("importFile").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.workouts)) throw 0; state = { unit: "kg", rest: "auto", prog: "", ...j }; normalise(); save(); fillAsk(); tab(state.tab || "today"); TV.toast("Imported"); } catch (err) { TV.toast("That file isn't a TropGym backup"); } });

  /* =====================================================================
     MUSCLE MAP
     ===================================================================== */
  const MUSCLE = { chest: "Chest", shoulders: "Shoulders", rear: "Rear shoulders", biceps: "Biceps", triceps: "Triceps", abs: "Abs", obliques: "Sides (obliques)", upback: "Upper back", lats: "Lats", lowback: "Lower back", glutes: "Glutes", quads: "Quads", hams: "Hamstrings", calves: "Calves" };
  // movement pattern → [main muscles (a set counts 1), helpers (a set counts half)]
  const WORKS = { squat: [["quads", "glutes"], ["hams", "lowback"]], hinge: [["glutes", "hams"], ["lowback"]], hpush: [["chest"], ["triceps", "shoulders"]], ipush: [["chest", "shoulders"], ["triceps"]], vpush: [["shoulders"], ["triceps", "upback"]], hpull: [["upback", "lats"], ["biceps", "rear"]], vpull: [["lats"], ["biceps", "upback"]], lunge: [["quads", "glutes"], ["hams"]], quad: [["quads"], []], ham: [["hams"], []], glute: [["glutes"], []], calf: [["calves"], []], fly: [["chest"], []], side: [["shoulders"], []], rear: [["rear"], ["upback"]], bi: [["biceps"], []], tri: [["triceps"], []], core: [["abs"], []], obl: [["obliques"], ["abs"]] };
  const WORKS_EX = { "Back extension (45°)": [["lowback"], ["glutes", "hams"]], "Deadlift": [["glutes", "hams", "lowback"], ["upback", "quads"]] };
  const worksOf = (e) => WORKS_EX[e.name] || WORKS[e.pat];
  // simple body drawing, front and back: [muscle, shape] for one half; the other half is mirrored
  const BODYMAP = {
    front: [["shoulders", "<ellipse cx='21' cy='46' rx='8' ry='7'/>"], ["chest", "<path d='M1 41h12q5 6 1 16q-7 4-13 0z'/>"], ["biceps", "<ellipse cx='27' cy='65' rx='4.5' ry='11' transform='rotate(-13 27 65)'/>"], ["abs", "<rect x='0.8' y='61' width='7' height='36' rx='3'/>"], ["obliques", "<path d='M10 61l5 -1l-3 35l-3 3z'/>"], ["quads", "<path d='M2 108h14q2 20-3 40h-7q-5-20-4-40z'/>"], ["calves", "<ellipse cx='10' cy='175' rx='4' ry='14'/>"]],
    back: [["upback", "<path d='M0.8 32l13 8l-6 14l-7 10z'/>"], ["rear", "<ellipse cx='21' cy='46' rx='8' ry='7'/>"], ["triceps", "<ellipse cx='27' cy='65' rx='4.5' ry='11' transform='rotate(-13 27 65)'/>"], ["lats", "<path d='M9 57q5-5 8-6l-4 30l-9 -8z'/>"], ["lowback", "<rect x='0.8' y='77' width='9' height='18' rx='3'/>"], ["glutes", "<ellipse cx='8.8' cy='107' rx='8' ry='9'/>"], ["hams", "<path d='M2 119h14q1 16-3 31h-8q-4-16-3-31z'/>"], ["calves", "<ellipse cx='10' cy='172' rx='5' ry='15'/>"]],
  };
  const SILHOUETTE = "<circle class='b' cx='0' cy='15' r='11'/><path class='b' d='M-5 25L-6 32Q-24 34-28 44L-33 72L-39 100Q-36 106-32 101L-23 75L-18 58L-15 92L-19 112Q-20 140-12 158Q-17 172-12 192L-13 203H-4L-3 185Q0 170-4 158L-1 112H1L4 158Q0 170 3 185L4 203H13L12 192Q17 172 12 158Q20 140 19 112L15 92L18 58L23 75L32 101Q36 106 39 100L33 72L28 44Q24 34 6 32L5 25Z'/>";
  function renderMuscles() {
    const el = $("muscles"), d0 = parseDay(date);
    const mon = addDays(date, -((d0.getDay() + 6) % 7)), sun = addDays(mon, 6), now = dayKey(), current = now >= mon && now <= sun;
    const sets = Object.fromEntries(Object.keys(MUSCLE).map((k) => [k, 0]));
    let unknown = 0;
    state.workouts.filter((w) => w.date >= mon && w.date <= sun).forEach((w) => w.items.forEach((it) => {
      const n = it.sets.filter((s) => s.done).length; if (!n) return;
      const e = EX.find((x) => x.name === it.ex); if (!e) { unknown++; return; }
      const [main, help] = worksOf(e);
      main.forEach((m) => (sets[m] += n)); help.forEach((m) => (sets[m] += n / 2));
    }));
    const cls = (m) => (sets[m] >= 6 ? "m2" : sets[m] > 0 ? "m1" : "m0");
    const body = (side, x, label) => `<g transform="translate(${x} 0)">${SILHOUETTE}${[1, -1].map((mx) => `<g transform="scale(${mx} 1)">${BODYMAP[side].map(([m, shape]) => `<g class="${cls(m)}"><title>${MUSCLE[m]}: ${sets[m]} sets</title>${shape}</g>`).join("")}</g>`).join("")}<text x="0" y="216" text-anchor="middle">${label}</text></g>`;
    const p = P(), notes = readNote(p.note), prefs = exPrefs(p, notes), equip = notes.equip || p.equip;
    const planned = state.plan ? state.plan.days.flatMap((d) => d.exs.map((x) => EX.find((e) => e.name === x.name)).filter(Boolean)) : [];
    const suggest = (m) => { const main = (e) => worksOf(e)[0].includes(m); return planned.find(main) || EX.find((e) => main(e) && equipOK(e, { ...p, equip }) && !prefs.hate.has(e.name)); };
    const keys = Object.keys(MUSCLE), trained = keys.filter((m) => sets[m] > 0), missed = keys.filter((m) => !sets[m]);
    el.innerHTML = `<div class="tv-card__head" style="margin:0 0 8px"><h2>Muscle map</h2><span class="tv-small">${current ? "This week" : `Week of ${fmtDate(parseDay(mon), { day: "numeric", month: "short" })}`}</span></div>
      <svg class="mmap" viewBox="0 0 190 220" role="img" aria-label="Muscles trained: ${trained.map((m) => MUSCLE[m]).join(", ") || "none yet"}">${body("front", 48, "Front")}${body("back", 142, "Back")}</svg>
      <div class="mkey"><span><i class="m0"></i>missed</span><span><i class="m1"></i>under 6 sets</span><span><i></i>6 sets or more</span></div>
      ${trained.length ? `<p class="tip" style="margin:0 0 6px"><b>Trained:</b> ${trained.map((m) => `${MUSCLE[m]} ${sets[m]}`).join(" · ")} <span class="tv-small">(sets; helper muscles count half)</span></p>` : `<p class="tip" style="margin:0 0 6px">No finished sets ${current ? "yet this week" : "that week"}. Tick a set and the muscle lights up.</p>`}
      ${trained.length && missed.length ? `<p class="tip" style="margin:0 0 6px"><b>Missed.</b> Tap one to see an exercise for it:</p><div class="chips">${missed.map((m) => { const e = suggest(m); return e ? `<button type="button" class="tv-chip" data-guide="${esc(e.name)}">${MUSCLE[m]}</button>` : `<span class="tv-chip">${MUSCLE[m]}</span>`; }).join("")}</div>` : trained.length ? `<p class="good" style="margin:0">You've hit every muscle group. 💪</p>` : ""}
      ${unknown ? `<p class="tv-small" style="margin:8px 0 0">Exercises you typed yourself aren't on the map.</p>` : ""}`;
  }

  /* =====================================================================
     EXERCISE GUIDE + EATING OUT (their data loads only when first opened)
     ===================================================================== */
  const loading = {};
  function loadPart(src, name) {
    if (window[name]) return Promise.resolve(window[name]);
    return (loading[src] = loading[src] || new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = () => ok(window[name]); s.onerror = () => { delete loading[src]; s.remove(); fail(); }; document.head.appendChild(s); }));
  }
  function dialog(id) {
    let d = $(id);
    if (!d) {
      d = document.createElement("dialog"); d.id = id; d.className = "tv-dialog gdlg"; document.body.appendChild(d);
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    }
    return d;
  }
  const closeBtn = `<button class="tv-icon-btn" type="button" data-close aria-label="Close">✕</button>`;
  let stopFig = null;
  async function openGuide(name) {
    let G; try { G = await loadPart("guide.js", "TropGymGuide"); } catch (e) { TV.toast("Couldn't load the guide. Check your connection."); return; }
    const d = dialog("guideDlg");
    const show = (n) => {
      const e = EX.find((x) => x.name === n) || EX[0], [, tips, miss] = G.G[e.name], [main, help] = worksOf(e);
      const li = (t) => t.split("|").map((x) => `<li>${esc(x)}</li>`).join("");
      const names = (a) => a.map((m) => MUSCLE[m].toLowerCase()).join(", ");
      d.innerHTML = `<div class="gdlg__top"><h2>${esc(e.name)}</h2>${closeBtn}</div>
        <select class="tv-select" aria-label="Exercise">${Object.keys(PATNAME).map((k) => `<optgroup label="${PATNAME[k]}">${EX.filter((x) => x.pat === k).map((x) => `<option ${x === e ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</optgroup>`).join("")}</select>
        <svg class="gfig" viewBox="0 -12 120 110" role="img" aria-label="Animation of ${esc(e.name)}"></svg>
        <p class="tv-small" style="margin:6px 0 0;text-align:center">Tap the picture to pause or play. Works: ${names(main)}${help.length ? `; also ${names(help)}` : ""}.</p>
        <h3>✅ Form tips</h3><ul><li>${esc(e.cue)}</li>${li(tips)}</ul>
        <h3>⚠️ Common mistakes</h3><ul>${li(miss)}</ul>`;
      d.querySelector("select").onchange = (ev) => show(ev.target.value);
      if (stopFig) stopFig();
      stopFig = G.play(d.querySelector("svg"), e.name);
    };
    show(name);
    if (!d.open) { d.showModal(); d.addEventListener("close", () => stopFig && stopFig(), { once: true }); }
    d.scrollTop = 0;
  }
  async function openEatOut() {
    let list; try { list = await loadPart("eatout.js", "TropGymEatOut"); } catch (e) { TV.toast("Couldn't load the list. Check your connection."); return; }
    const d = dialog("eatDlg"), p = P(), notes = readNote(p.note), pref = foodPrefs(p, notes);
    const ok = list.filter((x) => tagsOK(x[6], p, notes) && !x[7].some((k) => pref[k] < 0));
    const hidden = list.length - ok.length, halal = [...p.avoid, ...notes.avoid].includes("halal");
    d.innerHTML = `<div class="gdlg__top"><h2>Eating out</h2>${closeBtn}</div>
      <p class="tv-small" style="margin:0 0 8px">Estimates for one portion; real meals often differ by a few hundred kcal. ${hidden ? `${hidden} dishes hidden because of your diet, allergies or foods you won't eat. ` : ""}Always tell the staff about allergies.${halal ? " Check that meat is halal." : ""}</p>
      <div class="qs"><label class="tv-field"><span class="tv-label">Search</span><input class="tv-input" id="eatQ" placeholder="pizza, sushi, Subway…" autocomplete="off"></label><label class="tv-field"><span class="tv-label">Add as</span><select class="tv-select" id="eatMeal">${["breakfast", "lunch", "snack", "dinner"].map((m) => `<option ${m === mealOfNow() ? "selected" : ""}>${m}</option>`).join("")}</select></label></div>
      <div id="eatList"></div>`;
    const draw = () => {
      const q = d.querySelector("#eatQ").value.trim().toLowerCase();
      const found = ok.filter((x) => !q || `${x[0]} ${x[1]}`.toLowerCase().includes(q));
      d.querySelector("#eatList").innerHTML = [...new Set(found.map((x) => x[0]))].map((g) => `<div class="fgrp">${esc(g)}</div>${found.filter((x) => x[0] === g).map((x) => `<div class="eat"><div>${esc(x[1])}<small>~${x[2]} kcal · P ${x[3]} · C ${x[4]} · F ${x[5]}</small></div><button class="tv-btn tv-btn--sm" type="button" data-pick="${list.indexOf(x)}">＋ Add</button></div>`).join("")}`).join("") || `<p class="tv-small">Nothing matches. Use Quick add for anything else.</p>`;
    };
    d.querySelector("#eatQ").oninput = draw;
    d.querySelector("#eatList").onclick = (e) => {
      const b = e.target.closest("[data-pick]"); if (!b) return;
      const x = list[+b.dataset.pick];
      logItem(flDate, { name: x[1], amt: "eating out, estimate", meal: d.querySelector("#eatMeal").value, kcal: x[2], p: x[3], c: x[4], f: x[5] });
      TV.log("tropgym", "Logged food", x[1]); TV.toast(`Added ${x[1]}`); b.textContent = "✓ Added"; renderFlog();
    };
    draw();
    d.showModal();
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-guide]");
    if (g) { openGuide(g.dataset.guide || (state.plan && state.plan.days[0] && state.plan.days[0].exs[0] && state.plan.days[0].exs[0].name) || EX[0].name); return; }
    if (e.target.closest("[data-eatout]")) openEatOut();
  });

  /* =====================================================================
     TABS + GLOBAL EVENTS
     ===================================================================== */
  const TABS = ["today", "plan", "ready", "food", "flog", "log", "body"];
  function renderCurrent() { const t = state.tab; if (t === "today") renderToday(); if (t === "plan") renderPlan(); if (t === "ready") renderReady(); if (t === "food") renderFood(); if (t === "flog") renderFlog(); if (t === "log") renderLog(); if (t === "body") renderBody(); }
  function tab(t) {
    if (!TABS.includes(t)) t = "today";
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    TABS.forEach((x) => ($(`${x}-tab`).hidden = x !== t));
    ask.hidden = !(["today", "plan", "food"].includes(t) && (!state.plan || state.editAsk));
    if (!ask.hidden) fillAsk();
    renderCurrent();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { if (b.dataset.v !== state.tab) state.editAsk = false; tab(b.dataset.v); } });
  /* ---- ready-made plans (plans.js) ---- */
  const PLANS = window.TG_PLANS || [];
  const liftsOf = (day) => day[1].split(";").map((x) => { const [name, sets, reps, rest] = x.trim().split("|"); return { name, sets: +sets, reps, rest: +rest }; });
  let readyGoal = "All";
  function renderReady() {
    const goals = ["All", ...new Set(PLANS.map((p) => p.goal))];
    $("readyGoals").innerHTML = goals.map((g) => `<button type="button" class="tv-chip" data-goal="${g}" aria-pressed="${g === readyGoal}">${g}</button>`).join("");
    $("readyList").innerHTML = PLANS.filter((p) => readyGoal === "All" || p.goal === readyGoal).map((p) => {
      const n = p.days ? p.week.filter(Boolean).length : 3;
      const head = `<summary><b>${esc(p.name)}</b><span class="tv-small"><span>${p.level}</span> · <span>${p.equip}</span> · <span>${n}× a week</span> · <span>about ${p.mins} min</span></span></summary>
        <p translate="no">${esc(p.about)}</p><p><b>Warm-up:</b> <span translate="no">${esc(p.warm)}</span></p><p><b>How to progress:</b> <span translate="no">${esc(p.progress)}</span></p>`;
      const body = p.days
        ? `<h4>Your week</h4><ul>${p.week.map((d, i) => `<li><span>${WEEKDAY[i]}</span>: ${d ? `<span translate="no">${esc(p.days["ABCD".indexOf(d)][0])}</span>` : "<span>Rest</span>"}</li>`).join("")}</ul>` +
          p.days.map((d, k) => `<h4 translate="no">${esc(d[0])}</h4><ul>${liftsOf(d).map((x) => `<li><button type="button" data-guide="${esc(x.name)}" translate="no">${esc(x.name)}</button> <span translate="no">${x.sets} × ${esc(x.reps)} · ${x.rest} s</span></li>`).join("")}</ul><button type="button" class="tv-btn tv-btn--sm tv-btn--primary" data-ready="${p.id}" data-day="${k}">Log this workout today</button>`).join("")
        : `<h4>Week by week</h4><ol translate="no">${p.weeks.map((w) => `<li>${esc(w)}</li>`).join("")}</ol>`;
      return `<details class="tv-card tv-card--pad rp" data-plan="${p.id}">${head}${body}</details>`;
    }).join("");
  }
  $("ready-tab").addEventListener("click", (e) => {
    const g = e.target.closest("[data-goal]");
    if (g) { readyGoal = g.dataset.goal; renderReady(); return; }
    const b = e.target.closest("[data-ready]"); if (!b) return;
    const d = PLANS.find((p) => p.id === b.dataset.ready).days[+b.dataset.day];
    date = dayKey(); $("wDate").value = date;
    liftsOf(d).forEach((x) => addExercise(x.name, { sets: x.sets, target: x.reps, rest: x.rest, quiet: true }));
    TV.toast(`${d[0]} added to today`);
    tab("log");
  });
  function swapExercise(ref, never) {
    const [wd, k] = ref.split("-").map(Number), pl = state.plan, d = pl.days.find((x) => x.wd === wd), x = d && d.exs[k]; if (!x) return;
    const p = P(), notes = readNote(p.note);
    if (never) { p.exPref = { ...p.exPref, [x.name]: -1 }; }
    const prefs = exPrefs(p, notes);
    const list = candidates(x.pat, { ...p, equip: notes.equip || p.equip }, pl.limits, prefs).filter((c) => !d.exs.some((y) => y !== x && y.name === c.name) && !(never && c.name === x.name));
    if (!list.length || (list.length === 1 && list[0].name === x.name)) { TV.toast(never ? "Saved: it won't come back next time. No other option for this slot right now." : "No other exercise fits this slot with your equipment."); save(); renderPlan(); return; }
    const i = list.findIndex((c) => c.name === x.name);
    const c = list[(i + 1) % list.length];
    d.exs[k] = { ...x, name: c.name, cue: c.cue };
    if (never) state.planFor = state.planFor && JSON.stringify({ ...JSON.parse(state.planFor), exPref: p.exPref });
    save(); renderPlan(); TV.toast(`${x.name} → ${c.name}`);
  }
  document.addEventListener("change", (e) => { const x = e.target.closest("[data-extra]"); if (x) { if (x.checked) state.extras[x.dataset.extra] = true; else delete state.extras[x.dataset.extra]; save(); renderFood(); } });
  const shopItems = () => (state.lastShop || []).map((x) => { const [n, q] = x.split(": "); return q ? `${q} ${n}` : n; });
  document.addEventListener("click", (e) => {
    const s = e.target.closest("[data-start]"); if (s) { if (state.tab !== "log") { date = dayKey(); $("wDate").value = date; } startDay(s.dataset.start); return; }
    const go = e.target.closest("[data-goto]"); if (go) { tab(go.dataset.goto); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const ate = e.target.closest("[data-ate]"); if (ate) { toggleAte(ate.dataset.ate, ate.dataset.date); renderCurrent(); return; }
    const sw = e.target.closest("[data-swap]"); if (sw) { swapExercise(sw.dataset.swap, false); return; }
    const nv = e.target.closest("[data-never]"); if (nv) { swapExercise(nv.dataset.never, true); return; }
    const lv = e.target.closest("[data-love]"); if (lv) { const p = P(); const same = state.planFor === JSON.stringify(p); p.exPref = { ...p.exPref, [lv.dataset.love]: 1 }; if (same) state.planFor = JSON.stringify(p); save(); renderPlan(); TV.toast("Kept: it stays when you remake the plan"); return; }
    const ul = e.target.closest("[data-unlove]"); if (ul) { const p = P(); const same = state.planFor === JSON.stringify(p); const x = { ...p.exPref }; delete x[ul.dataset.unlove]; p.exPref = x; if (same) state.planFor = JSON.stringify(p); save(); renderPlan(); return; }
    const md = e.target.closest("[data-mday]"); if (md) { state.food.day = +md.dataset.mday; save(); renderFood(); return; }
    const ms = e.target.closest("[data-mswap]"); if (ms) { const sw2 = state.food.swaps; sw2[ms.dataset.mswap] = (sw2[ms.dataset.mswap] || 0) + 1; save(); renderFood(); return; }
    const ml = e.target.closest("[data-mlove]"); if (ml) { const n = ml.dataset.mlove; if (state.mealPref[n] === 1) delete state.mealPref[n]; else state.mealPref[n] = 1; save(); renderFood(); return; }
    const mh = e.target.closest("[data-mhate]"); if (mh) { state.mealPref[mh.dataset.mhate] = -1; save(); TV.toast(`${mh.dataset.mhate} won't be suggested again`); renderFood(); return; }
    if (e.target.closest("#qWsave")) { const kg = fromUser($("qW").value); if (!(kg >= 30 && kg <= 300)) { TV.toast("Type your weight"); return; } state.weights = state.weights.filter((w) => w.date !== dayKey()); state.weights.push({ date: dayKey(), kg: r1(kg) }); P().weight = String(r1(kg)); state.planFor = state.planFor && JSON.stringify({ ...JSON.parse(state.planFor), weight: P().weight }); save(); TV.toast("Weight saved"); renderToday(); return; }
    if (e.target.closest("#reshuffle")) { const notes = readNote(P().note); const v = (state.shuffle = (state.shuffle || 0) + 1); const p = { ...P() }; const prefs = exPrefs(p, notes); const pl = buildProgram(p, notes); pl.made = state.plan.made; pl.days.forEach((d) => { d.exs = d.exs.map((x) => { if (x.tier === 1 || prefs.like.has(x.name)) return x; const list = candidates(x.pat, { ...p, equip: notes.equip || p.equip }, pl.limits, prefs).filter((c) => !d.exs.some((y) => y !== x && y.name === c.name)); if (!list.length) return x; const c = list[(list.findIndex((y) => y.name === x.name) + v) % list.length] || { name: x.name, cue: x.cue }; return { ...x, name: c.name, cue: c.cue }; }); }); state.plan = pl; state.planFor = JSON.stringify(P()); save(); renderPlan(); return; }
    const sp = e.target.closest("#sendPlan");
    if (sp) { TV.sendMenu(sp, () => { const pl = state.plan; if (!pl) return null; const cw = pl.cardioWeek || { sessions: [] }; return { kind: "text", title: "My training week", text: pl.days.map((d) => `## ${WEEKDAY[d.wd]} · ${d.title}\n` + d.exs.map((x) => `- [ ] ${x.name}: ${x.sets} × ${x.reps}`).join("\n") + cw.sessions.filter((s) => s.wd === d.wd).map((s) => `\n- [ ] ${s.title}`).join("")).join("\n\n") + cw.sessions.filter((s) => !pl.days.some((d) => d.wd === s.wd)).map((s) => `\n\n## ${WEEKDAY[s.wd]} · cardio\n- [ ] ${s.title}`).join("") }; }, ["text"]); return; }
    const sf = e.target.closest("#sendFood");
    if (sf) { TV.sendMenu(sf, () => ({ kind: "items", title: "Food for the week", items: shopItems() }), ["items"]); return; }
    if (e.target.closest("[data-edit]")) { state.editAsk = !state.editAsk; save(); const t = ["today", "plan", "food"].includes(state.tab) ? state.tab : "plan"; tab(t); if (state.editAsk) ask.scrollIntoView({ behavior: "smooth" }); return; }
    if (e.target.closest("#otherMeals")) { state.food = { seed: (state.food.seed || 0) + 1, swaps: {}, day: state.food.day }; save(); renderFood(); return; }
    if (e.target.closest("#copyShop")) { navigator.clipboard?.writeText((state.lastShop || []).map((x) => "- " + x).join("\n")).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy")); return; }
    if (e.target.closest("#toShop")) {
      TV.send("tropshop", { kind: "items", title: "Food for the week", items: shopItems() });
    }
  });
  seg("restSel", state.rest); seg("unitSel", state.unit);
  window.TropGym = { readFoods: (t) => readFoods(t), extrasList, rateOf, recRate, zoneOf, LOOKS, e1rm, readNote, buildProgram, targets, buildWeek, buildFood: (p, n, s) => { const W = buildWeek(p, n, s); return { tg: W.tg, meals: W.days[todayWd()].meals, seed: s }; }, schedule, cardioWeek, allowedFood, foodPrefs, scanBody, blockInfo, nextTime, EX, MEALS, FOOD, state: () => state };
  fillAsk();
  // links from the home page open a tab: TropGym/#today, TropGym/#flog
  const linked = location.hash.slice(1);
  if (TABS.includes(linked)) { state.tab = linked; history.replaceState(null, "", location.pathname + location.search); }
  tab(state.tab);

  /* =====================================================================
     THINGS SENT HERE: from the hub box, the Ctrl K panel and the Claude chat
     ===================================================================== */
  const LOGALIAS = [["pizzas?", "pizza"], ["fries|french fries|friet|patat", "fries"], ["burgers?|hamburgers?|cheeseburgers?", "burger"], ["cornflakes|cereal", "cereal"], ["croissants?", "croissant"], ["crisps|potato chips", "crisps"], ["ice ?cream", "icecream"], ["milk chocolate", "milkchoc"], ["protein bars?", "probar"], ["orange juice|oj", "oj"], ["cola|coke", "cola"], ["beers?", "beer"], ["wine|red wine|white wine", "wine"], ["lattes?|cappuccinos?", "latte"], ["rice", "ricecooked"], ["pasta|spaghetti|penne", "pastacooked"], ["chicken|chicken breasts?", "chickcooked"], ["shakes?|protein shakes?|whey|protein powder", "whey"]].map(([src, k]) => [new RegExp(`\\b(?:${src})\\b`), k]);
  // foods in general words ("cheese") or that mean something else on a plate ("sandwich", "bacon") are left to Claude
  const LOGSKIP = /\b(?:meat|red meat|seafood|fish|dairy|legumes|pulses|fruit|nuts|seeds|sandwich(?:es)?|bacon|pork|noodles|zero|diet|light|sugar ?free|curry|fried|soup|stew)\b/;
  const FILLER = /\b(?:grilled|boiled|scrambled|poached|cooked|roasted|roast|baked|steamed|toasted|raw|dry|dried|uncooked|plain|fresh|ripe|wholegrain|whole|wheat|brown|white|basmati|large|medium|small|big|semi|skimmed|low|fat|mixed|of|some|a|an|the|my|and)\b/g;
  const PORTION = { ricecooked: 180, pastacooked: 220, chickcooked: 150, chickthigh: 150, oats: 50, potato: 200, sweetpot: 200, fries: 150, salad: 100, veg: 150, broccoli: 150, spinach: 80, peppers: 100, mushrooms: 80, cheese: 30, feta: 40, mozz: 60, halloumi: 80, almonds: 30, seeds: 20, chia: 15, avocado: 150, berries: 100, hummus: 40, icecream: 100, crisps: 30, cereal: 40, salmon: 130, smokedsalmon: 75, tuna: 110, cod: 150, sardines: 90, shrimp: 120, beef: 150, steak: 200, turkey: 100, turkeymince: 150, ham: 40, tofu: 150, tempeh: 100, seitan: 100, edamame: 80, lentils: 150, chickpeas: 130, beans: 130, blackbeans: 130, skyr: 200, quark: 200, greekyog: 200, soyog: 200, cottage: 150, quinoa: 170, couscous: 170, ricenoodles: 200, passata: 150, eggwhite: 100, coconut: 100 };
  const NUMW = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, half: 0.5 };
  function readFood(part) {
    const raw = part.trim().toLowerCase();
    const own = state.custom.find((c) => raw.includes(c.name.toLowerCase()));
    let k = "", rest = raw, name = "", per = null, u = null;
    if (own) { per = [own.name, own.kcal, own.p, own.c, own.f]; name = own.name; k = "c:" + own.id; rest = raw.replace(own.name.toLowerCase(), " "); }
    else {
      if (LOGSKIP.test(raw)) return null;
      const dry = /\b(?:raw|dry|uncooked)\b/.test(raw); let best = null;
      if (!dry) LOGALIAS.forEach(([re, key]) => { const m = raw.match(re); if (m && (!best || m[0].length > best.m[0].length)) best = { m, k: key }; });
      FALIAS.forEach((a) => { const m = raw.match(new RegExp(a.re.source)); if (m && (!best || m[0].length > best.m[0].length)) best = { m, k: a.keys[0] }; });
      if (!best || !FOOD[best.k]) return null;
      k = best.k; per = FOOD[k]; name = per[0]; u = UNIT[k]; rest = raw.replace(best.m[0], " ");
      if (["quinoa", "couscous", "ricenoodles"].includes(k) && !dry) { per = [name.replace("(dry)", "(cooked)"), ...per.slice(1, 5).map((x) => x / 3.1)]; name = per[0]; } // plates hold cooked food
    }
    let g = 0, amt = "", m = rest.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|grams?|ml|cl|l|litres?|liters?)\b/), typical = false;
    if (m) { g = num(m[1]) * ({ kg: 1000, l: 1000, cl: 10 }[m[2]] || (/^lit/.test(m[2]) ? 1000 : 1)); rest = rest.replace(m[0], " "); amt = `${Math.round(g)} ${/^(?:ml|cl|l)/.test(m[2]) ? "ml" : "g"}`; }
    else {
      m = rest.match(/(?:^|\s)(\d+(?:[.,]\d+)?|half|an?|one|two|three|four|five|six)(?=\s|$|x)\s*x?/); const n = m ? NUMW[m[1]] || num(m[1]) : 1;
      if (m) rest = rest.replace(m[0], " ");
      const un = rest.match(/\b(slices?|scoops?|glass(?:es)?|cups?|mugs?|tbsp|tablespoons?|tsp|teaspoons?|cans?|tins?|bars?|squares?|pieces?|portions?|servings?|plates?|bowls?)\b/);
      if (un) rest = rest.replace(un[0], " ");
      const uw = !un ? "" : un[0] === "glasses" ? "glass" : un[0].replace(/([^s])s$/, "$1");
      const spoon = /^tbsp|^table/.test(uw) ? 15 : /^tsp|^tea/.test(uw) ? 5 : 0;
      if (spoon && !(u && u[1] === uw)) { g = n * spoon * (k === "oil" || k === "butter" ? 0.92 : 1); amt = `${n} ${uw}`; }
      else if (u) { if (uw && uw !== u[1] && !/^(?:piece|portion|serving|glas|cup|mug|can)/.test(uw)) return null; g = n * u[0]; amt = `${n} ${u[1]}${n === 1 || u[1] === "tbsp" || u[1] === "tsp" ? "" : u[1] === "glass" ? "es" : "s"}`; }
      else if (PORTION[k] && n <= 4 && (!uw || /^(?:portion|serving|plate|bowl|piece|cup)/.test(uw) || (/^(?:can|tin)/.test(uw) && /^(?:tuna|sardines|beans|blackbeans|chickpeas|lentils)$/.test(k)))) { g = n * PORTION[k]; typical = true; amt = `${Math.round(g)} g`; }
      else return null;
    }
    if (rest.replace(FILLER, " ").replace(/[^a-z]+/g, " ").trim()) return null; // words we don't understand: better not to guess
    if (!(g > 0) || g > 5000) return null;
    return { typical, item: { name, k: per === FOOD[k] || own ? k : undefined, grams: per === FOOD[k] || own ? g : undefined, amt, kcal: Math.round(per[1] * g / 100), p: r1(per[2] * g / 100), c: r1(per[3] * g / 100), f: r1(per[4] * g / 100) } };
  }
  const readFoods = (text) => String(text).split(/\s*(?:\n|;|,(?!\d)|\+|&|\s(?:and|with|plus|en)\s)\s*/i).map((x) => x.trim()).filter(Boolean).map((x) => ({ x, r: readFood(x) }));
  const dayTxt = (d) => (d === dayKey() ? "today" : fmtDate(parseDay(d), { day: "numeric", month: "short" }));
  const totTxt = (l) => { const t = sumItems(l); return `${Math.round(t.kcal)} kcal, ${Math.round(t.p)} g protein`; };
  function findExercise(name) {
    const n = name.toLowerCase().trim(), all = allNames(), words = n.split(/[\s-]+/).filter(Boolean);
    return all.find((x) => x.toLowerCase() === n) || all.filter((x) => { const l = x.toLowerCase(); return words.every((w) => l.includes(w.replace(/s$/, ""))); }).sort((a, b) => a.length - b.length)[0] || name;
  }
  TV.receive("tropgym", (m) => {
    const x = m.data || {}, d = /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") ? x.date : dayKey();
    const show = (t) => { state.tab = t; if (t === "flog") flDate = d; if (t === "log") date = d; };
    if (m.kind === "food" && Array.isArray(x.items)) {
      const l = x.items.map((i) => ({ name: String(i.name).slice(0, 60), amt: String(i.amt || "estimate").slice(0, 40), meal: x.meal || mealOfNow(), kcal: Math.round(num(i.kcal)), p: r1(num(i.p)), c: r1(num(i.c)), f: r1(num(i.f)) }));
      if (!l.length) return false;
      l.forEach((i) => logItem(d, i)); show("flog"); save(); TV.log("tropgym", "Logged food", l.map((i) => i.name).join(", ").slice(0, 60));
      return `${l.map((i) => i.name).join(", ")}: ${totTxt(l)} (${dayTxt(d)})`;
    }
    if (m.kind === "eat") {
      const got = readFoods(x.text || ""), no = got.filter((g) => !g.r);
      if (!got.length || no.length) return { ok: false, info: `I don't know “${(no[0] || { x: x.text }).x}” well enough to count it. Claude can estimate it.` };
      const l = got.map((g) => ({ ...g.r.item, meal: x.meal || mealOfNow() }));
      l.forEach((i) => logItem(d, i)); show("flog"); save(); TV.log("tropgym", "Logged food", l.map((i) => i.name).join(", ").slice(0, 60));
      return `${l.map((i) => `${i.name} ${i.amt}`).join(", ")}: ${totTxt(l)}${got.some((g) => g.r.typical) ? ". Typical portions, change them if yours was different" : ""} (${dayTxt(d)})`;
    }
    if (m.kind === "water") { const f = (state.flog[d] = state.flog[d] || { items: [], water: 0 }); f.water = Math.min(10, num(f.water) + num(x.n)); show("flog"); save(); return `${f.water} glass${f.water === 1 ? "" : "es"} of water ${dayTxt(d)}`; }
    if (m.kind === "weight") {
      const kg = num(x.kg); if (!(kg >= 30 && kg <= 300)) return false;
      state.weights = state.weights.filter((w) => w.date !== d); state.weights.push({ date: d, kg: r1(kg) });
      if (!state.weights.some((w) => w.date > d)) { P().weight = String(r1(kg)); state.planFor = state.planFor && JSON.stringify({ ...JSON.parse(state.planFor), weight: P().weight }); }
      state.tab = "body"; save(); TV.log("tropgym", "Weighed in", kgTxt(kg)); return `${kgTxt(kg)} saved (${dayTxt(d)})`;
    }
    if (m.kind === "workout" && Array.isArray(x.items)) {
      const w = workout(d, true), names = [];
      x.items.forEach((i) => {
        const ex = findExercise(String(i.ex)); let it = w.items.find((y) => y.ex.toLowerCase() === ex.toLowerCase());
        if (!it) { it = { ex, target: "", rest: 0, sets: [] }; w.items.push(it); }
        it.sets = it.sets.filter((s) => s.done || s.r); i.sets.forEach((s) => it.sets.push({ r: String(s.r), w: s.w ? String(s.w) : "", done: true }));
        names.push(`${ex} ${i.sets.length}×${i.sets[0].r}${i.sets[0].w ? ` @ ${i.sets[0].w} ${state.unit}` : ""}`);
      });
      show("log"); save(); TV.log("tropgym", "Trained", names[0]); return `${names.join(", ")} (${dayTxt(d)})`;
    }
    return false;
  });
  if (window.top === window.self) tab(state.tab);

  // your recent workouts and weight as text, for your own Claude chat
  $("coachBtn").addEventListener("click", () => {
    if (!state.workouts.length) return TV.toast("Log a workout first");
    const p = P(), recent = state.workouts.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-8);
    TV.askClaude(`You are my strength coach. My goal: ${p.goal || "general fitness"}, level: ${p.level}, unit: ${state.unit}.\nLast workouts (JSON): ${JSON.stringify(recent).slice(0, 5000)}\nBody weight lately: ${JSON.stringify(state.weights.slice(-6))}\nIn under 150 words: what is going well, what to change next week, and which lift to push.`);
  });
})();
