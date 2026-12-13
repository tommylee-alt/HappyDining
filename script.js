const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav");

const setNavigationOpen = (isOpen) => {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  navigation.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
};

menuToggle.addEventListener("click", () => {
  setNavigationOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNavigationOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setNavigationOpen(false);
    menuToggle.focus();
  }
});

document.querySelector("[data-current-year]").textContent = String(new Date().getFullYear());

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const menuCategoryButtons = document.querySelectorAll(".menu-filter");
const menuCategories = document.querySelectorAll(".menu-category");
menuCategoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.menuFilter;
    menuCategoryButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    menuCategories.forEach((category) => {
      const shouldShow = category.dataset.menuCategory === filter;
      category.hidden = !shouldShow;
      if (shouldShow) {
        category.classList.add("is-visible");
        category.querySelector(".menu-items").scrollLeft = 0;
      }
    });
    scheduleCenteredCardUpdate();
  });
});

const centerCarousels = document.querySelectorAll(".menu-items, .specials-section .menu-grid");
const specialsGrid = document.querySelector(".specials-section .menu-grid");
const specialsScrollButtons = document.querySelectorAll("[data-specials-scroll]");
let centerUpdateFrame = 0;
const updateCenteredCards = () => {
  centerUpdateFrame = 0;
  centerCarousels.forEach((carousel) => {
    const cardSelector = carousel.matches(".menu-items") ? ".menu-item" : ".dish-card";
    const cards = Array.from(carousel.querySelectorAll(cardSelector));
    if (!carousel.getClientRects().length) {
      cards.forEach((card) => card.classList.remove("is-centered"));
      return;
    }

    const bounds = carousel.getBoundingClientRect();
    const center = bounds.left + bounds.width / 2;
    let closestCard = null;
    let closestDistance = Infinity;

    cards.filter((card) => !card.hidden).forEach((card) => {
      const cardBounds = card.getBoundingClientRect();
      const distance = Math.abs(cardBounds.left + cardBounds.width / 2 - center);
      if (distance < closestDistance) {
        closestCard = card;
        closestDistance = distance;
      }
    });

    cards.forEach((card) => card.classList.toggle("is-centered", card === closestCard));
  });

  if (specialsGrid) {
    const maxScroll = Math.max(0, specialsGrid.scrollWidth - specialsGrid.clientWidth);
    specialsScrollButtons.forEach((button) => {
      const direction = Number(button.dataset.specialsScroll);
      button.disabled = direction < 0 ? specialsGrid.scrollLeft <= 1 : specialsGrid.scrollLeft >= maxScroll - 1;
    });
  }
};

const scheduleCenteredCardUpdate = () => {
  if (!centerUpdateFrame) {
    centerUpdateFrame = requestAnimationFrame(() => {
      updateCenteredCards();
    });
  }
};

centerCarousels.forEach((carousel) => {
  carousel.addEventListener("scroll", scheduleCenteredCardUpdate, { passive: true });
});
window.addEventListener("resize", scheduleCenteredCardUpdate);
updateCenteredCards();

specialsScrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!specialsGrid) return;

    const firstVisibleCard = specialsGrid.querySelector(".dish-card:not([hidden])");
    const cardWidth = firstVisibleCard ? firstVisibleCard.offsetWidth : specialsGrid.clientWidth * 0.8;
    const gap = Number.parseFloat(getComputedStyle(specialsGrid).columnGap) || 0;
    const direction = Number(button.dataset.specialsScroll);
    specialsGrid.scrollBy({ left: direction * (cardWidth + gap), behavior: "smooth" });
  });
});

const filterButtons = document.querySelectorAll(".filter-chip");
const dishes = document.querySelectorAll(".dish-card");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    dishes.forEach((dish) => {
      const shouldShow = filter === "all" || dish.dataset.category === filter;
      dish.hidden = !shouldShow;
      if (shouldShow) {
        dish.classList.remove("is-visible");
        requestAnimationFrame(() => dish.classList.add("is-visible"));
      }
    });
    if (specialsGrid) {
      specialsGrid.scrollTo({ left: 0, behavior: "smooth" });
      scheduleCenteredCardUpdate();
    }
  });
});

const ratingForm = document.querySelector("#rating-form");
const ratingValue = document.querySelector("#rating-value");
const ratingStars = Array.from(document.querySelectorAll(".rating-star"));
const ratingLabel = document.querySelector("#rating-label");
const ratingMessage = document.querySelector("#rating-message");
const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

const displayRating = (rating) => {
  ratingStars.forEach((star) => {
    const starValue = Number(star.dataset.rating);
    star.classList.toggle("is-active", starValue <= rating);
  });
};

