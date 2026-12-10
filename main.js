(() => {

  const heroVideo = document.getElementById("hero-video");
  const videoToggle = document.getElementById("hero-video-toggle");

  if (heroVideo && videoToggle) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    let hydrated = false;

    const pauseIcon =
      '<span class="hero-circle"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="4.5" y="3.5" width="2.2" height="9" fill="currentColor"/><rect x="9.3" y="3.5" width="2.2" height="9" fill="currentColor"/></svg></span>';
    const playIcon =
      '<span class="hero-circle"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 3.5L12.5 8L5.5 12.5V3.5Z" fill="currentColor"/></svg></span>';

    const renderToggle = (isPaused) => {
      videoToggle.innerHTML = isPaused ? playIcon : pauseIcon;
      videoToggle.setAttribute(
        "aria-label",
        isPaused ? "Reproducir vídeo de fondo" : "Pausar vídeo de fondo"
      );
    };

    const hydrateAndPlay = () => {
      if (!hydrated) {
        heroVideo.querySelectorAll("source[data-src]").forEach((source) => {
          source.src = source.dataset.src;
          source.removeAttribute("data-src");
        });
        heroVideo.load();
        hydrated = true;
      }

      const playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            heroVideo.classList.add("is-ready");
            renderToggle(false);
          })
          .catch(() => {
            renderToggle(true);
          });
      }
    };

    heroVideo.addEventListener("playing", () => {
      heroVideo.classList.add("is-ready");
      renderToggle(false);
    });

    if (reducedMotion.matches || saveData) {
      renderToggle(true);
    } else {
      const startDeferred = () => {
        if ("requestIdleCallback" in window) {
          window.requestIdleCallback(hydrateAndPlay, { timeout: 300 });
        } else {
          window.setTimeout(hydrateAndPlay, 120);
        }
      };

      if (document.readyState === "complete") {
        startDeferred();
      } else {
        window.addEventListener("load", startDeferred, { once: true });
      }
    }

    videoToggle.addEventListener("click", () => {
      if (!hydrated || heroVideo.paused) {
        hydrateAndPlay();
      } else {
        heroVideo.pause();
        renderToggle(true);
      }
    });
  }

  const tabs = Array.from(document.querySelectorAll('.platform-tab[role="tab"]'));
  const panel = document.getElementById("panel-sistema");

  if (tabs.length && panel) {
    const nodeDetail = document.getElementById("graph-node-detail");
    const nodes = Array.from(panel.querySelectorAll(".graph-node"));
    const edges = Array.from(panel.querySelectorAll(".graph-edge"));

    const modes = {
      estructura: {
        activeNodes: ["core", "admin", "vincA"],
        alertNodes: [],
        highlightedEdges: ["core-admin", "core-vincA", "admin-vincA"],
        alertEdges: [],
        detail: "Sociedad objetivo, administración y entidades vinculadas.",
      },
      riesgo: {
        activeNodes: ["core", "vincA"],
        alertNodes: ["alerta"],
        highlightedEdges: ["core-vincA"],
        alertEdges: ["core-alerta", "vincA-alerta"],
        detail: "Señales de alerta y exposición detectadas antes de firmar.",
      },
      respaldo: {
        activeNodes: ["core", "hist", "admin"],
        alertNodes: [],
        highlightedEdges: ["core-hist", "core-admin"],
        alertEdges: [],
        detail: "Hechos verificables para documentar decisiones con respaldo.",
      },
    };

    const nodeDescriptions = {
      core: "Sociedad objetivo evaluada en España.",
      admin: "Cargos vigentes y representación legal.",
      vincA: "Red de sociedades vinculadas.",
      hist: "Trazabilidad sobre hechos verificables.",
      alerta: "Indicadores de riesgo antes de comprometerte.",
    };

    const applyMode = (modeKey, tabEl) => {
      const cfg = modes[modeKey];
      if (!cfg) return;

      tabs.forEach((tab) => {
        const selected = tab === tabEl;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });

      panel.setAttribute("aria-labelledby", tabEl.id);
      if (nodeDetail) nodeDetail.textContent = cfg.detail;

      nodes.forEach((node) => {
        const id = node.dataset.node;
        node.classList.toggle("is-active", cfg.activeNodes.includes(id));
        node.classList.toggle("is-alert", cfg.alertNodes.includes(id));
        node.classList.remove("is-selected");
      });

      edges.forEach((edge) => {
        const id = edge.dataset.edge;
        edge.classList.toggle("is-highlighted", cfg.highlightedEdges.includes(id));
        edge.classList.toggle("is-alert", cfg.alertEdges.includes(id));
      });

      // En móvil el gráfico queda debajo de las pestañas: al pulsar una,
      // llevarlo a la vista para que el cambio se vea en el momento.
      if (window.matchMedia("(max-width: 960px)").matches) {
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => applyMode(tab.dataset.mode, tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          const next = tabs[(index + 1) % tabs.length];
          next.focus();
          applyMode(next.dataset.mode, next);
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          prev.focus();
          applyMode(prev.dataset.mode, prev);
        }
      });
    });

    const inspectNode = (node) => {
      const id = node.dataset.node;
      nodes.forEach((n) => n.classList.toggle("is-selected", n === node));
      if (nodeDetail && nodeDescriptions[id]) {
        nodeDetail.textContent = nodeDescriptions[id];
      }
    };

    nodes.forEach((node) => {
      node.addEventListener("click", () => inspectNode(node));
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inspectNode(node);
        }
      });
    });
  }

  const capShowcase = document.getElementById("cap-showcase");

  if (capShowcase) {
    const capTabs = Array.from(capShowcase.querySelectorAll('.cap-tab[role="tab"]'));
    const capSlides = Array.from(capShowcase.querySelectorAll('.cap-slide[role="tabpanel"]'));
    const capToggle = document.getElementById("cap-toggle");
    const capNext = document.getElementById("cap-next");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const DURATION = 6000;
    let currentIndex = 0;
    let remaining = DURATION;
    let startedAt = 0;
    let timerId = null;
    let manualPaused = reducedMotion.matches;
    let hoverPaused = false;
    let inView = false;

    const updateToggleLabel = () => {
      if (!capToggle) return;
      capToggle.textContent = manualPaused ? "Reanudar" : "Pausar";
    };

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const shouldRun = () =>
      !manualPaused && !hoverPaused && inView && !document.hidden && !reducedMotion.matches;

    const pauseCycle = () => {
      if (timerId !== null) {
        remaining = Math.max(200, remaining - (Date.now() - startedAt));
        clearTimer();
      }
      capShowcase.classList.add("is-paused");
    };

    const resumeCycle = () => {
      if (!shouldRun()) {
        capShowcase.classList.add("is-paused");
        return;
      }
      capShowcase.classList.add("is-playing");
      capShowcase.classList.remove("is-paused");
      clearTimer();
      startedAt = Date.now();
      timerId = window.setTimeout(() => {
        showSlide((currentIndex + 1) % capSlides.length, true);
      }, remaining);
    };

    const restartAnimation = (tabEl) => {
      const fill = tabEl.querySelector(".cap-tab-fill");
      if (!fill) return;
      capShowcase.classList.remove("is-playing");
      void fill.offsetWidth;
      if (!reducedMotion.matches) {
        capShowcase.classList.add("is-playing");
      }
    };

    const showSlide = (index, fromAuto = false) => {
      currentIndex = index;
      remaining = DURATION;
      clearTimer();

      capTabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });

      capSlides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle("is-active", active);
        if (active) {
          slide.removeAttribute("hidden");
        } else {
          slide.setAttribute("hidden", "");
        }
      });

      restartAnimation(capTabs[index]);

      // Solo desplazamiento horizontal de la tira de pestañas: el
      // scrollIntoView anterior movía también la página en vertical y
      // al entrar se deslizaba sola hasta esta sección.
      const activeTab = capTabs[index];
      if (activeTab) {
        const strip = activeTab.closest(".cap-tabs");
        if (strip) {
          const stripRect = strip.getBoundingClientRect();
          const tabRect = activeTab.getBoundingClientRect();
          const behavior = fromAuto ? "smooth" : "auto";
          if (tabRect.left < stripRect.left) {
            strip.scrollBy({ left: tabRect.left - stripRect.left, behavior });
          } else if (tabRect.right > stripRect.right) {
            strip.scrollBy({ left: tabRect.right - stripRect.right, behavior });
          }
        }
      }

      if (shouldRun()) {
        resumeCycle();
      } else {
        capShowcase.classList.add("is-paused");
      }
    };

    capTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => showSlide(index));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = (index + 1) % capTabs.length;
          capTabs[next].focus();
          showSlide(next);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = (index - 1 + capTabs.length) % capTabs.length;
          capTabs[prev].focus();
          showSlide(prev);
        }
      });
    });

    if (capNext) {
      capNext.addEventListener("click", () => {
        showSlide((currentIndex + 1) % capSlides.length);
      });
    }

    if (capToggle) {
      capToggle.addEventListener("click", () => {
        manualPaused = !manualPaused;
        updateToggleLabel();
        if (manualPaused) {
          pauseCycle();
        } else {
          resumeCycle();
        }
      });
    }

    capShowcase.addEventListener("mouseenter", () => {
      hoverPaused = true;
      pauseCycle();
    });

    capShowcase.addEventListener("mouseleave", () => {
      hoverPaused = false;
      resumeCycle();
    });

    capShowcase.addEventListener("focusin", () => {
      hoverPaused = true;
      pauseCycle();
    });

    capShowcase.addEventListener("focusout", (event) => {
      if (!capShowcase.contains(event.relatedTarget)) {
        hoverPaused = false;
        resumeCycle();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        pauseCycle();
      } else {
        resumeCycle();
      }
    });

    const viewObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView) {
          resumeCycle();
        } else {
          pauseCycle();
        }
      },
      { threshold: 0.25 }
    );
    viewObserver.observe(capShowcase);

    updateToggleLabel();
    showSlide(0, true);
  }

  const sectorsCarousel = document.getElementById("sectors-carousel");
  const sectorsTrack = document.getElementById("sectors-track");

  if (sectorsCarousel && sectorsTrack) {
    const slides = Array.from(sectorsTrack.querySelectorAll(".sector-cell"));
    const markersContainer = document.getElementById("sectors-markers");
    const statusEl = document.getElementById("sectors-status");
    const prevBtn = sectorsCarousel.querySelector('[data-direction="previous"]');
    const nextBtn = sectorsCarousel.querySelector('[data-direction="next"]');

    let settledIndex = 0;
    let pendingTarget = null;
    let rafId = null;
    let settleTimer = null;
    let hasUserScrolled = false;

    const markerButtons = slides.map((slide, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sectors-marker";
      const label = slide.dataset.sectorLabel || `Sector ${index + 1}`;
      btn.setAttribute("aria-label", `Ir a ${label}`);
      if (index === 0) btn.setAttribute("aria-current", "true");
      btn.addEventListener("click", () => scrollToIndex(index));
      if (markersContainer) markersContainer.appendChild(btn);
      return btn;
    });

    const getNearestIndex = () => {
      const trackRect = sectorsTrack.getBoundingClientRect();
      const padLeft = parseFloat(getComputedStyle(sectorsTrack).paddingLeft) || 0;
      const targetLeft = trackRect.left + padLeft;
      let nearest = 0;
      let minDist = Infinity;

      slides.forEach((slide, index) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - targetLeft);
        if (dist < minDist) {
          minDist = dist;
          nearest = index;
        }
      });
      return nearest;
    };

    const syncMarkers = (activeIndex) => {
      markerButtons.forEach((btn, index) => {
        if (index === activeIndex) {
          btn.setAttribute("aria-current", "true");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
    };

    const syncButtons = (activeIndex) => {
      if (!prevBtn || !nextBtn) return;
      const prevWasFocused = document.activeElement === prevBtn;
      const nextWasFocused = document.activeElement === nextBtn;

      prevBtn.disabled = activeIndex === 0;
      nextBtn.disabled = activeIndex === slides.length - 1;

      if (prevBtn.disabled && prevWasFocused) nextBtn.focus();
      if (nextBtn.disabled && nextWasFocused) prevBtn.focus();
    };

    const scrollToIndex = (index) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, index));
      const slide = slides[clamped];
      if (!slide) return;

      hasUserScrolled = true;
      pendingTarget = clamped;
      syncMarkers(clamped);

      const padLeft = parseFloat(getComputedStyle(sectorsTrack).paddingLeft) || 0;
      const delta =
        slide.getBoundingClientRect().left -
        (sectorsTrack.getBoundingClientRect().left + padLeft);

      sectorsTrack.scrollBy({ left: delta, behavior: "auto" });
    };

    const onSettled = () => {
      const current = getNearestIndex();
      const changed = current !== settledIndex;
      settledIndex = current;
      pendingTarget = null;

      syncMarkers(current);
      syncButtons(current);

      if (hasUserScrolled && changed && statusEl) {
        const label = slides[current]?.dataset.sectorLabel || "";
        statusEl.textContent = `Sector ${current + 1} de ${slides.length}: ${label}`;
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        const base = pendingTarget !== null ? pendingTarget : getNearestIndex();
        scrollToIndex(base - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const base = pendingTarget !== null ? pendingTarget : getNearestIndex();
        scrollToIndex(base + 1);
      });
    }

    sectorsTrack.addEventListener(
      "scroll",
      () => {
        hasUserScrolled = true;
        if (pendingTarget === null && !rafId) {
          rafId = window.requestAnimationFrame(() => {
            rafId = null;
            syncMarkers(getNearestIndex());
          });
        }

        if (!("onscrollend" in window)) {
          window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(onSettled, 140);
        }
      },
      { passive: true }
    );

    if ("onscrollend" in window) {
      sectorsTrack.addEventListener("scrollend", onSettled);
    }

    syncMarkers(0);
    syncButtons(0);
  }

  const copyBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyBtn && copyFeedback) {
    let feedbackTimer = null;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "info@trazem.com";
      try {
        await navigator.clipboard.writeText(email);
        copyFeedback.textContent = `${email} copiado.`;
      } catch {
        copyFeedback.textContent = email;
      }

      if (feedbackTimer) window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => {
        copyFeedback.textContent = "";
      }, 3500);
    });
  }
})();
