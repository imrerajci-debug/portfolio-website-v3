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
  /* v16: a film with data-src-m shows the 16:10 film on portrait tablets (768 to 1023 px, the card stacked) and from 1280 px,
     the 4:5 film on phones and from 1024 to 1279 px (v16.1) */
  var wideFilm = w.matchMedia ? w.matchMedia("(min-width: 768px) and (max-width: 1023.98px), (min-width: 1280px)") : null;
  var Film = function (root) {
    var scr = root.querySelector(".dev__scr, .wk__film");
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
    var v = this.v, m = v.hasAttribute("data-src-m") && !(wideFilm && wideFilm.matches);
    var ws = (v.getAttribute(m ? "data-w-m" : "data-w") || "").split(" ").map(Number).filter(Boolean);
    var px = this.scr.getBoundingClientRect().width * (w.devicePixelRatio || 1), pick = ws[ws.length - 1];
    for (var i = 0; i < ws.length; i++) { if (ws[i] >= px - 1) { pick = ws[i]; break; } }   // never upscale a film
    return v.getAttribute(m ? "data-src-m" : "data-src") + "-" + pick + (av1 && v.hasAttribute("data-av1") ? ".av1" : "") + ".mp4";
  };
  Film.prototype.load = function () {
    if (this.loaded || !this.v) return;
    this.loaded = true; this.v.src = this.src(); this.v.preload = "auto";
  };
  Film.prototype.play = function (fail) {
    if (!this.v) return;
    this.load();
    var p = this.v.play(); if (p && p.catch) p.catch(function (e) { if (fail) fail(e && e.name); });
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
    var vis = cards.map(function (c) { return c.querySelector(".card__vis, .wk__vis"); });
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
        var on = i === cur && !!films[i].v && !films[i].v.paused, name = b.getAttribute("data-name");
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
      ratio.forEach(function (r, i) { if (r > br && !films[i].failed) { br = r; best = i; } });
      return best;
    };
    /* v16.1: a film the browser does not let start by itself shows Play and stops loading, and no film starts by itself
       for the rest of this page view (nothing is stored); a film that does not load is skipped until its button is pressed */
    var refuse = function (i, why) {
      if (why === "AbortError" || i !== cur) return;              // interrupted by a pause or a new source: nothing went wrong
      if (why === "NotAllowedError") auto = false; else films[i].failed = true;
      if (chosen === i) chosen = -1;
      sync();
    };
    var sync = function () {
      if (d.hidden) { films.forEach(function (f) { f.pause(); }); return; }   // a hidden tab only pauses, nothing is fetched again
      var next = pageReady ? pick() : -1;
      films.forEach(function (f, i) {
        if (i === next) return;
        var handover = i === cur && !!f.v && !f.v.paused && (next >= 0 || ratio[i] === 0);
        f.pause(); stopLoading(f);
        if (handover && f.loaded) { f.rewind(); f.scr.classList.remove("is-ready"); }   // back on screen it starts from its first frame, the poster
      });
      cur = next;
      if (next >= 0) films[next].play(function (why) { refuse(next, why); });
      setBtns();
    };
    films.forEach(function (f, i) {
      if (!f.v) return;
      f.v.loop = true;
      f.v.addEventListener("play", setBtns); f.v.addEventListener("pause", setBtns);
      f.v.addEventListener("error", function () { refuse(i, "error"); }, true);
    });
    btns.forEach(function (b, i) {
      if (!b) return;
      b.hidden = false;
      b.addEventListener("click", function () {
        if (i === cur && !films[i].v.paused) {
          chosen = -1;
          if (autoOk) { auto = false; try { sessionStorage.setItem(KEY2, "1"); } catch (x) {} }
        } else {
          chosen = i; films[i].failed = false;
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
    /* v16: crossing 1280 px swaps the 4:5 and the 16:10 film; a loaded film starts again in the other format */
    var swap = function () {
      films.forEach(function (f) {
        if (!f.v || !f.loaded || !f.v.hasAttribute("data-src-m")) return;
        f.v.pause(); f.v.removeAttribute("src"); try { f.v.load(); } catch (e) {}
        f.loaded = false; f.scr.classList.remove("is-ready");
      });
      sync();
    };
    if (wideFilm) { if (wideFilm.addEventListener) wideFilm.addEventListener("change", swap); else if (wideFilm.addListener) wideFilm.addListener(swap); }
    if (!pageReady) w.addEventListener("load", function () { pageReady = true; setTimeout(sync, 120); }); else sync();
  })();

  /* Comparisons: below 1024 px one stage of fixed size and a switch chooses the state; from 1024 px every state
     shows side by side and the switch is not needed (v12.1) */
  var wideCmp = w.matchMedia ? w.matchMedia("(min-width: 1024px)") : null;
  d.querySelectorAll("[data-cmp]").forEach(function (box) {
    var btns = box.querySelectorAll(".cmp__switch button"), figs = box.querySelectorAll(".cmp__stage > figure"), live = box.querySelector("[data-cmp-live]");
    var cur = parseInt(box.getAttribute("data-cmp"), 10) || 0;
    var show = function (i, say) {
      cur = i;
      btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      if (box.classList.contains("cmp--all")) return;
      figs.forEach(function (f, k) { if (k === i) f.removeAttribute("hidden"); else f.setAttribute("hidden", ""); });
      if (live && say) live.textContent = "Showing " + btns[i].textContent + ".";
    };
    var mode = function () {
      var all = !!(wideCmp && wideCmp.matches);
      box.classList.toggle("cmp--all", all);
      if (all) figs.forEach(function (f) { f.removeAttribute("hidden"); }); else show(cur, false);
    };
    btns.forEach(function (b, k) { b.addEventListener("click", function () { show(k, true); }); });
    mode();
    if (wideCmp) { if (wideCmp.addEventListener) wideCmp.addEventListener("change", mode); else if (wideCmp.addListener) wideCmp.addListener(mode); }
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

  /* Touch screens (v14 case study): the enlarge badge shows for a moment when an image first comes into view, so it
     never stays on top of the screenshot */
  if (w.matchMedia && w.matchMedia("(hover: none)").matches && "IntersectionObserver" in w) {
    var hint = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = e.target;
        hint.unobserve(a);
        a.classList.add("is-hint");
        setTimeout(function () { a.classList.remove("is-hint"); }, 2400);
      });
    }, { threshold: 0.6 });
    d.querySelectorAll(".gx a[data-zoom]").forEach(function (a) { hint.observe(a); });
  }

  /* Goldbach (v15.1): on phones the larger view of a wide screenshot fits the screen height, never above its own size,
     and pans sideways; a tall one fits the width and scrolls. Only for the viewer marked viewer--pan, below 768 px. */
  if (viewer && viewer.showModal && viewer.classList.contains("viewer--pan") && w.matchMedia) {
    var panQ = w.matchMedia("(max-width: 767px)"), panBox = viewer.querySelector(".viewer__pan");
    var panFit = function () {
      vimg.style.width = ""; vimg.style.height = "";
      viewer.classList.remove("is-wide", "is-tall");
      if (!panQ.matches || !panBox || !vimg.naturalWidth) return;
      var cssw = parseFloat(opener && opener.getAttribute("data-cssw")) || vimg.naturalWidth / 2;
      var cssh = vimg.naturalHeight * cssw / vimg.naturalWidth;
      if (vimg.naturalWidth >= vimg.naturalHeight) {
        vimg.style.height = Math.round(Math.min(panBox.clientHeight, cssh)) + "px";
        vimg.style.width = "auto";
        viewer.classList.add("is-wide");
      } else {
        vimg.style.width = Math.round(Math.min(panBox.clientWidth, cssw)) + "px";
        vimg.style.height = "auto";
        viewer.classList.add("is-tall");
      }
      panBox.scrollLeft = 0; panBox.scrollTop = 0;
    };
    vimg.addEventListener("load", panFit);
    w.addEventListener("resize", function () { if (viewer.open) panFit(); });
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

  /* v11.14 and v11.15: two arched wire nets breathe across the opening of the home page and sway a little in space.
     v11.14 (owner, 18 Dec 2026, after v11.13 had made a square grid of them: "miért csináltál négyzeteket belőle? Annak
     íves hálóknak kéne lennie"): each net is built on the owner's arc of v11.10, the edge that falls from the top right
     and sweeps softly into the bottom line: arcs that shrink from that edge towards the bottom right corner, crossed by
     lines running into the corner. The net is bent both ways like a shell, so every line stays a curve from every side.
     The small net is the same net at less than half the size, turned through its middle into the top left corner.
     v11.15 (owner: "A ket vege mindkettonek mindig legyen kifadeelve", then "A lelegzo mozgas maradjon meg / Ami az
     elejen volt", and the shape should change only a little): both ends of each net always fade out along the arc, and
     every line fades out before the edges of the drawing, so no line ends in a hard cut. Both nets breathe as at the
     beginning (v11.10): in one slow, even breath (9 s) the small net grows out of its corner and the large one out of
     the bottom right corner, so the two come towards each other and part again; they never touch. Instead of turning
     all the way round, each net only sways a little in space (about 20 degrees either way around its upright axis over
     27 s, leaning slightly, in perspective), so its shape changes only a little. Nearer lines are a little darker. One
     still frame (the arc, mid breath) with reduced motion or data saving. It pauses while off screen or in a hidden
     tab, draws at most 30 frames a second, and is decoration only (aria-hidden, no pointer events). An original
     drawing. */
  var meshes = d.querySelectorAll("canvas.mesh");
  if (meshes.length && meshes[0].getContext) (function () {
    var cvs = [].slice.call(meshes), ctxs = cvs.map(function (c) { return c.getContext("2d"); }), still = reduce || saveData;
    var W = 0, H = 0, dpr = 1, T = 0, raf = 0, prev = 0, last = 0, on = !hasIO, lay = null;
    var PS = 27, SW = .35, M = 56, RMIN = .3, BZ = .2, WZ = -.3;   /* seconds per sway, how far it sways (radians), points
                                                                      per line, size of the innermost arc, bend across and
                                                                      along the arcs (of the height, U) */
    var BR = 9, BS = 1, BL = 1;   /* seconds per breath; how far the small and the large net have grown just now */
    var FE = .3, EF = .12, ED = 0, TOL = .012;   /* how much of each end of the arc fades out; how far from the edges of
                                                    the drawing the lines fade out (of its shorter side); the ink step of
                                                    these fades (fine enough not to show) */
    /* the owner's edge as a cubic Bézier (start, two handles, end); x is a fraction of the opening's width, y of the height
       of the drawing. It leaves the top straight down and arrives at the bottom line along it. */
    var EDGE = [[.8616, 0], [.8616, .4935], [.6224, .7959], [.4879, .7959]];
    var LAY = {   /* ly: the height at which the edge lands (1 = the bottom line; on phones it lands in the fade above the
                     mission line, see main.css); lx: how much of the width the net takes (narrower on mid sized screens,
                     so its edge stays clear of the text); u: on phones the height the net is drawn to is at most this
                     many widths (the text runs longer on narrow phones and makes the canvas taller, the net keeps its
                     proportions); n: lines each way; a: ink of the lightest and darkest lines; k: size of the small net;
                     b: how much the small and the large net grow and shrink in a breath */
      wide:   {ly: 1, n: 30, lw: .7, a: [.05, .3], k: .4, b: [.16, .08]},
      narrow: {ly: .6, lx: .85, u: 1.25, n: 16, lw: .55, a: [.045, .26], k: .45, b: [.16, .08]}
    };
    function curve(P, fx, fy, ox, oy, n, t0) {   /* the Bézier P (scaled, then moved) from t0 to 1, resampled to n points evenly
                                                    along it; t0 below 0 continues the arc smoothly beyond its start */
      var Q = P.map(function (p) { return [ox + p[0] * fx, oy + p[1] * fy]; }), raw = [], L = [0], i, j, t, u, a, b, c, e;
      for (i = 0; i <= 256; i++) {
        t = t0 + (1 - t0) * i / 256; u = 1 - t; a = u * u * u; b = 3 * u * u * t; c = 3 * u * t * t; e = t * t * t;
        raw.push([a * Q[0][0] + b * Q[1][0] + c * Q[2][0] + e * Q[3][0], a * Q[0][1] + b * Q[1][1] + c * Q[2][1] + e * Q[3][1]]);
      }
      for (i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
      var out = new Float32Array(2 * n);
      for (i = 0, j = 0; i < n; i++) {
        var s = L[L.length - 1] * i / (n - 1); while (j < L.length - 2 && L[j + 1] < s) j++;
        var f = (s - L[j]) / (L[j + 1] - L[j] || 1);
        out[2 * i] = raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f; out[2 * i + 1] = raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f;
      }
      return out;
    }
    var o = [0, 0];
    function at(C, u) {   /* point at u (0..1) along the curve, into o */
      var m = C.length / 2 - 1, x = Math.max(0, Math.min(m, u * m)), k = Math.min(m - 1, x | 0), f = x - k;
      o[0] = C[2 * k] + (C[2 * k + 2] - C[2 * k]) * f; o[1] = C[2 * k + 1] + (C[2 * k + 3] - C[2 * k + 1]) * f;
    }
    var U = 0, AY = 0, AX = 0, CY = 0, lines = [], px, py, pz, qx, qy, qz, fa;
    function fade(t) {   /* 0 at both ends of the arc, 1 from FE inwards, softly */
      var a = Math.max(0, Math.min(1, t / FE, (1 - t) / FE)); return a * a * (3 - 2 * a);
    }
    function edge(X, Y) {   /* 0 on the edges of the drawing, 1 from ED inwards, softly */
      var a = Math.max(0, Math.min(1, X / ED, (W - X) / ED, Y / ED, (H - Y) / ED)); return a * a * (3 - 2 * a);
    }
    function shape() {   /* the net at rest, in canvas pixels for this size, and the middle it turns around */
      lay = (w.innerWidth || W) < 600 ? LAY.narrow : LAY.wide;   /* the same width as the phone fade in main.css */
      var lx = lay.lx || Math.max(0.7, Math.min(1, 0.7 + 0.3 * (W - 704) / 608)), n = lay.n, i, j, k = 0, m, s, t, r, v;
      var t0 = 0, t1 = 1, sx = 0, sy = 0, c = 0, CE;
      U = lay.u ? Math.min(H, W * lay.u) : H; AY = U * lay.ly; ED = EF * Math.min(W, H);
      CE = curve(EDGE, W * lx, AY / .7959, W * (1 - lx), 0, 200, -0.12); m = CE.length / 2;
      for (i = 0; i < m; i++) if (CE[2 * i + 1] < 0) t0 = i / (m - 1); else break;     /* the part of the edge inside the canvas */
      for (i = m - 1; i >= 0; i--) if (CE[2 * i + 1] > AY) t1 = i / (m - 1); else break;
      lines = [];
      for (i = 0; i < n; i++) { s = Math.pow(i / (n - 1), 1.35); lines.push({d: 0, u: s, e: 1 - s}); }   /* arcs, closer and darker near the edge */
      for (i = 0; i < n; i++) lines.push({d: 1, u: i / (n - 1), e: .42});                               /* lines into the corner */
      px = new Float32Array(lines.length * M); py = new Float32Array(lines.length * M); pz = new Float32Array(lines.length * M);
      qx = new Float32Array(lines.length * M); qy = new Float32Array(lines.length * M); qz = new Float32Array(lines.length * M);
      fa = new Float32Array(lines.length * M);
      for (i = 0; i < lines.length; i++) for (j = 0; j < M; j++, k++) {
        v = j / (M - 1); s = lines[i].d ? v : lines[i].u; t = lines[i].d ? lines[i].u : v;   /* s from the edge to the corner, t along the edge */
        at(CE, t0 + (t1 - t0) * t); r = 1 - (1 - RMIN) * s;
        px[k] = W + r * (o[0] - W); py[k] = AY + r * (o[1] - AY);
        pz[k] = U * (BZ * Math.sin(Math.PI * s) + WZ * Math.sin(Math.PI * t)); fa[k] = fade(t);
        if (px[k] >= 0 && px[k] <= W && py[k] >= 0 && py[k] <= AY) { sx += px[k]; sy += py[k]; c++; }
      }
      AX = c ? sx / c : W * .8; CY = c ? sy / c : AY / 2;
    }
    function turn(t) {   /* sways the net to time t and projects it in perspective */
      var th = SW * Math.sin(6.2832 * t / PS), ph = .2 + .06 * Math.sin(3.1416 * t / PS), D = 1.8 * W;
      var c1 = Math.cos(th), s1 = Math.sin(th), c2 = Math.cos(ph), s2 = Math.sin(ph);
      for (var k = 0; k < px.length; k++) {
        var x = px[k] - AX, y = py[k] - CY, z = pz[k];
        var x1 = x * c1 - z * s1, z1 = x * s1 + z * c1;      /* around the upright axis */
        var y2 = y * c2 - z1 * s2, z2 = y * s2 + z1 * c2;    /* leaning back */
        var f = D / (D - z2);
        qx[k] = AX + x1 * f; qy[k] = CY + y2 * f; qz[k] = z2;
      }
    }
    function net(ctx, small) {   /* each line in pieces of equal ink: whole where it does not fade, in fine steps where it does */
      var a0 = lay.a[0], a1 = lay.a[1], kk = lay.k, dz = .6 * U, i, j, k, X, Y, pX = 0, pY = 0, g, pg = 0, zs, e, A, q, n, l;
      for (i = 0; i < lines.length; i++) {
        for (j = 0, k = i * M, zs = 0; j < M; j++, k++) zs += qz[k];
        e = Math.max(0, Math.min(1, .5 + zs / M / dz));   /* 0 far, 1 near */
        A = a0 + (a1 - a0) * Math.pow(lines[i].e, 1.4) * (.7 + .6 * e); q = Math.ceil(A / TOL);
        ctx.lineWidth = lay.lw * (.8 + .4 * lines[i].e); l = -1;
        for (j = 0, k = i * M; j < M; j++, k++) {
          X = qx[k]; Y = qy[k];
          if (small) { X = kk * BS * (W - X); Y = kk * BS * (AY - Y); }   /* turned through its middle into the top left */
          else { X = W + BL * (X - W); Y = AY + BL * (Y - AY); }          /* each grows out of its corner as it breathes */
          g = fa[k] * edge(X, Y);   /* how much of the line's ink this point keeps */
          if (j) {
            n = Math.round((pg + g) * .5 * q);   /* ink step of this piece */
            if (n !== l) { if (l > 0) { ctx.globalAlpha = A * l / q; ctx.stroke(); } l = n; ctx.beginPath(); ctx.moveTo(pX, pY); }
            ctx.lineTo(X, Y);
          }
          pX = X; pY = Y; pg = g;
        }
        if (l > 0) { ctx.globalAlpha = A * l / q; ctx.stroke(); }
      }
    }
    function draw(t) {
      var b = Math.sin(6.2832 * t / BR);   /* the breath: 0 at the start, 1 closest, -1 furthest apart; even and smooth */
      BS = 1 + lay.b[0] * b; BL = 1 + lay.b[1] * b; turn(t);
      for (var i = 0; i < ctxs.length && i < 2; i++) {
        var ctx = ctxs[i]; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
        ctx.strokeStyle = "rgb(16,31,50)"; ctx.lineJoin = "round"; net(ctx, i === 1); ctx.globalAlpha = 1;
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
