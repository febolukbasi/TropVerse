/* TropFit — demo closet: draws simple garment illustrations so you can try the app instantly */
(function () {
  'use strict';
  const TF = (window.TF = window.TF || {});
  const W = 400, H = 500;

  function poly(x, pts) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); }
  function rr(x, px, py, w, h, r) {
    x.beginPath(); x.moveTo(px + r, py); x.lineTo(px + w - r, py); x.quadraticCurveTo(px + w, py, px + w, py + r);
    x.lineTo(px + w, py + h - r); x.quadraticCurveTo(px + w, py + h, px + w - r, py + h); x.lineTo(px + r, py + h);
    x.quadraticCurveTo(px, py + h, px, py + h - r); x.lineTo(px, py + r); x.quadraticCurveTo(px, py, px + r, py); x.closePath();
  }
  const tee = (x) => { x.beginPath(); x.moveTo(160, 72); x.quadraticCurveTo(200, 112, 240, 72);
    [[305, 92], [352, 170], [308, 198], [300, 430], [100, 430], [92, 198], [48, 170], [95, 92]].forEach((p) => x.lineTo(...p)); x.closePath(); };
  const long = (x) => { x.beginPath(); x.moveTo(160, 72); x.quadraticCurveTo(200, 112, 240, 72);
    [[305, 92], [350, 410], [312, 418], [298, 205], [298, 430], [102, 430], [102, 205], [88, 418], [50, 410], [95, 92]].forEach((p) => x.lineTo(...p)); x.closePath(); };
  const shoe = (x, ox, oy, kind) => {
    if (kind === 'boot') { x.moveTo(ox + 30, oy - 90); x.lineTo(ox + 130, oy - 90); x.lineTo(ox + 140, oy + 20); x.quadraticCurveTo(ox + 290, oy + 40, ox + 300, oy + 80); }
    else if (kind === 'heel') { x.moveTo(ox + 20, oy + 25); x.quadraticCurveTo(ox + 160, oy + 30, ox + 300, oy + 88); x.lineTo(ox + 300, oy + 100); x.lineTo(ox + 200, oy + 100); x.quadraticCurveTo(ox + 120, oy + 62, ox + 52, oy + 70); x.lineTo(ox + 46, oy + 132); x.lineTo(ox + 34, oy + 132); x.lineTo(ox + 26, oy + 70); x.closePath(); return; }
    else if (kind === 'loafer') { x.moveTo(ox + 20, oy + 45); x.quadraticCurveTo(ox + 40, oy + 20, ox + 120, oy + 28); x.lineTo(ox + 180, oy + 45); x.quadraticCurveTo(ox + 290, oy + 52, ox + 300, oy + 85); }
    else { x.moveTo(ox + 20, oy + 40); x.quadraticCurveTo(ox + 30, oy, ox + 110, oy + 5); x.lineTo(ox + 170, oy + 40); x.quadraticCurveTo(ox + 290, oy + 50, ox + 300, oy + 80); }
    x.lineTo(ox + 300, oy + 100); x.lineTo(ox + 20, oy + 100); x.closePath();
  };
  const SHAPES = {
    tee, long, jacket: long,
    pants: (x) => poly(x, [[120, 50], [280, 50], [302, 462], [222, 462], [200, 175], [178, 462], [98, 462]]),
    shorts: (x) => poly(x, [[115, 130], [285, 130], [308, 340], [214, 340], [200, 225], [186, 340], [92, 340]]),
    skirt: (x) => poly(x, [[140, 100], [260, 100], [315, 410], [85, 410]]),
    dress: (x) => { x.beginPath(); x.moveTo(165, 50); x.quadraticCurveTo(200, 90, 235, 50);
      [[262, 58], [255, 190], [335, 465], [65, 465], [145, 190], [138, 58]].forEach((p) => x.lineTo(...p)); x.closePath(); },
    bag: (x) => rr(x, 100, 200, 200, 190, 24)
  };
  const shoeShape = (kind) => (x) => { x.beginPath(); shoe(x, 40, 160, kind); shoe(x, 60, 290, kind); };
  ['sneaker', 'boot', 'loafer', 'heel'].forEach((k) => (SHAPES[k] = shoeShape(k)));

  function draw(shape, color, color2) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#efebe3'; x.fillRect(0, 0, W, H);
    if (shape === 'bag') { x.strokeStyle = color; x.lineWidth = 12; x.beginPath(); x.arc(200, 205, 62, Math.PI, 0); x.stroke(); }
    x.save();
    x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 18; x.shadowOffsetY = 8;
    SHAPES[shape](x); x.fillStyle = color; x.fill();
    x.restore();
    x.save(); SHAPES[shape](x); x.clip();
    if (color2) { x.fillStyle = color2; for (let y = 60; y < H; y += 34) x.fillRect(0, y, W, 14); }
    if (['sneaker', 'boot', 'loafer'].includes(shape)) {
      x.fillStyle = shape === 'sneaker' ? '#fafafa' : '#2a211b';
      x.fillRect(0, 245, W, 15); x.fillRect(0, 375, W, 15);
    }
    x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 2;
    const line = (pts) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
    if (shape === 'jacket') { line([[200, 100], [200, 430]]); line([[170, 78], [200, 200], [230, 78]]); }
    if (shape === 'pants') { line([[121, 78], [279, 78]]); line([[200, 78], [200, 160]]); }
    if (shape === 'bag') line([[100, 250], [300, 250]]);
    x.restore();
    x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = 1.5; SHAPES[shape](x); x.stroke();
    return c.toDataURL('image/jpeg', 0.88);
  }

  // name, category, shape, colour, stripe colour, formality, warmth
  const ITEMS = [
    ['White tee', 'top', 'tee', '#f2f1ec', null, 2, 1],
    ['Breton stripe tee', 'top', 'tee', '#1f2a44', '#f2f1ec', 2, 1],
    ['Light blue oxford shirt', 'top', 'long', '#a9c4e0', null, 4, 2],
    ['Black merino sweater', 'top', 'long', '#202022', null, 3, 3],
    ['Rust knit', 'top', 'long', '#b5562f', null, 2, 3],
    ['Sage linen tee', 'top', 'tee', '#9bb59a', null, 2, 1],
    ['Mid-wash jeans', 'bottom', 'pants', '#3f5f8a', null, 2, 2],
    ['Black tailored trousers', 'bottom', 'pants', '#1d1d1f', null, 4, 2],
    ['Beige chinos', 'bottom', 'pants', '#d6c3a0', null, 3, 2],
    ['Grey sweat shorts', 'bottom', 'shorts', '#8e8e8e', null, 1, 1],
    ['Camel midi skirt', 'bottom', 'skirt', '#b88a5a', null, 3, 2],
    ['Little black dress', 'dress', 'dress', '#18181a', null, 5, 1],
    ['Burgundy wrap dress', 'dress', 'dress', '#6d1f2b', null, 4, 2],
    ['Camel wool coat', 'outer', 'jacket', '#b98b5e', null, 4, 3],
    ['Denim jacket', 'outer', 'jacket', '#5876a0', null, 2, 2],
    ['Navy blazer', 'outer', 'jacket', '#1f2a44', null, 4, 2],
    ['White sneakers', 'shoes', 'sneaker', '#f4f4f2', null, 2, 2],
    ['Black ankle boots', 'shoes', 'boot', '#1a1a1a', null, 3, 3],
    ['Tan loafers', 'shoes', 'loafer', '#a8743f', null, 4, 2],
    ['Black heels', 'shoes', 'heel', '#141414', null, 5, 1],
    ['Tan leather bag', 'acc', 'bag', '#a8743f', null, 3, 2],
    ['Black crossbody bag', 'acc', 'bag', '#1c1c1c', null, 4, 2]
  ];

  function build(uid) {
    const now = Date.now();
    return ITEMS.map(([name, category, shape, color, color2, formality, warmth], i) => ({
      id: uid(), name, category, color, color2: color2 || color, pattern: !!color2, formality, warmth,
      img: draw(shape, color, color2), createdAt: now - i, wornCount: 0, lastWorn: 0, demo: true
    }));
  }

  TF.demo = { build, draw };
})();
