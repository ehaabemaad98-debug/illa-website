/* ============================================================
   ILLA SITE — interactions
   1. Theme toggle (light by default, dark opt-in)
   2. Intro loader — home page, once per session
   3. Sticky header
   4. Nav: current page + scrollspy
   5. Scroll reveals as content enters the screen
   6. Route rail: fill, travelling case and status chip
   7. Back-to-top with progress ring
   8. Logo marquee seamless loop
   9. Mobile menu
   Every effect respects prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var READ_LINE = 0.45; /* the viewport fraction the route marker travels along */
  /* Content is revealed as it enters the screen (not at the reading line,
     which would leave the lower half of every viewport blank). */
  var REVEAL_MARGIN = "0px 0px -8% 0px";
  var root = document.documentElement;
  var slice = function (list) { return Array.prototype.slice.call(list); };
  var pageTop = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
  var isAtBottom = function () {
    return window.innerHeight + window.scrollY >= root.scrollHeight - 4;
  };

  /* The head script only hides content once script.js confirms it is running. */
  root.classList.add("js-ready");

  /* ----------------------------------------------------------
     1. THEME — light is the DEFAULT; dark is opt-in. The choice
        persists in localStorage (the head script applies it early
        to avoid a flash).
     ---------------------------------------------------------- */
  var themeToggles = slice(document.querySelectorAll("[data-theme-toggle]"));
  function syncThemeToggles() {
    var target = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    themeToggles.forEach(function (btn) {
      var label = target.charAt(0).toUpperCase() + target.slice(1) + " theme";
      btn.setAttribute("aria-label", "Switch to " + label.toLowerCase());
      var text = btn.querySelector("[data-theme-label]");
      if (text) text.textContent = label;
    });
  }
  themeToggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var goingDark = root.getAttribute("data-theme") === "light";
      if (goingDark) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", "light");
      try { localStorage.setItem("illa-theme", goingDark ? "dark" : "light"); } catch (e) {}
      syncThemeToggles();
    });
  });
  syncThemeToggles();

  /* ----------------------------------------------------------
     2. INTRO LOADER — the inline script in the partial shows it on
        the home page only, once per session.
     ---------------------------------------------------------- */
  var intro = document.getElementById("intro");
  var introBar = document.getElementById("introProgressBar");
  var introValue = document.getElementById("introValue");
  var introStatus = document.getElementById("introStatus");
  var introProgress = document.getElementById("introProgress");
  var introSkip = document.getElementById("introSkip");

  function releaseIntro() {
    if (!intro || intro.classList.contains("is-open")) return;
    intro.classList.add("is-open");
    document.body.classList.remove("is-intro-locked");
    document.body.classList.add("is-loaded"); // triggers the page entrance
    // Remove from the DOM after the door transition finishes
    window.setTimeout(function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    }, prefersReduced ? 50 : 1400);
  }

  if (intro && !prefersReduced) {
    var DURATION = 1200; // ms
    var statuses = ["Loading cargo", "Route locked", "Gates opening"];
    var introStart = null;
    var introTick = function (ts) {
      if (introStart === null) introStart = ts;
      var t = Math.min((ts - introStart) / DURATION, 1);
      // ease-in-out so the bar starts and settles smoothly
      var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var value = Math.round(eased * 100);
      introBar.style.width = value + "%";
      introValue.textContent = value + "%";
      introProgress.setAttribute("aria-valuenow", String(value));
      introStatus.textContent = statuses[Math.min(Math.floor(t * statuses.length), statuses.length - 1)];
      if (t < 1) window.requestAnimationFrame(introTick);
      else releaseIntro();
    };
    window.requestAnimationFrame(introTick);
    introSkip.addEventListener("click", releaseIntro);
    window.setTimeout(releaseIntro, 4000); // safety: never trap the visitor
  } else {
    // no intro on this page: show the content at once
    if (intro) releaseIntro();
    document.body.classList.add("is-loaded");
  }

  /* ----------------------------------------------------------
     3. STICKY HEADER — condensed state once the page is scrolled
     ---------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  /* ----------------------------------------------------------
     4. NAV — the current page's link stays lit; on the home page
        the scrollspy hands the highlight to the chapter in view.
     ---------------------------------------------------------- */
  var page = document.body.getAttribute("data-page");
  var navLinks = slice(document.querySelectorAll(".nav-link"));
  var spyTargets = [];
  navLinks.forEach(function (link) {
    if (link.getAttribute("data-page") === page) link.setAttribute("aria-current", "page");
    if (!link.hasAttribute("data-spy")) return;
    link.getAttribute("data-spy").split(/\s+/).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spyTargets.push({ el: el, link: link, top: 0 });
    });
  });
  function measureSpy() {
    spyTargets.forEach(function (target) { target.top = pageTop(target.el); });
  }
  function onScrollSpy(readY) {
    var current = null;
    spyTargets.forEach(function (target) {
      if (target.top <= readY) current = target;
    });
    navLinks.forEach(function (link) {
      // a chapter in view wins; otherwise the link to this page
      var active = current ? link === current.link : link.getAttribute("data-page") === page;
      link.classList.toggle("is-active", active);
    });
  }

  /* ----------------------------------------------------------
     5. SCROLL REVEALS — elements come in as they enter the screen
        and stay in.
     ---------------------------------------------------------- */
  var revealEls = slice(document.querySelectorAll("[data-reveal], [data-reveal-group]"));
  function showAllReveals() {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }
  var revealObserver = null;
  if ("IntersectionObserver" in window && !prefersReduced) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: REVEAL_MARGIN });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    showAllReveals();
  }
  /* Anything skipped past the bottom of the page (the last screen) is
     shown rather than left invisible. */
  function onScrollRevealFallback() {
    if (!revealObserver || !revealEls.length || !isAtBottom()) return;
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ----------------------------------------------------------
     6. ROUTE RAIL — the fill, the travelling case and the status
        chip follow the reading line. Every [data-route-status]
        element is a point on the route; every .stop has its node
        filled once the case has passed it.
     ---------------------------------------------------------- */
  var route = document.querySelector("main.route");
  var rail = route ? route.querySelector(".route-rail") : null;
  var routeChip = document.getElementById("routeChip");
  var routePoints = route ? slice(route.querySelectorAll("[data-route-status]")) : [];
  var routeStops = route ? slice(route.querySelectorAll(".stop")) : [];
  var routeGeometry = null;

  /* A route point is its label's node when it has one, so the chip and the
     node change state at the same moment. */
  function routePointTop(el) {
    var label = el.querySelector(".stop-label");
    return label ? pageTop(label) + label.offsetHeight / 2 : pageTop(el);
  }

  function measureRoute() {
    measureSpy();
    if (!route || !rail) return;
    var top = pageTop(rail);
    routeGeometry = {
      top: top,
      height: rail.offsetHeight,
      // the reading line can never travel past the last screen
      end: Math.min(top + rail.offsetHeight, root.scrollHeight - window.innerHeight * (1 - READ_LINE)),
      points: routePoints.map(routePointTop),
      stops: routeStops.map(routePointTop)
    };
  }

  function onScrollRoute() {
    var g = routeGeometry;
    if (!g || !rail) return;
    var readY = window.scrollY + window.innerHeight * READ_LINE;
    var travel = g.end - g.top;
    // the fill is stretched to the rail's end so it completes on the last screen
    var y = g.height;
    if (travel > 0) y = Math.min(Math.max((readY - g.top) * (g.height / travel), 0), g.height);
    rail.style.setProperty("--route-y", y.toFixed(1) + "px");
    rail.style.setProperty("--route-p", (y / g.height).toFixed(4));

    // on the last screen everything behind the reader counts as reached
    var line = isAtBottom() ? Infinity : readY;
    var current = -1;
    g.points.forEach(function (top, i) {
      if (top <= line) current = i;
    });
    if (routeChip && current >= 0) {
      var status = routePoints[current].getAttribute("data-route-status");
      if (routeChip.textContent !== status) routeChip.textContent = status;
    }
    routeStops.forEach(function (stop, i) {
      var reached = g.stops[i] <= line;
      stop.classList.toggle("is-reached", reached);
      stop.classList.toggle("is-active", reached && routePoints[current] === stop);
    });
    onScrollSpy(readY);
  }

  // Content that changes height (fonts swapping in, the mobile menu) moves the stops.
  if (route && "ResizeObserver" in window) {
    new ResizeObserver(function () { measureRoute(); onScrollRoute(); }).observe(route);
  }

  /* Stop labels come in once, with their stop, and stay visible from then
     on. Passing them again (scrolling back up) only changes their colour. */
  if ("IntersectionObserver" in window && !prefersReduced) {
    var labelObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-seen");
        labelObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: REVEAL_MARGIN });
    routeStops.forEach(function (stop) {
      if (stop.querySelector(".stop-label")) labelObserver.observe(stop);
    });
  } else {
    routeStops.forEach(function (stop) { stop.classList.add("is-seen"); });
  }

  /* ----------------------------------------------------------
     7. BACK TO TOP — visibility + scroll progress ring
     ---------------------------------------------------------- */
  var toTop = document.getElementById("toTop");
  var ring = document.getElementById("toTopRing");
  var ringCircumference = 2 * Math.PI * 21; // r=21 → ~131.9

  function onScrollToTop() {
    if (!toTop) return;
    var max = root.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    toTop.classList.toggle("is-visible", window.scrollY > 600);
    if (ring) {
      ring.setAttribute("stroke-dashoffset", String(ringCircumference * (1 - ratio)));
    }
  }
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ----------------------------------------------------------
     8. MARQUEE — duplicate the logo chips inside the track for a
        seamless rightward loop (track animates translateX(-50%) → 0)
     ---------------------------------------------------------- */
  var marquee = document.getElementById("marqueeTrack");
  if (marquee && !prefersReduced) {
    Array.prototype.slice.call(marquee.children).forEach(function (chip) {
      var copy = chip.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      marquee.appendChild(copy);
    });
  } else if (marquee) {
    marquee.style.animation = "none";
  }

  /* ----------------------------------------------------------
     9. MOBILE MENU
     ---------------------------------------------------------- */
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    var setMenu = function (open) {
      mobileMenu.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    navToggle.addEventListener("click", function () {
      setMenu(!mobileMenu.classList.contains("is-open"));
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* ----------------------------------------------------------
     SCROLL LISTENER (passive) — one read per frame
     ---------------------------------------------------------- */
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScrollHeader();
      onScrollRoute();
      onScrollToTop();
      onScrollRevealFallback();
      ticking = false;
    });
  }, { passive: true });

  ["resize", "load"].forEach(function (name) {
    window.addEventListener(name, function () { measureRoute(); onScrollRoute(); });
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { measureRoute(); onScrollRoute(); });
  }

  /* ----------------------------------------------------------
     INITIAL STATE
     ---------------------------------------------------------- */
  onScrollHeader();
  measureRoute();
  if (prefersReduced) {
    // the route renders whole and still; only the nav needs to track position
    showAllReveals();
    onScrollSpy(window.scrollY + window.innerHeight * READ_LINE);
  } else {
    onScrollRoute();
    onScrollToTop();
  }
})();
