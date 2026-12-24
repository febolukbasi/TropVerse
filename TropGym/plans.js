/* TropGym ready-made plans. Exercise names must match the list in app.js, so the guide and the log work.
   Based on: strength work for all major muscles on 2+ days a week (WHO; ACSM 2026), heavier loads (about 80% of your
   best single) for strength, about 10+ hard sets per muscle a week for size, and effort near (not at) failure.
   Lift day: [title, "Exercise | sets | reps | rest seconds; …"]. */
(() => {
  const WARM = "5 minutes of easy walking, cycling or marching, then 8–10 arm circles, leg swings and bodyweight squats. Before your first big lift, do 2–3 lighter sets that build up to your working weight.";
  const DOUBLE = "Stay in the rep range with good form and 1–3 reps left in the tank. When every set reaches the top of the range, add a little weight (about 2.5 kg for the upper body, 5 kg for the legs) and start again at the bottom.";
  const BW = "Stop each set with 1–3 good reps left. Add reps each week. When every set reaches the top of the range, lower more slowly (3–4 seconds) or move to a harder version.";
  const lift = (id, name, goal, level, equip, mins, week, about, progress, days) => ({ id, name, goal, level, equip, mins, week, about, progress, days, warm: WARM });
  window.TG_PLANS = [
    lift("start-gym", "Gym beginner: full body", "Beginner", "Beginner", "Full gym", 50, ["A", "", "B", "", "A", "", ""],
      "Three full-body days that teach the basic movements. Alternate A and B, so the next week is B, A, B.", DOUBLE, [
      ["Full body A", "Goblet squat|3|8–12|90; Machine chest press|3|8–12|90; Seated cable row|3|8–12|90; Glute bridge|2|10–15|60; Dead bug|2|8–12|45"],
      ["Full body B", "Leg press|3|8–12|90; Lat pulldown|3|8–12|90; Seated dumbbell shoulder press|3|8–12|90; Romanian deadlift|2|8–12|90; Plank|2|20–40 s|45"]]),
    lift("machines", "Machines only", "Beginner", "Beginner", "Full gym", 40, ["A", "", "", "B", "", "", ""],
      "A simple two-day start if barbells feel like too much for now.", DOUBLE, [
      ["Machines A", "Leg press|3|10–12|90; Machine chest press|3|10–12|75; Seated cable row|3|10–12|75; Leg curl|2|10–12|60; Triceps pushdown|2|10–15|60"],
      ["Machines B", "Leg extension|3|10–12|60; Lat pulldown|3|10–12|75; Machine shoulder press|3|10–12|75; Hip abduction machine|2|12–15|60; Cable curl|2|10–15|60"]]),
    lift("home-start", "Home start: no equipment", "At home", "Beginner", "No equipment", 30, ["A", "", "B", "", "A", "", ""],
      "No kit needed, only a chair and a sturdy table or step. Test that the table can't tip before you row under it.", BW, [
      ["Home A", "Box squat to a chair|3|8–15|60; Incline push-up on fists (hands on a table)|3|6–12|60; Glute bridge|3|10–20|45; Prone W-raise (floor pulldown)|3|8–15|45; Dead bug|2|8–12|45"],
      ["Home B", "Reverse lunge|3|6–10 each leg|60; Push-up on handles or fists|3|5–12|75; Inverted row (under a table or bar)|3|5–10|75; Standing calf raise|2|12–20|45; Side plank|2|15–30 s each side|45"]]),
    lift("home-full", "Home, no equipment: level 2", "At home", "Intermediate", "No equipment", 40, ["A", "B", "", "A", "B", "", ""],
      "Four harder bodyweight days for when 15 easy push-ups are no longer a challenge.", BW, [
      ["Upper body", "Decline push-up (feet up)|4|6–15|90; Inverted row (under a table or bar)|4|6–12|90; Pike push-up|3|5–12|90; Close-grip push-up|3|6–15|60; Prone Y-raise|3|8–15|45; Backpack curl|3|8–20|45"],
      ["Legs and core", "Bulgarian split squat|4|8–15 each leg|90; Single-leg Romanian deadlift|3|8–12 each leg|60; Nordic curl (assisted)|3|3–8|90; Wall sit|2|30–60 s|60; Standing calf raise|3|12–20|45; Bicycle crunch|3|10–20|45"]]),
    lift("db", "Dumbbells and a bench", "At home", "Beginner", "Dumbbells and a bench", 45, ["A", "", "B", "", "C", "", ""],
      "A full home program with one pair of adjustable dumbbells.", DOUBLE, [
      ["Day A", "Goblet squat|3|8–15|90; Dumbbell bench press|3|8–12|90; One-arm dumbbell row|3|8–12 each arm|75; Lateral raise|2|12–20|45; Dead bug|2|8–12|45"],
      ["Day B", "Romanian deadlift|3|8–12|90; Seated dumbbell shoulder press|3|8–12|90; Chest-supported row|3|8–12|75; Bulgarian split squat|2|8–12 each leg|75; Hammer curl|2|10–15|60"],
      ["Day C", "Reverse lunge|3|8–12 each leg|75; Incline dumbbell press|3|8–12|90; Dumbbell pullover|3|10–15|60; Hip thrust|3|8–15|75; Overhead dumbbell extension|2|10–15|60; Suitcase carry|2|30–40 s each side|45"]]),
    lift("bands", "Resistance bands anywhere", "At home", "Beginner", "Resistance bands", 30, ["A", "", "B", "", "A", "", ""],
      "Light enough for a suitcase. Check your bands for nicks before each session and anchor them firmly.", "Use a band that makes the last reps hard. Add reps each week, then move to a thicker band or stand further from the anchor.", [
      ["Bands A", "Spanish squat (band)|3|10–20|60; Push-up|3|5–15|75; Band row|3|10–20|60; Band lateral raise|2|12–20|45; Pallof press|2|8–12 each side|45"],
      ["Bands B", "Reverse lunge|3|8–12 each leg|60; Band pulldown|3|10–20|60; Band pull-apart|3|12–20|45; Band curl|2|12–20|45; Band pushdown|2|12–20|45; Glute bridge|3|12–20|45"]]),
    lift("str3", "Strength 3 × a week", "Strength", "Intermediate", "Barbell and rack", 65, ["A", "", "B", "", "C", "", ""],
      "Heavy, low-rep work on the squat, bench, deadlift and overhead press. Learn each lift well first, and set the rack safeties.", "Use about 75–85% of your best single, with 1–3 reps left. When all sets are completed cleanly, add 2.5 kg next time (1–2.5 kg on presses). If you miss reps twice, take 10% off and build up again. Every 5th week, do half the sets.", [
      ["Squat and bench", "Back squat|4|4–6|180; Bench press|4|4–6|180; Barbell row|3|6–8|120; Plank|3|30–45 s|60"],
      ["Deadlift and press", "Deadlift|3|3–5|210; Overhead press|4|4–6|150; Pull-up|3|4–8|120; Dead bug|3|8–12|45"],
      ["Volume day", "Back squat|3|6–8|150; Incline bench press|3|6–8|120; Romanian deadlift|3|6–8|120; Lat pulldown|3|8–10|90; Triceps pushdown|2|8–12|60"]]),
    lift("str4", "Strength upper / lower", "Strength", "Advanced", "Barbell and rack", 75, ["A", "B", "", "C", "D", "", ""],
      "Four days: two heavy and two with more volume. Set the rack safeties before squats and bench.", "Heavy days: 80–87% of your best single with 1–2 reps left. Add 1–2.5 kg when all reps are clean. Every 5th week, do half the sets at about 10% less weight.", [
      ["Lower, heavy", "Back squat|5|3–5|210; Romanian deadlift|3|5–8|150; Bulgarian split squat|3|6–10 each leg|90; Standing calf raise|3|8–12|60; Ab wheel rollout|3|6–10|60"],
      ["Upper, heavy", "Bench press|5|3–5|210; Barbell row|4|5–8|120; Overhead press|3|5–8|150; Chin-up|3|5–8|120; Skull crusher|2|8–12|60"],
      ["Lower, volume", "Deadlift|3|3–5|240; Leg press|3|8–12|120; Leg curl|3|8–12|75; Hip thrust|3|8–10|90; Pallof press|3|8–12 each side|45"],
      ["Upper, volume", "Incline bench press|4|6–10|120; Seated cable row|4|8–10|90; Dumbbell bench press|3|8–12|90; Lat pulldown|3|8–12|90; Face pull|3|12–15|60; Barbell curl|3|8–12|60"]]),
    lift("muscle4", "Muscle: upper / lower", "Muscle", "Intermediate", "Full gym", 65, ["A", "B", "", "C", "D", "", ""],
      "Each muscle twice a week with 10 or more hard sets for the big ones.", DOUBLE, [
      ["Upper A", "Bench press|4|6–10|120; Chest-supported row|4|8–12|90; Seated dumbbell shoulder press|3|8–12|90; Lat pulldown|3|8–12|90; Lateral raise|3|12–20|45; Triceps pushdown|3|10–15|60; Dumbbell curl|3|10–15|60"],
      ["Lower A", "Back squat|4|6–10|150; Romanian deadlift|3|8–10|120; Leg extension|3|10–15|60; Leg curl|3|10–15|60; Standing calf raise|4|10–15|60; Cable crunch|3|10–15|45"],
      ["Upper B", "Incline dumbbell press|4|8–12|90; Pull-up|4|5–10|120; Machine chest press|3|10–12|90; Seated cable row|3|10–12|90; Cable lateral raise|3|12–20|45; Overhead cable extension|3|10–15|60; Incline dumbbell curl|3|10–15|60"],
      ["Lower B", "Leg press|4|10–12|120; Hip thrust|3|8–12|90; Walking lunge|3|10–12 each leg|90; Leg curl|3|10–15|60; Seated calf raise|4|12–20|60; Hanging knee raise|3|8–15|60"]]),
    lift("ppl6", "Muscle: push / pull / legs", "Muscle", "Advanced", "Full gym", 70, ["A", "B", "C", "A", "B", "C", ""],
      "Six days for experienced lifters who sleep and recover well. If progress stalls or you stay sore, drop to 4 days.", DOUBLE, [
      ["Push", "Bench press|3|6–10|150; Seated dumbbell shoulder press|3|8–12|90; Incline dumbbell press|3|8–12|90; Cable fly|2|12–15|60; Lateral raise|4|12–20|45; Triceps pushdown|3|10–15|60; Overhead cable extension|2|10–15|60"],
      ["Pull", "Pull-up|3|5–10|120; Barbell row|3|8–10|120; Seated cable row|3|10–12|90; Face pull|3|12–20|60; Preacher curl|3|8–12|60; Hammer curl|2|10–15|60"],
      ["Legs", "Back squat|3|6–10|150; Romanian deadlift|3|8–10|120; Leg press|3|10–15|120; Leg curl|3|10–15|60; Standing calf raise|4|10–15|60; Hanging knee raise|3|8–15|60"]]),
    lift("glutes", "Glutes and legs", "Muscle", "Intermediate", "Full gym", 60, ["A", "", "B", "", "C", "", ""],
      "Two lower-body days and one upper-body day, so nothing gets left out.", DOUBLE, [
      ["Hips", "Hip thrust|4|8–12|120; Romanian deadlift|3|8–10|120; Bulgarian split squat|3|8–12 each leg|90; Hip abduction machine|3|12–20|60; Cable kickback|2|12–15 each leg|45"],
      ["Upper body", "Lat pulldown|3|8–12|90; Dumbbell bench press|3|8–12|90; Seated cable row|3|8–12|90; Seated dumbbell shoulder press|3|8–12|90; Plank|3|30–60 s|45"],
      ["Legs", "Back squat|4|6–10|150; Walking lunge|3|10–12 each leg|90; Back extension (45°)|3|10–15|60; Leg curl|3|10–15|60; Hip abduction machine|3|15–20|45"]]),
    lift("pullup", "First pull-up", "Skill", "Beginner", "Pull-up bar", 35, ["A", "", "B", "", "A", "", ""],
      "Builds back and arm strength towards your first full pull-up. Use a band or an assisted machine if you need it, and a bar that is firmly fixed.", "Make the slow lowerings longer (up to 6 seconds) and use less help each week. Once a week, when fresh, try one full pull-up.", [
      ["Pull A", "Assisted pull-up|4|5–8|120; Chin-up (slow lowering)|3|3–5|120; Inverted row (under a table or bar)|3|6–12|90; Plank|3|20–45 s|45"],
      ["Pull B", "Chin-up (slow lowering)|4|3–5|150; Band pulldown|3|8–15|75; Inverted row (under a table or bar)|3|6–12|90; Push-up|3|5–15|75; Dead bug|2|8–12|45"]]),
    lift("short2", "Two short days", "Short on time", "Beginner", "Full gym", 30, ["", "A", "", "", "B", "", ""],
      "The minimum that still covers every major muscle: two 30-minute sessions a week.", DOUBLE, [
      ["Short A", "Leg press|3|8–12|90; Machine chest press|3|8–12|75; Seated cable row|3|8–12|75; Plank|2|20–45 s|30"],
      ["Short B", "Romanian deadlift|3|8–12|90; Lat pulldown|3|8–12|75; Seated dumbbell shoulder press|3|8–12|75; Reverse lunge|2|8–10 each leg|60"]]),
    lift("short20", "20 minutes at home", "Short on time", "Beginner", "No equipment", 20, ["A", "", "B", "", "A", "", "B"],
      "Short sessions done as circuits: one set of each move in turn, then repeat.", BW, [
      ["Circuit A", "Bodyweight squat (slow)|3|8–15|20; Push-up|3|5–15|20; Glute bridge|3|10–20|20; Prone W-raise (floor pulldown)|3|8–15|20; Plank|3|20–40 s|45"],
      ["Circuit B", "Reverse lunge|3|6–10 each leg|20; Pike push-up|3|4–10|20; Frog pump|3|12–20|20; Prone Y-raise|3|8–15|20; Bicycle crunch|3|10–20|45"]]),
    lift("core", "Core and upper back add-on", "Add-on", "Beginner", "No equipment", 15, ["A", "", "A", "", "A", "", ""],
      "A 15-minute extra you can add after any other plan, or do on its own.", BW, [
      ["Core and back", "Dead bug|3|8–12|30; Side plank|2|15–30 s each side|30; Prone W-raise (floor pulldown)|3|10–15|30; Prone Y-raise|2|8–12|30; Glute bridge|2|12–20|30"]]),
    lift("runner", "Strength for runners", "Running", "Beginner", "Dumbbells and a bench", 40, ["", "A", "", "", "B", "", ""],
      "Two strength days to put between your runs. Keep them away from the day before your hardest run.", DOUBLE, [
      ["Runner A", "Bulgarian split squat|3|6–10 each leg|90; Romanian deadlift|3|6–10|90; Standing calf raise|3|10–15|60; One-arm dumbbell row|2|8–12 each arm|60; Side plank|2|20–40 s each side|45"],
      ["Runner B", "Step-up (low box)|3|8–10 each leg|75; Single-leg Romanian deadlift|3|8–10 each leg|75; Glute bridge|3|10–15|60; Dumbbell bench press|2|8–12|75; Dead bug|2|8–12|45"]]),
    { id: "run5k", name: "Run your first 5 km", goal: "Running", level: "Beginner", equip: "Running shoes", mins: 35, warm: "5 minutes of brisk walking before every session, and 5 minutes of easy walking after.",
      about: "9 weeks, 3 runs a week with a rest day between them. Run slowly enough to talk in short sentences.", progress: "Move on when the week felt manageable. Repeating a week is normal. Stop if you have pain that changes how you move.",
      weeks: ["Run 1 min, walk 90 s, × 8", "Run 90 s, walk 2 min, × 6", "Run 3 min, walk 90 s, × 5", "Run 5 min, walk 2 min, × 3", "Run 8 min, walk 2 min, × 2, then run 3 min", "Run 10 min, walk 2 min, run 10 min", "Run 22 min without stopping", "Run 26 min without stopping", "Run 30 min, or 5 km if you get there first"] },
    { id: "run10k", name: "From 5 km to 10 km", goal: "Running", level: "Intermediate", equip: "Running shoes", mins: 55, warm: "5–10 minutes of easy jogging before every session.",
      about: "8 weeks, 3 runs a week: easy, steady and long. Start when you can run 30 minutes without stopping.", progress: "Most running stays easy (you can talk). Weeks 4 and 7 are lighter so your legs can recover.",
      weeks: ["Easy 30 min · steady 25 min (middle 10 faster) · long 35 min", "Easy 30 min · steady 30 min (2 × 8 faster) · long 40 min", "Easy 35 min · steady 30 min (3 × 7 faster) · long 45 min", "Lighter: easy 25 min · steady 25 min · long 35 min", "Easy 35 min · steady 35 min (3 × 8 faster) · long 50 min", "Easy 40 min · steady 35 min (2 × 12 faster) · long 60 min", "Lighter: easy 30 min · steady 30 min · long 45 min", "Easy 30 min · easy 20 min · 10 km run"] },
  ];
})();
