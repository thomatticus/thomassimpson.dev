// ==========================================
// INTERACTIONS
// ==========================================

const root = document.documentElement;

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const themeToggle = document.getElementById("themeToggle");

const pageLinks = [
  ...document.querySelectorAll(".nav-link")
];

const scroller = document.querySelector("main");

const sections = [
  ...document.querySelectorAll("main > section[id]")
];

const sunriseGlows = [
  document.querySelector(".sunrise-cool"),
  document.querySelector(".sunrise-warm"),
  document.querySelector(".sunrise-gold")
];

const sunsetGlows = [
  document.querySelector(".sunset-ember"),
  document.querySelector(".sunset-rose"),
  document.querySelector(".sunset-twilight")
];


// ==========================================
// HELPERS
// ==========================================

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

const lerp = (a, b, t) =>
  a + (b - a) * t;

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);


// ==========================================
// GLOBAL MORNING & EVENING THEMES
// ==========================================

function applyTheme(theme, remember = true) {

  const selectedTheme =
    theme === "dark" ? "dark" : "light";

  const isDark = selectedTheme === "dark";

  root.dataset.theme = selectedTheme;

  if (themeToggle) {

    themeToggle.setAttribute(
      "aria-pressed",
      String(isDark)
    );

    themeToggle.setAttribute(
      "title",
      isDark
        ? "Switch to light mode"
        : "Switch to dark mode"
    );

  }

  const themeColor = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeColor) {

    themeColor.setAttribute(
      "content",
      isDark ? "#242333" : "#353440"
    );

  }

  if (remember) {

    try {

      localStorage.setItem(
        "portfolio-theme",
        selectedTheme
      );

    } catch {

      // Theme switching remains available
      // even when local storage is disabled.

    }

  }

}


// INITIAL THEME

applyTheme(
  root.dataset.theme || "light",
  false
);


// LANTERN TOGGLE

if (themeToggle) {

  themeToggle.addEventListener("click", () => {

    const nextTheme =
      root.dataset.theme === "dark"
        ? "light"
        : "dark";

    applyTheme(nextTheme);

  });

}


// SYNCHRONIZE THEME BETWEEN BROWSER TABS

window.addEventListener("storage", event => {

  if (event.key === "portfolio-theme") {

    applyTheme(
      event.newValue || "light",
      false
    );

  }

});


// ==========================================
// MOBILE NAVIGATION
// ==========================================

function closeMenu() {

  if (!menuToggle || !navLinks) return;

  navLinks.classList.remove("open");

  menuToggle.setAttribute(
    "aria-expanded",
    "false"
  );

  menuToggle.setAttribute(
    "aria-label",
    "Open navigation menu"
  );

}

if (menuToggle && navLinks) {

  menuToggle.addEventListener("click", () => {

    const open = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(open)
    );

    menuToggle.setAttribute(
      "aria-label",
      open
        ? "Close navigation menu"
        : "Open navigation menu"
    );

  });

}

document.addEventListener("keydown", event => {

  if (event.key === "Escape") closeMenu();

});

document.addEventListener("click", event => {

  if (!event.target.closest(".navbar")) {

    closeMenu();

  }

});

window.addEventListener("resize", () => {

  if (window.innerWidth > 800) {

    closeMenu();

  }

});


// ==========================================
// HORIZONTAL NAVIGATION
// ==========================================

function getSectionLeft(section) {

  if (!scroller || !section) return 0;

  return (
    section.getBoundingClientRect().left -
    scroller.getBoundingClientRect().left +
    scroller.scrollLeft
  );

}

function goToSection(id, smooth = true) {

  const target = document.getElementById(id);

  if (!target || !scroller) return;

  scroller.scrollTo({

    left: getSectionLeft(target),

    behavior:
      smooth && !prefersReducedMotion.matches
        ? "smooth"
        : "instant"

  });

  closeMenu();

}

document.querySelectorAll('a[href^="#"]').forEach(link => {

  link.addEventListener("click", event => {

    const id = link.getAttribute("href").slice(1);

    const target = document.getElementById(id);

    if (!target || !scroller) return;

    event.preventDefault();

    goToSection(id);

    if (location.hash !== `#${id}`) {

      history.replaceState(null, "", `#${id}`);

    }

  });

});


// ==========================================
// WHEEL + TRACKPAD HORIZONTAL SCROLLING
// ==========================================

