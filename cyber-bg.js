/* cyber-bg.js — animated cybersecurity background for theraviranjankr.github.io
   A protected-network of glowing nodes and connections, drifting code glyphs,
   data packets travelling between nodes, and an occasional shield scan pulse.
   Fixed canvas behind all content: no layout shift, pointer-events none.
   Lightweight: particle count scales with screen size (fewer on mobile),
   devicePixelRatio is capped, animation pauses when the tab is hidden, and
   prefers-reduced-motion gets a single static frame. Colours follow the
   site palette and adapt to the dark/light theme (html[data-theme] on the
   home/blog pages, body.light on the projects page). */
(function () {
  'use strict';
  if (window.__cyberBg) return;
  window.__cyberBg = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var canvas = document.createElement('canvas');
  canvas.id = 'cyber-bg';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;z-index:0;' +
    'pointer-events:none;display:block';
  /* Keep the canvas above the page background but behind the content:
     statically positioned body children (main, footer, wrappers) are
     raised one layer; sticky nav and fixed buttons keep their own
     positioning and stacking, so layout and behaviour are unchanged. */
  function raiseContent() {
    if (!document.body) return;
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el === canvas) continue;
      if (window.getComputedStyle(el).position === 'static') {
        el.style.position = 'relative';
        el.style.zIndex = '1';
      }
    }
  }
  function mount() {
    if (!document.body) return;
    if (!canvas.isConnected) document.body.appendChild(canvas);
    raiseContent();
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var TOKENS = ['0', '1', '01', '10', '</>', '{ }', '#', '//', '{;}', '0x'];
  var W = 0, H = 0, nodes = [], glyphs = [], pulses = [], packets = [];
  var raf = 0, running = false, last = 0, nextPulse = 0, nextPacket = 0;

  function isDark() {
    if (document.documentElement.getAttribute('data-theme') === 'light') return false;
    if (document.body && document.body.classList.contains('light')) return false;
    return true;
  }
  function palette() {
    return isDark()
      ? { node: '84,217,165', hub: '167,243,208', glyph: '140,235,195',
          lineA: 0.26, nodeA: 0.85, glyphA: 0.1 }
      : { node: '15,107,79', hub: '13,84,62', glyph: '15,107,79',
          lineA: 0.18, nodeA: 0.65, glyphA: 0.08 };
  }
  var pal = palette();

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* Pre-rendered radial glow sprite (cheaper than shadowBlur every frame). */
  function makeGlow() {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + pal.hub + ',0.55)');
    gr.addColorStop(0.35, 'rgba(' + pal.node + ',0.18)');
    gr.addColorStop(1, 'rgba(' + pal.node + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return c;
  }
  var glow = makeGlow();

  function build() {
    var mobile = W < 640, area = W * H, i;
    var count = mobile
      ? Math.max(18, Math.min(40, Math.round(area / 24000)))
      : Math.max(34, Math.min(92, Math.round(area / 20000)));
    nodes = [];
    for (i = 0; i < count; i++) {
      var hub = i % 9 === 0;
      nodes.push({
        x: rand(0, W), y: rand(0, H),
        vx: rand(-0.2, 0.2) || 0.08, vy: rand(-0.2, 0.2) || -0.08,
        r: hub ? rand(2.2, 3) : rand(1, 2), hub: hub, ph: rand(0, 6.283)
      });
    }
    glyphs = [];
    var gCount = mobile ? 7 : 15;
    for (i = 0; i < gCount; i++) {
      glyphs.push({
        x: rand(0, W), y: rand(0, H),
        vx: rand(-0.03, 0.03), vy: rand(0.08, 0.22),
        s: rand(11, 18), a: rand(0.35, 1), ph: rand(0, 6.283),
        t: TOKENS[(Math.random() * TOKENS.length) | 0]
      });
    }
    pulses = [];
    packets = [];
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, W < 640 ? 1.25 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    if (reduced.matches) draw(performance.now());
  }

  function drawShield(x, y, s, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(' + pal.hub + ',' + alpha + ')';
    ctx.lineWidth = 1.4 / s;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(8.5, -7.5);
    ctx.lineTo(8.5, 1);
    ctx.quadraticCurveTo(8.5, 7.5, 0, 12);
    ctx.quadraticCurveTo(-8.5, 7.5, -8.5, 1);
    ctx.lineTo(-8.5, -7.5);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3.8, 0.2);
    ctx.lineTo(-1, 3.4);
    ctx.lineTo(4.2, -3.8);
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    var link = W < 640 ? 112 : 138, i, j, n, m, g;

    /* Drifting binary / code glyphs, very low opacity. */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (i = 0; i < glyphs.length; i++) {
      g = glyphs[i];
      var ga = pal.glyphA * g.a * (0.7 + 0.3 * Math.sin(now / 1600 + g.ph));
      ctx.font = '600 ' + g.s + 'px ui-monospace,Menlo,Consolas,monospace';
      ctx.fillStyle = 'rgba(' + pal.glyph + ',' + ga + ')';
      ctx.fillText(g.t, g.x, g.y);
    }

    /* Network connections, fading with distance. */
    ctx.lineWidth = 1;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        m = nodes[j];
        var dx = n.x - m.x, dy = n.y - m.y, d2 = dx * dx + dy * dy;
        if (d2 < link * link) {
          var la = (1 - Math.sqrt(d2) / link) * pal.lineA;
          ctx.strokeStyle = 'rgba(' + pal.node + ',' + la + ')';
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }
    }

    /* Nodes: soft glow on hubs, small bright cores elsewhere. */
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      var tw = 0.65 + 0.35 * Math.sin(now / 900 + n.ph);
      if (n.hub) {
        ctx.globalAlpha = 0.85 * tw;
        ctx.drawImage(glow, n.x - 26, n.y - 26, 52, 52);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(' + pal.node + ',' + 0.4 * tw + ')';
        ctx.beginPath();
        ctx.arc(n.x, n.y, 6.5, 0, 6.283);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(' + pal.hub + ',' + pal.nodeA * tw + ')';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, 6.283);
      ctx.fill();
    }

    /* Data packets travelling between nodes. */
    for (i = packets.length - 1; i >= 0; i--) {
      var p = packets[i];
      if (p.t >= 1) { packets.splice(i, 1); continue; }
      var px = p.a.x + (p.b.x - p.a.x) * p.t;
      var py = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.globalAlpha = 0.9;
      ctx.drawImage(glow, px - 11, py - 11, 22, 22);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(' + pal.hub + ',0.95)';
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, 6.283);
      ctx.fill();
    }

    /* Occasional shield scan pulse from a hub node. */
    for (i = pulses.length - 1; i >= 0; i--) {
      var age = (now - pulses[i].t0) / 2400;
      if (age >= 1) { pulses.splice(i, 1); continue; }
      var pu = pulses[i], fade = 1 - age;
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(' + pal.node + ',' + fade * 0.32 + ')';
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, 14 + age * 150, 0, 6.283);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(' + pal.node + ',' + fade * 0.18 + ')';
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, 10 + age * 92, 0, 6.283);
      ctx.stroke();
      drawShield(pu.x, pu.y, 0.9 + age * 0.35,
        Math.min(0.55, fade * 0.9) * (age < 0.12 ? age / 0.12 : 1));
    }
  }

  function spawnPulse(now) {
    var hubs = nodes.filter(function (n) { return n.hub; });
    var src = hubs.length ? hubs[(Math.random() * hubs.length) | 0]
                          : nodes[(Math.random() * nodes.length) | 0];
    if (src) pulses.push({ x: src.x, y: src.y, t0: now });
  }

  function spawnPacket() {
    if (nodes.length < 2 || packets.length >= 3) return;
    var a = nodes[(Math.random() * nodes.length) | 0];
    for (var k = 0; k < 10; k++) {
      var b = nodes[(Math.random() * nodes.length) | 0];
      var dx = a.x - b.x, dy = a.y - b.y;
      if (b !== a && dx * dx + dy * dy < 240 * 240) {
        packets.push({ a: a, b: b, t: 0, v: rand(0.006, 0.011) });
        return;
      }
    }
  }

  function step(now) {
    if (!running) return;
    var dt = Math.min(50, now - (last || now));
    last = now;
    var k = dt / 16.667, i, n, g;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      n.x += n.vx * k;
      n.y += n.vy * k;
      if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
    }
    for (i = 0; i < glyphs.length; i++) {
      g = glyphs[i];
      g.x += g.vx * k;
      g.y -= g.vy * k;
      if (g.y < -24) { g.y = H + 24; g.x = rand(0, W); }
      if (g.x < -24) g.x = W + 24; else if (g.x > W + 24) g.x = -24;
    }
    for (i = 0; i < packets.length; i++) packets[i].t += packets[i].v * k;
    if (now >= nextPulse) {
      spawnPulse(now);
      nextPulse = now + rand(5200, 9000);
    }
    if (now >= nextPacket) {
      spawnPacket();
      nextPacket = now + rand(900, 2200);
    }
    draw(now);
    raf = requestAnimationFrame(step);
  }

  function start() {
    if (running || reduced.matches || document.hidden) return;
    running = true;
    last = 0;
    var now = performance.now();
    nextPulse = now + rand(1200, 2600);
    nextPacket = now + rand(400, 1200);
    raf = requestAnimationFrame(step);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 180);
  });

  /* Follow the site's dark/light toggle on every page. */
  function onThemeChange() {
    pal = palette();
    glow = makeGlow();
    if (reduced.matches) draw(performance.now());
  }
  var themeObserver = new MutationObserver(onThemeChange);
  themeObserver.observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  if (document.body) {
    themeObserver.observe(document.body, {
      attributes: true, attributeFilter: ['class']
    });
  }

  if (reduced.addEventListener) {
    reduced.addEventListener('change', function () {
      if (reduced.matches) { stop(); draw(performance.now()); }
      else start();
    });
  }

  resize();
  start();
})();
