const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const siteNav = document.querySelector("[data-nav]");
const serviceButtons = document.querySelectorAll("[data-service-target]");
const servicePanels = document.querySelectorAll("[data-service-panel]");
const contactForm = document.querySelector("[data-contact-form]");
const formNote = document.querySelector("[data-form-note]");

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

window.addEventListener("load", refreshIcons);
document.addEventListener("DOMContentLoaded", refreshIcons);

function updateHeader() {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 16);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.getAttribute("data-service-target");

    serviceButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });

    servicePanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.getAttribute("data-service-panel") === target);
    });
  });
});

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && revealItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const need = String(data.get("need") || "").trim();
    const message = String(data.get("message") || "").trim();

    const body = [
      name && `Name: ${name}`,
      email && `Email: ${email}`,
      need && `Review focus: ${need}`,
      "",
      message || "I would like to schedule an IT Risk & Reliability Review."
    ]
      .filter((line, index) => line || index === 3)
      .join("\n");

    const subject = encodeURIComponent("IT Risk & Reliability Review");
    const mailto = `mailto:support@techordia.com?subject=${subject}&body=${encodeURIComponent(body)}`;

    if (formNote) {
      formNote.textContent = "Opening an email draft to support@techordia.com.";
    }

    window.location.href = mailto;
  });
}

const canvas = document.querySelector("[data-network-canvas]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (canvas && canvas.getContext && !reducedMotion.matches) {
  const ctx = canvas.getContext("2d");
  const nodes = Array.from({ length: 34 }, (_, index) => ({
    x: (index % 7) / 6,
    y: (Math.floor(index / 7) + Math.random() * 0.4) / 5.4,
    r: 1.8 + Math.random() * 2.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.004 + Math.random() * 0.006
  }));
  let frame = 0;

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function drawNetwork() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);

    const points = nodes.map((node) => {
      const drift = Math.sin(frame * node.speed + node.phase);
      return {
        x: width * (0.08 + node.x * 0.56) + drift * 8,
        y: height * (0.17 + node.y * 0.54) + Math.cos(frame * node.speed + node.phase) * 7,
        r: node.r
      };
    });

    ctx.lineWidth = 1;
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 154) {
          ctx.strokeStyle = `rgba(18, 103, 216, ${0.16 - distance / 1200})`;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
    }

    points.forEach((point, index) => {
      ctx.fillStyle = index % 5 === 0 ? "rgba(196, 122, 26, 0.34)" : "rgba(19, 182, 191, 0.5)";
      ctx.beginPath();
      ctx.roundRect(point.x - point.r, point.y - point.r, point.r * 2, point.r * 2, 2);
      ctx.fill();
    });

    frame += 1;
    requestAnimationFrame(drawNetwork);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  drawNetwork();
}
