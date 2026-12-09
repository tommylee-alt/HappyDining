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
  });
});

const specialsGrid = document.querySelector(".specials-section .menu-grid");
let centerUpdateFrame = 0;
const updateCenteredSpecial = () => {
  if (!specialsGrid) return;

  const gridBounds = specialsGrid.getBoundingClientRect();
  const gridCenter = gridBounds.left + gridBounds.width / 2;
  let closestDish = null;
  let closestDistance = Infinity;

  specialsGrid.querySelectorAll(".dish-card:not([hidden])").forEach((dish) => {
    const bounds = dish.getBoundingClientRect();
    const distance = Math.abs(bounds.left + bounds.width / 2 - gridCenter);
    if (distance < closestDistance) {
      closestDish = dish;
      closestDistance = distance;
    }
  });

  specialsGrid.querySelectorAll(".dish-card").forEach((dish) => {
    dish.classList.toggle("is-centered", dish === closestDish);
  });
};
const scheduleCenteredSpecialUpdate = () => {
  if (!centerUpdateFrame) {
    centerUpdateFrame = requestAnimationFrame(() => {
      centerUpdateFrame = 0;
      updateCenteredSpecial();
    });
  }
};

if (specialsGrid) {
  specialsGrid.addEventListener("scroll", scheduleCenteredSpecialUpdate, { passive: true });
  window.addEventListener("resize", scheduleCenteredSpecialUpdate);
  updateCenteredSpecial();
}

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
      scheduleCenteredSpecialUpdate();
    }
  });
});

const bookingForm = document.querySelector("#booking-form");
const bookingDate = bookingForm.elements.date;
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .split("T")[0];
bookingDate.min = localToday;

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;

  const data = new FormData(bookingForm);
  const guestName = String(data.get("name")).trim();
  const guestCount = Number(data.get("guests"));
  const reservationDate = new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${data.get("date")}T00:00:00`));
  const timeValue = data.get("time");
  const [hours, minutes] = timeValue.split(":").map(Number);
  const formattedTime = `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
  const tableChoice = data.get("table");
  const notes = String(data.get("notes") || "").trim();
  const messageLines = [
    "Hello Happy Dining, I'd like to request a reservation.",
    `Name: ${guestName}`,
    `Email: ${data.get("email")}`,
    `Phone: ${data.get("phone")}`,
    `Date: ${reservationDate}`,
    `Time: ${formattedTime}`,
    `Guests: ${guestCount}`,
  ];
  if (tableChoice) messageLines.push(`Table option: ${tableChoice}`);
  if (notes) messageLines.push(`Notes: ${notes}`);
  const message = document.querySelector("#form-message");
  const whatsappLink = document.createElement("a");
  whatsappLink.className = "form-message__link";
  whatsappLink.href = `https://wa.me/254790862416?text=${encodeURIComponent(messageLines.join("\n"))}`;
  whatsappLink.target = "_blank";
  whatsappLink.rel = "noopener noreferrer";
  whatsappLink.textContent = "Open WhatsApp to send your request ↗";
  message.replaceChildren(
    document.createTextNode("Your reservation details are ready. Open WhatsApp, review the message, then tap Send. The restaurant will confirm your table by reply."),
    document.createElement("br"),
    whatsappLink,
  );
  message.classList.add("is-visible");
});

