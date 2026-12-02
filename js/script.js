/**
 * Blissful Beauty – Signature Bridal
 * Interactive frontend logic (Vanilla ES6+)
 * Developed by AsliCreative
 */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919031864213";

  /* ------------------------------------------------------------------------
     1. Sticky Header & Back-to-Top Button
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("siteHeader");
  const backToTopBtn = document.getElementById("backToTop");

  function handleScrollUI() {
    const y = window.scrollY || window.pageYOffset;
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", y > 24);
    }
    if (backToTopBtn) {
      backToTopBtn.hidden = y < 480;
    }
  }

  window.addEventListener("scroll", handleScrollUI, { passive: true });
  handleScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     2. Responsive Mobile Navigation
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const mobileLinks = document.querySelectorAll(".mobile-nav a[href^='#']");

  function setMobileNav(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileNav.setAttribute("aria-hidden", String(!open));
    mobileNav.classList.toggle("is-open", open);
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileNav(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileNav(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMobileNav(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Section Highlighting in Navigation
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll(".primary-nav .nav-link");
  const observedSections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window && navLinks.length && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations (Respects prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll("[data-reveal]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.revealDelay || 0);
          window.setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* ------------------------------------------------------------------------
     5. Gallery Category Filtering
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  function getVisibleTriggers() {
    return galleryItems
      .filter((item) => !item.classList.contains("is-hidden"))
      .map((item) => item.querySelector(".gallery-trigger"))
      .filter(Boolean);
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;
      filterBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      galleryItems.forEach((item) => {
        const matches = selected === "all" || item.dataset.category === selected;
        item.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Accessible Image Lightbox with Next / Previous Navigation
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCat = document.getElementById("lightboxCat");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxBackdrop = document.querySelector("[data-lightbox-close]");

  let activeTriggerList = [];
  let activeIndex = 0;
  let lastFocusedEl = null;

  function renderLightboxItem(index) {
    if (!activeTriggerList.length) return;
    activeIndex = (index + activeTriggerList.length) % activeTriggerList.length;
    const trigger = activeTriggerList[activeIndex];
    const sourceImg = trigger.querySelector("img");

    lightboxImg.src = trigger.dataset.lightboxSrc || "";
    lightboxImg.alt = sourceImg ? sourceImg.alt : trigger.dataset.lightboxTitle || "Portfolio preview";
    lightboxCat.textContent = trigger.dataset.lightboxCategory || "";
    lightboxTitle.textContent = trigger.dataset.lightboxTitle || "";
    lightboxCaption.textContent = trigger.dataset.lightboxCaption || "";
    lightboxCounter.textContent = `${activeIndex + 1} / ${activeTriggerList.length}`;
  }

  function openLightbox(trigger) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    activeTriggerList = getVisibleTriggers();
    const foundIndex = activeTriggerList.indexOf(trigger);
    renderLightboxItem(foundIndex >= 0 ? foundIndex : 0);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lightboxImg.src = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll(".gallery-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => openLightbox(trigger));
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => renderLightboxItem(activeIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => renderLightboxItem(activeIndex + 1));
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      renderLightboxItem(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      renderLightboxItem(activeIndex + 1);
    }
  });

  /* ------------------------------------------------------------------------
     7. Service "Enquire Now" -> Prefill Preferred Service & Scroll to Form
     ------------------------------------------------------------------------ */
  const serviceSelect = document.getElementById("preferredService");
  const fullNameInput = document.getElementById("fullName");

  document.querySelectorAll(".service-enquire-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenService = btn.dataset.service;
      if (serviceSelect && chosenService) {
        serviceSelect.value = chosenService;
      }
      if (fullNameInput) {
        window.setTimeout(() => fullNameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. WhatsApp Enquiry Form Validation & Message Generation
     ------------------------------------------------------------------------ */
  const whatsappForm = document.getElementById("whatsappForm");
  const formStatus = document.getElementById("formStatus");

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
    if (errorEl) {
      errorEl.textContent = message || "";
    }
  }

  function validatePhone(rawPhone) {
    const digits = rawPhone.replace(/\D/g, "");
    // Accept standard 10-digit Indian mobile or 11-13 digits with country code (e.g. 91XXXXXXXXXX)
    if (digits.length === 10) {
      return /^[6-9]\d{9}$/.test(digits);
    }
    if (digits.length === 12 && digits.startsWith("91")) {
      return /^91[6-9]\d{9}$/.test(digits);
    }
    return digits.length >= 10 && digits.length <= 15;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return "Not specified yet";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return dateObj.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  if (whatsappForm) {
    whatsappForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const fullName = document.getElementById("fullName").value.trim();
      const phone = document.getElementById("phoneNumber").value.trim();
      const eventType = document.getElementById("eventType").value;
      const eventDate = document.getElementById("eventDate").value;
      const preferredService = document.getElementById("preferredService").value;
      const additionalMessage = document.getElementById("additionalMessage").value.trim();

      let isValid = true;

      if (fullName.length < 2) {
        setFieldError("fullName", "fullNameError", "Please enter your full name.");
        isValid = false;
      } else {
        setFieldError("fullName", "fullNameError", "");
      }

      if (!phone) {
        setFieldError("phoneNumber", "phoneNumberError", "Please enter your phone number.");
        isValid = false;
      } else if (!validatePhone(phone)) {
        setFieldError("phoneNumber", "phoneNumberError", "Please enter a valid 10-digit mobile number.");
        isValid = false;
      } else {
        setFieldError("phoneNumber", "phoneNumberError", "");
      }

      if (!eventType) {
        setFieldError("eventType", "eventTypeError", "Please select your event type.");
        isValid = false;
      } else {
        setFieldError("eventType", "eventTypeError", "");
      }

      if (!preferredService) {
        setFieldError("preferredService", "preferredServiceError", "Please select a service.");
        isValid = false;
      } else {
        setFieldError("preferredService", "preferredServiceError", "");
      }

      if (!isValid) {
        const firstInvalid = whatsappForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const messageLines = [
        "Hello Blissful Beauty – Signature Bridal,",
        "I would like to enquire about an appointment.",
        "",
        `Name: ${fullName}`,
        `Phone: ${phone}`,
        `Event Type: ${eventType}`,
        `Event Date: ${formatDisplayDate(eventDate)}`,
        `Preferred Service: ${preferredService}`
      ];

      if (additionalMessage) {
        messageLines.push(`Message: ${additionalMessage}`);
      }

      const encodedMessage = encodeURIComponent(messageLines.join("\n"));
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

      if (formStatus) {
        formStatus.hidden = false;
        formStatus.innerHTML = `Your WhatsApp enquiry is ready. If WhatsApp did not open automatically, <a href="${waUrl}" target="_blank" rel="noopener noreferrer">click here to send your enquiry on WhatsApp</a>. Please note that appointments are confirmed directly with our studio team on WhatsApp.`;
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });

    // Clear field errors on input
    ["fullName", "phoneNumber", "eventType", "preferredService"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => setFieldError(id, `${id}Error`, ""));
      el.addEventListener("change", () => setFieldError(id, `${id}Error`, ""));
    });
  }

  /* ------------------------------------------------------------------------
     9. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
