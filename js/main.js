(function () {
  "use strict";

  /**
   * Easy selector helper function
   */
  const select = (el, all = false) => {
    el = el.trim();
    if (all) {
      return [...document.querySelectorAll(el)];
    } else {
      return document.querySelector(el);
    }
  };

  /**
   * Easy event listener function
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all);
    if (selectEl) {
      if (all) {
        selectEl.forEach((e) => e.addEventListener(type, listener));
      } else {
        selectEl.addEventListener(type, listener);
      }
    }
  };

  /**
   * Easy on scroll event listener
   */
  const onscroll = (el, listener) => {
    el.addEventListener("scroll", listener);
  };

  /**
   * Navbar links active state on scroll
   */
  let navbarlinks = select("#navbar .scrollto", true);
  const navbarlinksActive = () => {
    let position = window.scrollY + 200;
    navbarlinks.forEach((navbarlink) => {
      if (!navbarlink.hash) return;
      let section = select(navbarlink.hash);
      if (!section) return;
      if (
        position >= section.offsetTop &&
        position <= section.offsetTop + section.offsetHeight
      ) {
        navbarlink.classList.add("active");
      } else {
        navbarlink.classList.remove("active");
      }
    });
  };
  window.addEventListener("load", navbarlinksActive);
  onscroll(document, navbarlinksActive);

  /**
   * Scrolls to an element with header offset
   */
  const scrollto = (el) => {
    let header = select("#header");
    let offset = header.offsetHeight;

    if (!header.classList.contains("header-scrolled") && window.innerWidth >= 1200) {
      offset -= 20;
    }

    let elementPos = select(el).offsetTop;
    window.scrollTo({
      top: elementPos - offset,
      behavior: "smooth",
    });
  };

  /**
   * Toggle .header-scrolled class to #header when page is scrolled
   */
  let selectHeader = select("#header");
  if (selectHeader) {
    const headerScrolled = () => {
      if (window.scrollY > 100) {
        selectHeader.classList.add("header-scrolled");
      } else {
        selectHeader.classList.remove("header-scrolled");
      }
    };
    window.addEventListener("load", headerScrolled);
    onscroll(document, headerScrolled);
  }

  /**
   * Back to top button
   */
  let backtotop = select(".back-to-top");
  if (backtotop) {
    const toggleBacktotop = () => {
      if (window.scrollY > 100) {
        backtotop.classList.add("active");
      } else {
        backtotop.classList.remove("active");
      }
    };
    window.addEventListener("load", toggleBacktotop);
    onscroll(document, toggleBacktotop);
  }

  // Keep visual and accessible navigation state in sync.
  const navbar = select("#navbar");
  const menuButton = select(".mobile-nav-toggle");
  const setMenuOpen = (open) => {
    if (!navbar || !menuButton) return;
    navbar.classList.toggle("navbar-mobile", open);
    if (selectHeader) selectHeader.classList.toggle("nav-revealed", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menuButton.querySelector("span").textContent = open ? "Close" : "Menu";
  };
  if (menuButton) {
    menuButton.addEventListener("click", () => {
      setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });
    navbar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuButton.focus();
        if (selectHeader) selectHeader.classList.add("nav-revealed");
      }
    });
    document.addEventListener("click", (event) => {
      if (!navbar.contains(event.target)) setMenuOpen(false);
    });
    document.addEventListener("focusin", (event) => {
      if (!navbar.contains(event.target)) setMenuOpen(false);
    });
    window.matchMedia("(min-width: 1200px)").addEventListener("change", () => setMenuOpen(false));
  }

  // Handheld navigation is revealed by pulling down, including at page top.
  if (selectHeader && menuButton) {
    const handheld = window.matchMedia("(max-width: 1199px)");
    let hideTimer;
    let lastY = Math.max(0, window.scrollY);
    let scrollDistance = 0;
    let touchX = null;
    let touchY = null;
    let keyboardNavigation = false;
    const menuIsOpen = () => menuButton.getAttribute("aria-expanded") === "true";
    const keyboardInHeader = () => keyboardNavigation && selectHeader.contains(document.activeElement);
    const hideHeader = () => {
      if (!menuIsOpen() && !keyboardInHeader()) {
        selectHeader.classList.remove("nav-revealed");
      }
    };
    const revealHeader = () => {
      if (!handheld.matches) return;
      selectHeader.classList.add("nav-revealed");
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(hideHeader, 3000);
    };
    selectHeader.classList.add("nav-auto-hide");
    window.addEventListener("scroll", () => {
      // Clamp Safari rubber-band scrolling so bouncing cannot reverse direction.
      const y = Math.min(Math.max(0, window.scrollY), Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
      const delta = y - lastY;
      lastY = y;
      if (!handheld.matches || menuIsOpen() || keyboardInHeader()) return;
      if ((delta > 0 && scrollDistance < 0) || (delta < 0 && scrollDistance > 0)) scrollDistance = 0;
      scrollDistance += delta;
      if (scrollDistance <= -20) {
        revealHeader();
        scrollDistance = 0;
      } else if (scrollDistance >= 20) {
        hideHeader();
        scrollDistance = 0;
      }
    }, { passive: true });
    document.addEventListener("touchstart", (event) => {
      keyboardNavigation = false;
      touchX = event.touches.length === 1 ? event.touches[0].clientX : null;
      touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
    }, { passive: true });
    document.addEventListener("touchmove", (event) => {
      if (touchY === null || event.touches.length !== 1 || selectHeader.contains(event.target)) return;
      const dy = event.touches[0].clientY - touchY;
      const dx = event.touches[0].clientX - touchX;
      if (Math.abs(dy) < 40 || Math.abs(dy) <= Math.abs(dx)) return;
      if (dy > 0) revealHeader();
      else hideHeader();
      touchX = event.touches[0].clientX;
      touchY = event.touches[0].clientY;
    }, { passive: true });
    const resetTouch = () => { touchX = null; touchY = null; };
    document.addEventListener("touchend", resetTouch, { passive: true });
    document.addEventListener("touchcancel", resetTouch, { passive: true });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Tab") keyboardNavigation = true;
    });
    document.addEventListener("pointerdown", () => { keyboardNavigation = false; }, { passive: true });
    selectHeader.addEventListener("focusin", revealHeader);
    selectHeader.addEventListener("focusout", () => {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(hideHeader, 3000);
    });
    handheld.addEventListener("change", () => {
      window.clearTimeout(hideTimer);
      selectHeader.classList.remove("nav-revealed");
      lastY = Math.max(0, window.scrollY);
      scrollDistance = 0;
      resetTouch();
    });
  }

  /**
   * Scrool with ofset on links with a class name .scrollto
   */
  on(
    "click",
    ".scrollto",
    function (e) {
      if (select(this.hash)) {
        e.preventDefault();

        setMenuOpen(false);
        scrollto(this.hash);
      }
    },
    true
  );

  /**
   * Scroll with ofset on page load with hash links in the url
   */
  window.addEventListener("load", () => {
    if (window.location.hash) {
      if (select(window.location.hash)) {
        scrollto(window.location.hash);
      }
    }
  });

  /**
   * Skills animation
   */
  let skilsContent = select(".skills-content");
  if (skilsContent && typeof Waypoint !== "undefined") {
    new Waypoint({
      element: skilsContent,
      offset: "80%",
      handler: function (direction) {
        let progress = select(".progress .progress-bar", true);
        progress.forEach((el) => {
          el.style.width = el.getAttribute("aria-valuenow") + "%";
        });
      },
    });
  }

})();
