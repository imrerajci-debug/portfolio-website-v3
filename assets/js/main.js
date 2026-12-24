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
  var webm = false;   /* v18: a film marked data-webm also comes as a smaller AV1 file in WebM */
  try { webm = d.createElement("video").canPlayType('video/webm; codecs="av01.0.09M.08"') === "probably"; } catch (e) { webm = false; }
  /* v16: a film with data-src-m shows the 16:10 film on portrait tablets (768 to 1023 px, the card stacked) and from 1280 px,
     the 4:5 film on phones and from 1024 to 1279 px (v16.1) */
  var wideFilm = w.matchMedia ? w.matchMedia("(min-width: 768px) and (max-width: 1023.98px), (min-width: 1280px)") : null;
  var Film = function (root) {
    var scr = root.querySelector(".dev__scr, .wk__film, .hzf__scr");
    this.scr = scr; this.v = scr ? scr.querySelector("video") : null; this.loaded = false;
    var self = this;
    if (this.v) {
      this.v.muted = true;
      this.v.addEventListener("playing", function () { scr.classList.add("is-ready"); });
    }
    this.dur = this.v ? parseFloat(this.v.getAttribute("data-dur")) || 15 : 15;
    this.failed = false;
    this.mp4 = false; this.want = false; this.fail = null;
    if (this.v) this.v.addEventListener("error", function (e) {
      if (!self.v.error || self.toMp4()) { e.stopImmediatePropagation(); return; }   // an old event, or the MP4 takes over
      self.failed = true;
    }, true);
  };
  Film.prototype.src = function () {
    var v = this.v, own = v.getAttribute("data-mq"), mq = own && w.matchMedia ? w.matchMedia(own) : wideFilm, m = v.hasAttribute("data-src-m") && !(mq && mq.matches);
    var ws = (v.getAttribute(m ? "data-w-m" : "data-w") || "").split(" ").map(Number).filter(Boolean);
    var px = this.scr.getBoundingClientRect().width * (w.devicePixelRatio || 1), pick = ws[ws.length - 1];
    for (var i = 0; i < ws.length; i++) { if (ws[i] >= px - 1) { pick = ws[i]; break; } }   // never upscale a film
    return v.getAttribute(m ? "data-src-m" : "data-src") + "-" + pick + (webm && !this.mp4 && v.hasAttribute("data-webm") ? ".webm" : (av1 && v.hasAttribute("data-av1") ? ".av1" : "") + ".mp4");
  };
  Film.prototype.toMp4 = function () {   /* v18: when a WebM does not play after all, the MP4 takes over */
    if (this.mp4 || !/\.webm$/.test(this.v.getAttribute("src") || "")) return false;
    this.mp4 = true; this.loaded = false; if (this.want) this.play(this.fail);
    return true;
  };
  Film.prototype.load = function () {
    if (this.loaded || !this.v) return;
    this.loaded = true; this.v.src = this.src(); this.v.preload = "auto";
  };
  Film.prototype.play = function (fail) {
    if (!this.v) return;
    this.want = true; this.fail = fail; this.load();
    var self = this, s = this.v.getAttribute("src"), p = this.v.play();
    if (p && p.catch) p.catch(function (e) {
      if (s !== self.v.getAttribute("src")) return;                                  // about a source that has been replaced since
      if (e && e.name === "NotSupportedError" && self.toMp4()) return;
      if (fail) fail(e && e.name);
    });
  };
  Film.prototype.pause = function () { this.want = false; if (this.v && !this.v.paused) this.v.pause(); };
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
    /* v18: a film with its own phone composition changes over when the screen crosses that width */
    var own = f.v.getAttribute("data-mq"), mq = own && w.matchMedia ? w.matchMedia(own) : null, swap = function () {
      if (!f.loaded) return;
      f.v.pause(); f.scr.classList.remove("is-ready"); f.loaded = false; f.v.removeAttribute("src"); f.v.load(); sync();
    };
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", swap); else if (mq.addListener) mq.addListener(swap); }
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

  /* Touch screens (every page since v34): the enlarge badge shows for a moment when an image first comes into view, so it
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
    d.querySelectorAll("a[data-zoom]").forEach(function (a) { hint.observe(a); });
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

  /* v20: the shape and the window of the project cards move a little against the page while it scrolls. Browsers with scroll driven animations do
     this in the stylesheet; for the others the same values are set here, only for cards on the screen, and never with reduced motion */
  var stages = [].slice.call(d.querySelectorAll(".wk__stage"));
  if (stages.length && hasIO && !reduce && !(w.CSS && CSS.supports && CSS.supports("animation-timeline: view()"))) (function () {
    var parts = [], raf = 0, pad = 0, seen = stages.map(function () { return false; });
    var measure = function () {
      parts.forEach(function (p) { p.e.style.translate = ""; }); parts = []; pad = parseFloat(getComputedStyle(d.documentElement).scrollPaddingTop) || 0;   /* view() counts from below the header, too */
      stages.forEach(function (s, i) {
        var u = s.offsetHeight / parseFloat(getComputedStyle(s).getPropertyValue("--h"));   /* pixels per unit of the stage */
        var c = s.parentNode, shift = c.getBoundingClientRect().top, top = 0, n = c; while (n) { top += n.offsetTop; n = n.offsetParent; }   /* where the card lies, whether it has faded up yet or not */
        [].forEach.call(s.querySelectorAll(".wk__net, .wk__win"), function (e) {
          var r = e.getBoundingClientRect(); if (r.height) parts.push({ e: e, i: i, top: top + r.top - shift, h: r.height, d: (e.classList.contains("wk__win") ? -24 : 22) * u });
        });
      });
      draw();
    };
    var draw = function () {
      raf = 0; var y = w.scrollY, vh = w.innerHeight;
      parts.forEach(function (p) { if (seen[p.i]) p.e.style.translate = "0 " + (p.d * (2 * Math.max(0, Math.min(1, (y + vh - p.top) / (vh - pad + p.h))) - 1)).toFixed(2) + "px"; });
    };
    var ask = function () { if (!raf && seen.indexOf(true) >= 0) raf = w.requestAnimationFrame(draw); };
    var io3 = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[stages.indexOf(e.target)] = e.isIntersecting; }); ask(); }, { rootMargin: "15% 0px" });
    stages.forEach(function (s) { io3.observe(s); });
    w.addEventListener("scroll", ask, { passive: true }); w.addEventListener("resize", measure); w.addEventListener("load", measure);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
    if ("ResizeObserver" in w) { var ro = new ResizeObserver(measure); [].forEach.call(d.querySelectorAll(".wk__net"), function (c) { ro.observe(c); }); }   /* the shapes get their size when the card comes near */
    measure();
  })();

  /* v22: behind the window of each project card stands a simple shape of the same fine lines as the net of the opening: a sphere, an hourglass and a ring
     (23 Dec 2026, the owner's wish). An original drawing: every shape is a profile turned around its axis, lines along the profile and lines around it,
     seen in perspective; near lines are darker, far lines show through. It turns a little while the page scrolls, runs out softly and rests. One still
     drawing with reduced motion or data saving; drawn only near the screen; decoration only (aria-hidden, no pointer events). */
  var nets = [].slice.call(d.querySelectorAll("canvas.wk__net"));
  if (nets.length && nets[0].getContext) (function () {
    var still = reduce || saveData, TAU = Math.PI * 2, D = 4.2, A0 = 0.035, A1 = 0.155, STEP = 12, raf = 0, prev = 0, last = 0;
    var wide = w.matchMedia("(min-width:1280px)"), mid = w.matchMedia("(min-width:600px)");
    /* p: from v (-1 to 1 along the profile) to radius and height; along: number of lines along the profile, around: number of lines around the axis, v:
       their places; at: middle on the stage in its units (0, 0 is the window's top left corner), size, two tilts, and the paper that just holds the
       shape (left, top, right, bottom); on phones, where all three start at the text's left edge, from 600 px, from 1280 px. Each shape stands whole
       inside the card and keeps clear of the texts */
    var S = {
      sphere: { along: 36, around: 17, p: function (v) { var a = v * Math.PI / 2; return [Math.cos(a), Math.sin(a)]; }, v: function (j) { return -1 + (j + 1) / 9; },
        end: function (i) { return i % 6 && i % 2 ? 0.78 : 0.89; },   /* like the lines of a globe, they stop before the pole */
        at: [[68, 18, 97, 0.5, 0.5, -36, -86, 172, 122], [24, 48, 92, 0.5, 0.5, -75, -51, 123, 147], [-4, 76, 130, 0.5, 0.5, -142, -62, 134, 214]] },
      hourglass: { along: 32, around: 15, p: function (v) { return [0.22 * Math.sqrt(1 + 6.6 * v * v), 1.1 * v]; }, v: function (j) { return -1 + j / 7; },
        at: [[105, -8, 104, 0.6, 1.2, -36, -97, 232, 105], [12, 88, 106, 0.45, 0.25, -92, -50, 97, 228], [-10, 105, 128, 0.42, 0.22, -131, -62, 90, 271]] },
      ring: { along: 60, around: 12, p: function (v) { var a = v * Math.PI; return [0.8 + 0.2 * Math.cos(a), 0.2 * Math.sin(a)]; }, v: function (j) { return -1 + j / 6; },
        at: [[118, 53, 147, 1, -0.3, -37, -96, 265, 176], [84, 126, 176, 1, -0.35, -101, -52, 258, 274], [31, 148, 204, 1, -0.35, -183, -58, 232, 319]] }
    };
    var X = new Float32Array(97), Y = new Float32Array(97), A = new Float32Array(97);
    var list = nets.map(function (c) {
      var s = S[c.getAttribute("data-shape")], L = [], i, j, q, e;
      for (i = 0; i < s.along; i++) { e = s.end ? s.end(i) : 1; q = []; for (j = 0; j <= 44; j++) q.push(s.p((-1 + j / 22) * e)); L.push({ a: i * TAU / s.along, q: q }); }
      for (j = 0; j < s.around; j++) L.push({ r: s.p(s.v(j)) });
      return { c: c, x: c.getContext("2d"), box: c.closest(".wk__stage"), at: s.at, L: L, on: false, a: null, W: 0 };
    });
    function draw(o) {
      var g = o.g, x = o.x, sc = g[2] * o.u, cx = (g[0] - g[5]) * o.u, cy = (g[1] - g[6]) * o.u, a = o.a || 0;
      var sa = Math.sin(g[3]), ca = Math.cos(g[3]), sg = Math.sin(g[4]), cg = Math.cos(g[4]);
      x.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); x.clearRect(0, 0, o.W, o.H); x.lineWidth = 0.7;
      function put(n, px, py, pz) {
        var y1 = py * ca - pz * sa, z = py * sa + pz * ca, f = D / (D - z) * sc;
        X[n] = cx + (px * cg - y1 * sg) * f; Y[n] = cy + (px * sg + y1 * cg) * f; A[n] = Math.round((A0 + (A1 - A0) * Math.max(0, Math.min(1, (z + 1) / 2))) / A1 * STEP);
      }
      o.L.forEach(function (l) {
        var n = 0, i, j, c, s;
        if (l.q) { c = Math.cos(l.a + a); s = Math.sin(l.a + a); for (; n < l.q.length; n++) put(n, l.q[n][0] * c, l.q[n][1], l.q[n][0] * s); }
        else for (; n < 97; n++) put(n, l.r[0] * Math.cos(n * TAU / 96), l.r[1], l.r[0] * Math.sin(n * TAU / 96));
        for (i = 0; i < n - 1; i = j) {   /* one line, in pieces of equal ink */
          x.beginPath(); x.moveTo(X[i], Y[i]); j = i;
          do { j++; x.lineTo(X[j], Y[j]); } while (j < n - 1 && A[j] === A[i]);
          x.strokeStyle = "rgba(16,31,50," + (A[i] / STEP * A1).toFixed(3) + ")"; x.stroke();
        }
      });
    }
    function size(o) {
      var g = o.g = o.at[wide.matches ? 2 : mid.matches ? 1 : 0], c = o.c, un = function (v) { return "calc(" + v + "*var(--u))"; };
      o.u = o.box.offsetHeight / parseFloat(getComputedStyle(o.box).getPropertyValue("--h")); o.dpr = Math.min(w.devicePixelRatio || 1, mid.matches ? 2 : 3);
      c.style.left = un(g[5]); c.style.top = un(g[6]); c.style.width = un(g[7] - g[5]); c.style.height = un(g[8] - g[6]);
      g = c.getBoundingClientRect(); o.W = g.width; o.H = g.height;
      c.width = Math.round(o.W * o.dpr); c.height = Math.round(o.H * o.dpr); draw(o);
    }
    /* how far the shape should have turned here: 70 degrees on the way of the card through the window */
    function aim(o) { var r = o.box.getBoundingClientRect(); return 1.22 * Math.max(0, Math.min(1, (w.innerHeight - r.top) / (w.innerHeight + r.height))); }
    function frame(now) {
      var dt = prev ? Math.min(now - prev, 60) / 1000 : 0.016, more = false, due = now - last >= 33; raf = 0; prev = now; if (due) last = now;
      list.forEach(function (o) { if (!o.on || !o.W) return; var a = aim(o) - o.a; if (Math.abs(a) > 0.002) { o.a += a * (1 - Math.exp(-dt / 0.75)); o.old = more = true; } if (o.old && due) { o.old = false; draw(o); } else if (o.old) more = true; });
      if (more) raf = w.requestAnimationFrame(frame); else prev = 0;
    }
    function go() { if (!raf && !still) raf = w.requestAnimationFrame(frame); }
    function near(o) { if (!o.W) { if (!still) o.a = aim(o) - 0.5; size(o); if ("ResizeObserver" in w) new ResizeObserver(function () { var r = o.c.getBoundingClientRect(); if (Math.abs(r.width - o.W) + Math.abs(r.height - o.H) > 0.2 || o.g !== o.at[wide.matches ? 2 : mid.matches ? 1 : 0]) size(o); }).observe(o.box); } }
    if (hasIO) { var io4 = new IntersectionObserver(function (es) { es.forEach(function (e) { var o = list[nets.indexOf(e.target.querySelector("canvas"))]; o.on = e.isIntersecting; if (o.on) near(o); }); go(); }, { rootMargin: "10% 0px" }); list.forEach(function (o) { io4.observe(o.box); }); }
    else list.forEach(function (o) { o.on = true; near(o); });
    w.addEventListener("scroll", go, { passive: true }); if (!("ResizeObserver" in w)) w.addEventListener("resize", function () { list.forEach(function (o) { if (o.W) size(o); }); });
    go();
  })();

  /* v22: the second net of the home page is back (v11.1 of 17 Dec 2026, at the owner's wish), framed by the hairlines under the header and above the
     work. An original drawing: a large sheet of fine lines (a saddle surface with a slow wave) seen in perspective, fading out towards the text. Sheet,
     lines, ink and motion are those of that day, only its place and, on tablets, its size follow today's opening, so that the sweep comes down beside
     the text and runs out under it. One still frame with reduced motion or data saving. It pauses while off screen or in a hidden tab, draws at most 30 frames a second, and is
     decoration only (aria-hidden, no pointer events). */
  var mesh = d.querySelector("canvas.mesh");
  if (mesh && mesh.getContext) (function () {
    var ctx = mesh.getContext("2d"), still = reduce || saveData, text = d.querySelector(".open__p .ln > span"), end = 0;
    var W = 0, H = 0, dpr = 1, T = 7.5, raf = 0, prev = 0, last = 0, on = !hasIO;
    var P = {   /* the sheet sweeps down from the top right corner; phones show it larger behind the headline */
      wide: {n: 52, ext: 1.7, k: 0.9, wave: 0.07, ax: -1.05, ay: 0.42, az: 0.55, D: 4.2, fy: -1, lw: 0.75, a0: 0.06, a1: 0.19},
      narrow: {n: 40, ext: 1.7, k: 0.9, wave: 0.07, ax: -1.05, ay: 0.42, az: 0.55, D: 4.2, fy: -1, lw: 0.6, a0: 0.06, a1: 0.2}
    };
    var X = new Float32Array(52 * 52), Y = new Float32Array(52 * 52), Z = new Float32Array(52 * 52);
    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var small = W < 600, q = small ? P.narrow : P.wide, n = q.n, sc = small ? 0.95 * W : Math.max(0.34 * W, Math.min(0.9 * H, 0.93 * W - end)), cx = small ? W : Math.max(0.78 * W, Math.min(0.93 * W, end + sc)), cy = small ? 0.137 * W : H - 0.012 * W - 0.19 * sc;
      var ax = q.ax + 0.04 * Math.sin(t * 0.08), ay = q.ay + 0.07 * Math.sin(t * 0.05), az = q.az + 0.03 * Math.sin(t * 0.06);
      var sa = Math.sin(ax), ca = Math.cos(ax), sb = Math.sin(ay), cb = Math.cos(ay), sg = Math.sin(az), cg = Math.cos(az);
      for (var i = 0; i < n; i++) {
        var u = -1 + 2 * i / (n - 1);
        for (var j = 0; j < n; j++) {
          var v = -1 + 2 * j / (n - 1), k = i * n + j;
          var x = q.ext * u, y = q.ext * v, z = q.k * (u * u - v * v) + q.wave * Math.sin(2.4 * u + 0.5 * t) * Math.cos(1.8 * v - 0.4 * t);
          var y1 = y * ca - z * sa, z1 = y * sa + z * ca, x2 = x * cb + z1 * sb, z2 = z1 * cb - x * sb;
          var f = q.D / (q.D - z2);
          X[k] = cx + (x2 * cg - y1 * sg) * sc * f; Y[k] = cy + q.fy * (x2 * sg + y1 * cg) * sc * f; Z[k] = z2;
        }
      }
      ctx.lineWidth = q.lw;
      function stroke(k0, step) {
        var zs = 0; ctx.beginPath(); ctx.moveTo(X[k0], Y[k0]);
        for (var m = 0; m < n; m++) { var k = k0 + m * step; if (m) ctx.lineTo(X[k], Y[k]); zs += Z[k]; }
        var a = q.a0 + (q.a1 - q.a0) * Math.max(0, Math.min(1, (zs / n + 1.4) / 2.8));
        ctx.strokeStyle = "rgba(16,31,50," + a.toFixed(3) + ")"; ctx.stroke();
      }
      for (var p = 0; p < n; p++) stroke(p * n, 1);
      for (var r = 0; r < n; r++) stroke(r, n);
    }
    function size() {
      var b = mesh.getBoundingClientRect(); W = b.width; H = b.height; dpr = Math.min(w.devicePixelRatio || 1, W < 600 ? 3 : 2); end = 0.5 * W;
      if (text && text.firstChild) { var g = d.createRange(); g.selectNodeContents(text.firstChild); end = 0; [].forEach.call(g.getClientRects(), function (r) { end = Math.max(end, r.right - b.left); }); }   /* where the text ends */
      mesh.width = Math.round(W * dpr); mesh.height = Math.round(H * dpr); draw(T);
    }
    function frame(now) {
      raf = 0; if (!on || d.hidden || still) { prev = 0; return; }
      if (prev) T += Math.min(now - prev, 100) / 1000; prev = now;
      if (now - last >= 33) { last = now; draw(T); }
      raf = w.requestAnimationFrame(frame);
    }
    function go() { if (!raf && on && !d.hidden && !still) raf = w.requestAnimationFrame(frame); }
    size();
    if ("ResizeObserver" in w) new ResizeObserver(size).observe(mesh); else w.addEventListener("resize", size);
    if (hasIO) new IntersectionObserver(function (es) { on = es[es.length - 1].isIntersecting; go(); }).observe(mesh);
    d.addEventListener("visibilitychange", function () { prev = 0; go(); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(size);
    go();
  })();
  /* v28: the row of key figures takes the keyboard focus only while it moves sideways */
  [].forEach.call(d.querySelectorAll(".ap__fig"), function (f) {
    function s() { if (f.scrollWidth > f.clientWidth + 1) f.setAttribute("tabindex", "0"); else f.removeAttribute("tabindex"); }
    s(); w.addEventListener("resize", s); if (d.fonts && d.fonts.ready) d.fonts.ready.then(s);
  });
})();