ratingStars.forEach((star) => {
  star.addEventListener("mouseenter", () => displayRating(Number(star.dataset.rating)));
  star.addEventListener("focus", () => displayRating(Number(star.dataset.rating)));
  star.addEventListener("mouseleave", () => displayRating(Number(ratingValue.value)));
  star.addEventListener("blur", () => displayRating(Number(ratingValue.value)));
  star.addEventListener("click", () => {
    const rating = Number(star.dataset.rating);
    ratingValue.value = String(rating);
    ratingStars.forEach((item) => {
      item.setAttribute("aria-checked", item === star ? "true" : "false");
    });
    ratingLabel.textContent = `${rating} out of 5 - ${ratingLabels[rating]}`;
    displayRating(rating);
  });
});

ratingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!ratingValue.value) {
    ratingMessage.textContent = "Please choose a star rating first.";
    ratingMessage.classList.add("is-error");
    ratingStars[0].focus();
    return;
  }

  const comment = ratingForm.elements.comment.value.trim();
  const messageLines = [
    "Hello Happy Dining, here is my review.",
    `Rating: ${ratingValue.value} out of 5 stars`,
  ];
  if (comment) messageLines.push(`Comment: ${comment}`);

  ratingMessage.textContent = "Thank you! Your review is ready to send through WhatsApp.";
  ratingMessage.classList.remove("is-error");
  window.open(`https://wa.me/254790862416?text=${encodeURIComponent(messageLines.join("\n"))}`, "_blank", "noopener,noreferrer");
});

const bookingForm = document.querySelector("#booking-form");
const bookingDate = bookingForm.elements.date;
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .split("T")[0];
bookingDate.min = localToday;

const bookingSubmitButton = bookingForm.querySelector('button[type="submit"]');
const whatsappReservationLink = bookingForm.querySelector("#whatsapp-reservation");
const reservationMessage = document.querySelector("#form-message");

const createWhatsAppReservationUrl = () => {
  const data = new FormData(bookingForm);
  const reservationDate = new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${data.get("date")}T00:00:00`));
  const [hours, minutes] = String(data.get("time")).split(":").map(Number);
  const formattedTime = `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
  const messageLines = [
    "Hello Happy Dining, I'd like to request a reservation.",
    `Name: ${String(data.get("name")).trim()}`,
    `Email: ${data.get("email")}`,
    `Phone: ${data.get("phone")}`,
    `Date: ${reservationDate}`,
    `Time: ${formattedTime}`,
    `Guests: ${data.get("guests")}`,
  ];
  const tableChoice = data.get("table");
  const notes = String(data.get("notes") || "").trim();
  if (tableChoice) messageLines.push(`Table option: ${tableChoice}`);
  if (notes) messageLines.push(`Notes: ${notes}`);
  return `https://wa.me/254790862416?text=${encodeURIComponent(messageLines.join("\n"))}`;
};

whatsappReservationLink.addEventListener("click", (event) => {
  if (!bookingForm.reportValidity()) {
    event.preventDefault();
    return;
  }

  whatsappReservationLink.href = createWhatsAppReservationUrl();
  reservationMessage.classList.remove("is-error");
  reservationMessage.textContent = "Your reservation details are ready in WhatsApp. Review the message and tap Send; our team will reply there.";
  reservationMessage.classList.add("is-visible");
});

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity() || bookingSubmitButton.disabled) return;

  reservationMessage.classList.remove("is-visible", "is-error");
  bookingSubmitButton.disabled = true;
  bookingSubmitButton.replaceChildren(document.createTextNode("Sending..."));

  try {
    const response = await fetch(bookingForm.action, {
      method: "POST",
      body: new FormData(bookingForm),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Formspree returned HTTP ${response.status}. Please try again.`);
    }

    reservationMessage.textContent = "Thanks! Your reservation request was sent through Formspree. Our team will reply to the email or phone number you provided.";
    reservationMessage.classList.add("is-visible");
    window.alert("Your reservation request was sent successfully!");
    bookingForm.reset();
  } catch (error) {
    console.error("Reservation request failed.", error);
    const details = error instanceof TypeError
      ? "We couldn't reach the reservation service. Check your connection and try again."
      : error instanceof Error
        ? error.message
        : "An unexpected error occurred.";
    reservationMessage.textContent = `Your reservation wasn't sent. ${details} You can also call +254 790 862 416.`;
    reservationMessage.classList.add("is-visible", "is-error");
  } finally {
    bookingSubmitButton.disabled = false;
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    bookingSubmitButton.replaceChildren(document.createTextNode("Send reservation request "), arrow);
  }
});

