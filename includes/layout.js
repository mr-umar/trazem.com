(() => {
  const normalizePath = (pathname) => {
    let path = pathname.replace(/\/index\.html$/i, "/");
    if (!path.endsWith("/")) path += "/";
    return path;
  };

  const currentPath = normalizePath(window.location.pathname);
  const isHome = currentPath === "/";

  const loadPartial = async (mountId, url, onLoaded) => {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      mount.outerHTML = await res.text();
      if (onLoaded) onLoaded();
    } catch {

    }
  };

  const markCurrentLinks = (selector) => {
    document.querySelectorAll(selector).forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("/")) return;
      if (normalizePath(href) === currentPath) {
        link.setAttribute("aria-current", "page");
      }
    });
  };

  const initHeader = () => {
    const drawer = document.getElementById("nav-drawer");
    const openBtn = document.getElementById("drawer-open");

    if (isHome && drawer) {
      drawer.querySelectorAll('a[href^="/#"]').forEach((link) => {
        link.setAttribute("href", link.getAttribute("href").slice(1));
      });
    }

    markCurrentLinks(".drawer-legal-links a");

    if (drawer && openBtn) {
      const scroller = drawer.querySelector(".drawer-scroller");
      const sheet = drawer.querySelector(".drawer-sheet");
      const closeBtn = document.getElementById("drawer-close");
      let hasOpened = false;

      async function openDrawer() {
        hasOpened = false;
        drawer.showModal();
        scroller.scrollTo({ left: 0, behavior: "instant" });

        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );

        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
      }

      function closeDrawer() {
        if (!drawer.open) return;
        hasOpened = true;
        scroller.scrollTo({ left: 0, behavior: "auto" });
      }

      function onDrawerOpened() {
        hasOpened = true;
        openBtn.setAttribute("aria-expanded", "true");
      }

      function onDrawerClosed() {
        if (!hasOpened) return;
        hasOpened = false;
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
          if (entry.intersectionRatio === 1) onDrawerOpened();
          if (entry.intersectionRatio < visibleThreshold) onDrawerClosed();
        },
        { root: drawer, threshold: [visibleThreshold, 1] }
      );
      observer.observe(sheet);

      if (!CSS.supports("animation-timeline: scroll()")) {
        scroller.addEventListener(
          "scroll",
          () => {
            const width = sheet.offsetWidth || 1;
            const ratio = Math.max(0, Math.min(1, scroller.scrollLeft / width));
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

  const initSmoothScroll = () => {
    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!prefersMotion.matches || !finePointer.matches) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = null;
    let lastTime = 0;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopAnimation = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      document.documentElement.classList.remove("is-smooth-scrolling");
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const factor = 1 - Math.exp(-8.5 * dt);
      currentY += (targetY - currentY) * factor;

      if (Math.abs(targetY - currentY) < 0.5) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        stopAnimation();
        return;
      }

      window.scrollTo(0, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (rafId !== null) return;
      document.documentElement.classList.add("is-smooth-scrolling");
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const hasOpenDialog = () => Boolean(document.querySelector("dialog[open]"));

    const isInsideScrollable = (el) => {
      let node = el;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = getComputedStyle(node);
        const overflowY = style.overflowY;
        if (
          (overflowY === "auto" || overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight + 1
        ) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    window.addEventListener(
      "wheel",
      (event) => {
        if (
          event.ctrlKey ||
          hasOpenDialog() ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
          isInsideScrollable(event.target)
        ) {
          return;
        }

        event.preventDefault();

        let delta = event.deltaY;
        if (event.deltaMode === 1) delta *= 32;
        if (event.deltaMode === 2) delta *= window.innerHeight;

        if (rafId === null) {
          currentY = window.scrollY;
          targetY = currentY;
        }

        targetY = Math.max(0, Math.min(getMaxScroll(), targetY + delta));
        startAnimation();
      },
      { passive: false }
    );

    window.addEventListener(
      "scroll",
      () => {
        if (rafId === null) {
          currentY = window.scrollY;
          targetY = currentY;
        }
      },
      { passive: true }
    );

    window.addEventListener("keydown", (event) => {
      if (
        ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(
          event.key
        )
      ) {
        stopAnimation();
        currentY = window.scrollY;
        targetY = currentY;
      }
    });

    window.addEventListener(
      "touchstart",
      () => {
        stopAnimation();
        currentY = window.scrollY;
        targetY = currentY;
      },
      { passive: true }
    );

    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.querySelector(hash);
      if (!dest) return;

      event.preventDefault();
      const padTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      currentY = window.scrollY;
      targetY = Math.max(
        0,
        Math.min(getMaxScroll(), dest.getBoundingClientRect().top + window.scrollY - padTop)
      );
      if (history.pushState) {
        history.pushState(null, "", hash);
      }
      startAnimation();
    });
  };

  initSmoothScroll();

  loadPartial("site-header-mount", "/includes/header.html", initHeader);
  loadPartial("site-footer-mount", "/includes/footer.html", () =>
    markCurrentLinks(".footer-legal a")
  );
})();
