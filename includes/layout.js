(() => {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const isHome = currentPage === "" || currentPage === "index.html";

  const loadPartial = async (mountId, url, onLoaded) => {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      mount.outerHTML = await res.text();
      if (onLoaded) onLoaded();
    } catch {
      // Requiere servidor HTTP/HTTPS para cargar parciales mediante fetch
    }
  };

  const markCurrentLinks = (selector) => {
    document.querySelectorAll(selector).forEach((link) => {
      if (link.getAttribute("href") === currentPage) {
        link.setAttribute("aria-current", "page");
      }
    });
  };

  const initHeader = () => {
    const drawer = document.getElementById("nav-drawer");
    const openBtn = document.getElementById("drawer-open");

    if (isHome && drawer) {
      drawer.querySelectorAll('a[href^="index.html#"]').forEach((link) => {
        link.setAttribute("href", link.getAttribute("href").replace("index.html", ""));
      });
    }

    markCurrentLinks(".drawer-legal-links a");

    if (drawer && openBtn) {
      const scroller = drawer.querySelector(".drawer-scroller");
      const sheet = drawer.querySelector(".drawer-sheet");
      const closeBtn = document.getElementById("drawer-close");

      async function openDrawer() {
        drawer.showModal();

        if (!CSS.supports("scroll-initial-target", "nearest")) {
          scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve))
          );
        }

        scroller.scrollTo({ left: 0, behavior: "auto" });
      }

      function closeDrawer() {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
      }

      function onDrawerOpened() {
        openBtn.setAttribute("aria-expanded", "true");
      }

      function onDrawerClosed() {
        if (drawer.open) {
          drawer.close();
        }
        openBtn.setAttribute("aria-expanded", "false");
      }

      const visibleThreshold = 1 / Math.max(window.innerWidth, 320);

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries.at(-1);
          if (!entry) return;
          if (entry.intersectionRatio < visibleThreshold) onDrawerClosed();
          if (entry.intersectionRatio === 1) onDrawerOpened();
        },
        { root: drawer, threshold: [visibleThreshold, 1] }
      );
      observer.observe(sheet);

      if (!CSS.supports("animation-timeline: scroll()")) {
        scroller.addEventListener(
          "scroll",
          () => {
            const width = sheet.offsetWidth || 1;
            const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
            drawer.style.setProperty("--drawer-backdrop", String(ratio));
          },
          { passive: true }
        );
      }

      openBtn.addEventListener("click", openDrawer);
      if (closeBtn) closeBtn.addEventListener("click", closeDrawer);

      drawer.addEventListener("click", (event) => {
        if (!sheet.contains(event.target)) {
          closeDrawer();
        }
      });

      drawer.addEventListener("cancel", (event) => {
        if (event.cancelable) {
          event.preventDefault();
          closeDrawer();
        }
      });

      sheet.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", () => {
          closeDrawer();
        });
      });
    }

    const header = document.getElementById("site-header");
    const hero = document.getElementById("hero");

    if (header && hero) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          header.classList.toggle("is-light", !entry.isIntersecting);
        },
        { threshold: 0.12 }
      );
      heroObserver.observe(hero);
    }
  };

  loadPartial("site-header-mount", "includes/header.html", initHeader);
  loadPartial("site-footer-mount", "includes/footer.html", () =>
    markCurrentLinks(".footer-legal a")
  );
})();
