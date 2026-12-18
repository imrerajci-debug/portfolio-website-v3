/* Imre Rajci portfolio, v11: small enhancements. Every page works without this file. */
(function () {
  "use strict";
  var d = document, w = window;
  var mq = function (q) { return w.matchMedia ? w.matchMedia(q).matches : false; };
  var reduce = mq("(prefers-reduced-motion: reduce)");
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var hasIO = "IntersectionObserver" in w;

  /* Header: a hairline once the page scrolls */
  var head = d.querySelector(".head");
  if (head) {
    var onScroll = function () { head.classList.toggle("is-scrolled", w.scrollY > 8); };
    w.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Copy the email address only when asked, with a spoken and visible confirmation */
  d.querySelectorAll("[data-copy]").forEach(function (btn) {
    var status = d.getElementById(btn.getAttribute("aria-describedby") || "");
    var label = btn.innerHTML;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function (ok) {
        if (status) status.textContent = ok ? "Email address copied. It is " + text + "." : "Copying did not work. The address is " + text + ".";
        if (ok) {
          btn.setAttribute("data-done", "");
          btn.lastElementChild.textContent = "Copied";
          setTimeout(function () { btn.removeAttribute("data-done"); btn.innerHTML = label; }, 2400);
        }
      };
      if (navigator.clipboard && w.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var t = d.createElement("textarea");
        t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
        d.body.appendChild(t); t.select();
        var ok = false;
        try { ok = d.execCommand("copy"); } catch (e) { ok = false; }
        d.body.removeChild(t); btn.focus();
        done(ok);
      }
    });
  });

  /* Reveal on scroll ([data-rv] fades in, [data-in] only gets the class) */
  var rv = d.querySelectorAll("[data-rv],[data-in]");
  if (rv.length) {
    if (reduce || !hasIO) {
      rv.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -12% 0px" });
      rv.forEach(function (el) { io.observe(el); });
    }
  }

  /* Films. The poster is the first frame and is always there; the video is fetched after the page has loaded and only
     when it is needed, in the size that suits the screen (AV1 where the browser decodes it, otherwise H.264). */
  var PAUSE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.2"/></svg>';
  var PLAY = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>';
  var av1 = false;
  try { av1 = d.createElement("video").canPlayType('video/mp4; codecs="av01.0.05M.08"') === "probably"; } catch (e) { av1 = false; }
  var Film = function (root) {
    var scr = root.querySelector(".dev__scr");
    this.scr = scr; this.v = scr ? scr.querySelector("video") : null; this.loaded = false;
    var self = this;
    if (this.v) {
      this.v.muted = true;
      this.v.addEventListener("playing", function () { scr.classList.add("is-ready"); });
    }
    this.dur = this.v ? parseFloat(this.v.getAttribute("data-dur")) || 15 : 15;
    this.failed = false;
    if (this.v) this.v.addEventListener("error", function () { self.failed = true; }, true);
  };
  Film.prototype.src = function () {
    var v = this.v, ws = (v.getAttribute("data-w") || "").split(" ").map(Number).filter(Boolean);
    var px = this.scr.getBoundingClientRect().width * (w.devicePixelRatio || 1), pick = ws[ws.length - 1];
    for (var i = 0; i < ws.length; i++) { if (ws[i] >= px - 1) { pick = ws[i]; break; } }   // never upscale a film
    return v.getAttribute("data-src") + "-" + pick + (av1 && v.hasAttribute("data-av1") ? ".av1" : "") + ".mp4";
  };
  Film.prototype.load = function () {
    if (this.loaded || !this.v) return;
    this.loaded = true; this.v.src = this.src(); this.v.preload = "auto";
  };
  Film.prototype.play = function () {
    if (!this.v) return;
    this.load();
    var p = this.v.play(); if (p && p.catch) p.catch(function () {});
  };
  Film.prototype.pause = function () { if (this.v && !this.v.paused) this.v.pause(); };
  Film.prototype.rewind = function () {
    if (!this.v || !this.loaded) return;
    try { this.v.currentTime = 0; } catch (e) {}
  };

  /* A single film (case study head): plays while visible, pauses off screen and in hidden tabs, never starts by itself
     with reduced motion or data saving, and the visitor's pause is kept. */
  d.querySelectorAll("[data-film-box]").forEach(function (box) {
    var f = new Film(box), btn = box.querySelector(".film__btn");
    if (!f.v || !btn) return;
    var wanted = !reduce && !saveData && hasIO, visible = !hasIO, pageReady = d.readyState === "complete";
    f.v.loop = true;
    var setBtn = function (playing) {
      btn.innerHTML = (playing ? PAUSE : PLAY) + "<span>" + (playing ? "Pause" : "Play") + "</span>";
      btn.setAttribute("aria-label", (playing ? "Pause" : "Play") + " the film");
    };
    var sync = function () {
      if (wanted && visible && !d.hidden && pageReady) f.play(); else f.pause();
    };
    f.v.addEventListener("playing", function () { setBtn(true); });
    f.v.addEventListener("pause", function () { setBtn(false); });
    btn.hidden = false; setBtn(false);
    btn.addEventListener("click", function () { wanted = f.v.paused; pageReady = true; sync(); });
    if (hasIO) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.2 }).observe(box);
    d.addEventListener("visibilitychange", sync);
    if (!pageReady) w.addEventListener("load", function () { pageReady = true; setTimeout(sync, 150); }); else sync();
  });

  /* Project cards on the home page. Each card shows its poster first. Only the film of the card that is most in view
     loads and plays, so only one film loads at a time: a film that is still loading stops when its card is no longer
     the main one. Nothing starts by itself with reduced motion or data saving; there a film plays only when its own
     play button is pressed. Pausing stops the films that start by themselves, for the rest of the visit. */
  var cards = [].slice.call(d.querySelectorAll("[data-card]"));
  if (cards.length) (function () {
    var KEY2 = "ir-films-paused";
    var films = cards.map(function (c) { return new Film(c); });
    var vis = cards.map(function (c) { return c.querySelector(".card__vis"); });
    var btns = cards.map(function (c) { return c.querySelector(".card__pp"); });
    var ratio = cards.map(function () { return hasIO ? 0 : 1; });
    var stored = false;
    try { stored = sessionStorage.getItem(KEY2) === "1"; } catch (x) {}
    var autoOk = !reduce && !saveData && hasIO;
    var auto = autoOk && !stored, pageReady = d.readyState === "complete", cur = -1, chosen = -1;
    var done = function (f) {
      var v = f.v;
      if (!v || !f.loaded) return true;
      try { return v.buffered.length > 0 && v.duration > 0 && v.buffered.end(v.buffered.length - 1) >= v.duration - 0.25; } catch (e) { return false; }
    };
    var stopLoading = function (f) {
      if (!f.v || !f.loaded || done(f)) return;
      f.v.pause(); f.v.removeAttribute("src"); try { f.v.load(); } catch (e) {}
      f.loaded = false; f.scr.classList.remove("is-ready");
    };
    var setBtns = function () {
      btns.forEach(function (b, i) {
        if (!b) return;
        var on = i === cur, name = b.getAttribute("data-name");
        if (b.getAttribute("data-on") === String(on)) return;
        b.setAttribute("data-on", String(on));
        b.innerHTML = on ? PAUSE : PLAY;
        b.setAttribute("aria-label", (on ? "Pause" : "Play") + " the " + name + " film");
      });
    };
    var pick = function () {
      if (chosen >= 0 && ratio[chosen] > 0.15) return chosen;
      chosen = -1;
      if (!auto) return -1;
      var best = -1, br = 0.35;
      ratio.forEach(function (r, i) { if (r > br) { br = r; best = i; } });
      return best;
    };
    var sync = function () {
      var next = (!d.hidden && pageReady) ? pick() : -1;
      films.forEach(function (f, i) { if (i !== next) { f.pause(); stopLoading(f); } });
      cur = next;
      if (next >= 0) films[next].play();
      setBtns();
    };
    films.forEach(function (f) { if (f.v) f.v.loop = true; });
    btns.forEach(function (b, i) {
      if (!b) return;
      b.hidden = false;
      b.addEventListener("click", function () {
        if (i === cur) {
          chosen = -1;
          if (autoOk) { auto = false; try { sessionStorage.setItem(KEY2, "1"); } catch (x) {} }
        } else {
          chosen = i;
          if (autoOk) { auto = true; try { sessionStorage.removeItem(KEY2); } catch (x) {} }
        }
        pageReady = true; sync();
      });
    });
    setBtns();
    if (hasIO) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var i = vis.indexOf(e.target); if (i >= 0) ratio[i] = e.isIntersecting ? e.intersectionRatio : 0; });
        sync();
      }, { threshold: [0, 0.15, 0.35, 0.5, 0.65, 0.8, 1] });
      vis.forEach(function (v) { if (v) io2.observe(v); });
    }
    d.addEventListener("visibilitychange", sync);
    if (!pageReady) w.addEventListener("load", function () { pageReady = true; setTimeout(sync, 120); }); else sync();
  })();

  /* Comparisons: one stage of fixed size, a switch chooses the state */
  d.querySelectorAll("[data-cmp]").forEach(function (box) {
    var btns = box.querySelectorAll(".cmp__switch button"), figs = box.querySelectorAll(".cmp__stage > figure"), live = box.querySelector("[data-cmp-live]");
    var show = function (i, say) {
      btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      figs.forEach(function (f, k) { if (k === i) f.removeAttribute("hidden"); else f.setAttribute("hidden", ""); });
      if (live && say) live.textContent = "Showing " + btns[i].textContent + ".";
    };
    btns.forEach(function (b, k) { b.addEventListener("click", function () { show(k, true); }); });
    show(parseInt(box.getAttribute("data-cmp"), 10) || 0, false);
  });

  /* A view that can be switched to the structure behind it */
  d.querySelectorAll("[data-toggle]").forEach(function (box) {
    var b = box.querySelector(".toggle__btn"), lab = b.querySelector("span");
    var t0 = lab.textContent, t1 = b.getAttribute("data-alt-label");
    b.hidden = false;
    b.addEventListener("click", function () {
      var on = !box.classList.contains("is-alt");
      box.classList.toggle("is-alt", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      lab.textContent = on ? t1 : t0;
    });
  });

  /* Image viewer: click or tap, Escape or the close button, focus goes back to the image */
  var viewer = d.querySelector(".viewer");
  if (viewer && viewer.showModal) {
    var vimg = viewer.querySelector("img"), vcap = viewer.querySelector(".viewer__cap"), opener = null;
    d.querySelectorAll("a[data-zoom]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        opener = a;
        var im = a.querySelector("img");
        vimg.src = a.getAttribute("href");
        vimg.alt = im ? im.alt : "";
        vcap.textContent = a.getAttribute("data-cap") || "";
        viewer.showModal();
      });
    });
    viewer.querySelector("[data-close]").addEventListener("click", function () { viewer.close(); });
    viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener("close", function () { vimg.removeAttribute("src"); if (opener) opener.focus(); });
  }

  /* Case study chapters: mark the chapter in view */
  var rail = d.querySelector(".rail");
  if (rail) {
    var links = [].slice.call(rail.querySelectorAll("a"));
    var secs = links.map(function (a) { return d.getElementById(a.getAttribute("href").slice(1)); });
    var cur = -1, ticking = false;
    var mark = function () {
      ticking = false;
      var y = w.innerHeight * 0.35, pick = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < y) pick = i; });
      if (pick !== cur) {
        cur = pick;
        links.forEach(function (a, i) { if (i === pick) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
      }
    };
    w.addEventListener("scroll", function () { if (!ticking) { ticking = true; w.requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  /* Journey highlight: buttons dim the other customer group in a diagram */
  d.querySelectorAll("[data-hl]").forEach(function (box) {
    var sw = box.querySelector(".hl__switch"), live = box.querySelector("[data-hl-live]");
    if (!sw) return;
    var btns = [].slice.call(sw.querySelectorAll("button"));
    sw.hidden = false;
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        var k = b.getAttribute("data-hl-k");
        if (k === "all") box.removeAttribute("data-hl-on"); else box.setAttribute("data-hl-on", k);
        if (live) live.textContent = b.getAttribute("data-hl-say");
      });
    });
  });

  /* Coming back: the browser restores the scroll position; this puts the keyboard focus back on the project link used */
  var KEY = "ir-return";
  d.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[id][href]") : null;
    if (!a) return;
    try { sessionStorage.setItem(KEY, location.pathname + "|" + a.id); } catch (x) {}
  });
  w.addEventListener("pageshow", function (e) {
    var nav = w.performance && performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
    if (!(e.persisted || (nav && nav.type === "back_forward"))) return;
    var v = null;
    try { v = sessionStorage.getItem(KEY); } catch (x) {}
    if (!v) return;
    var p = v.split("|"), el = p[0] === location.pathname ? d.getElementById(p[1]) : null;
    if (el) el.focus({ preventScroll: true });
  });

  /* Showreel */
  d.querySelectorAll(".reel").forEach(function (box) {
    var v = box.querySelector("video"), b = box.querySelector(".btn");
    if (!v || !b) return;
    b.addEventListener("click", function () {
      v.setAttribute("controls", ""); v.play(); box.classList.add("is-playing"); v.focus();
    });
  });

  /* Client films in a dialog */
  var dlg = d.querySelector(".player");
  var clips = d.querySelectorAll(".clip");
  if (dlg && clips.length && dlg.showModal) {
    var pv = dlg.querySelector("video"), title = dlg.querySelector(".player__bar p"), idx = 0, op = null;
    var load = function (i) {
      idx = (i + clips.length) % clips.length;
      var c = clips[idx];
      pv.src = c.getAttribute("data-src");
      title.textContent = c.getAttribute("data-title");
      pv.play().catch(function () {});
    };
    clips.forEach(function (c, i) {
      c.addEventListener("click", function () { op = c; dlg.showModal(); load(i); });
    });
    dlg.querySelector("[data-prev]").addEventListener("click", function () { load(idx - 1); });
    dlg.querySelector("[data-next]").addEventListener("click", function () { load(idx + 1); });
    dlg.querySelector("[data-close]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { pv.pause(); pv.removeAttribute("src"); pv.load(); if (op) op.focus(); });
  } else {
    clips.forEach(function (c) { c.addEventListener("click", function () { w.location.href = c.getAttribute("data-src"); }); });
  }

  /* Campaign videos play only while visible, never with reduced motion, and each has its own pause button */
  var loops = d.querySelectorAll(".wall video");
  var autoLoop = !reduce && !saveData && hasIO;
  loops.forEach(function (v) {
    var b = v.parentNode.querySelector(".wall__btn");
    if (!b) return;
    var name = b.getAttribute("aria-label").replace(/^Pause the /, "");
    var setB = function (playing) {
      b.textContent = playing ? "Pause" : "Play";
      b.setAttribute("aria-label", (playing ? "Pause the " : "Play the ") + name);
    };
    v.addEventListener("play", function () { setB(true); });
    v.addEventListener("pause", function () { setB(false); });
    setB(false);
    b.addEventListener("click", function () {
      if (v.paused) { v.removeAttribute("data-stopped"); v.play().catch(function () {}); }
      else { v.setAttribute("data-stopped", ""); v.pause(); }
    });
  });
  if (loops.length && autoLoop) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { if (!e.target.hasAttribute("data-stopped")) e.target.play().catch(function () {}); }
        else e.target.pause();
      });
    }, { threshold: 0.3 });
    loops.forEach(function (v) { vo.observe(v); });
  }

  /* v11.13: two wire sheets turn slowly in space across the opening of the home page (owner, 18 Dec 2026: "a háló ne
     ilyen gumós legyen az animációban, hanem legyen mint a másik, csak kisebb, és forogjon is, mint azon az oldalon,
     ahonnan néztük"). An original drawing. Both sheets are the same rigid net of fine lines on a saddle shaped surface
     with a gentle wave: the large one on the right, a copy half its size in the top left corner, turned through its
     middle (upside down and left to right). Each turns around its own upright axis, leaning slightly, seen in
     perspective. The saddle looks the same after half a turn, so every 20 s the sheets go from a flat net to a folded
     sweep and back; turned through the middle, they come towards each other and part again and never touch. Nearer
     lines are a little darker and thicker. On mid sized screens the large sheet sits further right and is smaller, to
     stay clear of the text. One still frame (the fold) with reduced motion or data saving. It pauses while off screen
     or in a hidden tab, draws at most 30 frames a second, and is decoration only (aria-hidden, no pointer events). */
  var meshes = d.querySelectorAll("canvas.mesh");
  if (meshes.length && meshes[0].getContext) (function () {
    var cvs = [].slice.call(meshes), ctxs = cvs.map(function (c) { return c.getContext("2d"); }), still = reduce || saveData;
    var W = 0, H = 0, dpr = 1, T = 12, raf = 0, prev = 0, last = 0, on = !hasIO, lay = null;   /* T 12: it starts on the fold */
    var PER = 40, M = 40, D = 4.2;   /* seconds per turn, points per line, distance of the eye (in sheet half heights) */
    var LAY = {   /* x, y: where the large sheet turns (fractions of the opening); s: its half width (of the width); k: the
                     small copy's size against it; sx, sy: where the small copy turns; n: lines each way; a: ink of the
                     farthest and the nearest line; lw: line width */
      wide:   {x: .85, y: .44, s: .24, k: .5, sx: .07, sy: .1, n: 30, a: [.05, .3], lw: .65},
      narrow: {x: .9, y: .15, s: .4, k: .5, sx: .06, sy: .05, n: 22, a: [.05, .28], lw: .5}
    };
    var BX = 1.5, BY = 1, KZ = 1, WV = .15;   /* the sheet: half width, half height, saddle depth, a gentle wave */
    var px, py, pz, qx, qy, qz, lines = 0, big = {x: 0, y: 0, s: 0};
    function plan() {   /* the sheet in its own space: n lines across and n along, M points each */
      var n = lay.n, i, j, k = 0, a, b, u, v;
      lines = 2 * n; px = new Float32Array(lines * M); py = new Float32Array(lines * M); pz = new Float32Array(lines * M);
      qx = new Float32Array(lines * M); qy = new Float32Array(lines * M); qz = new Float32Array(lines * M);
      for (i = 0; i < lines; i++) for (j = 0; j < M; j++, k++) {
        a = -1 + 2 * (i % n) / (n - 1); b = -1 + 2 * j / (M - 1);
        if (i < n) { u = a; v = b; } else { u = b; v = a; }
        px[k] = BX * u; py[k] = BY * v; pz[k] = KZ * u * v + WV * Math.sin(2.2 * u) * Math.cos(1.6 * v);
      }
    }
    function shape() {   /* on mid sized screens the text runs wider, so the large sheet moves right and up and gets smaller */
      lay = (w.innerWidth || W) < 600 ? LAY.narrow : LAY.wide; plan();
      var m = lay === LAY.wide ? Math.max(0, Math.min(1, (1312 - W) / 760)) : 0;
      big.x = lay.x + .07 * m; big.y = lay.y - .1 * m; big.s = lay.s - .05 * m;
    }
    function turn(t) {   /* turns the sheet to time t and projects it in perspective, in sheet units */
      var th = 6.2832 * t / PER, pitch = -.42 + .1 * Math.sin(th * .5), roll = .38 + .08 * Math.sin(th * .75 + 1);
      var cy = Math.cos(th), sy = Math.sin(th), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
      for (var k = 0; k < px.length; k++) {
        var x = px[k], y = py[k], z = pz[k];
        var x1 = x * cy + z * sy, z1 = z * cy - x * sy;      /* around the upright axis */
        var y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;    /* leaning back */
        var f = D / (D - z2);
        qx[k] = (x1 * cr - y2 * sr) * f; qy[k] = (x1 * sr + y2 * cr) * f; qz[k] = z2;   /* leaning sideways */
      }
    }
    function sheet(ctx, cx, cy, sc) {   /* a negative sc draws the copy turned through its middle */
      var a0 = lay.a[0], a1 = lay.a[1], i, j, k, zs, e;
      for (i = 0; i < lines; i++) {
        ctx.beginPath(); zs = 0;
        for (j = 0, k = i * M; j < M; j++, k++) {
          zs += qz[k];
          if (j) ctx.lineTo(cx + qx[k] * sc, cy + qy[k] * sc); else ctx.moveTo(cx + qx[k] * sc, cy + qy[k] * sc);
        }
        e = Math.max(0, Math.min(1, (zs / M + 1.3) / 2.6));   /* 0 far, 1 near */
        ctx.globalAlpha = a0 + (a1 - a0) * Math.pow(e, 1.4); ctx.lineWidth = lay.lw * (.8 + .4 * e); ctx.stroke();
      }
    }
    function draw(t) {
      turn(t);
      var sc = big.s * W / BX;
      for (var i = 0; i < ctxs.length && i < 2; i++) {
        var ctx = ctxs[i]; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
        ctx.strokeStyle = "rgb(16,31,50)"; ctx.lineJoin = "round";
        if (i) sheet(ctx, lay.sx * W, lay.sy * H, -sc * lay.k); else sheet(ctx, big.x * W, big.y * H, sc);
        ctx.globalAlpha = 1;
      }
    }
    function size() {
      var r = cvs[0].getBoundingClientRect(); dpr = Math.min(w.devicePixelRatio || 1, 2); W = r.width; H = r.height;
      cvs.forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }); shape(); draw(T);
    }
    function frame(now) {
      raf = 0; if (!on || d.hidden || still) { prev = 0; return; }
      if (prev) T += Math.min(now - prev, 100) / 1000; prev = now;
      if (now - last >= 33) { last = now; draw(T); }
      raf = w.requestAnimationFrame(frame);
    }
    function go() { if (!raf && on && !d.hidden && !still) raf = w.requestAnimationFrame(frame); }
    size();
    if ("ResizeObserver" in w) new ResizeObserver(size).observe(cvs[0]); else w.addEventListener("resize", size);
    if (hasIO) new IntersectionObserver(function (es) { on = es[es.length - 1].isIntersecting; go(); }).observe(cvs[0]);
    d.addEventListener("visibilitychange", function () { prev = 0; go(); });
    go();
  })();
})();
