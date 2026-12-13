const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
menuToggle?.addEventListener("click", () => sidebar?.classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    sidebar?.classList.remove("open");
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
