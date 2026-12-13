/* FileTrop — in-browser file converter.
 * Images are converted with the canvas API. Audio and video use ffmpeg.wasm
 * (vendored in /lib), which is only loaded the first time it is needed. */
(function () {
  'use strict';

  /* ---------- Formats ---------- */

  var KIND_BY_EXT = {};
  [
    ['image', 'jpg jpeg jfif pjpeg png apng webp gif bmp dib svg ico cur avif tif tiff tga'],
    ['audio', 'mp3 wav wave ogg oga flac aac m4a m4b opus wma aiff aif aifc amr ac3 mka weba caf'],
    ['video', 'mp4 mov qt webm mkv avi flv wmv asf m4v 3gp 3g2 mpeg mpg ts mts m2ts ogv vob f4v']
  ].forEach(function (row) {
    row[1].split(' ').forEach(function (ext) { KIND_BY_EXT[ext] = row[0]; });
  });

  var ALIASES = { jpeg: 'jpg', jfif: 'jpg', pjpeg: 'jpg', tif: 'tiff', aif: 'aiff', aifc: 'aiff', wave: 'wav', oga: 'ogg', mpg: 'mpeg', qt: 'mov', m4b: 'm4a', dib: 'bmp' };

  var IMAGE_OUT = ['png', 'jpg', 'webp', 'bmp', 'ico', 'gif'];
  var AUDIO_OUT = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a', 'opus', 'aiff'];
  var VIDEO_OUT = ['mp4', 'webm', 'mov', 'mkv', 'avi', 'gif'];
  var VIDEO_AUDIO_OUT = ['mp3', 'wav', 'm4a', 'ogg', 'flac'];
  var CANVAS_OUT = { png: 1, jpg: 1, webp: 1, bmp: 1, ico: 1 };

  var DEFAULT_TARGET = { image: 'png', audio: 'mp3', video: 'mp4' };

  var MIME = {
    png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', bmp: 'image/bmp', ico: 'image/x-icon', gif: 'image/gif',
    mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', flac: 'audio/flac', aac: 'audio/aac', m4a: 'audio/mp4',
    opus: 'audio/ogg', aiff: 'audio/aiff',
    mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mkv: 'video/x-matroska', avi: 'video/x-msvideo'
  };

  function normExt(ext) { return ALIASES[ext] || ext; }

  function extOf(name) {
    var i = name.lastIndexOf('.');
    return i > 0 ? name.slice(i + 1).toLowerCase() : '';
  }

  function baseOf(name) {
    var i = name.lastIndexOf('.');
    return i > 0 ? name.slice(0, i) : name;
  }

  function kindOf(file) {
    var ext = extOf(file.name);
    if (KIND_BY_EXT[ext]) return KIND_BY_EXT[ext];
    var t = (file.type || '').split('/')[0];
    return t === 'image' || t === 'audio' || t === 'video' ? t : null;
  }

  function targetsFor(job) {
    var groups;
    if (job.kind === 'image') {
      groups = [['Image', IMAGE_OUT]];
      if (job.ext === 'gif') groups.push(['Video', ['mp4', 'webm']]);
    } else if (job.kind === 'audio') {
      groups = [['Audio', AUDIO_OUT]];
    } else {
      groups = [['Video', VIDEO_OUT], ['Audio only', VIDEO_AUDIO_OUT]];
    }
    return groups
      .map(function (g) { return [g[0], g[1].filter(function (f) { return f !== job.ext; })]; })
      .filter(function (g) { return g[1].length; });
  }

  function flatTargets(job) {
    return targetsFor(job).reduce(function (all, g) { return all.concat(g[1]); }, []);
  }

  /* ---------- DOM ---------- */

  var $ = function (id) { return document.getElementById(id); };
  var drop = $('drop');
  var input = $('fileInput');
  var panel = $('panel');
  var list = $('fileList');
  var tpl = $('fileTemplate');
  var bulk = $('bulkFormat');
  var convertBtn = $('convertBtn');
  var zipBtn = $('zipBtn');
  var clearBtn = $('clearBtn');
  var quality = $('quality');
  var scale = $('scale');
  var bitrate = $('bitrate');
  var videoQuality = $('videoQuality');
  var toastEl = $('toast');

  var isFileProtocol = location.protocol === 'file:';
  if (isFileProtocol) $('fileNotice').hidden = false;

  quality.addEventListener('input', function () { $('qualityOut').textContent = quality.value; });
  scale.addEventListener('input', function () { $('scaleOut').textContent = scale.value; });

  var toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3800);
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    var units = ['KB', 'MB', 'GB'];
    var v = bytes / 1024;
    var i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return (v >= 100 ? Math.round(v) : v.toFixed(1)) + ' ' + units[i];
  }

  /* ---------- Jobs ---------- */

  var jobs = [];
  var nextId = 1;
  var running = false;

  function addFiles(fileList) {
    var skipped = [];
    Array.prototype.forEach.call(fileList, function (file) {
      var kind = kindOf(file);
      if (!kind) { skipped.push(file.name); return; }
      var ext = normExt(extOf(file.name));
      var job = {
        id: nextId++,
        file: file,
        kind: kind,
        ext: ext,
        target: '',
        status: 'ready',
        progress: 0,
        message: '',
        blob: null,
        url: '',
        outName: '',
        el: null
      };
      var targets = flatTargets(job);
      if (!targets.length) { skipped.push(file.name); return; }
      job.target = targets.indexOf(DEFAULT_TARGET[kind]) !== -1 ? DEFAULT_TARGET[kind] : targets[0];
      job.el = buildRow(job);
      jobs.push(job);
      list.appendChild(job.el);
      render(job);
    });
    if (skipped.length) {
      toast(skipped.length === 1 ? '"' + skipped[0] + '" is not a supported file type.' : skipped.length + ' files are not a supported type.');
    }
    refresh();
  }

  function buildRow(job) {
    var el = tpl.content.firstElementChild.cloneNode(true);
    el.querySelector('.badge').textContent = extOf(job.file.name) || job.kind;
    el.querySelector('.name').textContent = job.file.name;
    el.querySelector('.name').title = job.file.name;
    el.querySelector('.size').textContent = formatSize(job.file.size);

    var select = el.querySelector('.target');
    targetsFor(job).forEach(function (g) {
      var group = document.createElement('optgroup');
      group.label = g[0];
      g[1].forEach(function (f) {
        var opt = document.createElement('option');
        opt.value = f;
        opt.textContent = f.toUpperCase();
        group.appendChild(opt);
      });
      select.appendChild(group);
    });
    select.value = job.target;
    select.addEventListener('change', function () { setTarget(job, select.value); refresh(); });

    el.querySelector('.remove').addEventListener('click', function () { removeJob(job); });
    el.querySelector('.cancel').addEventListener('click', function () { cancelJob(job); });
    return el;
  }

  function setTarget(job, target) {
    if (job.target === target || job.status === 'working') return;
    job.target = target;
    job.el.querySelector('.target').value = target;
    resetResult(job);
    job.status = 'ready';
    render(job);
  }

  function resetResult(job) {
    if (job.url) URL.revokeObjectURL(job.url);
    job.blob = null;
    job.url = '';
    job.outName = '';
    job.message = '';
    job.progress = 0;
  }

  function removeJob(job) {
    if (job.status === 'working') cancelJob(job);
    resetResult(job);
    job.status = 'removed';
    if (job.el && job.el.parentNode) job.el.parentNode.removeChild(job.el);
    jobs = jobs.filter(function (j) { return j !== job; });
    refresh();
  }

  function render(job) {
    var el = job.el;
    var status = el.querySelector('.status');
    var bar = el.querySelector('.bar span');
    var dl = el.querySelector('.dl');
    var cancel = el.querySelector('.cancel');
    var select = el.querySelector('.target');

    el.classList.toggle('working', job.status === 'working');
    el.classList.toggle('indeterminate', job.status === 'working' && job.progress < 0);
    el.classList.toggle('done', job.status === 'done');
    el.classList.toggle('error', job.status === 'error');

    var text = '';
    if (job.status === 'queued') text = 'Waiting…';
    else if (job.status === 'working') text = job.message || 'Converting…';
    else if (job.status === 'done') text = 'Done · ' + formatSize(job.blob.size);
    else if (job.status === 'error') text = job.message || 'Failed';
    else if (job.status === 'canceled') text = 'Canceled';
    status.textContent = text;
    status.title = job.status === 'error' ? text : '';

    bar.style.width = job.progress > 0 ? Math.round(job.progress * 100) + '%' : '0';
    select.disabled = job.status === 'working' || job.status === 'queued';
    cancel.hidden = !(job.status === 'working' && job.cancelable);

    if (job.status === 'done') {
      dl.hidden = false;
      dl.href = job.url;
      dl.download = job.outName;
    } else {
      dl.hidden = true;
      dl.removeAttribute('href');
    }
  }

  function refresh() {
    panel.hidden = jobs.length === 0;

    var pending = jobs.some(function (j) { return j.status !== 'done'; });
    convertBtn.disabled = running || !pending;
    convertBtn.textContent = running ? 'Converting…' : 'Convert';
    clearBtn.disabled = running;
    zipBtn.disabled = jobs.filter(function (j) { return j.status === 'done'; }).length < 1;

    // "Convert all to" lists every format at least one file can become.
    var seen = {};
    var all = [];
    jobs.forEach(function (j) {
      flatTargets(j).forEach(function (f) { if (!seen[f]) { seen[f] = 1; all.push(f); } });
    });
    var order = IMAGE_OUT.concat(VIDEO_OUT, AUDIO_OUT, ['mp4', 'webm']);
    all.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    var current = bulk.value;
    bulk.textContent = '';
    var none = document.createElement('option');
    none.value = '';
    none.textContent = '—';
    bulk.appendChild(none);
    all.forEach(function (f) {
      var opt = document.createElement('option');
      opt.value = f;
      opt.textContent = f.toUpperCase();
      bulk.appendChild(opt);
    });
    bulk.value = seen[current] ? current : '';
    bulk.disabled = running;
  }

  bulk.addEventListener('change', function () {
    var target = bulk.value;
    if (!target) return;
    var applied = 0;
    jobs.forEach(function (j) {
      if (flatTargets(j).indexOf(target) !== -1) {
        if (j.target !== target) setTarget(j, target);
        applied++;
      }
    });
    if (applied < jobs.length) toast((jobs.length - applied) + ' file(s) can’t be converted to ' + target.toUpperCase() + ' and were left unchanged.');
    refresh();
  });

  /* ---------- Input ---------- */

  drop.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
  });

  input.addEventListener('change', function () {
    if (input.files && input.files.length) addFiles(input.files);
    input.value = '';
  });

  var dragDepth = 0;
  window.addEventListener('dragenter', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth++;
    drop.classList.add('over');
  });
  window.addEventListener('dragover', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });
  window.addEventListener('dragleave', function (e) {
    if (!hasFiles(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) drop.classList.remove('over');
  });
  window.addEventListener('drop', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth = 0;
    drop.classList.remove('over');
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });

  function hasFiles(e) {
    var types = e.dataTransfer && e.dataTransfer.types;
    return !!types && Array.prototype.indexOf.call(types, 'Files') !== -1;
  }

  // Paste images straight from the clipboard.
  window.addEventListener('paste', function (e) {
    var files = e.clipboardData && e.clipboardData.files;
    if (files && files.length) addFiles(files);
  });

  clearBtn.addEventListener('click', function () {
    jobs.slice().forEach(removeJob);
  });

  window.addEventListener('beforeunload', function (e) {
    if (running) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ---------- Conversion queue ---------- */

  convertBtn.addEventListener('click', function () {
    jobs.forEach(function (j) {
      if (j.status !== 'done' && j.status !== 'working') {
        resetResult(j);
        j.status = 'queued';
        render(j);
      }
    });
    runQueue();
  });

  function runQueue() {
    if (running) return;
    running = true;
    refresh();
    (function next() {
      var job = null;
      for (var i = 0; i < jobs.length; i++) if (jobs[i].status === 'queued') { job = jobs[i]; break; }
      if (!job) {
        running = false;
        refresh();
        var done = jobs.filter(function (j) { return j.status === 'done'; }).length;
        var failed = jobs.filter(function (j) { return j.status === 'error'; }).length;
        if (failed) toast(failed + ' file(s) could not be converted. Hover the error for details.');
        else if (done) toast('All done.');
        return;
      }
      convertJob(job).then(next, next);
    })();
  }

  function convertJob(job) {
    job.status = 'working';
    job.progress = -1;
    job.message = 'Converting…';
    job.canceled = false;
    job.cancelable = false;
    render(job);
    refresh();

    return convert(job).then(function (blob) {
      if (job.status !== 'working') return;
      if (!blob || !blob.size) throw new Error('The converted file was empty.');
      job.blob = blob;
      job.url = URL.createObjectURL(blob);
      job.outName = baseOf(job.file.name) + '.' + job.target;
      job.status = 'done';
      job.progress = 1;
      render(job);
    }).catch(function (err) {
      if (job.status === 'removed') return;
      if (job.canceled) {
        job.status = 'canceled';
      } else {
        job.status = 'error';
        job.message = 'Failed: ' + friendlyError(err, job);
        if (window.console) console.warn('[FileTrop]', job.file.name, err);
      }
      job.progress = 0;
      render(job);
    }).then(function () { job.cancelable = false; refresh(); });
  }

  function friendlyError(err, job) {
    var msg = (err && err.message) || String(err || 'Unknown error');
    if (/out of memory|Array buffer allocation|allocation failed/i.test(msg) || (job && job.file.size > 1.5e9)) {
      return 'The file is too large to convert in the browser.';
    }
    if (/RuntimeError|memory access|unreachable|Aborted|called after terminate|terminated/i.test(msg)) {
      return 'The converter crashed on this file. Try another output format.';
    }
    return msg;
  }

  function setProgress(job, p, message) {
    if (job.status !== 'working') return;
    job.progress = p;
    if (message) job.message = message;
    render(job);
  }

  function convert(job) {
    var t = job.target;
    if (job.kind === 'image' && CANVAS_OUT[t]) return convertImage(job);
    if (job.kind === 'image' && t === 'gif') return imageToGif(job);
    return convertMedia(job);
  }

  /* ---------- Images (canvas) ---------- */

  function loadImage(blob) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth;
        var h = img.naturalHeight;
        if (!w || !h) { w = 1024; h = 1024; } // SVGs without a size
        resolve({ img: img, w: w, h: h, url: url });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Your browser can’t read this image.'));
      };
      img.src = url;
    });
  }

  // Load an image with the browser; if it can't (e.g. TIFF in Chrome), let FFmpeg turn it into a PNG first.
  function decodeImage(job) {
    return loadImage(job.file).catch(function () {
      setProgress(job, -1, 'Reading image…');
      return ffmpegRun(job, function () { return [['-frames:v', '1', '-c:v', 'png', '-update', '1']]; }, 'png', { quiet: true })
        .then(function (blob) { return loadImage(blob); });
    });
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function fitSize(w, h, factor, maxArea) {
    var tw = w * factor;
    var th = h * factor;
    if (tw * th > maxArea) {
      var k = Math.sqrt(maxArea / (tw * th));
      tw *= k;
      th *= k;
    }
    return [Math.max(1, Math.round(tw)), Math.max(1, Math.round(th))];
  }

  function drawImage(src, opaque, maxArea) {
    var size = fitSize(src.w, src.h, Number(scale.value) / 100, maxArea);
    var canvas = makeCanvas(size[0], size[1]);
    var ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not create a drawing canvas.');
    if (opaque) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src.img, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function canvasToBlob(canvas, mime, q) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) return reject(new Error('The image is too large for your browser.'));
        if (blob.type !== mime) return reject(new Error('Your browser can’t create ' + mime.split('/')[1].toUpperCase() + ' images.'));
        resolve(blob);
      }, mime, q);
    });
  }

  function encodeCanvas(canvas, target) {
    var q = Number(quality.value) / 100;
    if (target === 'png') return canvasToBlob(canvas, 'image/png');
    if (target === 'jpg') return canvasToBlob(canvas, 'image/jpeg', q);
    if (target === 'webp') return canvasToBlob(canvas, 'image/webp', q);
    if (target === 'bmp') return Promise.resolve(encodeBMP(canvas));
    if (target === 'ico') return encodeICO(canvas);
    return Promise.reject(new Error('Unsupported format.'));
  }

  function convertImage(job) {
    var target = job.target;
    var opaque = target === 'jpg' || target === 'bmp';
    return decodeImage(job).then(function (src) {
      setProgress(job, 0.5, 'Converting…');
      // Try at full size first; if the browser refuses a canvas that big, retry at a size every browser accepts.
      var attempt = function (maxArea) {
        return Promise.resolve().then(function () {
          return encodeCanvas(drawImage(src, opaque, maxArea), target);
        });
      };
      return attempt(120e6)
        .catch(function (err) {
          if (/can’t create/.test(err.message)) throw err;
          return attempt(16e6);
        })
        .then(function (blob) { URL.revokeObjectURL(src.url); return blob; },
              function (err) { URL.revokeObjectURL(src.url); throw err; });
    });
  }

  function imageToGif(job) {
    return decodeImage(job).then(function (src) {
      var canvas;
      try { canvas = drawImage(src, false, 16e6); } finally { URL.revokeObjectURL(src.url); }
      return canvasToBlob(canvas, 'image/png');
    }).then(function (png) {
      return ffmpegRun(job, function () {
        return [['-filter_complex', 'split[a][b];[a]palettegen=reserve_transparent=1[p];[b][p]paletteuse=alpha_threshold=128', '-frames:v', '1']];
      }, 'gif', { input: png, inputExt: 'png' });
    });
  }

  function encodeBMP(canvas) {
    var w = canvas.width;
    var h = canvas.height;
    var px = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    var rowSize = Math.ceil((w * 3) / 4) * 4;
    var dataSize = rowSize * h;
    var buf = new ArrayBuffer(54 + dataSize);
    var v = new DataView(buf);
    v.setUint8(0, 0x42); v.setUint8(1, 0x4d);         // "BM"
    v.setUint32(2, 54 + dataSize, true);              // file size
    v.setUint32(10, 54, true);                        // pixel data offset
    v.setUint32(14, 40, true);                        // header size
    v.setInt32(18, w, true);
    v.setInt32(22, h, true);                          // positive = bottom-up
    v.setUint16(26, 1, true);                         // planes
    v.setUint16(28, 24, true);                        // bits per pixel
    v.setUint32(34, dataSize, true);
    v.setInt32(38, 2835, true);                       // 72 DPI
    v.setInt32(42, 2835, true);
    var out = new Uint8Array(buf);
    for (var y = 0; y < h; y++) {
      var row = 54 + (h - 1 - y) * rowSize;
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        var o = row + x * 3;
        out[o] = px[i + 2];
        out[o + 1] = px[i + 1];
        out[o + 2] = px[i];
      }
    }
    return new Blob([buf], { type: 'image/bmp' });
  }

  // Multi-size icon (16–256 px), each size stored as PNG inside the ICO container.
  function encodeICO(canvas) {
    var largest = Math.max(canvas.width, canvas.height);
    var sizes = [16, 24, 32, 48, 64, 128, 256].filter(function (s) { return s <= Math.max(largest, 16); });
    return Promise.all(sizes.map(function (s) {
      var c = makeCanvas(s, s);
      var ctx = c.getContext('2d');
      var k = s / largest;
      var w = Math.max(1, Math.round(canvas.width * k));
      var h = Math.max(1, Math.round(canvas.height * k));
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, Math.floor((s - w) / 2), Math.floor((s - h) / 2), w, h);
      return canvasToBlob(c, 'image/png').then(function (b) { return b.arrayBuffer(); });
    })).then(function (pngs) {
      var header = new DataView(new ArrayBuffer(6 + 16 * pngs.length));
      header.setUint16(2, 1, true);
      header.setUint16(4, pngs.length, true);
      var offset = 6 + 16 * pngs.length;
      pngs.forEach(function (png, i) {
        var s = sizes[i];
        var e = 6 + 16 * i;
        header.setUint8(e, s >= 256 ? 0 : s);
        header.setUint8(e + 1, s >= 256 ? 0 : s);
        header.setUint16(e + 4, 1, true);
        header.setUint16(e + 6, 32, true);
        header.setUint32(e + 8, png.byteLength, true);
        header.setUint32(e + 12, offset, true);
        offset += png.byteLength;
      });
      return new Blob([header.buffer].concat(pngs), { type: 'image/x-icon' });
    });
  }

  /* ---------- FFmpeg engine ---------- */

  // The engine is stored in two parts so every file stays under GitHub's 25 MB web-upload limit.
  var WASM_PARTS = ['ffmpeg-core.wasm.part0', 'ffmpeg-core.wasm.part1'];
  var WASM_BYTES = 32232419;

  var ff = null;
  var ffLoading = null;
  var wasmBlobURL = '';
  var activeJob = null;
  var logLines = [];

  function loadFFmpeg(job) {
    if (ff) return Promise.resolve(ff);
    if (ffLoading) return ffLoading;
    if (isFileProtocol) {
      return Promise.reject(new Error('Audio and video need FileTrop to be served over http (see the note at the top).'));
    }
    var base = new URL('lib/ffmpeg-core/', location.href).href;
    ffLoading = import('./lib/ffmpeg/index.js')
      .then(function (mod) {
        if (wasmBlobURL) return mod;
        var loaded = 0;
        var parts = [];
        return WASM_PARTS.reduce(function (p, name) {
          return p.then(function () {
            return fetchWithProgress(base + name, function (bytes) {
              var f = Math.min(0.99, (loaded + bytes) / WASM_BYTES);
              setProgress(job, f, 'Loading engine ' + Math.round(f * 100) + '% (one time)');
            }).then(function (blob) {
              loaded += blob.size;
              parts.push(blob);
            });
          });
        }, Promise.resolve()).then(function () {
          wasmBlobURL = URL.createObjectURL(new Blob(parts, { type: 'application/wasm' }));
          return mod;
        });
      })
      .then(function (mod) {
        setProgress(job, -1, 'Starting engine…');
        var inst = new mod.FFmpeg();
        inst.on('log', function (e) {
          logLines.push(e.message);
          if (logLines.length > 400) logLines.shift();
        });
        inst.on('progress', function (e) {
          if (!activeJob || activeJob.quiet) return;
          var p = Number(e.progress);
          if (isFinite(p) && p > 0 && p <= 1) setProgress(activeJob.job, p, 'Converting ' + Math.round(p * 100) + '%');
        });
        return inst.load({ coreURL: base + 'ffmpeg-core.js', wasmURL: wasmBlobURL }).then(function () {
          ff = inst;
          ffLoading = null;
          return inst;
        });
      })
      .catch(function (err) {
        ffLoading = null;
        var msg = (err && err.message) || String(err);
        if (/import|module|fetch|Failed to load/i.test(msg)) msg = 'Could not load the conversion engine. Check your connection and try again.';
        throw new Error(msg);
      });
    return ffLoading;
  }

  function fetchWithProgress(url, onProgress) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('Could not load the conversion engine (HTTP ' + res.status + ').');
      if (!res.body || !res.body.getReader) return res.blob();
      var reader = res.body.getReader();
      var chunks = [];
      var received = 0;
      return (function pump() {
        return reader.read().then(function (r) {
          if (r.done) return new Blob(chunks);
          chunks.push(r.value);
          received += r.value.length;
          onProgress(received);
          return pump();
        });
      })();
    });
  }

  function cancelJob(job) {
    if (job.status !== 'working' || !job.cancelable) return;
    job.canceled = true;
    if (ff) {
      try { ff.terminate(); } catch (e) { /* already gone */ }
    }
    ff = null;
    ffLoading = null;
  }

  function lastError() {
    var skip = /^\s*(Conversion failed!?|Aborted\(\)|Exiting normally.*)\s*$/i;
    for (var i = logLines.length - 1; i >= 0; i--) {
      var line = logLines[i];
      if (/error|invalid|not supported|could not|unable|no such|unknown|failed/i.test(line) && !skip.test(line)) {
        return line.replace(/^\[[^\]]+\]\s*/, '').trim().slice(0, 160);
      }
    }
    return '';
  }

  // Reads codec info from FFmpeg's log for the current input.
  function probe(inst, inName) {
    logLines = [];
    return guard(inst, inst.exec(['-hide_banner', '-i', inName])).then(function () {
      var text = logLines.join('\n');
      var v = /Stream #[^\n]*?Video: (\w+)/.exec(text);
      var a = /Stream #[^\n]*?Audio: (\w+)[^,\n]*(?:\([^)\n]*\))?, (\d+) Hz, ([^,\n]+)/.exec(text);
      var aSimple = /Stream #[^\n]*?Audio: (\w+)/.exec(text);
      return {
        video: v ? v[1] : '',
        audio: a ? a[1] : (aSimple ? aSimple[1] : ''),
        channels: a ? a[3].trim() : ''
      };
    });
  }

  /* Runs FFmpeg on the job's file (or opts.input).
   * buildAttempts(info) returns a list of argument lists; each is tried in order until one works. */
  function ffmpegRun(job, buildAttempts, outExt, opts) {
    opts = opts || {};
    var source = opts.input || job.file;
    var inExt = (opts.inputExt || extOf(job.file.name) || 'bin').replace(/[^a-z0-9]/g, '');
    var inName = 'in_' + job.id + '.' + inExt;
    var outName = 'out_' + job.id + '.' + outExt;
    var inst;

    return loadFFmpeg(job)
      .then(function (i) {
        inst = i;
        if (job.status !== 'working') throw new Error('Canceled');
        job.cancelable = true;
        setProgress(job, -1, opts.quiet ? job.message : 'Preparing…');
        return source.arrayBuffer();
      })
      .then(function (buf) { return inst.writeFile(inName, new Uint8Array(buf)); })
      .then(function () { return probe(inst, inName); })
      .then(function (info) {
        var attempts = buildAttempts(info);
        activeJob = { job: job, quiet: !!opts.quiet };
        if (!opts.quiet) setProgress(job, -1, 'Converting…');
        var i = 0;
        var tryNext = function () {
          if (i >= attempts.length) {
            throw new Error(lastError() || 'This file could not be converted.');
          }
          var args = ['-hide_banner', '-y', '-i', inName].concat(attempts[i++], [outName]);
          logLines = [];
          return guard(inst, inst.exec(args)).then(function (code) {
            if (code !== 0) return removeQuiet(inst, outName).then(tryNext);
            return inst.readFile(outName).then(function (data) {
              if (!data || !data.length) return removeQuiet(inst, outName).then(tryNext);
              return new Blob([data], { type: MIME[outExt] || 'application/octet-stream' });
            });
          });
        };
        return tryNext();
      })
      .then(function (blob) {
        activeJob = null;
        return cleanup(inst, inName, outName).then(function () { return blob; });
      }, function (err) {
        activeJob = null;
        var p = inst && ff === inst ? cleanup(inst, inName, outName) : Promise.resolve();
        return p.then(function () { throw err; });
      });
  }

  // If FFmpeg crashes, its instance can't be reused: throw it away so the next file gets a fresh one.
  function guard(inst, promise) {
    return promise.catch(function (err) {
      if (ff === inst) {
        try { inst.terminate(); } catch (e) { /* already gone */ }
        ff = null;
        ffLoading = null;
      }
      throw err;
    });
  }

  function removeQuiet(inst, name) {
    return inst.deleteFile(name).catch(function () {});
  }

  function cleanup(inst, inName, outName) {
    return Promise.all([removeQuiet(inst, inName), removeQuiet(inst, outName)]);
  }

  /* ---------- Audio & video recipes ---------- */

  function kbps() { return Number(bitrate.value); }

  function audioArgs(target, info) {
    var b = kbps() + 'k';
    var stereo = info.channels && !/^(mono|stereo|1 channels|2 channels)/.test(info.channels) ? ['-ac', '2'] : [];
    switch (target) {
      case 'mp3': return ['-c:a', 'libmp3lame', '-b:a', b].concat(stereo);
      case 'wav': return ['-c:a', 'pcm_s16le'];
      case 'ogg': return ['-c:a', 'libvorbis', '-b:a', b];
      case 'flac': return ['-c:a', 'flac'];
      case 'aac': return ['-c:a', 'aac', '-b:a', b, '-f', 'adts'];
      case 'm4a': return ['-c:a', 'aac', '-b:a', b];
      // FFmpeg's own Opus encoder; libopus is unstable in the WebAssembly build.
      case 'opus': return ['-c:a', 'opus', '-strict', '-2', '-b:a', Math.min(kbps(), 256) + 'k', '-ar', '48000'].concat(stereo);
      case 'aiff': return ['-c:a', 'pcm_s16be'];
    }
    return [];
  }

  // Codec that FFmpeg reports when a file already holds audio in the target format (so we can copy it).
  var AUDIO_CODEC_FOR = { mp3: 'mp3', m4a: 'aac', aac: 'aac', ogg: 'vorbis', opus: 'opus', flac: 'flac' };

  function audioAttempts(target, info) {
    var base = ['-vn', '-sn', '-map_metadata', '0'];
    var list = [];
    if (AUDIO_CODEC_FOR[target] && AUDIO_CODEC_FOR[target] === info.audio) {
      list.push(base.concat(['-c:a', 'copy'], target === 'aac' ? ['-f', 'adts'] : []));
    }
    list.push(base.concat(audioArgs(target, info)));
    return list;
  }

  var EVEN = 'scale=trunc(iw/2)*2:trunc(ih/2)*2';

  function x264Args() {
    var crf = { high: '20', medium: '24', low: '30' }[videoQuality.value] || '24';
    return ['-c:v', 'libx264', '-preset', 'superfast', '-crf', crf, '-pix_fmt', 'yuv420p', '-vf', EVEN];
  }

  function aacArgs() { return ['-c:a', 'aac', '-b:a', kbps() + 'k']; }

  function videoAttempts(target, info) {
    var q = videoQuality.value;
    var map = ['-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '0'];
    var copyAudio = info.audio === 'aac' || info.audio === 'mp3';
    var list = [];

    if (target === 'gif') {
      var g = { high: [15, 640], medium: [12, 480], low: [10, 360] }[q] || [12, 480];
      return [['-map', '0:v:0', '-vf', 'fps=' + g[0] + ",scale='min(" + g[1] + ",iw)':-2:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse", '-loop', '0']];
    }

    if (target === 'mp4' || target === 'mov') {
      var fast = target === 'mp4' ? ['-movflags', '+faststart'] : [];
      if (info.video === 'h264' || info.video === 'hevc') {
        var tag = info.video === 'hevc' ? ['-tag:v', 'hvc1'] : [];
        if (copyAudio || !info.audio) list.push(map.concat(['-c', 'copy'], tag, fast));
        list.push(map.concat(['-c:v', 'copy'], tag, aacArgs(), fast));
      }
      list.push(map.concat(x264Args(), aacArgs(), fast));
      return list;
    }

    if (target === 'mkv') {
      if (info.video) list.push(map.concat(['-c', 'copy']));
      list.push(map.concat(x264Args(), aacArgs()));
      return list;
    }

    if (target === 'webm') {
      var webAudio = !info.audio || info.audio === 'opus' || info.audio === 'vorbis';
      var vorbis = ['-c:a', 'libvorbis', '-b:a', Math.min(kbps(), 256) + 'k'];
      if (/^(vp8|vp9|av1)$/.test(info.video)) {
        if (webAudio) list.push(map.concat(['-c', 'copy']));
        list.push(map.concat(['-c:v', 'copy'], vorbis));
      }
      var vb = { high: '3M', medium: '1500k', low: '700k' }[q] || '1500k';
      list.push(map.concat([
        '-c:v', 'libvpx', '-b:v', vb, '-crf', '10', '-deadline', 'realtime', '-cpu-used', '5',
        '-pix_fmt', 'yuv420p', '-auto-alt-ref', '0'
      ], vorbis));
      return list;
    }

    if (target === 'avi') {
      var qv = { high: '3', medium: '5', low: '8' }[q] || '5';
      list.push(map.concat(['-c:v', 'mpeg4', '-q:v', qv, '-vtag', 'xvid', '-vf', EVEN, '-c:a', 'libmp3lame', '-b:a', kbps() + 'k', '-ac', '2']));
      return list;
    }

    return list;
  }

  function convertMedia(job) {
    var target = job.target;
    var isAudioOut = AUDIO_OUT.indexOf(target) !== -1;
    return ffmpegRun(job, function (info) {
      if (isAudioOut) {
        if (!info.audio && job.kind === 'video') throw new Error('This video has no audio track.');
        return audioAttempts(target, info);
      }
      if (!info.video) throw new Error('No video found in this file.');
      return videoAttempts(target, info);
    }, target);
  }

  /* ---------- ZIP download (no compression, no library) ---------- */

  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function uniqueNames(names) {
    var used = {};
    return names.map(function (name) {
      var candidate = name;
      var n = 1;
      while (used[candidate.toLowerCase()]) {
        candidate = baseOf(name) + ' (' + n++ + ')' + (extOf(name) ? '.' + extOf(name) : '');
      }
      used[candidate.toLowerCase()] = 1;
      return candidate;
    });
  }

  function buildZip(entries) {
    var enc = new TextEncoder();
    var now = new Date();
    var dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    var dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    var parts = [];
    var central = [];
    var offset = 0;

    return entries.reduce(function (p, entry) {
      return p.then(function () {
        return entry.blob.arrayBuffer().then(function (buf) {
          var data = new Uint8Array(buf);
          var name = enc.encode(entry.name);
          var crc = crc32(data);
          if (offset + data.length > 0xffffffff) throw new Error('Too much data for one zip. Download the files one by one.');

          var local = new DataView(new ArrayBuffer(30));
          local.setUint32(0, 0x04034b50, true);
          local.setUint16(4, 20, true);
          local.setUint16(6, 0x0800, true);  // UTF-8 names
          local.setUint16(10, dosTime, true);
          local.setUint16(12, dosDate, true);
          local.setUint32(14, crc, true);
          local.setUint32(18, data.length, true);
          local.setUint32(22, data.length, true);
          local.setUint16(26, name.length, true);
          parts.push(local.buffer, name, data);

          var cd = new DataView(new ArrayBuffer(46));
          cd.setUint32(0, 0x02014b50, true);
          cd.setUint16(4, 20, true);
          cd.setUint16(6, 20, true);
          cd.setUint16(8, 0x0800, true);
          cd.setUint16(12, dosTime, true);
          cd.setUint16(14, dosDate, true);
          cd.setUint32(16, crc, true);
          cd.setUint32(20, data.length, true);
          cd.setUint32(24, data.length, true);
          cd.setUint16(28, name.length, true);
          cd.setUint32(42, offset, true);
          central.push(cd.buffer, name);

          offset += 30 + name.length + data.length;
        });
      });
    }, Promise.resolve()).then(function () {
      var cdSize = central.reduce(function (s, part) { return s + part.byteLength; }, 0);
      var end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true);
      end.setUint16(8, entries.length, true);
      end.setUint16(10, entries.length, true);
      end.setUint32(12, cdSize, true);
      end.setUint32(16, offset, true);
      return new Blob(parts.concat(central, [end.buffer]), { type: 'application/zip' });
    });
  }

  zipBtn.addEventListener('click', function () {
    var done = jobs.filter(function (j) { return j.status === 'done'; });
    if (!done.length) return;
    var names = uniqueNames(done.map(function (j) { return j.outName; }));
    zipBtn.disabled = true;
    zipBtn.textContent = 'Zipping…';
    buildZip(done.map(function (j, i) { return { name: names[i], blob: j.blob }; }))
      .then(function (zip) {
        var url = URL.createObjectURL(zip);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'FileTrop.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      })
      .catch(function (err) { toast(friendlyError(err)); })
      .then(function () {
        zipBtn.textContent = 'Download all (.zip)';
        refresh();
      });
  });
})();
