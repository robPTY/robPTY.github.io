const sidebar = document.querySelector(".blog-post #contents");

if (sidebar) {
  function updateFades() {
    const { scrollTop, scrollHeight, clientHeight } = sidebar;
    sidebar.style.setProperty("--fade-top", scrollTop > 1 ? "1.5em" : "0px");
    sidebar.style.setProperty("--fade-bottom",
      scrollHeight - clientHeight - scrollTop > 1 ? "1.5em" : "0px");
  }

  sidebar.addEventListener("scroll", updateFades, { passive: true });
  const observer = new ResizeObserver(updateFades);
  observer.observe(sidebar);
  for (const child of sidebar.children) observer.observe(child);
  updateFades();
}
