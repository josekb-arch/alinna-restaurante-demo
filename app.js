(() => {
  // 1. Sticky Header scroll state
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile Drawer
  const drawer = document.getElementById("mobileDrawer");
  const openBtn = document.getElementById("mobileMenuBtn");
  const closeBtn = document.getElementById("mobileDrawerClose");
  const backdrop = document.getElementById("mobileDrawerBackdrop");

  const setDrawer = (open) => {
    if (!drawer || !openBtn) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  openBtn?.addEventListener("click", () => setDrawer(true));
  closeBtn?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));
  drawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));

  // 3. Signature Dish Cards 3D Mouse Tilt (Douze elevated cards)
  const tiltCards = document.querySelectorAll("[data-tilt]");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (finePointer) {
    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // 4. Interactive 3D Menu Book ("La Carta en 3D")
  const book = document.getElementById("book3d");
  const stage = document.getElementById("bookStage");
  const sheets = Array.from(document.querySelectorAll(".sheet")).sort(
    (a, b) => Number(a.dataset.sheet) - Number(b.dataset.sheet)
  );
  const tabs = Array.from(document.querySelectorAll(".chapter-tab"));
  const prevBtn = document.getElementById("bookPrev");
  const nextBtn = document.getElementById("bookNext");
  const counter = document.getElementById("bookCounter");

  const TOTAL_SPREADS = sheets.length; // 0..4
  const LABELS = [
    "PORTADA · 0 / 4",
    "I · PINTXOS · 1 / 4",
    "II · CUCHARA · 2 / 4",
    "III · MAR & TIERRA · 3 / 4",
    "IV · POSTRES & CAVA · 4 / 4",
  ];

  let currentSpread = 0;

  function renderBook(spread) {
    currentSpread = Math.max(0, Math.min(TOTAL_SPREADS, spread));
    if (!book) return;

    book.dataset.spread = String(currentSpread);
    book.classList.toggle("is-closed", currentSpread === 0);

    sheets.forEach((sheet, idx) => {
      const flipped = idx < currentSpread;
      sheet.classList.toggle("is-flipped", flipped);
      // Proper 3D stacking order for flipped vs unflipped leaves
      const z = flipped ? idx + 1 : TOTAL_SPREADS - idx + 2;
      sheet.style.zIndex = String(z);
    });

    tabs.forEach((tab) => {
      const active = Number(tab.dataset.spread) === currentSpread;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (prevBtn) prevBtn.disabled = currentSpread === 0;
    if (nextBtn) nextBtn.disabled = currentSpread === TOTAL_SPREADS;
    if (counter) counter.textContent = LABELS[currentSpread];
  }

  // Click on sheet front -> next, sheet back -> prev
  sheets.forEach((sheet, idx) => {
    sheet.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      if (idx < currentSpread) {
        renderBook(idx);
      } else {
        renderBook(idx + 1);
      }
    });
  });

  // Chapter tabs
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => renderBook(Number(tab.dataset.spread)));
  });

  // Prev / Next buttons
  prevBtn?.addEventListener("click", () => renderBook(currentSpread - 1));
  nextBtn?.addEventListener("click", () => renderBook(currentSpread + 1));

  // External triggers ("Ver en la carta 3D" buttons)
  document.querySelectorAll("[data-open-spread]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.openSpread || 1);
      renderBook(target);
      document.getElementById("carta-3d")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Hero button opens Cover -> Spread 1 smoothly
  document.getElementById("heroOpen3dBtn")?.addEventListener("click", () => {
    setTimeout(() => {
      if (currentSpread === 0) renderBook(1);
    }, 450);
  });

  // Keyboard navigation when 3D menu is in viewport
  window.addEventListener("keydown", (e) => {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const visible = r.top < window.innerHeight && r.bottom > 0;
    if (!visible) return;
    if (e.key === "ArrowRight") renderBook(currentSpread + 1);
    if (e.key === "ArrowLeft") renderBook(currentSpread - 1);
  });

  // Subtle 3D mouse-driven perspective tilt on the book stage (desktop)
  if (finePointer && stage && book) {
    stage.addEventListener("mousemove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      book.style.setProperty("--tilt-x", `${(-y * 6).toFixed(2)}deg`);
      book.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
    });
    stage.addEventListener("mouseleave", () => {
      book.style.setProperty("--tilt-x", "0deg");
      book.style.setProperty("--tilt-y", "0deg");
    });
  }

  // Touch swipe on mobile
  if (stage) {
    let startX = 0;
    stage.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 42) {
        if (dx < 0) renderBook(currentSpread + 1);
        else renderBook(currentSpread - 1);
      }
    }, { passive: true });
  }

  renderBook(0);
})();
