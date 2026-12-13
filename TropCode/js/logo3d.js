/* The TropCode 3D infinity logo. Uses Three.js when available, otherwise an SVG. */
(function () {
  "use strict";
  let current = null;
  const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function svgFallback(el) {
    el.innerHTML = '<svg viewBox="0 0 300 200" aria-hidden="true"><defs>' +
      '<linearGradient id="ifA" x1="0" x2="1"><stop offset="0" stop-color="#5bb5a2"/><stop offset=".5" stop-color="#d6a64f"/><stop offset="1" stop-color="#5bb5a2"/></linearGradient>' +
      '<linearGradient id="ifB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="M150 100C125 45 40 45 40 100s85 55 110 0 110-55 110 0-85 55-110 0" fill="none" stroke="#05080a" stroke-width="34" stroke-linecap="round" transform="translate(0 8)" opacity=".6"/>' +
      '<path d="M150 100C125 45 40 45 40 100s85 55 110 0 110-55 110 0-85 55-110 0" fill="none" stroke="url(#ifA)" stroke-width="28" stroke-linecap="round"/>' +
      '<path d="M150 100C125 45 40 45 40 100s85 55 110 0 110-55 110 0-85 55-110 0" fill="none" stroke="url(#ifB)" stroke-width="12" stroke-linecap="round" transform="translate(0 -6)"/></svg>';
    return { destroy() { el.innerHTML = ""; } };
  }

  function three(el) {
    const T = window.THREE;
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    if (!renderer || !renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    class Lemniscate extends T.Curve {
      getPoint(t, target = new T.Vector3()) {
        const a = t * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), d = 1 + s * s;
        return target.set(3.1 * c / d, 3.1 * s * c / d, 0.75 * s);
      }
    }
    const geo = new T.TubeGeometry(new Lemniscate(), 420, 0.36, 48, true);
    const uv = geo.attributes.uv, colors = new Float32Array(uv.count * 3);
    const teal = new T.Color("#5bb5a2"), amber = new T.Color("#d6a64f"), tmp = new T.Color();
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), k = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
      tmp.copy(teal).lerp(amber, k);
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    const mat = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.3 });
    const mesh = new T.Mesh(geo, mat);
    scene.add(mesh);
    scene.add(new T.AmbientLight(0xffffff, 0.35));
    const key = new T.DirectionalLight(0xffffff, 0.95); key.position.set(5, 6, 8); scene.add(key);
    const rim = new T.PointLight(0x5bb5a2, 0.9, 40); rim.position.set(-6, -3, 4); scene.add(rim);
    const back = new T.DirectionalLight(0xd6a64f, 0.45); back.position.set(-4, 5, -6); scene.add(back);

    let mx = 0, my = 0, raf = 0, visible = true, t0 = performance.now();
    const onMove = e => { const r = el.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - 0.5); my = ((e.clientY - r.top) / r.height - 0.5); };
    window.addEventListener("pointermove", onMove);
    const size = () => { const w = el.clientWidth || 300, h = el.clientHeight || 200; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(() => { size(); if (reduce()) draw(1.2); });
    ro.observe(el); size();
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf && !reduce()) loop(); });
    io.observe(el);
    function draw(t) {
      mesh.rotation.y = Math.sin(t * 0.45) * 0.65 + mx * 0.5;
      mesh.rotation.x = 0.32 + Math.sin(t * 0.3) * 0.12 + my * 0.3;
      mesh.rotation.z = Math.sin(t * 0.2) * 0.05;
      renderer.render(scene, camera);
    }
    function loop() { raf = 0; if (!visible) return; draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); }
    if (reduce()) draw(1.2); else loop();
    return {
      destroy() {
        cancelAnimationFrame(raf); raf = 0; visible = false; ro.disconnect(); io.disconnect();
        window.removeEventListener("pointermove", onMove);
        geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove();
      }
    };
  }

  window.TropLogo = {
    mount(el) {
      this.unmount();
      current = (window.THREE && three(el)) || svgFallback(el);
    },
    unmount() { if (current) { current.destroy(); current = null; } }
  };
})();