if (scroller) {

  scroller.addEventListener(

    "wheel",

    event => {

      if (event.ctrlKey) return;

      const verticalPanel = event.target.closest(
        "[data-vertical-scroll]"
      );

      if (
        verticalPanel &&
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      ) {

        const canScrollDown =
          verticalPanel.scrollTop +
          verticalPanel.clientHeight <
          verticalPanel.scrollHeight - 1;

        const canScrollUp =
          verticalPanel.scrollTop > 1;

        if (
          (event.deltaY > 0 && canScrollDown) ||
          (event.deltaY < 0 && canScrollUp)
        ) {

          return;

        }

      }

      const maxScroll =
        scroller.scrollWidth - scroller.clientWidth;

      if (maxScroll <= 0) return;

      let delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;

      if (event.deltaMode === 1) {

        delta *= 16;

      }

      if (event.deltaMode === 2) {

        delta *= scroller.clientWidth;

      }

      event.preventDefault();

      scroller.scrollLeft = clamp(

        scroller.scrollLeft + delta,

        0,
        maxScroll

      );

    },

    { passive: false }

  );

}


// ==========================================
// KEYBOARD NAVIGATION
// ==========================================

document.addEventListener("keydown", event => {

  if (!scroller) return;

  const target = event.target;

  if (
    target.matches("input, textarea, select") ||
    target.isContentEditable
  ) {

    return;

  }

  if (
    event.key === "ArrowRight" ||
    event.key === "ArrowLeft"
  ) {

    event.preventDefault();

    const current = getClosestSectionIndex();

    const direction =
      event.key === "ArrowRight" ? 1 : -1;

    const next = clamp(

      current + direction,

      0,
      sections.length - 1

    );

    if (sections[next]) {

      goToSection(sections[next].id);

    }

  }

});


// ==========================================
// MORNING SKY

// Home: lavender twilight
// Work: rose dawn
// About: peach sunrise
// ==========================================

const sunriseStops = [

  [0.72, 0.14, 0.00],

  [0.35, 0.62, 0.12],

  [0.08, 0.36, 0.72]

];


// ==========================================
// EVENING SKY

// Home: warm sunset
// Work: dusky mulberry
// About: deep blue twilight
// ==========================================

const sunsetStops = [

  [1.00, 0.00, 0.00],

  [1.00, 1.00, 0.00],

  [1.00, 1.00, 1.00]

];


// ==========================================
// HORIZONTAL PROGRESS
// ==========================================

function getHorizontalProgress() {

  if (!scroller || sections.length < 2) {

    return 0;

  }

  const position = scroller.scrollLeft;

  for (let i = 0; i < sections.length - 1; i++) {

    const start = getSectionLeft(sections[i]);
    const end = getSectionLeft(sections[i + 1]);

    if (position <= end) {

      return i + clamp(

        (position - start) /
          Math.max(1, end - start),

        0,
        1

      );

    }

  }

  return sections.length - 1;

}

function getClosestSectionIndex() {

  return clamp(

    Math.round(getHorizontalProgress()),

    0,
    sections.length - 1

  );

}


// ==========================================
// ACTIVE NAVIGATION
// ==========================================

function updateActiveNavigation(index) {

  const activeId = sections[index]?.id;

  pageLinks.forEach(link => {

    const active =
      link.getAttribute("href") === `#${activeId}`;

    link.classList.toggle("active", active);

    if (active) {

      link.setAttribute(
        "aria-current",
        "location"
      );

    } else {

      link.removeAttribute("aria-current");

    }

  });

}


// ==========================================
// ATMOSPHERIC SKY INTERPOLATION
// ==========================================

function updateSky(glows, stops, progress) {

  const safeProgress = clamp(

    progress,

    0,
    stops.length - 1

  );

  const from = Math.min(

    Math.floor(safeProgress),

    stops.length - 2

  );

  const amount = clamp(

    safeProgress - from,

    0,
    1

  );

  const eased =
    amount * amount * (3 - 2 * amount);

  glows.forEach((glow, index) => {

    if (!glow) return;

    const start = stops[from][index];
    const end = stops[from + 1][index];

    glow.style.opacity = lerp(

      start,
      end,
      eased

    ).toFixed(3);

  });

}


// ==========================================
// SYNCHRONIZED SUNRISE & SUNSET
// ==========================================

let scrollFrame = null;

function updateScrollEffects() {

  scrollFrame = null;

  if (!scroller || !sections.length) return;

  const progress = getHorizontalProgress();

  // Keep the morning sky synchronized.

  updateSky(

    sunriseGlows,
    sunriseStops,
    progress

  );

  // Keep the evening sky synchronized,
  // even when it is currently hidden.

  updateSky(

    sunsetGlows,
    sunsetStops,
    progress

  );

  updateActiveNavigation(
    getClosestSectionIndex()
  );

}

function scheduleScrollEffects() {

  if (scrollFrame !== null) return;

  scrollFrame = requestAnimationFrame(
    updateScrollEffects
  );

}

