"use strict";

/* =========================================
   SHARED UTILITIES
========================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  Array.from(parent.querySelectorAll(selector));

const setStatus = (element, message, isError = false) => {
  if (!element) return;

  element.textContent = message;
  element.classList.toggle("is-error", isError);
  element.classList.add("is-visible");
};


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = $(".menu-toggle");
const navigation = $(".nav");

function setNavigationOpen(isOpen) {
  if (!menuToggle || !navigation) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation"
  );

  navigation.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setNavigationOpen(!isOpen);
});

navigation?.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setNavigationOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle?.getAttribute("aria-expanded") === "true"
  ) {
    setNavigationOpen(false);
    menuToggle.focus();
  }
});


/* =========================================
   FOOTER
========================================= */

const currentYear = $("[data-current-year]");

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}


/* =========================================
   SCROLL REVEAL ANIMATIONS
========================================= */

const revealElements = $$(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;

        target.classList.add("is-visible");
        observer.unobserve(target);
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -20px 0px"
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("is-visible");
  });
}


/* =========================================
   MENU CATEGORY FILTERS
========================================= */

const menuFilterButtons = $$(".menu-filter");
const menuCategories = $$(".menu-category");

menuFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCategory = button.dataset.menuFilter;

    menuFilterButtons.forEach((item) => {
      const isActive = item === button;

      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    menuCategories.forEach((category) => {
      const isSelected =
        category.dataset.menuCategory === selectedCategory;

      category.hidden = !isSelected;

      if (isSelected) {
        category.classList.add("is-visible");

        const menuItems = $(".menu-items", category);

        menuItems?.scrollTo({
          left: 0,
          behavior: "auto"
        });
      }
    });

    scheduleCarouselUpdate();
  });
});


/* =========================================
   MENU AND SPECIALS CAROUSELS
========================================= */

const menuCarousels = $$(".menu-items");
const specialsGrid = $(".specials-section .menu-grid");
const specialsScrollButtons = $$("[data-specials-scroll]");

let carouselFrame = null;

function getCarouselCards(carousel) {
  const selector = carousel.matches(".menu-items")
    ? ".menu-item"
    : ".dish-card";

  return $$(selector, carousel);
}

function updateCenteredCards() {
  carouselFrame = null;

  const carousels = [
    ...menuCarousels,
    ...(specialsGrid ? [specialsGrid] : [])
  ];

  carousels.forEach((carousel) => {
    const cards = getCarouselCards(carousel);

    if (!carousel.getClientRects().length) {
      cards.forEach((card) => {
        card.classList.remove("is-centered");
      });
      return;
    }

    const carouselBounds = carousel.getBoundingClientRect();
    const carouselCenter =
      carouselBounds.left + carouselBounds.width / 2;

    let closestCard = null;
    let shortestDistance = Infinity;

    cards.forEach((card) => {
      if (card.hidden) return;

      const bounds = card.getBoundingClientRect();
      const cardCenter = bounds.left + bounds.width / 2;
      const distance = Math.abs(cardCenter - carouselCenter);

      if (distance < shortestDistance) {
        shortestDistance = distance;
        closestCard = card;
      }
    });

    cards.forEach((card) => {
      card.classList.toggle("is-centered", card === closestCard);
    });
  });

  updateSpecialsControls();
}

function scheduleCarouselUpdate() {
  if (carouselFrame !== null) return;

  carouselFrame = requestAnimationFrame(updateCenteredCards);
}

function updateSpecialsControls() {
  if (!specialsGrid) return;

  const maxScroll = Math.max(
    0,
    specialsGrid.scrollWidth - specialsGrid.clientWidth
  );

  specialsScrollButtons.forEach((button) => {
    const direction = Number(button.dataset.specialsScroll);

    button.disabled = direction < 0
      ? specialsGrid.scrollLeft <= 1
      : specialsGrid.scrollLeft >= maxScroll - 1;
  });
}

[...menuCarousels, ...(specialsGrid ? [specialsGrid] : [])]
  .forEach((carousel) => {
    carousel.addEventListener("scroll", scheduleCarouselUpdate, {
      passive: true
    });
  });

if ("ResizeObserver" in window) {
  const carouselResizeObserver = new ResizeObserver(scheduleCarouselUpdate);
  [...menuCarousels, ...(specialsGrid ? [specialsGrid] : [])]
    .forEach((carousel) => carouselResizeObserver.observe(carousel));
}

