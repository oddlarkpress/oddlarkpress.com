// Book you can flip through: point at the cover (or tap it) and it opens, riffles real pages and lands on one spread.
// Markup: <div class="flip" data-pages="sprite.jpg" data-cols="6" data-count="17" data-land="spread.jpg" data-land-alt="..."><img cover></div>
// Sprite cells: page 1 first, then left/right pairs in reading order. The last turn lands on data-land (both pages in one image).
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PI = Math.PI, SLICES = 40, CAM = 5;
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  // Slow in, slow out. q < 1 leaves sooner and spends longer settling.
  function glide(t, q) { return ease(Math.pow(t < 0 ? 0 : t > 1 ? 1 : t, q)); }

  // Paper: a soft sheet held by the spine and picked up by its bottom outer corner, so the bottom leads, the top trails
  // and the fold runs at a slant. Drawn with WebGL; without it the page falls back to plain strips (leaf, below).
  function paper(RT) { // RT = page height / width
    var c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: true, antialias: true }); if (!gl) return null;
    var NU = 36, NV = 16, ROUND = 6, V = (NU + 1) * (NV + 1), data = new Float32Array(V * 9), idx = [], i, j;
    function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    var prog = gl.createProgram();
    shader(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec3 p; layout(location=1) in vec2 t; layout(location=2) in vec3 n; layout(location=3) in float d; uniform vec4 b; uniform vec2 v; out vec2 uv; out vec3 nn;' +
      'void main(){ float w = 1. - p.z / ' + CAM + '.; vec2 q = (b.xy + p.xy * b.z / w) / v * 2. - 1.; gl_Position = vec4(q.x * w, -q.y * w, (-(p.z * .6) - d) * w, w); uv = t; nn = n; }');
    shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; in vec2 uv; in vec3 nn; uniform sampler2D f; uniform sampler2D k; uniform float blank; uniform float gut; uniform float sh; uniform float lit; out vec4 o;' +
      'void main(){ vec3 n = normalize(nn), L = normalize(vec3(-.36, -.3, 1.)); bool front = gl_FrontFacing; if (!front) n = -n;' +
      'vec3 c = front ? texture(f, uv).rgb : blank > .5 ? vec3(.957, .929, .875) : texture(k, vec2(1. - uv.x, uv.y)).rgb;' +
      'float s = clamp(1. + .42 * (dot(n, L) - L.z), .6, 1.05); float g = gut * (uv.x < .056 ? mix(.34, .1, uv.x / .056) : mix(.1, 0., min(1., (uv.x - .056) / .104))); vec3 ink = vec3(.11, .07, .04);' +
      'c = mix(c * s, ink, g); if (front && lit >= 0.) { float q = uv.x * .9 + uv.y * .5 - mix(-.3, 1.7, lit); c += (1. - .45 * c) * vec3(1., .97, .91) * .4 * exp(-q * q * 110.); } o = vec4(mix(c, ink, mix(sh, sh * .25, uv.x)), 1.); }');
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { var a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 2, 12], [2, 3, 20], [3, 1, 32]].forEach(function (x) { gl.enableVertexAttribArray(x[0]); gl.vertexAttribPointer(x[0], x[1], gl.FLOAT, false, 36, x[2]); });
    var U = {}; ['b', 'v', 'f', 'k', 'blank', 'gut', 'sh', 'lit'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.uniform1i(U.f, 0); gl.uniform1i(U.k, 1); gl.enable(gl.DEPTH_TEST); gl.frontFace(gl.CCW);
    var aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    function texture(img) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
    }
    var X = new Float32Array(V), Y = new Float32Array(V), Z = new Float32Array(V);
    return {
      canvas: c,
      ok: function () { return !gl.isContextLost(); },
      add: function (l) { l.tf = texture(l.f); l.tb = l.b ? texture(l.b) : null; },
      begin: function (w, h, dpr) { var W = Math.round(w * dpr), H = Math.round(h * dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } gl.viewport(0, 0, W, H); gl.uniform2f(U.v, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
      sheet: function (l, e, size, sx, cy, order, gut, shade, lit) { // lit = where the stripe of light is on the matte cover, -1 for none
        // e = how far the turn has gone, 0 to 1
        var r = (l.stiff ? 6 : 3) / 300, th = PI * e, arc = Math.sin(th), i, j, o;
        var lead = l.stiff ? .07 : l.lead, bend = l.stiff ? .2 : l.bend, pick = l.stiff ? 0 : 1.15 * Math.sin(PI * Math.min(1, e / .62)) * (1 - e); // the fingers let go past the middle
        for (j = 0; j <= NV; j++) {
          var v = j / NV, x = 0, z = 0, s0 = 0, up = 0, t = th + lead * arc * (v - .42) * 2, B = sway(t, bend * (.85 + .3 * v));
          for (i = 0; i <= NU; i++) {
            var s = i <= NU - ROUND ? i / (NU - ROUND) * (1 - r) : 1 - r + (i - NU + ROUND) / ROUND * r, sm = (s + s0) / 2, ds = s - s0;
            var fold = Math.max(0, sm + .85 * v - 1.1) / .75, a = t + B * (.45 - sm) + pick * fold * fold * 1.5; a = a < 0 ? 0 : a > PI ? PI : a; // slanted fold towards the corner
            x += Math.cos(a) * ds; z += Math.sin(a) * ds; up += pick * fold * .16 * ds; s0 = s;
            var out = s - (1 - r), hh = RT - (out > 0 ? 2 * (r - Math.sqrt(Math.max(0, r * r - out * out))) : 0), y = (v - .5) * hh;
            o = j * (NU + 1) + i; X[o] = x; Y[o] = y - up; Z[o] = z; data[o * 9 + 3] = s; data[o * 9 + 4] = y / RT + .5;
          }
        }
        for (j = 0; j <= NV; j++) for (i = 0; i <= NU; i++) {
          o = j * (NU + 1) + i; var a0 = i ? o - 1 : o, a1 = i < NU ? o + 1 : o, b0 = j ? o - NU - 1 : o, b1 = j < NV ? o + NU + 1 : o;
          var ux = X[a1] - X[a0], uy = Y[a1] - Y[a0], uz = Z[a1] - Z[a0], vx = X[b1] - X[b0], vy = Y[b1] - Y[b0], vz = Z[b1] - Z[b0], k = o * 9;
          data[k] = X[o]; data[k + 1] = Y[o]; data[k + 2] = Z[o]; data[k + 5] = uy * vz - uz * vy; data[k + 6] = uz * vx - ux * vz; data[k + 7] = ux * vy - uy * vx;
          data[k + 8] = X[i ? o : o + 1] < 0 ? order : -order; // where sheets touch: on the left the last one is on top, on the right the first one
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.uniform4f(U.b, sx, cy, size, 0); gl.uniform1f(U.gut, gut); gl.uniform1f(U.sh, shade); gl.uniform1f(U.lit, lit); gl.uniform1f(U.blank, l.tb ? 0 : 1);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, l.tf); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, l.tb || l.tf);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
    };
  }

  // The bend dies out as the page stands upright: otherwise its belly would cross the spine and the fold would seem to wander.
  function sway(t, bend) { return bend * Math.max(0, Math.sin(t)) * (1 - Math.exp(-Math.abs(t - PI / 2) * 1.65 / bend)); }
  function load(src) { var i = new Image(); i.src = src; return i.decode().then(function () { return i; }); }
  function cut(img, x, y, w, h, W) { // one page as its own small canvas, no bigger than the screen needs
    var c = document.createElement('canvas'); c.width = Math.min(Math.ceil(W), Math.round(w)); c.height = Math.round(c.width * h / w);
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, x, y, w, h, 0, 0, c.width, c.height); return c;
  }

  document.querySelectorAll('.flip').forEach(function (box) {
    var cover = box.querySelector('img'), cv = document.createElement('canvas'), g = cv.getContext('2d');
    var hit = document.createElement('button');
    hit.type = 'button'; hit.className = 'flip-hit'; hit.setAttribute('aria-label', 'Flip through the book');
    cv.setAttribute('aria-hidden', 'true'); box.append(cv, hit);

    var RT = 1.5; // page height / width, read from the cover (6 x 9 in = 1.5, 8.5 x 11 in = 1.294)
    var leaves, landR, ready, turns = [], total = 0, T = 0, want = 0, raf = 0, last = 0, speed = 0, m, dpr, gl3;

    function prepare() {
      return ready || (ready = Promise.all([load(box.dataset.pages), load(box.dataset.land), cover.decode()]).then(function (r) {
        RT = cover.naturalHeight / cover.naturalWidth;
        var cols = +box.dataset.cols, n = +box.dataset.count, W = cover.offsetWidth * Math.min(2, devicePixelRatio || 1), p = [], i;
        var cw = r[0].naturalWidth / cols, ch = cw * RT, hw = r[1].naturalWidth / 2, hh = r[1].naturalHeight;
        for (i = 0; i < n; i++) /* trim the sprite's soft cell edges: they would show as a pale line at the spine */ p.push(cut(r[0], (i % cols) * cw + 3, Math.floor(i / cols) * ch + 3 * RT, cw - 6, ch - 6 * RT, W));
        leaves = [{ f: cut(cover, 0, 0, cover.naturalWidth, cover.naturalHeight, W), b: null, stiff: 1 }]; // b null = blank inside of the cover
        for (i = 0; i < n; i += 2) leaves.push({ f: p[i], b: p[i + 1] });
        leaves[leaves.length - 1].b = cut(r[1], 0, 0, hw, hh, W); landR = cut(r[1], hw, 0, hw, hh, W);
        // The riffle has a rhythm: the first pages take their time, the middle ones race, the last ones slow down and one floats into place.
        var L = leaves.length - 1, start = 560; gl3 = paper(RT);
        leaves.forEach(function (l, k) {
          if (gl3) gl3.add(l);
          if (!k) { turns.push([0, 1000, 1]); return; }
          var u = L > 1 ? (k - 1) / (L - 1) : 1, calm = Math.pow(Math.abs(u - .48) / .52, 1.7);
          if (k > 1) start += 72 + (u > .48 ? 165 : 110) * calm;
          turns.push(k === L ? [start, 1450, .74] : [start, 600 + 260 * calm, .9]);
          l.lead = .3 + .035 * ((k * 5) % 3); l.bend = 1.05 + .06 * ((k * 7) % 4) + (k === L ? .25 : 0); // no two pages fall alike
        });
        turns.forEach(function (t) { total = Math.max(total, t[0] + t[1]); });
      }, function (e) { ready = null; throw e; }));
    }

    function measure() { // closed book = the cover image; open spread = as big as fits beside the text
      var W = cover.offsetWidth, r = box.getBoundingClientRect(), x0 = r.left, hero = box.closest('.hero'), text = hero && hero.firstElementChild.getBoundingClientRect();
      var L = text && text.right < x0 + 4 ? text.right + 6 : 12, R = document.documentElement.clientWidth - 14;
      L -= x0; R -= x0;
      var w = Math.min(W, (R - L) / 2), s = Math.min(Math.max(W / 2, L + w), R - w);
      dpr = Math.min(2, devicePixelRatio || 1);
      m = { W: W, H: W * RT, w: w, s: s, x: Math.min(0, s - w) - 44, y: -86 };
      m.cw = Math.max(W, s + w) + 50 - m.x; m.ch = m.H + 172;
      cv.width = Math.round(m.cw * dpr); cv.height = Math.round(m.ch * dpr);
      cv.style.cssText = 'left:' + m.x + 'px;top:' + m.y + 'px;width:' + m.cw + 'px;height:' + m.ch + 'px;transform-origin:' + (W / 2 - m.x) + 'px ' + (m.H / 2 - m.y) + 'px';
    }

    // A page is a strip of paper bent around the spine: walk along it, then draw it slice by slice in perspective.
    function leaf(l, th, size, sx, cy, side) {
      var r = (l.stiff ? 6 : 3) / 300, bend = th > 0 && th < PI ? sway(th, l.stiff ? .22 : 1.15) : 0, x = 0, z = 0, i, n = SLICES + 6;
      var D = CAM, h = size * RT;
      for (i = 0; i < n; i++) {
        var s0 = i < SLICES ? i / SLICES * (1 - r) : 1 - r + (i - SLICES) / 6 * r, s1 = i + 1 <= SLICES ? (i + 1) / SLICES * (1 - r) : 1 - r + (i + 1 - SLICES) / 6 * r;
        var sm = (s0 + s1) / 2, a = th + bend * (.45 - sm); a = a < 0 ? 0 : a > PI ? PI : a;
        var x1 = x + Math.cos(a) * (s1 - s0), z1 = z + Math.sin(a) * (s1 - s0), k0 = D / (D - z), k1 = D / (D - z1), p0 = x * k0, p1 = x1 * k1;
        x = x1; z = z1;
        if (side && (side > 0 ? p0 + p1 < 0 : p0 + p1 >= 0)) continue;
        var front = p1 >= p0, tex = front ? l.f : l.b, u0 = front ? s0 : 1 - s1, hh = h * (k0 + k1) / 2, e = sm - (1 - r);
        if (e > 0) hh -= 2 * size * (r - Math.sqrt(Math.max(0, r * r - e * e)));
        var X = sx + (p1 < p0 ? p1 * size - .7 : p0 * size), w = Math.abs(p1 - p0) * size + .7, Y = cy - hh / 2; // slices overlap outwards, never across the spine
        if (tex) g.drawImage(tex, u0 * tex.width, 0, Math.max(.5, (s1 - s0) * tex.width), tex.height, X, Y, w, hh);
        else { g.fillStyle = '#F4EDDF'; g.fillRect(X, Y, w, hh); }
        var c = Math.abs(Math.cos(a)), dark = th <= 0 || (th >= PI) ? 0 : front ? .34 * (1 - c) : .05 * Math.sin(th) + .26 * (1 - c);
        if (dark > .004) { g.fillStyle = 'rgba(28,18,10,' + dark.toFixed(3) + ')'; g.fillRect(X, Y, w, hh); }
      }
    }
    function gutter(sx, size, cy, dir, a) { // paper dips towards the spine
      var q = g.createLinearGradient(sx, 0, sx + dir * size * .16, 0); q.addColorStop(0, 'rgba(28,18,10,' + .34 * a + ')'); q.addColorStop(.35, 'rgba(28,18,10,' + .1 * a + ')'); q.addColorStop(1, 'rgba(28,18,10,0)');
      g.fillStyle = q; g.fillRect(dir > 0 ? sx : sx - size * .16, cy - size * RT / 2, size * .16, size * RT);
    }
    function cast(sx, size, cy, dir, a) { // shadow of the flying pages on the page below
      if (a < .01) return; var q = g.createLinearGradient(sx, 0, sx + dir * size, 0); q.addColorStop(0, 'rgba(28,18,10,' + a + ')'); q.addColorStop(1, 'rgba(28,18,10,' + a * .25 + ')');
      g.fillStyle = q; g.fillRect(dir > 0 ? sx : sx - size, cy - size * RT / 2, size, size * RT);
    }
    function edges(sx, size, cy, dir, n) { // the block of pages still to read, or already read
      var i, y = cy - size * RT / 2 + 2, h = size * RT - 4;
      for (i = Math.ceil(n); i > 0; i--) { g.fillStyle = i % 2 ? '#E9DFCC' : '#BFB29A'; g.fillRect(dir > 0 ? sx + size - 2 : sx - size - i, y + i * .4, 2 + i, h - i * .8); if (dir < 0) g.fillRect(sx - size - i, y + i * .4, i + 2, h - i * .8); }
    }

    function draw() {
      var p = ease(T / 780), wind = Math.sin(PI * Math.min(1, T / 420)) * (T < 420 ? 1 : 0), size = m.W + (m.w - m.W) * p, sx = Math.round((m.s * p - m.x) * (p < 1 ? 1e3 : dpr)) / (p < 1 ? 1e3 : dpr), cy = m.H / 2 - m.y, th = [], i, n = leaves.length, next = n, done = -1;
      cv.style.transform = 'rotate(' + (3 * (1 - p) + .9 * wind) + 'deg) scale(' + (1 - .014 * wind) + ')';
      for (i = 0; i < n; i++) { th[i] = PI * glide((T - turns[i][0]) / turns[i][1], turns[i][2]); if (th[i] >= PI) done = i; if (th[i] <= 0 && i < next) next = i; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, m.cw, m.ch); g.imageSmoothingQuality = 'high';
      var reach = Math.max(0, -Math.cos(th[0])) * size;
      g.save(); g.shadowColor = 'rgba(0,0,0,' + (.28 + .1 * p) + ')'; g.shadowBlur = 40 * dpr; g.shadowOffsetY = 18 * dpr; g.fillStyle = '#2b211b';
      g.fillRect(sx - reach + 3, cy - size * RT / 2 + 4, size + reach - 6, size * RT - 8); g.restore();
      edges(sx, size, cy, 1, 5 * p * (1 - .4 * (done + 1) / n));
      if (done > 0) edges(sx, size, cy, -1, 4 * (done + 1) / n);
      // pages lying flat
      leaf(next < n ? leaves[next] : { f: landR }, 0, size, sx, cy, 0);
      if (done >= 0) leaf(leaves[done], PI, size, sx, cy, 0);
      // shade thrown by the pages in the air; each page belongs a little to both sides while it crosses over, so no shadow ever pops
      var over = [0, 0], right = [], veil = []; for (i = 0; i < n; i++) { right[i] = Math.max(0, Math.min(1, .5 + Math.cos(th[i]) * 1.4)); veil[i] = th[i] > 0 && th[i] < PI ? Math.sin(th[i]) * .13 : 0; over[0] += veil[i] * right[i]; over[1] += veil[i] * (1 - right[i]); }
      if (next > 0) { gutter(sx, size, cy, 1, p); cast(sx, size, cy, 1, Math.min(.4, over[0])); }
      if (done >= 0) { gutter(sx, size, cy, -1, 1); cast(sx, size, cy, -1, Math.min(.4, over[1])); }
      // pages in the air: on the right the first one is on top, on the left the last one is
      if (gl3 && gl3.ok()) {
        var air = 0;
        for (i = 0; i < n; i++) if (th[i] > 0 && th[i] < PI) {
          if (!air++) gl3.begin(m.cw, m.ch, dpr);
          var j, above = 0; for (j = 0; j < n; j++) if (j !== i) above += veil[j] * (j < i ? right[j] * right[i] : (1 - right[j]) * (1 - right[i]));
          gl3.sheet(leaves[i], th[i] / PI, size, sx, cy, i * .003, i ? p : 1 - right[0], Math.min(.4, above), i ? -1 : Math.min(1, T / 600));
        }
        if (air) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(gl3.canvas, 0, 0); }
        return;
      }
      for (i = n - 1; i >= 0; i--) if (th[i] > 0 && th[i] < PI) leaf(leaves[i], th[i], size, sx, cy, 1);
      for (i = 0; i < n; i++) if (th[i] > 0 && th[i] < PI) leaf(leaves[i], th[i], size, sx, cy, -1);
    }

    function tick(now) {
      var dt = Math.min(50, now - last); last = now;
      speed += ((want ? 1 : -2.4) - speed) * (1 - Math.exp(-dt / 110)); // closing runs the same film backwards, faster, and never jerks
      T = still ? (want ? total : 0) : Math.max(0, Math.min(total, T + dt * speed));
      if (T > 0) { draw(); box.classList.add('on'); } else box.classList.remove('on');
      box.classList.toggle('landed', T >= total);
      raf = (want ? T < total : T > 0) ? requestAnimationFrame(tick) : 0;
    }
    function go(v) {
      want = v;
      prepare().then(function () {
        if (want !== v) return;
        if (v && T <= 0) measure();
        if (v) { hit.style.left = Math.min(0, m.s - m.w) + 'px'; hit.style.right = Math.min(0, m.W - m.s - m.w) + 'px'; } else hit.style.left = hit.style.right = '';
        if (!raf) { last = performance.now(); speed = v ? 1 : 0; raf = requestAnimationFrame(tick); }
      }, function () {}); // images failed: the cover just stays closed
    }

    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') go(1); });
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !document.querySelector('dialog[open]')) go(0); });
    hit.addEventListener('click', function () {
      if (!want) return go(1);
      if (T < total) return;
      var d = document.getElementById('zoom'), i = d && d.querySelector('img'); if (!i) return;
      i.src = box.dataset.land; i.alt = box.dataset.landAlt || ''; d.showModal();
      d.addEventListener('close', function () { setTimeout(function () { if (matchMedia('(hover: hover)').matches && !box.matches(':hover') && document.activeElement !== hit) go(0); }, 60); }, { once: true });
    });
    document.addEventListener('pointerdown', function (e) { if (want && e.pointerType !== 'mouse' && !box.contains(e.target) && !e.target.closest('dialog')) go(0); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && want && !document.querySelector('dialog[open]')) go(0); });
    addEventListener('resize', function () { if (T > 0) { measure(); if (want) go(1); draw(); } });

    // Fetch the pages quietly once the page has loaded, unless the reader is saving data.
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 600); };
    if (!(navigator.connection && navigator.connection.saveData)) {
      var start = function () { idle(function () { prepare().catch(function () {}); }); };
      if (document.readyState === 'complete') start(); else addEventListener('load', start);
    }
  });
})();
