/* ============================================================
   WIREFRAME DESIGN SYSTEM — interactions & animations
   Mirrors the reference site's behavior:
   1. Cinematic intro loader (progress + status + skip + doors)
   2. Sticky header condensed state on scroll
   3. Scrollspy — active nav link tracking
   4. Scroll reveals via IntersectionObserver
   5. Stat counters (count-up when visible, tabular-nums)
   6. Back-to-top button with scroll progress ring
   7. Logo marquee seamless loop (duplicated track)
   8. Mobile menu + nav dropdown
   All effects respect prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     THEME — light is the DEFAULT; dark is opt-in via the toggle.
     Choice persists in localStorage (head script applies it early
     to avoid a flash).
     ---------------------------------------------------------- */
  try {
    if (localStorage.getItem("illa-theme") === "dark") {
      document.documentElement.removeAttribute("data-theme");
    }
  } catch (e) { /* storage unavailable */ }
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var root = document.documentElement;
      var goingDark = root.getAttribute("data-theme") === "light";
      if (goingDark) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", "light");
      try { localStorage.setItem("illa-theme", goingDark ? "dark" : "light"); } catch (e) {}
    });
  }

  /* ----------------------------------------------------------
     0. BACKGROUND SVG — pause SMIL animations (radar sweep,
        traveling parcels) when the user prefers reduced motion.
        CSS keyframes are handled by the media query in CSS.
     ---------------------------------------------------------- */
  if (prefersReduced) {
    document.querySelectorAll("svg").forEach(function (svg) {
      if (typeof svg.pauseAnimations === "function") svg.pauseAnimations();
    });
  }

  /* ----------------------------------------------------------
     1. INTRO LOADER
     ---------------------------------------------------------- */
  var intro = document.getElementById("intro");
  var introBar = document.getElementById("introProgressBar");
  var introValue = document.getElementById("introValue");
  var introStatus = document.getElementById("introStatus");
  var introProgress = document.getElementById("introProgress");
  var introSkip = document.getElementById("introSkip");
  var introTimer = null;

  var statusCycle = [
    "CONNECTING HUB",
    "LOADING CARGO",
    "ROUTING SHIPMENTS",
    "GATES OPENING"
  ];

  function releaseIntro() {
    if (!intro || intro.classList.contains("is-open")) return;
    if (introTimer) { clearInterval(introTimer); introTimer = null; }
    intro.classList.add("is-open");
    document.body.classList.remove("is-intro-locked");
    document.body.classList.add("is-loaded"); // triggers hero entrance
    // Remove from the DOM after the door transition finishes
    window.setTimeout(function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    }, prefersReduced ? 50 : 1400);
  }

  if (intro) {
    if (prefersReduced) {
      releaseIntro();
    } else {
      var progress = 0;
      introTimer = window.setInterval(function () {
        // eased-ish incremental loading
        progress += Math.random() * 9 + 3;
        if (progress >= 100) progress = 100;
        introBar.style.width = progress + "%";
        introValue.textContent = Math.floor(progress) + "%";
        if (introProgress) introProgress.setAttribute("aria-valuenow", Math.floor(progress));
        introStatus.textContent = statusCycle[Math.min(
          Math.floor(progress / 26), statusCycle.length - 1)];
        if (progress >= 100) releaseIntro();
      }, 160);
      introSkip.addEventListener("click", releaseIntro);
      // Safety: never trap the user behind the loader
      window.setTimeout(releaseIntro, 12000);
    }
  } else {
    document.body.classList.add("is-loaded");
  }

  /* ----------------------------------------------------------
     1b. 3D TILT — media frames & dashboard follow the cursor.
          Elements opt in with data-tilt. Skipped when the user
          prefers reduced motion.
     ---------------------------------------------------------- */
  if (!prefersReduced && "matchMedia" in window) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-tilt]"), function (el) {
      var MAX_DEG = 5;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          "perspective(1000px) rotateY(" + (px * MAX_DEG * 2).toFixed(2) + "deg)" +
          " rotateX(" + (-py * MAX_DEG * 2).toFixed(2) + "deg)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ----------------------------------------------------------
     2. STICKY HEADER — condensed state after scrolling
     ---------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  /* ----------------------------------------------------------
     3. SCROLLSPY — highlight the nav link of the section in view
     ---------------------------------------------------------- */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll("[data-spy]"));
  var spyTargets = spyLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  function onScrollSpy() {
    if (!spyTargets.length) return;
    var doc = document.documentElement;
    var atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 4;
    var pos = window.scrollY + window.innerHeight * 0.35;
    var currentId = spyTargets[0].id;
    spyTargets.forEach(function (section) {
      if (section.offsetTop <= pos) currentId = section.id;
    });
    if (atBottom) currentId = spyTargets[spyTargets.length - 1].id;
    spyLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-spy") === currentId);
    });
  }

  /* ----------------------------------------------------------
     4. SCROLL REVEALS
     ---------------------------------------------------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !prefersReduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ----------------------------------------------------------
     5. STAT COUNTERS — count up once when visible
     ---------------------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  function runCounter(el) {
    if (el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (prefersReduced) { el.textContent = String(target); return; }
    var duration = 1400;
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = String(Math.round(target * eased));
      if (t < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ----------------------------------------------------------
     6. BACK TO TOP — visibility + scroll progress ring
     ---------------------------------------------------------- */
  var toTop = document.getElementById("toTop");
  var ring = document.getElementById("toTopRing");
  var ringCircumference = 2 * Math.PI * 21; // r=21 → ~131.9

  function onScrollToTop() {
    if (!toTop) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    toTop.classList.toggle("is-visible", window.scrollY > 600);
    if (ring) {
      ring.setAttribute("stroke-dashoffset",
        String(ringCircumference * (1 - ratio)));
    }
  }

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ----------------------------------------------------------
     7. MARQUEE — duplicate the logo chips inside the track for a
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
     8a. MOBILE MENU
     ---------------------------------------------------------- */
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------------------------------------
     8b. NAV DROPDOWN
     ---------------------------------------------------------- */
  var dropdownItem = document.getElementById("dropdownItem");
  if (dropdownItem) {
    var trigger = dropdownItem.querySelector(".nav-link");
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      var open = dropdownItem.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // close when clicking elsewhere
    document.addEventListener("click", function (e) {
      if (!dropdownItem.contains(e.target)) {
        dropdownItem.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ----------------------------------------------------------
     SCROLL LISTENER (passive)
     ---------------------------------------------------------- */
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        onScrollHeader();
        onScrollSpy();
        onScrollToTop();
        // Fallback: elements scrolled past instantly (anchor jumps, fast
        // scrolling) may never intersect the viewport — reveal them.
        revealEls.forEach(function (el) {
          if (!el.classList.contains("is-in") &&
              el.getBoundingClientRect().top < 0) {
            el.classList.add("is-in");
          }
        });
        // Same fallback for stat counters.
        counters.forEach(function (el) {
          if (el.getBoundingClientRect().top < 0) runCounter(el);
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  onScrollHeader();
  onScrollSpy();
  onScrollToTop();
})();