window.addEventListener("resize", scheduleCarouselUpdate, { passive: true });
window.addEventListener("load", scheduleCarouselUpdate, { once: true });

specialsScrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!specialsGrid) return;

    const direction = Number(button.dataset.specialsScroll);
    const firstCard = $(".dish-card:not([hidden])", specialsGrid);

    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width
      : specialsGrid.clientWidth * 0.8;

    const styles = getComputedStyle(specialsGrid);
    const gap = parseFloat(styles.columnGap) || parseFloat(styles.gap) || 0;

    specialsGrid.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: "smooth"
    });
  });
});


/* =========================================
   CHEF'S SPECIALS FILTER
========================================= */

const specialFilterButtons = $$(".filter-chip");
const specialCards = $$(".dish-card");

specialFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;

    specialFilterButtons.forEach((item) => {
      const isActive = item === button;

      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    specialCards.forEach((card) => {
      const shouldShow =
        selectedFilter === "all" ||
        card.dataset.category === selectedFilter;

      card.hidden = !shouldShow;

      if (shouldShow) {
        card.classList.remove("is-visible");

        requestAnimationFrame(() => {
          card.classList.add("is-visible");
        });
      } else {
        card.classList.remove("is-centered");
      }
    });

    if (specialsGrid) {
      specialsGrid.scrollTo({
        left: 0,
        behavior: "auto"
      });
    }

    scheduleCarouselUpdate();
  });
});

updateCenteredCards();


/* =========================================
   CUSTOMER RATINGS AND REVIEWS
========================================= */

const ratingForm = $("#rating-form");
const ratingInput = $("#rating-value");
const ratingStars = $$(".rating-star");
const ratingLabel = $("#rating-label");
const ratingMessage = $("#rating-message");

const ratingDescriptions = [
  "",
  "Poor",
  "Fair",
  "Good",
  "Very good",
  "Excellent"
];

function displayRating(value) {
  ratingStars.forEach((star) => {
    const starValue = Number(star.dataset.rating);

    star.classList.toggle("is-active", starValue <= value);
  });
}

function selectRating(value) {
  if (!ratingInput || value < 1 || value > 5) return;

  ratingInput.value = String(value);

  ratingStars.forEach((star) => {
    const isSelected = Number(star.dataset.rating) === value;

    star.setAttribute("aria-checked", String(isSelected));
    star.tabIndex = isSelected ? 0 : -1;
  });

  if (ratingLabel) {
    ratingLabel.textContent =
      `${value} out of 5 - ${ratingDescriptions[value]}`;
  }

  displayRating(value);
}

ratingStars.forEach((star) => {
  const value = Number(star.dataset.rating);

  star.addEventListener("mouseenter", () => {
    displayRating(value);
  });

  star.addEventListener("mouseleave", () => {
    displayRating(Number(ratingInput?.value || 0));
  });

  star.addEventListener("focus", () => {
    displayRating(value);
  });

  star.addEventListener("blur", () => {
    displayRating(Number(ratingInput?.value || 0));
  });

  star.addEventListener("click", () => {
    selectRating(value);
  });

  star.addEventListener("keydown", (event) => {
    let nextRating = value;

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      nextRating = Math.min(5, value + 1);
    } else if (
      event.key === "ArrowLeft" ||
      event.key === "ArrowDown"
    ) {
      nextRating = Math.max(1, value - 1);
    } else if (event.key === "Home") {
      nextRating = 1;
    } else if (event.key === "End") {
      nextRating = 5;
    } else {
      return;
    }

    event.preventDefault();

    const nextStar = ratingStars.find(
      (item) => Number(item.dataset.rating) === nextRating
    );

    selectRating(nextRating);
    nextStar?.focus();
  });
});

ratingForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const selectedRating = Number(ratingInput?.value);

  if (!selectedRating) {
    setStatus(
      ratingMessage,
      "Please select a rating before submitting.",
      true
    );

    ratingStars[0]?.focus();
    return;
  }

  const comment = $("[name='comment']", ratingForm)?.value.trim();

  const message = [
    "Hello Happy Dining, I would like to share my review.",
    `Rating: ${selectedRating}/5 stars`
  ];

  if (comment) {
    message.push(`Comment: ${comment}`);
  }

  const whatsappUrl =
    `https://wa.me/254790862416?text=${encodeURIComponent(
      message.join("\n")
    )}`;

  setStatus(
    ratingMessage,
    "Your review is ready. Please send it through WhatsApp."
  );

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});


