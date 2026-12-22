/* TropGym exercise guide: stick-figure animations, form tips and common mistakes. Loaded only when the guide opens. */
(() => {
  "use strict";
  // Figure: h = hip, t = torso lean (deg, 0 upright, + forward/right). Arms: a = hand point, or aa = [upper, fore] angles
  // (0 = down, 90 = forward, 180 = up). Legs: l = foot point, or la = [thigh, shin]. a2/aa2/l2/la2 = far side. eb/kb = bend side.
  const stand = { h: [58, 49], t: 0, l: [59, 92], aa: [0, 0], eb: 1, kb: -1 };
  const lying = { h: [66, 68], t: -90, l: [87, 92], a: [38, 40], eb: 1, kb: -1 };
  const P = (base, x) => {
    const o = { ...base };
    [["a", "aa"], ["a2", "aa2"], ["l", "la"], ["l2", "la2"]].forEach(([p, q]) => { if (x[p]) delete o[q]; if (x[q]) delete o[p]; });
    return { ...o, ...x };
  };
  const M = {};
  const add = (k, base, A, B, props) => (M[k] = { a: P(base, A), b: P(base, B), props: props || {} });
  const bench = [["r", 24, 71, 48, 4], ["r", 32, 75, 3, 17], ["r", 62, 75, 3, 17]];
  // squats
  add("squat", stand, { aa: [-25, 145] }, { h: [47, 70], t: 38, aa: [-60, 110] }, { bar: "back" });
  add("boxsquat", stand, { aa: [-25, 145] }, { h: [43, 68], t: 30, aa: [-55, 115] }, { bar: "back", fx: [["r", 30, 72, 18, 20]] });
  add("goblet", stand, { a: [68, 30] }, { h: [48, 71], t: 22, a: [71, 52] }, { db: 1 });
  add("legpress", { h: [38, 74], t: -55, a: [42, 76], eb: 1, kb: -1 }, { l: [60, 54] }, { l: [73, 40] }, { fx: [["l", 8, 52, 40, 81], ["l", 34, 80, 48, 80]], plate: 1 });
  add("hack", { h: [56, 50], t: -22, aa: [-20, 150], eb: 1, kb: -1, l: [70, 90] }, {}, { h: [65, 70] }, { fx: [["l", 31, 16, 63, 90], ["l", 62, 92, 82, 88]] });
  add("bwsquat", stand, { aa: [0, 0] }, { h: [47, 70], t: 38, aa: [85, 90] });
  add("chairsquat", stand, { aa: [0, 0] }, { h: [43, 68], t: 32, aa: [85, 90] }, { fx: [["l", 36, 72, 48, 72], ["l", 36, 72, 36, 92], ["l", 47, 72, 47, 92], ["l", 36, 72, 36, 52]] });
  // hinges
  add("deadlift", stand, { h: [44, 66], t: 62, a: [68, 80] }, { h: [58, 49], t: 0, a: [62, 49] }, { bar: "hands" });
  add("rdl", stand, { a: [61, 49] }, { h: [46, 54], t: 70, a: [69, 69] }, { bar: "hands" });
  add("hipthrust", { h: [62, 84], t: -62, l: [80, 92], aa: [75, 20], eb: 1, kb: -1 }, {}, { h: [62, 70], t: -90, aa: [85, 40] }, { bar: "hips", fx: [["r", 24, 72, 16, 5], ["r", 29, 77, 4, 15]] });
  add("bridge", { h: [64, 87], t: -90, l: [83, 91], a: [62, 91], eb: 1, kb: -1 }, {}, { h: [61, 74], t: -115 });
  add("backext", { h: [56, 56], l: [34, 83], a: [70, 60], eb: 1, kb: -1 }, { t: 140, a: [68, 68] }, { t: 45, a: [66, 44] }, { fx: [["l", 48, 62, 62, 54], ["l", 53, 60, 46, 92], ["l", 28, 82, 38, 90]] });
  add("pullthrough", stand, { h: [68, 54], t: 70, a: [58, 66] }, { h: [72, 49], t: -3, a: [76, 50] }, { cable: [12, 86] });
  add("slrdl", stand, { a: [61, 49], l2: [59, 92] }, { t: 82, h: [54, 52], a: [80, 66], l2: [14, 56] }, { db: 1 });
  // presses lying down
  add("bench", lying, { a: [38, 40] }, { a: [44, 60] }, { bar: "hands", fx: bench });
  add("dbbench", lying, { a: [38, 40] }, { a: [44, 61] }, { db: 1, fx: bench });
  add("floorpress", lying, { h: [66, 88], l: [85, 91], a: [39, 60] }, { h: [66, 88], l: [85, 91], a: [46, 79] }, { pack: 1 });
  add("pullover", lying, { a: [40, 40] }, { a: [15, 70] }, { db: 1, fx: bench });
  add("dbfly", { h: [60, 66], t: 0, front: 1, eb: -1, kb: 1, l: [72, 92], t0: 1 }, { a: [64, 14] }, { a: [96, 46] }, { db: 1, lieFront: 1 });
  add("machpress", { h: [46, 68], t: -5, l: [68, 92], eb: 1, kb: -1 }, { a: [55, 44] }, { a: [73, 42] }, { fx: [["l", 37, 34, 40, 72], ["r", 38, 72, 18, 4], ["l", 46, 76, 46, 92]], handle: 1 });
  add("incline", { h: [64, 72], t: -55, l: [84, 92], eb: 1, kb: -1 }, { a: [44, 28] }, { a: [50, 54] }, { db: 1, fx: [["l", 34, 57, 62, 77], ["l", 62, 77, 74, 77], ["l", 66, 77, 66, 92], ["l", 40, 62, 40, 92]] });
  add("inclinebar", M.incline.a, {}, { a: [50, 54] }, { bar: "hands", fx: M.incline.props.fx });
  // push-ups
  add("pushup", { h: [56, 74], t: 72, l: [16, 89], a: [83, 91], eb: 1, kb: -1 }, {}, { h: [56, 85], t: 87 });
  add("inclinepush", { h: [50, 66], t: 52, l: [20, 90], a: [76, 68], eb: 1, kb: -1 }, {}, { h: [57, 70], t: 58 }, { fx: [["r", 72, 69, 30, 3], ["l", 98, 72, 98, 92], ["l", 77, 72, 77, 92]] });
  add("declinepush", { h: [56, 68], t: 88, l: [14, 68], a: [83, 91], eb: 1, kb: -1 }, {}, { h: [56, 79], t: 102 }, { fx: [["r", 6, 71, 18, 21]] });
  add("pike", { h: [52, 52], t: 128, l: [28, 91], a: [87, 91], eb: 1, kb: -1 }, {}, { h: [58, 55], t: 142 });
  // overhead
  add("ohp", stand, { a: [68, 22] }, { a: [60, -6] }, { bar: "hands" });
  add("seatedpress", { h: [52, 66], t: -4, l: [72, 92], eb: 1, kb: -1 }, { a: [61, 34] }, { a: [52, 10] }, { db: 1, fx: [["l", 43, 30, 46, 70], ["r", 44, 70, 18, 4], ["l", 52, 74, 52, 92]] });
  add("landmine", stand, { a: [70, 30], t: 4 }, { a: [80, 6], t: 10 }, { barTo: [112, 90] });
  add("halfkneel", { h: [54, 68], t: 0, l: [74, 92], l2: [34, 90], eb: 1, kb: -1 }, { a: [63, 42], aa2: [0, 0] }, { a: [64, 13], aa2: [0, 0] }, { db: 1 });
  // rows and pulls
  add("row", { h: [46, 58], t: 68, l: [56, 92], eb: 1, kb: -1 }, { a: [73, 75] }, { a: [62, 60] }, { bar: "hands" });
  add("dbrow", { h: [44, 52], t: 82, l: [46, 92], l2: [26, 70], a2: [70, 72], eb: 1, kb: -1 }, { a: [70, 76] }, { a: [58, 54] }, { db: 1, fx: [["r", 20, 72, 58, 4], ["l", 26, 76, 26, 92], ["l", 72, 76, 72, 92]] });
  add("cablerow", { h: [40, 72], t: 8, l: [78, 82], eb: 1, kb: -1 }, { a: [71, 52], t: 16 }, { a: [49, 58], t: -5 }, { cable: [104, 58], fx: [["r", 30, 75, 24, 4], ["l", 42, 79, 42, 92], ["l", 82, 72, 82, 92]] });
  add("chestrow", { h: [44, 62], t: 52, l: [24, 92], eb: 1, kb: -1 }, { a: [69, 72] }, { a: [58, 52] }, { db: 1, fx: [["l", 44, 70, 70, 50], ["l", 56, 62, 56, 92]] });
  add("inverted", { h: [52, 80], t: 105, l: [20, 90], a: [78, 58], eb: -1, kb: -1 }, { h: [52, 82], t: 98 }, { h: [50, 72], t: 74 }, { fx: [["r", 64, 55, 34, 3], ["l", 94, 58, 94, 92]] });
  add("bandrow", M.cablerow.a, {}, { a: [49, 58], t: -5 }, { band: [104, 58], fx: [["r", 30, 75, 24, 4], ["l", 42, 79, 42, 92]] });
  add("pullup", { h: [58, 62], t: 0, a: [63, 5], la: [8, -50], eb: 1, kb: -1 }, {}, { h: [55, 44], t: -6 }, { fx: [["l", 42, 3, 82, 3]], dot: 1 });
  add("latpull", { h: [50, 70], t: -8, l: [72, 92], eb: 1, kb: -1 }, { a: [60, 15] }, { a: [57, 42], t: -14 }, { cable: [60, -6], fx: [["r", 40, 73, 22, 4], ["l", 50, 77, 50, 92], ["l", 58, 65, 72, 65]] });
  add("assisted", M.pullup.a, { la: [0, -90] }, { h: [55, 44], t: -6, la: [0, -90] }, { fx: [["l", 42, 3, 82, 3], ["l", 34, 84, 54, 84]] });
  add("bandpull", { h: [54, 68], t: 0, l: [56, 92], l2: [34, 90], eb: 1, kb: -1 }, { a: [66, 18] }, { a: [58, 44] }, { band: [92, -4] });
  add("pronew", { h: [52, 87], t: 88, l: [10, 89], eb: -1, kb: -1 }, { a: [108, 80] }, { a: [84, 76], t: 82 });
  // lunges
  add("split", { h: [56, 54], t: 6, l: [70, 92], l2: [30, 72], aa: [0, 0], eb: 1, kb: -1 }, {}, { h: [52, 70], t: 12 }, { db: 1, fx: [["r", 20, 74, 18, 5], ["r", 26, 79, 4, 13]] });
  add("lunge", stand, { l2: [59, 92] }, { h: [52, 68], t: 6, l: [68, 92], l2: [26, 88] }, { db: 1 });
  add("walklunge", { t: 3, aa: [0, 0], eb: 1, kb: -1 }, { h: [48, 52], l: [60, 92], l2: [34, 88] }, { h: [56, 68], l: [76, 92], l2: [32, 88] }, { db: 1 });
  add("stepup", { t: 8, aa: [0, 0], eb: 1, kb: -1 }, { h: [54, 50], l: [72, 76], l2: [50, 92] }, { h: [72, 34], t: 0, l: [72, 76], l2: [66, 74] }, { db: 1, fx: [["r", 64, 78, 28, 14]] });
  // legs, isolation
  const seat = { h: [46, 66], t: -10, a: [50, 68], eb: 1, kb: -1 };
  const seatFx = [["l", 36, 36, 42, 70], ["r", 40, 70, 28, 4], ["l", 52, 74, 52, 92]];
  add("legext", seat, { la: [85, 0] }, { la: [85, 88] }, { fx: seatFx, ankle: 1 });
  add("spanish", stand, { aa: [85, 90] }, { h: [44, 68], t: 4, aa: [85, 90] }, { band: [96, 74], bandAt: "knee" });
  add("wallsit", { h: [42, 68], t: 0, l: [64, 92], aa: [10, 30], eb: 1, kb: -1 }, {}, { h: [42, 69] }, { fx: [["l", 37, 5, 37, 92]] });
  add("legcurl", { h: [56, 66], t: 90, a: [88, 76], eb: -1, kb: 1 }, { la: [-90, -90] }, { la: [-90, -200] }, { fx: [["r", 30, 69, 62, 4], ["l", 36, 73, 36, 92], ["l", 84, 73, 84, 92]], ankle: 1 });
  add("slidecurl", { h: [57, 80], t: -105, a: [52, 91], eb: 1, kb: -1 }, { l: [100, 90] }, { h: [58, 76], l: [76, 90] });
  add("nordic", { a: [70, 40], eb: 1, kb: -1 }, { h: [52, 68], t: 4, la: [4, -90] }, { h: [66, 75], t: 56, la: [52, -90], a: [96, 74] }, { fx: [["l", 28, 86, 40, 86]] });
  add("kickback", { h: [58, 50], t: 42, l: [58, 92], a: [88, 46], eb: 1, kb: -1 }, { l2: [60, 90] }, { l2: [24, 68] }, { fx: [["l", 90, 30, 90, 92]] });
  add("abduct", { h: [60, 64], t: 0, front: 1, aa: [10, 0], eb: -1, kb: 0 }, { l: [68, 92] }, { l: [92, 88] }, { fx: [["r", 46, 66, 28, 4], ["l", 60, 70, 60, 92]] });
  add("frog", { h: [62, 88], t: -90, l: [80, 90], a: [60, 92], eb: 1, kb: -1 }, {}, { h: [60, 76], t: -112 });
  add("calf", stand, { h: [58, 50], l: [59, 87] }, { h: [58, 43], l: [59, 85] }, { fx: [["r", 57, 90, 16, 2]], db: 1 });
  add("seatcalf", { h: [44, 66], t: 4, a: [62, 66], eb: 1, kb: -1 }, { l: [70, 90] }, { l: [69, 84] }, { fx: [["r", 36, 70, 20, 4], ["l", 44, 74, 44, 92], ["r", 58, 60, 14, 5], ["r", 68, 91, 14, 1]] });
  // chest and shoulders (front view)
  const front = { h: [60, 49], t: 0, front: 1, l: [68, 92], eb: -1, kb: 0 };
  add("cablefly", front, { a: [96, 26] }, { a: [62, 40] }, { cable: [112, 2] });
  add("pecdeck", front, { h: [60, 66], aa: [95, 165], l: [72, 92] }, { h: [60, 66], aa: [25, 165], l: [72, 92] }, { fx: [["r", 46, 68, 28, 4], ["l", 60, 72, 60, 92]] });
  add("lateral", front, { aa: [8, 5] }, { aa: [88, 82] }, { db: 1 });
  add("cablelat", front, { a: [56, 50], aa2: [8, 5] }, { a: [99, 22], aa2: [8, 5] }, { cable: [18, 86], one: 1 });
  add("bandlat", front, { aa: [8, 5] }, { aa: [88, 82] }, { bandFeet: 1 });
  add("revfly", { h: [60, 60], t: 0, front: 1, l: [70, 92], eb: -1, kb: 0, short: 1 }, { a: [66, 68] }, { a: [96, 36] }, { db: 1, bent: 1 });
  add("revpec", front, { h: [60, 66], a: [63, 40], l: [72, 92] }, { h: [60, 66], a: [97, 36], l: [72, 92] }, { fx: [["r", 46, 68, 28, 4], ["l", 60, 72, 60, 92]] });
  add("pullapart", front, { a: [66, 24] }, { a: [97, 22] }, { bandHands: 1 });
  add("facepull", stand, { a: [86, 18], l2: [44, 92] }, { a: [64, 12], l2: [44, 92], t: -5 }, { cable: [112, 14] });
  add("pronev", { h: [46, 87], t: 88, l: [6, 89], eb: -1, kb: -1 }, { a: [102, 90] }, { a: [101, 72], t: 82 });
  // arms
  add("curl", stand, { aa: [0, 5] }, { aa: [3, 145] }, { db: 1 });
  add("barcurl", stand, { aa: [0, 8] }, { aa: [3, 145] }, { bar: "hands" });
  add("inccurl", { h: [60, 72], t: -40, l: [80, 92], eb: 1, kb: -1 }, { aa: [-3, 3] }, { aa: [0, 140] }, { db: 1, fx: [["l", 36, 46, 58, 76], ["l", 58, 76, 72, 76], ["l", 62, 76, 62, 92]] });
  add("cablecurl", stand, { aa: [0, 15] }, { aa: [3, 145] }, { cable: [92, 90] });
  add("preacher", { h: [44, 68], t: 14, l: [62, 92], eb: 1, kb: -1 }, { aa: [50, 60] }, { aa: [50, 165] }, { bar: "hands", fx: [["l", 52, 48, 66, 62], ["l", 62, 58, 66, 92], ["r", 36, 72, 18, 4], ["l", 44, 76, 44, 92]] });
  add("bandcurl", stand, { aa: [0, 8] }, { aa: [3, 145] }, { band: [60, 92] });
  add("packcurl", stand, { aa: [0, 8] }, { aa: [3, 130] }, { pack: 1 });
  add("pushdown", stand, { aa: [5, 120], t: 6 }, { aa: [5, 12], t: 6 }, { cable: [86, -6] });
  add("ohcable", stand, { aa: [165, 290], l2: [42, 92], t: 8 }, { aa: [160, 165], l2: [42, 92], t: 8 }, { cable: [10, 50] });
  add("ohdb", stand, { aa: [172, 325] }, { aa: [175, 180] }, { db: 1 });
  add("skull", lying, { a: [38, 40] }, { a: [26, 62] }, { bar: "hands", fx: bench });
  add("dip", { h: [58, 58], t: 8, a: [58, 48], la: [10, -70], eb: 1, kb: -1 }, {}, { h: [58, 69], t: 22 }, { fx: [["l", 46, 50, 74, 50], ["l", 70, 50, 70, 92]] });
  add("benchdip", { h: [48, 62], t: 0, a: [42, 64], l: [82, 90], eb: 1, kb: -1 }, {}, { h: [49, 75] }, { fx: [["r", 22, 66, 22, 4], ["l", 26, 70, 26, 92], ["l", 40, 70, 40, 92]] });
  add("closepush", M.pushup.a, { a: [79, 91] }, { h: [56, 85], t: 87, a: [79, 91] });
  add("tkick", { h: [50, 54], t: 75, l: [58, 92], l2: [38, 92], eb: 1, kb: -1 }, { aa: [-80, 0] }, { aa: [-80, -82] }, { db: 1 });
  // core
  add("plank", { h: [54, 78], t: 80, l: [14, 89], aa: [0, 90], eb: 1, kb: -1 }, {}, { h: [54, 79] });
  add("deadbug", { h: [62, 88], t: -90, eb: 1, kb: -1 }, { aa: [180, 180], aa2: [180, 180], la: [180, 90], la2: [180, 90] }, { aa: [255, 265], aa2: [180, 180], la: [180, 90], la2: [100, 95] });
  add("hangknee", { h: [58, 56], t: 0, a: [60, -1], eb: 1, kb: -1 }, { la: [3, 0] }, { la: [105, -5], h: [55, 56] }, { fx: [["l", 42, -3, 78, -3]] });
  add("crunch", { h: [46, 68], eb: 1, kb: -1, la: [0, -90] }, { t: 30, aa: [130, 215] }, { t: 100, aa: [70, 200] }, { cable: [84, -6] });
  add("abwheel", { eb: 1, kb: -1 }, { h: [42, 68], t: 68, a: [70, 88], la: [8, -90] }, { h: [56, 76], t: 82, a: [106, 88], la: [-38, -90] }, { wheel: 1 });
  add("pallof", stand, { a: [66, 30], l: [64, 92], l2: [50, 92] }, { a: [88, 24], l: [64, 92], l2: [50, 92] }, { cable: [30, 30] });
  add("sideplank", { h: [56, 82], t: 72, l: [16, 89], aa: [0, 90], aa2: [180, 180], eb: 1, kb: -1 }, { h: [54, 88], t: 66 }, { h: [56, 78], t: 74 });
  add("chop", front, { a: [92, 2], a2: [80, 8], l: [76, 92] }, { a: [42, 62], a2: [32, 56], l: [76, 92] }, { cable: [112, -4], one: 1 });
  add("carry", front, { a: [72, 52], aa2: [10, 5], l: [68, 92] }, { a: [72, 52], aa2: [14, 8], h: [60, 50], l: [68, 92] }, { db: 1, one: 1 });
  add("bicycle", { h: [62, 87], t: -78, eb: 1, kb: -1 }, { aa: [215, 330], la: [160, 70], la2: [105, 100] }, { aa: [215, 330], la: [105, 100], la2: [160, 70] });
  add("hangobl", M.hangknee.a, {}, { la: [120, -40], la2: [105, -55], h: [54, 56] }, { fx: M.hangknee.props.fx });

  // exercise → [animation, "tip|tip", "mistake|mistake"]
  const G = {
    "Back squat": ["squat", "Breathe in and brace your stomach before each rep|Keep your whole foot on the floor", "Knees caving inward|Heels lifting or the back rounding at the bottom"],
    "Box squat": ["boxsquat", "Sit back to the box and stay tight on it|Push the floor away to stand", "Dropping onto the box|Rocking forward to get up"],
    "Leg press": ["legpress", "Keep your hips and lower back on the pad|Push through mid-foot and heel", "Going so deep that your lower back curls up|Locking the knees hard at the top"],
    "Goblet squat": ["goblet", "Elbows point down, chest tall|Take 2 seconds on the way down", "Letting the weight pull you forward|Cutting the depth short"],
    "Hack squat (machine)": ["hack", "Back and hips stay flat on the pad|Knees track over your toes", "Heels coming off the platform|Bouncing out of the bottom"],
    "Bodyweight squat (slow)": ["bwsquat", "Arms forward help you balance|Count the seconds out loud", "Rushing the way down|Knees caving inward"],
    "Box squat to a chair": ["chairsquat", "Use a sturdy chair against a wall|Reach your arms forward as you sit", "Plonking down|Pushing off your thighs with your hands"],
    "Deadlift": ["deadlift", "Pull the slack out of the bar before lifting|Keep the bar touching your legs", "Rounding your back|Jerking the bar off the floor or leaning back at the top"],
    "Romanian deadlift": ["rdl", "The bar slides down your thighs|Stop when your hips can't go further back", "Turning it into a squat|Reaching for the floor with a rounded back"],
    "Hip thrust": ["hipthrust", "Chin tucked, ribs down|Shins vertical at the top; pad the bar", "Arching your lower back to get higher|Pushing through your toes"],
    "Back extension (45°)": ["backext", "Set the pad just below your hips|Move slowly both ways", "Swinging up with momentum|Going past a straight line and arching"],
    "Cable pull-through": ["pullthrough", "Step far enough out that the weight doesn't touch|Arms stay long, they're only hooks", "Squatting instead of hinging|Pulling with your arms"],
    "Single-leg Romanian deadlift": ["slrdl", "Hold something with your free hand if you wobble|Reach the back leg long behind you", "Opening your hip towards the side|Rounding your back to reach lower"],
    "Glute bridge": ["bridge", "Heels close to your bottom|Squeeze for a full second at the top", "Arching your lower back|Letting your knees fall apart or in"],
    "Bench press": ["bench", "Wrists stacked over elbows|Use a spotter or safety pins on heavy sets", "Elbows flared straight out|Bouncing the bar off your chest or lifting your hips"],
    "Dumbbell bench press": ["dbbench", "Kick the dumbbells up with your knees|Lower to just beside your chest", "Clanking the weights together|Cutting the bottom half short"],
    "Machine chest press": ["machpress", "Set the seat so handles are at mid-chest|Keep your back on the pad", "Shoulders rolling forward at the end|Letting the stack slam down"],
    "Incline dumbbell press": ["incline", "Keep your shoulder blades squeezed back|Press up and slightly in", "Bench set too steep, so it becomes a shoulder press|Arching your back off the bench"],
    "Incline bench press": ["inclinebar", "Grip a little wider than your shoulders|Touch high on the chest", "Bouncing the bar|Elbows flaring straight out"],
    "Push-up": ["pushup", "Squeeze your glutes and stomach|Elbows about 45° from your body", "Hips sagging or sticking up|Half reps with your head dipping instead of your chest"],
    "Push-up on handles or fists": ["pushup", "Keep wrists straight and knuckles down|Use a folded towel under your fists", "Wrists bending sideways|Hips sagging"],
    "Incline push-up on fists (hands on a table)": ["inclinepush", "Check the table can't slide or tip|Lower the surface as you get stronger", "Bending at the hips|Shrugging your shoulders to your ears"],
    "Floor press with backpack": ["floorpress", "Pack books or bottles tightly so nothing shifts|Pause when your elbows touch", "Dropping your elbows onto the floor|Wrists bending back"],
    "Decline push-up (feet up)": ["declinepush", "Brace harder than in a normal push-up|Start with a low step", "Lower back sagging|Head reaching to the floor first"],
    "Overhead press": ["ohp", "Move your head back to let the bar pass, then through|Forearms vertical at the start", "Leaning back and arching|Using your legs to bounce it up"],
    "Seated dumbbell shoulder press": ["seatedpress", "Start with dumbbells at ear height|Elbows slightly in front of you", "Arching away from the backrest|Stopping halfway down"],
    "Machine shoulder press": ["seatedpress", "Adjust the seat first|Press smoothly, lower slower", "Shrugging to finish the rep|Lower back coming off the pad"],
    "Landmine press": ["landmine", "Stagger your feet for balance|Lean in slightly and reach at the top", "Twisting your body to push|Flaring the elbow out"],
    "Pike push-up": ["pike", "Make a triangle with head and hands|Raise your feet when it gets easy", "Letting hips drop into a normal push-up|Elbows flaring wide"],
    "Half-kneeling dumbbell press": ["halfkneel", "Squeeze the glute of the kneeling leg|Pad your knee", "Leaning to the side|Arching your lower back"],
    "Barbell row": ["row", "Set your back flat before the first pull|Elbows drive back past your ribs", "Standing up a bit more each rep|Yanking with your lower back"],
    "One-arm dumbbell row": ["dbrow", "Let the shoulder stretch at the bottom|Keep your hips square", "Rotating your body to swing it up|Curling it to your chest"],
    "Seated cable row": ["cablerow", "Start each pull with your shoulder blades|Pause when the handle touches", "Rocking far back and forth|Shrugging your shoulders up"],
    "Chest-supported row": ["chestrow", "Keep your chest on the bench|Squeeze for a second at the top", "Lifting your chest to cheat|Jerking the weights up"],
    "Inverted row (under a table or bar)": ["inverted", "Test that the table can't tip before you pull|Bend your knees to make it easier", "Hips sagging|Chin reaching up while your chest stays low"],
    "Band row": ["bandrow", "Check the anchor is solid|Step back until there's tension at the start", "Letting the band snap back|Elbows flaring high"],
    "Pull-up": ["pullup", "Start by pulling your shoulders down|Cross your ankles and stay tight", "Kicking or swinging|Stopping short of a full hang"],
    "Lat pulldown": ["latpull", "Lock your thighs under the pad|Think elbows to back pockets", "Pulling behind your neck|Leaning far back and using your weight"],
    "Assisted pull-up": ["assisted", "More weight on the stack means more help|Lower under control", "Too much help to feel it|Bouncing off the pad at the bottom"],
    "Chin-up": ["pullup", "Hands shoulder-width, palms to you|Go all the way down", "Half reps|Craning your neck over the bar"],
    "Band pulldown": ["bandpull", "Kneel if the anchor is low|Hold the squeeze for a second", "Using your whole body to pull|Slack band at the top"],
    "Prone W-raise (floor pulldown)": ["pronew", "Forehead on a towel, eyes down|Lift arms only a few centimetres", "Lifting your chest with your lower back|Shrugging"],
    "Dumbbell pullover": ["pullover", "Keep your hips down and ribs in|Only go as far back as is comfortable", "Bending the elbows a lot|Going too heavy and straining the shoulders"],
    "Bulgarian split squat": ["split", "Find your stance before picking up weights|Put weight on the front heel", "Front foot too close to the bench|Pushing hard off the back foot"],
    "Reverse lunge": ["lunge", "Step back far enough for two right angles|Stay tall", "Back knee banging the floor|Feet in one line like a tightrope"],
    "Walking lunge": ["walklunge", "Clear a path first|Push through the front heel into the next step", "Short steps with the heel lifting|Wobbling from rushing"],
    "Step-up (low box)": ["stepup", "Put your whole foot on the box|Do all reps on one leg, then switch", "Springing off the bottom foot|Knee falling inward"],
    "Leg extension": ["legext", "Line your knee up with the machine's pivot|Pad sits just above your ankles", "Kicking the weight up|Lifting your hips off the seat"],
    "Spanish squat (band)": ["spanish", "Anchor the band very securely at knee height|Shins stay vertical", "Leaning your chest far forward|Letting the band slip up your thighs"],
    "Wall sit": ["wallsit", "Feet forward so knees sit over ankles|Breathe steadily", "Resting your hands on your thighs|Holding your breath"],
    "Leg curl": ["legcurl", "Knees just past the edge of the pad|Point your toes up slightly", "Hips lifting off the bench|Dropping the weight on the way down"],
    "Towel / slider leg curl": ["slidecurl", "Use a smooth floor|Slide out slowly, that's the hard part", "Letting your hips drop|Arching your lower back"],
    "Nordic curl (assisted)": ["nordic", "Pad your knees and anchor your feet firmly|Stay straight from knees to head", "Bending at the hips|Dropping the last half instead of controlling it"],
    "Cable kickback": ["kickback", "Hold the frame and keep your back still|Small, controlled swing", "Arching to kick higher|Twisting your hips open"],
    "Hip abduction machine": ["abduct", "Push with your knees, not your feet|Return slowly", "Letting the plates crash|Using a tiny range"],
    "Frog pump": ["frog", "Press the outsides of your feet together|Tuck your chin", "Arching your back|Rushing with no squeeze"],
    "Standing calf raise": ["calf", "Hold a wall or rail for balance|Go up over your big toe", "Bouncing with a short range|Bending your knees to help"],
    "Seated calf raise": ["seatcalf", "Balls of your feet on the step|Pause at the bottom stretch", "Bouncing|Pushing down with your hands"],
    "Cable fly": ["cablefly", "Step forward with one foot|Stop when your hands meet", "Turning it into a press by bending the arms|Letting the arms go far behind you"],
    "Pec deck": ["pecdeck", "Handles at chest height|Open only to a comfortable stretch", "Shoulders rolling forward|Slamming the handles together"],
    "Dumbbell fly": ["dbfly", "Picture this from above: arms open wide, then close|Go lighter than you press", "Lowering too deep|Straight, locked elbows"],
    "Lateral raise": ["lateral", "Slight lean forward|Lower slowly", "Swinging from the hips|Shrugging the weight up"],
    "Cable lateral raise": ["cablelat", "Cable runs in front of or behind your legs|Do both sides equally", "Leaning away and yanking|Raising far above shoulder height"],
    "Band lateral raise": ["bandlat", "Stand wider to add tension|Keep wrists level with elbows", "Letting the band yank you down|Shrugging"],
    "Lateral raise with water bottles": ["lateral", "Pause a second at the top|Add reps before adding weight", "Swinging the bottles|Shrugging"],
    "Face pull": ["facepull", "Elbows high, at shoulder level or above|Finish with knuckles pointing back", "Going so heavy you lean back|Pulling to your chest"],
    "Reverse pec deck": ["revpec", "Chest against the pad|Lead with your elbows", "Shrugging|Using momentum"],
    "Reverse dumbbell fly": ["revfly", "Hinge until your chest faces the floor|Very light weights work best", "Standing up as you lift|Swinging"],
    "Band pull-apart": ["pullapart", "Keep your ribs down|Choose a band you can control", "Bending your elbows|Arching your back"],
    "Prone Y-raise": ["pronev", "Forehead resting down|Arms in a Y, lift just off the floor", "Heaving your chest up|Shrugging towards your ears"],
    "Dumbbell curl": ["curl", "Turn your palms up as you lift|Lower for 2 seconds", "Elbows drifting forward|Leaning back to get it up"],
    "Hammer curl": ["curl", "Thumbs stay on top|Curl both or alternate", "Swinging|Short range at the bottom"],
    "Incline dumbbell curl": ["inccurl", "Bench around 45–60°|Let your arms hang fully", "Elbows swinging forward|Lifting your shoulders off the bench"],
    "Cable curl": ["cablecurl", "Stand close, elbows by your sides|Stretch fully at the bottom", "Leaning back against the weight|Wrists curling in"],
    "Preacher curl": ["preacher", "Armpits snug on the top of the pad|Go lighter than standing curls", "Dropping fast into locked elbows|Lifting your elbows off the pad"],
    "Barbell curl": ["barcurl", "Grip shoulder-width|Stand tall with soft knees", "Hip swing|Elbows sliding back or forward"],
    "Band curl": ["bandcurl", "Step on the band with both feet for more tension|Squeeze at the top", "Letting it snap down|Elbows moving"],
    "Backpack curl": ["packcurl", "Check the handle is strong|Add bottles to make it harder", "Swinging the bag|Arching your back"],
    "Chin-up (slow lowering)": ["pullup", "Jump or step to the top|Count 4 seconds down", "Dropping the last part|Shrugging at the bottom"],
    "Triceps pushdown": ["pushdown", "Lean in slightly|Fully straighten your arms", "Elbows moving up and forward|Using your body weight to push"],
    "Overhead cable extension": ["ohcable", "Stagger your feet|Only your forearms move", "Elbows flaring wide|Arching your back"],
    "Overhead dumbbell extension": ["ohdb", "Cup the top plate with both hands|Sit down if your back arches", "Elbows drifting apart|Cutting the stretch short"],
    "Skull crusher": ["skull", "Upper arms tilted slightly back|Start light and use a spotter", "Elbows flaring|Turning it into a press"],
    "Dip": ["dip", "Shoulders down, away from your ears|Stop at about 90° if your shoulders complain", "Sinking very deep|Swinging your legs"],
    "Close-grip push-up": ["closepush", "Hands just inside shoulder width|Elbows brush your ribs", "Hands touching in a tight diamond, hard on wrists|Hips sagging"],
    "Bench dip": ["benchdip", "Keep your back close to the bench|Bend your knees to make it easier", "Going too deep|Shoulders rolling forward"],
    "Band pushdown": ["pushdown", "Anchor above head height|Squeeze straight for a second", "Elbows lifting|Letting the band pull you back fast"],
    "Triceps kickback with a bottle": ["tkick", "Upper arm level with your back|Straighten fully", "Swinging the whole arm|Upper arm dropping"],
    "Plank": ["plank", "Elbows under shoulders|Squeeze glutes and breathe", "Hips sagging|Holding your breath or looking up"],
    "Dead bug": ["deadbug", "Breathe out as you reach|Alternate sides", "Lower back lifting off the floor|Going fast"],
    "Hanging knee raise": ["hangknee", "Curl your hips up at the top|Stop any swing before the next rep", "Using momentum|Only lifting from the hips with no curl"],
    "Cable crunch": ["crunch", "Hands stay by your head|Curl your spine, don't just bow", "Sitting back onto your heels|Pulling with your arms"],
    "Ab wheel rollout": ["abwheel", "Tuck your hips and squeeze your glutes|Start with a short range", "Lower back sagging|Rolling out further than you can come back"],
    "Pallof press": ["pallof", "Stand side-on to the cable (drawn flat here)|Hold 2 seconds with arms straight", "Letting your body turn|Leaning away from the anchor"],
    "Side plank": ["sideplank", "Elbow under shoulder|Bend your knees to make it easier", "Hips dropping|Rolling forward or back"],
    "Cable woodchopper": ["chop", "Turn your back foot as you rotate|Do both sides", "Pulling with the arms only|Twisting from the lower back"],
    "Suitcase carry": ["carry", "Walk slowly with short steps|Switch hands each length", "Leaning away from the weight|Shrugging the loaded shoulder"],
    "Bicycle crunch": ["bicycle", "Hands lightly behind your ears|Turn from your ribs", "Pulling on your neck|Pedalling fast with no control"],
    "Hanging oblique knee raise": ["hangobl", "Grip firmly and start with small reps|Lift towards one armpit", "Swinging side to side|Rushing the way down"],
  };

  /* ---------- drawing ---------- */
  const rad = (d) => (d * Math.PI) / 180;
  const fk = (from, deg, len, mx = 1) => [from[0] + mx * Math.sin(rad(deg)) * len, from[1] + Math.cos(rad(deg)) * len];
  function ik(root, target, l1, l2, side) {
    const dx = target[0] - root[0], dy = target[1] - root[1], raw = Math.hypot(dx, dy) || 0.01;
    const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, raw)), th = Math.atan2(dy, dx);
    const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const j = [root[0] + l1 * Math.cos(th + side * al), root[1] + l1 * Math.sin(th + side * al)];
    const e = [root[0] + (dx / raw) * d, root[1] + (dy / raw) * d];
    return [root, j, e];
  }
  const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === "number" ? a + (b - a) * t : a);
  function frame(m, t) {
    const o = {};
    for (const k in m.a) o[k] = m.b[k] === undefined ? m.a[k] : mix(m.a[k], m.b[k], t);
    return o;
  }
  const line = (pts, cls) => `<polyline class="${cls}" points="${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")}"/>`;
  const dot = (p, r, cls) => `<circle class="${cls}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/>`;
  function draw(m, t) {
    const p = frame(m, t), pr = m.props, F = p.front, hip = p.h, torso = pr.bent ? 17 : 28;
    const top = [hip[0] + Math.sin(rad(p.t)) * torso, hip[1] - Math.cos(rad(p.t)) * torso];
    const head = [hip[0] + Math.sin(rad(p.t)) * (torso + 10), hip[1] - Math.cos(rad(p.t)) * (torso + 10)];
    const limb = (far, arm) => {
      const mx = F && far ? -1 : 1;
      const root = F ? [(arm ? top : hip)[0] + mx * (arm ? 9 : 5), (arm ? top : hip)[1]] : arm ? top : hip;
      const ang = arm ? (far && (p.aa2 || p.a2) ? p.aa2 : p.aa) : far && (p.la2 || p.l2) ? p.la2 : p.la;
      let tgt = arm ? (far && (p.a2 || p.aa2) ? p.a2 : p.a) : far && (p.l2 || p.la2) ? p.l2 : p.l;
      const [l1, l2] = arm ? [15, 14] : [22, 22];
      if (ang) { const j = fk(root, ang[0], l1, mx); return [root, j, fk(j, ang[1], l2, mx)]; }
      if (F && far && !(arm ? p.a2 : p.l2)) tgt = [120 - tgt[0], tgt[1]];
      const bend = arm ? p.eb : p.kb;
      if (!bend) return [root, [(root[0] + tgt[0]) / 2, (root[1] + tgt[1]) / 2], tgt];
      return ik(root, tgt, l1, l2, F && far ? -bend : bend);
    };
    const arm = limb(false, true), arm2 = limb(true, true), leg = limb(false, false), leg2 = limb(true, false);
    const hands = [arm[2], arm2[2]];
    let s = `<line class="g-floor" x1="2" y1="94" x2="118" y2="94"/>`;
    (pr.fx || []).forEach((f) => { s += f[0] === "r" ? `<rect class="g-eq" x="${f[1]}" y="${f[2]}" width="${f[3]}" height="${f[4]}" rx="1.5"/>` : `<line class="g-bar" x1="${f[1]}" y1="${f[2]}" x2="${f[3]}" y2="${f[4]}"/>`; });
    if (pr.lieFront) s += `<rect class="g-eq" x="48" y="30" width="24" height="52" rx="4"/>`;
    const far = F ? "g-body" : "g-far";
    s += line(leg2, far) + line(arm2, far);
    if (F) s += line([[top[0] - 9, top[1]], [top[0] + 9, top[1]]], "g-body") + line([[hip[0] - 5, hip[1]], [hip[0] + 5, hip[1]]], "g-body");
    s += line([hip, top], "g-body") + dot(head, 6, "g-head") + line(leg, "g-body") + line(arm, "g-body");
    if (pr.cable) (pr.one || !F ? [hands[0]] : hands).forEach((h, i) => (s += line([i ? [120 - pr.cable[0], pr.cable[1]] : pr.cable, h], "g-cable") + dot(i ? [120 - pr.cable[0], pr.cable[1]] : pr.cable, 2, "g-acc")));
    if (pr.band) { const to = pr.bandAt === "knee" ? leg[1] : hands[0]; s += line([pr.band, to], "g-band") + dot(pr.band, 2, "g-acc"); }
    if (pr.bandHands) s += line(hands, "g-band");
    if (pr.bandFeet) s += line([hands[0], leg[2], leg2[2], hands[1]], "g-band");
    if (pr.barTo) s += line([hands[0], pr.barTo], "g-weight") + dot(hands[0], 4, "g-acc");
    if (pr.bar) { const c = pr.bar === "back" ? [top[0] - 4, top[1] + 2] : pr.bar === "hips" ? [hip[0], hip[1] - 5] : hands[0]; s += dot(c, 8, "g-plate") + dot(c, 2, "g-acc"); }
    if (pr.db) (F && !pr.one ? hands : [hands[0]]).forEach((h) => (s += `<rect class="g-acc" x="${(h[0] - 4).toFixed(1)}" y="${(h[1] - 2.5).toFixed(1)}" width="8" height="5" rx="1.5"/>`));
    if (pr.pack) s += `<rect class="g-acc" x="${(hands[0][0] - 6).toFixed(1)}" y="${(hands[0][1] - 4).toFixed(1)}" width="12" height="9" rx="2.5"/>`;
    if (pr.handle || pr.dot) s += dot(hands[0], 3, "g-acc");
    if (pr.ankle) s += dot(leg[2], 4, "g-acc");
    if (pr.wheel) s += dot(hands[0], 5, "g-plate") + dot(hands[0], 1.5, "g-acc");
    if (pr.plate) { const f = leg[2]; s += line([[f[0] - 7, f[1] - 10], [f[0] + 7, f[1] + 10]], "g-weight"); }
    return s;
  }
  let raf = 0;
  // Plays one rep over and over; tapping the picture pauses it. Returns a function that stops it.
  function play(svg, name) {
    cancelAnimationFrame(raf);
    const m = M[G[name][0]];
    let paused = matchMedia("(prefers-reduced-motion: reduce)").matches, clock = 0, last = 0;
    svg.innerHTML = draw(m, 0);
    svg.onclick = () => { paused = !paused; };
    const step = (now) => {
      if (!svg.isConnected) return;
      if (!paused) { clock += last ? Math.min(100, now - last) : 0; svg.innerHTML = draw(m, (1 - Math.cos((clock / 2800) * 2 * Math.PI)) / 2); }
      last = now; raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }
  window.TropGymGuide = { G, M, draw, play };
})();
