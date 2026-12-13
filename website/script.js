const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

function setMenuOpen(open) {
  sidebar?.classList.toggle("open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}

menuToggle?.addEventListener("click", () => {
  setMenuOpen(!sidebar?.classList.contains("open"));
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenuOpen(false);
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    setMenuOpen(false);
  });
});

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

const sections = [...document.querySelectorAll("main section[id]")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const current = document.querySelector('.nav-link[href="#' + entry.target.id + '"]');
      if (current) {
        document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
        current.classList.add("active");
      }
    });
  }, { rootMargin: "-25% 0px -60% 0px" });
  sections.forEach(section => observer.observe(section));
}
