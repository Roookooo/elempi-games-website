import { GAMES } from "./games.js?v=kingdoms1";

document.documentElement.classList.add("js");

const header = document.getElementById("top");
const navToggle = document.getElementById("nav-toggle");
const siteNav = document.getElementById("site-nav");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));

// Mobile navigation drawer
function setMenuOpen(open) {
  if (!navToggle || !siteNav) return;
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute(
    "aria-label",
    open ? "Close navigation menu" : "Open navigation menu",
  );
  siteNav.classList.toggle("is-open", open);
}

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

document.addEventListener("click", (event) => {
  if (!siteNav?.classList.contains("is-open")) return;
  if (
    !siteNav.contains(event.target) &&
    !navToggle?.contains(event.target)
  ) {
    setMenuOpen(false);
  }
});

// Header elevation on scroll
function syncHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 20);
}
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

// Subtle reveal on scroll
const revealNodes = Array.from(document.querySelectorAll(".reveal"));
if ("IntersectionObserver" in window && revealNodes.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.02, rootMargin: "0px 0px 40px 0px" },
  );
  revealNodes.forEach((node) => revealObserver.observe(node));

  const revealBottom = () => {
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 40) {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
    }
  };
  window.addEventListener("scroll", revealBottom, { passive: true });
} else {
  revealNodes.forEach((node) => node.classList.add("is-visible"));
}

// Highlight active section in navigation
const sections = ["home", "games", "about", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeHref = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === activeHref,
          );
        });
      }
    },
    { rootMargin: "-40% 0px -50% 0px" },
  );
  sections.forEach((section) => sectionObserver.observe(section));
}

// Render any additional non-featured games added to games.js
const additionalGames = GAMES.filter((game) => !game.featured);
const moreGrid = document.getElementById("more-games-grid");
if (moreGrid && additionalGames.length) {
  moreGrid.hidden = false;
  for (const game of additionalGames) {
    const card = document.createElement("article");
    card.className = "game-card";
    card.innerHTML = `
      <p class="game-platform">${game.status || ""}</p>
      <h3>${game.title}</h3>
      <p>${game.summary}</p>
      ${
        game.playUrl
          ? `<a class="btn btn-ghost" href="${game.playUrl}" target="_blank" rel="noopener noreferrer">${game.ctaLabel || "Play Now"}</a>`
          : ""
      }
    `;
    moreGrid.append(card);
  }
}

// Copy email helper
const copyBtn = document.getElementById("copy-email");
const copyStatus = document.getElementById("copy-status");
copyBtn?.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  if (!email) return;
  try {
    await navigator.clipboard.writeText(email);
    if (copyStatus) copyStatus.textContent = "Copied contact@elempigames.com to clipboard.";
  } catch {
    if (copyStatus) copyStatus.textContent = `Email: ${email}`;
  }
});

// Keep copyright year current
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
