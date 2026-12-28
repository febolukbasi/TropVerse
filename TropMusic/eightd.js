/* TropMusic — the 8D switch on the song player. The whole song is processed on this device and swapped
   into the player, so pause and seek follow the song's own time, and "off" is the untouched file. */
(() => {
  "use strict";
  const CYCLE = 8, DEPTH = 0.68, MAX_MIN = 12;
  const CEIL = Math.pow(10, -1.5 / 20);
  const pause = () => new Promise((r) => setTimeout(r));

  /* ---------- filters ---------- */
  function coefs(type, f, fs) { // Butterworth second order
    const w = 2 * Math.PI * Math.min(f, fs * 0.45) / fs, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al;
    const b = type === "lp" ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2];
    return [b[0] / a0, b[1] / a0, b[2] / a0, -2 * c / a0, (1 - al) / a0];
  }
  function biquad(x, [b0, b1, b2, a1, a2], back) {
    const n = x.length;
    let z1 = 0, z2 = 0;
    for (let k = 0; k < n; k++) {
      const i = back ? n - 1 - k : k, v = x[i], y = b0 * v + z1;
      z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y;
    }
    return x;
  }
  // run forwards and backwards: no phase shift, so filtered copies stay time-aligned (a Linkwitz-Riley response)
  const zero = (x, c) => biquad(biquad(x, c), c, true);

  /* ---------- loudness (ITU-R BS.1770 integrated, LUFS) ---------- */
  function lufs(L, R, fs) {
    let K = Math.tan(Math.PI * 1681.974450955533 / fs), Q = 0.7071752369554196;
    const Vh = Math.pow(10, 3.999843853973347 / 20), Vb = Math.pow(Vh, 0.4996667741545416);
    let a0 = 1 + K / Q + K * K;
    const shelf = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0];
    K = Math.tan(Math.PI * 38.13547087602444 / fs); Q = 0.5003270373238773; a0 = 1 + K / Q + K * K;
    const high = [1, -2, 1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0];
    const hop = Math.round(fs / 10), seg = new Float64Array(Math.floor(L.length / hop));
    for (const d of [L, R]) {
      const z = [0, 0, 0, 0];
      const run = (v, c, j) => { const y = c[0] * v + z[j]; z[j] = c[1] * v - c[3] * y + z[j + 1]; z[j + 1] = c[2] * v - c[4] * y; return y; };
      for (let s = 0; s < seg.length; s++) for (let i = s * hop; i < (s + 1) * hop; i++) { const y = run(run(d[i], shelf, 0), high, 2); seg[s] += (y * y) / hop; }
    }
    const blocks = [];
    for (let s = 0; s + 4 <= seg.length; s++) blocks.push((seg[s] + seg[s + 1] + seg[s + 2] + seg[s + 3]) / 4);
    const db = (p) => -0.691 + 10 * Math.log10(p);
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const loud = blocks.filter((p) => db(p) > -70);
    if (!loud.length) return null;
    const gate = db(mean(loud)) - 10;
    return db(mean(loud.filter((p) => db(p) > gate)));
  }

  /* ---------- limiter: 5 ms look-ahead attack, 80 ms release ---------- */
  function limit(L, R, fs) {
    const n = L.length, W = Math.max(1, Math.round(fs * 0.005)), rel = 1 - Math.exp(-1 / (fs * 0.08));
    const need = (i) => Math.min(1, CEIL / (Math.max(Math.abs(L[i]), Math.abs(R[i])) || 1e-9));
    const size = W + 2, qi = new Int32Array(size), qv = new Float64Array(size), avg = new Float64Array(W).fill(1);
    let head = 0, tail = 0, next = 0, env = 1, sum = W;
    for (let i = 0; i < n; i++) {
      for (; next < n && next <= i + W; next++) { // smallest gain needed within the next 5 ms
        const v = need(next);
        while (tail > head && qv[(tail - 1) % size] >= v) tail--;
        qi[tail % size] = next; qv[tail % size] = v; tail++;
      }
      while (qi[head % size] < i) head++;
      env = Math.min(qv[head % size], env + (1 - env) * rel);
      sum += env - avg[i % W]; avg[i % W] = env;
      const g = sum / W;
      L[i] = Math.max(-CEIL, Math.min(CEIL, L[i] * g)); R[i] = Math.max(-CEIL, Math.min(CEIL, R[i] * g));
    }
  }

  /* ---------- reverb impulse ---------- */
  function impulse(ctx) {
    const fs = ctx.sampleRate, ir = ctx.createBuffer(2, Math.round(fs * 2.2), fs);
    let seed = 8;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = Math.round(fs * 0.025); i < d.length; i++) d[i] = rnd() * Math.pow(10, -3 * (i / fs) / 2);
      biquad(d, coefs("hp", 300, fs)); biquad(d, coefs("lp", 7000, fs));
      let e = 0; for (let i = 0; i < d.length; i++) e += d[i] * d[i];
      const k = 1 / Math.sqrt(e); for (let i = 0; i < d.length; i++) d[i] *= k;
    }
    return ir;
  }

  /* ---------- the 8D render: returns two channels, same length as the song ---------- */
  async function render(buf) {
    const fs = buf.sampleRate, n = buf.length;
    const inL = buf.getChannelData(0), inR = buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0);
    const before = lufs(inL, inR, fs);
    const m = new Float32Array(n), side = new Float32Array(n);
    for (let i = 0; i < n; i++) { m[i] = (inL[i] + inR[i]) / 2; side[i] = (inL[i] - inR[i]) / 2; }
    // below 90 Hz stays in the centre; the two halves add back up to the original
    const bass = zero(m.slice(), coefs("lp", 90, fs));
    for (let i = 0; i < n; i++) m[i] -= bass[i];
    zero(side, coefs("hp", 150, fs));
    await pause();
    const pos = (i) => Math.sin(2 * Math.PI * (i / fs) / CYCLE);
    {
      const band = zero(zero(m.slice(), coefs("hp", 1800, fs)), coefs("lp", 5000, fs));
      for (let i = 0; i < n; i++) { const p = pos(i), front = 1 - p * p; m[i] = m[i] * (1 + 0.12 * front) + band[i] * 0.45 * front; }
    }
    await pause();
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Ctx(2, n, fs);
    const send = ctx.createBuffer(2, n, fs); // 0.5 × m + 0.5 × that ear's dry signal
    {
      const soft = zero(m.slice(), coefs("lp", 2500, fs));
      for (let ear = 0; ear < 2; ear++) {
        const out = send.getChannelData(ear), dir = ear ? 1 : -1;
        const ear_ = (i, far) => m[i] + (soft[i] - m[i]) * 0.4 * far;
        for (let i = 0; i < n; i++) {
          const p = pos(i), angle = (DEPTH * p + 1) * Math.PI / 4, gain = ear ? Math.sin(angle) : Math.cos(angle);
          const far = Math.max(0, -dir * p);
          const at = i - 0.00025 * (1 - dir * p) * fs, j = Math.floor(at), f = at - j;
          const delayed = (j >= 0 ? ear_(j, far) * (1 - f) : 0) + (j + 1 >= 0 ? ear_(Math.min(j + 1, i), far) * f : 0);
          const dry = 1.41 * gain * delayed - dir * 0.7 * gain * side[i];
          out[i] = 0.5 * m[i] + 0.5 * dry;
        }
        await pause();
      }
    }
    const src = ctx.createBufferSource(), verb = ctx.createConvolver();
    src.buffer = send; verb.normalize = false; verb.buffer = impulse(ctx);
    src.connect(verb).connect(ctx.destination); src.start();
    const wet = await ctx.startRendering();
    const out = [];
    for (let ear = 0; ear < 2; ear++) {
      const w = wet.getChannelData(ear), s = send.getChannelData(ear);
      for (let i = 0; i < n; i++) w[i] = 2 * s[i] - m[i] + 0.12 * w[i] + bass[i];
      out.push(w);
    }
    await pause();
    const after = lufs(out[0], out[1], fs);
    if (before != null && after != null) { const g = Math.pow(10, (before - after) / 20); for (const d of out) for (let i = 0; i < n; i++) d[i] *= g; }
    limit(out[0], out[1], fs);
    return out;
  }

  function wav([L, R], fs) {
    const n = L.length, v = new DataView(new ArrayBuffer(44 + n * 4));
    const text = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    text(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, fs, true); v.setUint32(28, fs * 4, true);
    v.setUint16(32, 4, true); v.setUint16(34, 16, true); text(36, "data"); v.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.round(L[i] * 32767), true); v.setInt16(46 + i * 4, Math.round(R[i] * 32767), true); }
    return new Blob([v], { type: "audio/wav" });
  }

  /* ---------- the switch under the player ---------- */
  let made = null; // the last 8D file, freed when another song is opened
  function attach(audio, buf) {
    if (made) { URL.revokeObjectURL(made); made = null; }
    const row = document.createElement("div");
    row.className = "ctl"; row.style.marginTop = "8px";
    row.innerHTML = `<label class="tv-check"><input type="checkbox" id="a8d"> 8D audio</label><span class="tv-small">🎧 Best with headphones</span><span class="tv-small" id="a8dNote" role="status"></span>`;
    audio.after(row);
    const box = row.querySelector("input"), note = row.querySelector("#a8dNote"), original = audio.src;
    let mine = null, busy = false;
    function swap(url) {
      if (audio.getAttribute("src") === url) return;
      const t = audio.currentTime, playing = !audio.paused && !audio.ended;
      audio.src = url;
      audio.addEventListener("loadedmetadata", () => { audio.currentTime = t; if (playing) audio.play().catch(() => {}); }, { once: true });
    }
    box.addEventListener("change", async () => {
      if (!box.checked) return swap(original);
      if (mine) return swap(mine);
      if (busy) return;
      if (buf.duration > MAX_MIN * 60) { box.checked = false; note.textContent = `This song is too long for 8D (limit ${MAX_MIN} minutes).`; return; }
      busy = true; note.textContent = "Making the 8D version…";
      try {
        await new Promise((r) => setTimeout(r, 30));
        const blob = wav(await render(buf), buf.sampleRate);
        if (!row.isConnected) return; // another song was opened meanwhile
        mine = made = URL.createObjectURL(blob);
        note.textContent = "";
        if (box.checked) swap(mine);
      } catch (e) {
        box.checked = false; note.textContent = "Couldn't make the 8D version of this song.";
      } finally { busy = false; }
    });
  }

  window.Trop8D = { attach, render, lufs };
})();
