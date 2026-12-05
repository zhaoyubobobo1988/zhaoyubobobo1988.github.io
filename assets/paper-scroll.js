if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.removeAttribute("data-waiting");
        observer.unobserve(entry.target);
      }
    }
  });
  for (const section of document.querySelectorAll(".paper-section")) {
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      section.setAttribute("data-waiting", "");
      observer.observe(section);
    }
  }
}
