(() => {
  const loadPartial = async (mountId, url, onLoaded) => {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      mount.outerHTML = await res.text();
      if (onLoaded) onLoaded();
    } catch {
      // Silencio si se abre por file:// sin servidor local
    }
  };

  const markCurrentLegalLink = () => {
    const page = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".footer-legal a").forEach((link) => {
      if (link.getAttribute("href") === page) {
        link.setAttribute("aria-current", "page");
      }
    });
  };

  loadPartial("site-header-mount", "includes/header.html");
  loadPartial("site-footer-mount", "includes/footer.html", markCurrentLegalLink);
})();
