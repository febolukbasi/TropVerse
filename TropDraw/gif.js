/* A small animated GIF writer. TropGif.encode({ w, h, frames, delay, loop })
   frames: arrays of w*h numbers, -1 = see-through, otherwise 0xRRGGBB. delay is in hundredths of a second. Returns a Uint8Array. */
(() => {
  "use strict";
  function lzw(px, bits, out) {
    const clear = 1 << bits, end = clear + 1;
    let size = bits + 1, next = end + 1, dict = new Map(), acc = 0, n = 0, block = [];
    const byte = (b) => { block.push(b); if (block.length === 255) { out.push(255, ...block); block = []; } };
    const emit = (code) => { acc |= code << n; n += size; while (n >= 8) { byte(acc & 255); acc >>>= 8; n -= 8; } };
    out.push(bits); emit(clear);
    let cur = px[0];
    for (let i = 1; i < px.length; i++) {
      const key = (cur << 8) | px[i], hit = dict.get(key);
      if (hit !== undefined) { cur = hit; continue; }
      emit(cur);
      if (next < 4096) { dict.set(key, next); if (next === 1 << size && size < 12) size++; next++; }
      else { emit(clear); dict = new Map(); size = bits + 1; next = end + 1; }
      cur = px[i];
    }
    emit(cur); emit(end); if (n > 0) byte(acc & 255);
    if (block.length) out.push(block.length, ...block);
    out.push(0);
  }
  function encode({ w, h, frames, delay = 10, loop = true }) {
    const count = new Map(); let clear = false;
    frames.forEach((f) => f.forEach((c) => { if (c < 0) clear = true; else count.set(c, (count.get(c) || 0) + 1); }));
    // a GIF holds 256 colours: keep the most used ones, the rest go to the nearest
    const cols = [...count.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]), max = clear ? 255 : 256, keep = cols.slice(0, max), idx = new Map(keep.map((c, i) => [c, i]));
    cols.slice(max).forEach((c) => { let best = 0, bd = Infinity; keep.forEach((k, i) => { const d = ((c >> 16) - (k >> 16)) ** 2 + (((c >> 8) & 255) - ((k >> 8) & 255)) ** 2 + ((c & 255) - (k & 255)) ** 2; if (d < bd) { bd = d; best = i; } }); idx.set(c, best); });
    const T = keep.length, total = T + (clear ? 1 : 0); let bits = 1; while (1 << bits < total) bits++;
    const out = [...("GIF89a")].map((c) => c.charCodeAt(0)), w16 = (v) => out.push(v & 255, (v >> 8) & 255);
    w16(w); w16(h); out.push(0xf0 | (bits - 1), 0, 0);
    for (let i = 0; i < 1 << bits; i++) { const c = i < T ? keep[i] : 0; out.push((c >> 16) & 255, (c >> 8) & 255, c & 255); }
    if (loop && frames.length > 1) out.push(0x21, 0xff, 11, ...[..."NETSCAPE2.0"].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0);
    frames.forEach((f) => {
      out.push(0x21, 0xf9, 4, ((clear ? 2 : 1) << 2) | (clear ? 1 : 0)); w16(delay); out.push(clear ? T : 0, 0);
      out.push(0x2c); w16(0); w16(0); w16(w); w16(h); out.push(0);
      lzw(Uint8Array.from(f, (c) => (c < 0 ? T : idx.get(c))), Math.max(2, bits), out);
    });
    out.push(0x3b);
    return new Uint8Array(out);
  }
  window.TropGif = { encode };
})();