/* =========================================
   RESERVATION FORM
========================================= */

const bookingForm = $("#booking-form");
const reservationMessage = $("#form-message");
const whatsappReservationLink = $("#whatsapp-reservation");

const bookingSubmitButton = bookingForm
  ? $("button[type='submit']", bookingForm)
  : null;

const bookingSubmitDefaultHtml = bookingSubmitButton
  ? bookingSubmitButton.innerHTML
  : "";

const bookingDate = bookingForm?.elements.date;

function getLocalDate() {
  const now = new Date();

  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
}

if (bookingDate) {
  bookingDate.min = getLocalDate();
}

function formatReservationDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function formatReservationTime(timeValue) {
  const [hours, minutes] = timeValue.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

function createWhatsAppReservationUrl() {
  if (!bookingForm) return null;

  const formData = new FormData(bookingForm);

  const date = String(formData.get("date"));
  const time = String(formData.get("time"));

  const message = [
    "Hello Happy Dining, I would like to request a reservation.",
    `Name: ${String(formData.get("name")).trim()}`,
    `Email: ${formData.get("email")}`,
    `Phone: ${formData.get("phone")}`,
    `Date: ${formatReservationDate(date)}`,
    `Time: ${formatReservationTime(time)}`,
    `Guests: ${formData.get("guests")}`
  ];

  const table = formData.get("table");
  const notes = String(formData.get("notes") || "").trim();

  if (table) {
    message.push(`Table preference: ${table}`);
  }

  if (notes) {
    message.push(`Additional notes: ${notes}`);
  }

  return `https://wa.me/254790862416?text=${encodeURIComponent(
    message.join("\n")
  )}`;
}


/* =========================================
   WHATSAPP RESERVATIONS
========================================= */

whatsappReservationLink?.addEventListener("click", (event) => {
  if (!bookingForm?.reportValidity()) {
    event.preventDefault();
    return;
  }

  const whatsappUrl = createWhatsAppReservationUrl();

  if (!whatsappUrl) {
    event.preventDefault();
    return;
  }

  whatsappReservationLink.href = whatsappUrl;

  setStatus(
    reservationMessage,
    "Your reservation details are ready in WhatsApp. Review the message and tap Send."
  );
});


/* =========================================
   FORMSPREE RESERVATION SUBMISSION
========================================= */

function setBookingButtonLoading(isLoading) {
  if (!bookingSubmitButton) return;

  bookingSubmitButton.disabled = isLoading;

  bookingSubmitButton.innerHTML = isLoading
    ? "Sending..."
    : bookingSubmitDefaultHtml;
}

bookingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!bookingForm.reportValidity()) return;

  if (!bookingSubmitButton || bookingSubmitButton.disabled) {
    return;
  }

  setBookingButtonLoading(true);

  if (reservationMessage) {
    reservationMessage.classList.remove("is-visible", "is-error");
    reservationMessage.textContent = "";
  }

  try {
    const response = await fetch(bookingForm.action, {
      method: "POST",
      body: new FormData(bookingForm),
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(
        `The reservation service returned an error (${response.status}).`
      );
    }

    setStatus(
      reservationMessage,
      "Thank you! Your reservation request has been submitted. Our team will contact you shortly."
    );

    bookingForm.reset();

    if (bookingDate) {
      bookingDate.min = getLocalDate();
    }
  } catch (error) {
    console.error("Reservation submission failed:", error);

    const message = error instanceof TypeError
      ? "Unable to connect to the reservation service. Please check your internet connection."
      : error.message || "An unexpected error occurred.";

    setStatus(
      reservationMessage,
      `Your reservation could not be submitted. ${message} You can also call +254 790 862 416.`,
      true
    );
  } finally {
    setBookingButtonLoading(false);
  }
});
const menuScrollButtons = $$("[data-menu-scroll]");

function getActiveMenuCarousel() {
  return $(".menu-category:not([hidden]) .menu-items");
}

function updateMenuControls() {
  const activeCarousel = getActiveMenuCarousel();
  if (!activeCarousel) return;

  const maxScroll = Math.max(
    0,
    activeCarousel.scrollWidth - activeCarousel.clientWidth
  );

  menuScrollButtons.forEach((button) => {
    const direction = Number(button.dataset.menuScroll);

    button.disabled = direction < 0
      ? activeCarousel.scrollLeft <= 1
      : activeCarousel.scrollLeft >= maxScroll - 1;
  });
}

menuScrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const activeCarousel = getActiveMenuCarousel();
    if (!activeCarousel) return;

    const direction = Number(button.dataset.menuScroll);
    const firstCard = $(".menu-item", activeCarousel);

    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width
      : activeCarousel.clientWidth * 0.8;

    const styles = getComputedStyle(activeCarousel);
    const gap = parseFloat(styles.columnGap) || parseFloat(styles.gap) || 0;

    activeCarousel.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: "smooth"
    });
  });
});
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const hero = $(".hero");
  const heroImage = $(".hero__image");
  if (!hero || !heroImage) return;

  let rafId = null;

  const updateParallax = () => {
    rafId = null;
    if (window.innerWidth <= 1150) {
      heroImage.style.transform = "";
      return;
    }
    const rect = hero.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
    const offset = Math.round(progress * 26);
    heroImage.style.transform = `translateY(${offset}px)`;
  };

  const onScrollOrResize = () => {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(updateParallax);
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  updateParallax();
})();

/* =========================================
   SCROLL-LINKED BACKGROUND PARALLAX
========================================= */

(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const movingSections = $$(".story, .visit, .faq");
  const specialsSection = $(".specials-section");
  const reservationSection = $(".reservation");
  const visitMap = $(".visit__map");
  const hero = $(".hero");

  let parallaxFrame = null;

  function getProgress(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    // -1 when below viewport, 0 when centered, +1 when above
    const centerOffset = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
    return Math.max(-1, Math.min(1, centerOffset));
  }

  function updateMovingBackgrounds() {
    parallaxFrame = null;
    const isMobile = window.innerWidth <= 760;
    const scale = isMobile ? 0.45 : 1;

    // Hero copy and photo move at slightly different speeds
    if (hero) {
      const rect = hero.getBoundingClientRect();
      if (rect.bottom > 0) {
        const y = Math.max(0, -rect.top);
        hero.style.setProperty("--hero-img-shift", `${Math.round(y * 0.14 * scale)}px`);
        hero.style.setProperty("--hero-copy-shift", `${Math.round(y * 0.06 * scale)}px`);
      }
    }

    // Soft radial glow behind Story, Visit, and FAQ
    movingSections.forEach((section) => {
      const p = getProgress(section);
      section.style.setProperty("--bg-shift", `${Math.round(p * 36 * scale)}px`);
    });

    // Chef's specials decorative ring
    if (specialsSection) {
      const p = getProgress(specialsSection);
      specialsSection.style.setProperty("--ring-shift", `${Math.round(p * 48 * scale)}px`);
    }

    // Reservation watermark star
    if (reservationSection) {
      const p = getProgress(reservationSection);
      reservationSection.style.setProperty("--star-shift", `${Math.round(p * 40 * scale)}px`);
      reservationSection.style.setProperty("--star-rot", `${Math.round(p * 18)}deg`);
    }

    // Visit map grid
    if (visitMap) {
      const p = getProgress(visitMap);
      visitMap.style.setProperty("--map-shift", `${Math.round(p * 24 * scale)}px`);
    }
  }

  function scheduleMovingBackgrounds() {
    if (parallaxFrame !== null) return;
    parallaxFrame = requestAnimationFrame(updateMovingBackgrounds);
  }

  window.addEventListener("scroll", scheduleMovingBackgrounds, { passive: true });
  window.addEventListener("resize", scheduleMovingBackgrounds, { passive: true });
  updateMovingBackgrounds();
})();
const movingSections = $$(".story, .menu-section, .visit, .rating-section, .review-strip, .faq");
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const bands = Array.from(
    document.querySelectorAll(
      ".story, .menu-section, .specials-section, .experience, .reservation, .visit, .rating-section, .review-strip, .faq"
    )
  );
  if (!bands.length) return;

  let frame = null;

  const tick = () => {
    frame = null;
    const vh = window.innerHeight || 1;
    const factor = window.innerWidth <= 760 ? 36 : 78;

    for (const band of bands) {
      const rect = band.getBoundingClientRect();
      const total = vh + rect.height;
      const progress = (vh - rect.top) / Math.max(1, total);
      const clamped = Math.max(0, Math.min(1, progress));
      const offset = Math.round((clamped - 0.5) * factor * 2);
      band.style.setProperty("--section-bg-y", `${offset}px`);
    }
  };

  const schedule = () => {
    if (frame !== null) return;
    frame = requestAnimationFrame(tick);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  tick();
})();