if (scroller) {

  scroller.addEventListener(

    "scroll",

    scheduleScrollEffects,

    { passive: true }

  );

}

window.addEventListener(

  "resize",

  scheduleScrollEffects

);


// ==========================================
// INITIAL PAGE
// ==========================================

const requestedSection = location.hash.slice(1);

if (
  requestedSection &&
  sections.some(section => section.id === requestedSection)
) {

  goToSection(requestedSection, false);

} else if (scroller) {

  scroller.scrollLeft = 0;

}

updateScrollEffects();

window.addEventListener(
  "load",
  scheduleScrollEffects
);


// ==========================================
// ROTATING HERO STATEMENT
// ==========================================

const rotatingText =
  document.getElementById("rotatingText");

const phrases = [

  "thoughtful details.",

  "meaningful interactions.",

  "unexpected discoveries.",

  "beautiful simplicity."

];

if (rotatingText) {

  if (prefersReducedMotion.matches) {

    rotatingText.textContent = phrases[0];

  } else {

    let phraseIndex = 0;

    let characterIndex = phrases[0].length;

    let deleting = true;

    rotatingText.textContent = phrases[0];

    function typePhrase() {

      const phrase = phrases[phraseIndex];

      if (!deleting) {

        characterIndex++;

        rotatingText.textContent =
          phrase.slice(0, characterIndex);

        if (characterIndex === phrase.length) {

          deleting = true;

          setTimeout(typePhrase, 2200);

          return;

        }

        setTimeout(typePhrase, 75);

      } else {

        characterIndex--;

        rotatingText.textContent =
          phrase.slice(0, characterIndex);

        if (characterIndex === 0) {

          deleting = false;

          phraseIndex =
            (phraseIndex + 1) % phrases.length;

          setTimeout(typePhrase, 100);

          return;

        }

        setTimeout(typePhrase, 40);

      }

    }

    setTimeout(typePhrase, 2200);

  }

}

// ==========================================
// CONTACT FIELD NOTEBOOK
// ==========================================

(() => {

  const notebook = document.getElementById(
    "contactNotebook"
  );

  if (!notebook) return;

  const closeButton = notebook.querySelector(
    ".notebook-close"
  );

  const form = document.getElementById(
    "notebookForm"
  );

  const feedback = document.getElementById(
    "notebookFeedback"
  );

  const directEmail = document.getElementById(
    "notebookEmail"
  );

  // Replace with your actual email address.

  const contactAddress = "YOUR_EMAIL_ADDRESS";

  directEmail.href = `mailto:${contactAddress}`;

  notebook.setAttribute(
    "aria-labelledby",
    "notebookTitle"
  );

  // Find existing contact buttons.

  const contactTriggers = [
    ...document.querySelectorAll("a, button")
  ].filter(element => {

    const text = element.textContent
      .trim()
      .toLowerCase()
      .replace(/’/g, "'");

    return (
      text === "contact" ||
      text === "let's talk"
    );

  });

  let previousFocus = null;

  // Open notebook.

  contactTriggers.forEach(trigger => {

    trigger.addEventListener("click", event => {

      event.preventDefault();

      previousFocus = trigger;

      if (typeof closeMenu === "function") {
        closeMenu();
      }

      feedback.textContent = "";

      if (!notebook.open) {
        notebook.showModal();
      }

      closeButton.focus();

    });

  });

  // Close notebook.

  closeButton.addEventListener("click", () => {
    notebook.close();
  });

  // Close when clicking outside.

  notebook.addEventListener("click", event => {

    if (event.target === notebook) {
      notebook.close();
    }

  });

  // Restore keyboard focus.

  notebook.addEventListener("close", () => {
    previousFocus?.focus();
  });

  // Prevent horizontal portfolio navigation
  // while interacting with the notebook.

  notebook.addEventListener("keydown", event => {

    if (
      event.key === "ArrowLeft" ||
      event.key === "ArrowRight"
    ) {
      event.stopPropagation();
    }

  });

  // Prepare email.

  form.addEventListener("submit", event => {

    event.preventDefault();

    if (contactAddress === "YOUR_EMAIL_ADDRESS") {

      feedback.textContent =
        "Email delivery has not been configured yet.";

      return;

    }

    const data = new FormData(form);

    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const message = data.get("message").trim();

    const subject = encodeURIComponent(
      `A note from ${name}`
    );

    const body = encodeURIComponent(
      `${message}\n\n${name}\n${email}`
    );

    window.location.href =
      `mailto:${contactAddress}` +
      `?subject=${subject}&body=${body}`;

    feedback.textContent =
      "Your note is ready in your email application.";

  });

})();