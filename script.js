const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

/* Home page automatic image slideshow */
const homeHero = document.querySelector(".home-page .hero");
if (homeHero) {
  const slides = [...homeHero.querySelectorAll(".home-slide")];
  const dots = [...homeHero.querySelectorAll(".slide-dot")];
  const previous = homeHero.querySelector(".slide-prev");
  const next = homeHero.querySelector(".slide-next");
  let currentSlide = 0;
  let timer;
  const showSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === currentSlide;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === currentSlide;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-pressed", String(active));
    });
  };
  const restart = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => showSlide(currentSlide + 1), 5500);
  };
  previous?.addEventListener("click", () => { showSlide(currentSlide - 1); restart(); });
  next?.addEventListener("click", () => { showSlide(currentSlide + 1); restart(); });
  dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); restart(); }));
  homeHero.addEventListener("mouseenter", () => window.clearInterval(timer));
  homeHero.addEventListener("mouseleave", restart);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.clearInterval(timer);
    else restart();
  });
  showSlide(0);
  restart();
}
