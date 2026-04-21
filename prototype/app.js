const calendarDays = [
  { label: "29", state: "muted", disabled: true },
  { label: "30", state: "muted", disabled: true },
  { label: "1", state: "muted", disabled: true },
  { label: "2", state: "today", disabled: true },
  { label: "3", state: "muted", disabled: true },
  { label: "4", state: "muted", disabled: true },
  { label: "5", state: "muted", disabled: true },
  { label: "6", state: "muted", disabled: true },
  { label: "7", state: "muted", disabled: true },
  { label: "8", state: "muted", disabled: true },
  { label: "9", state: "muted", disabled: true },
  { label: "10", state: "unavailable", disabled: true },
  { label: "11", state: "unavailable", disabled: true },
  { label: "12", state: "available" },
  { label: "13", state: "available" },
  { label: "14", state: "available" },
  { label: "15", state: "available" },
  { label: "16", state: "unavailable", disabled: true },
  { label: "17", state: "available" },
  { label: "18", state: "available" },
  { label: "19", state: "available" },
  { label: "20", state: "unavailable", disabled: true },
  { label: "21", state: "unavailable", disabled: true },
  { label: "22", state: "available" },
  { label: "23", state: "available" },
  { label: "24", state: "available" },
  { label: "25", state: "available" },
  { label: "26", state: "unavailable", disabled: true },
];

const products = [
  {
    id: "croissant",
    name: "Butter Croissant",
    description: "Light and flaky layers",
    price: 38,
    displayPrice: "$22.80",
    category: "bread",
    actionLabel: "Pre-order",
    image: "assets/product-croissant-frame.png",
  },
  {
    id: "baguette",
    name: "Baguette",
    description: "Classic French style",
    price: 58,
    displayPrice: "$42.80",
    category: "bread",
    actionLabel: "Pre-order",
    image: "assets/product-baguette-frame.png",
  },
  {
    id: "bagel",
    name: "Bagel",
    description: "Baked fresh daily",
    price: 30,
    displayPrice: "$28.80",
    category: "bread",
    actionLabel: "Pre-order",
    image: "assets/product-bagel-frame.png",
  },
  {
    id: "yuzu",
    name: "Jeju Yuzu Chiffon Cake",
    description: "Bright citrus finish",
    price: 28,
    displayPrice: "$28.80",
    category: "cakes",
    actionLabel: "Add to Cart",
    image: "assets/product-croissant-frame.png",
  },
];

const state = {
  currentScreen: "landing",
  previousScreen: "landing",
  menuSelection: "pickup",
  category: "all",
  selectedDate: "",
  selectedTime: "",
  selectedItem: "",
  customerName: "",
  customerPhone: "",
  paymentMethod: "",
  transitionTimeouts: [],
};

const screenEls = document.querySelectorAll(".screen");
const phoneStage = document.getElementById("phone-stage");
const phoneScreen = document.getElementById("phone-screen");
const landingCopy = document.getElementById("landing-copy");
const calendarGrid = document.getElementById("calendar-grid");
const categoryRow = document.getElementById("category-row");
const productGrid = document.getElementById("product-grid");
const itemList = document.getElementById("item-list");
const collectionTimeSelect = document.getElementById("collection-time");
const collectionTimeValue = document.getElementById("collection-time-value");
const stepOneNext = document.getElementById("step-one-next");
const stepTwoNext = document.getElementById("step-two-next");
const payButton = document.getElementById("pay-button");
const customerName = document.getElementById("customer-name");
const customerPhone = document.getElementById("customer-phone");
const paymentMethodSelect = document.getElementById("payment-method");
const paymentMethodValue = document.getElementById("payment-method-value");

const reservationName = document.getElementById("reservation-name");
const reservationPrice = document.getElementById("reservation-price");
const reservationTotal = document.getElementById("reservation-total");
const reservationThumb = document.getElementById("reservation-thumb");
const confirmedThumb = document.getElementById("confirmed-thumb");
const confirmDate = document.getElementById("confirm-date");
const confirmTime = document.getElementById("confirm-time");
const confirmedItem = document.getElementById("confirmed-item");
const confirmedPrice = document.getElementById("confirmed-price");
const confirmedTotal = document.getElementById("confirmed-total");
const confirmedDateTime = document.getElementById("confirmed-date-time");
const summaryItemName = document.getElementById("summary-item-name");
const summaryItemPrice = document.getElementById("summary-item-price");
const summaryTotal = document.getElementById("summary-total");

function getSelectedProduct() {
  return products.find((product) => product.id === state.selectedItem) || null;
}

function setScreen(screen) {
  state.previousScreen = state.currentScreen;
  state.currentScreen = screen;

  screenEls.forEach((screenEl) => {
    const isActive = screenEl.dataset.screen === screen;
    screenEl.hidden = !isActive;
    screenEl.classList.toggle("is-active", isActive);
  });

  syncPhoneScale();
}

function formatPrice(price) {
  return `HK$${price}`;
}

function syncPhoneScale() {
  const stageWidth = phoneStage.clientWidth || 393.333;
  const renderScale = stageWidth / 590;

  phoneStage.style.setProperty("--render-scale", renderScale.toString());
  phoneScreen.style.setProperty("--render-scale", renderScale.toString());
  phoneStage.style.height = `${phoneScreen.scrollHeight * renderScale}px`;
}

function setThumbImage(element, product) {
  element.style.backgroundImage = product ? `url("${product.image}")` : "none";
}

function closeCustomSelect(selectEl) {
  const trigger = selectEl.querySelector(".custom-select__trigger");
  const menu = selectEl.querySelector(".custom-select__menu");
  trigger.setAttribute("aria-expanded", "false");
  menu.hidden = true;
}

function openCustomSelect(selectEl) {
  document.querySelectorAll(".custom-select").forEach((otherSelect) => {
    if (otherSelect !== selectEl) {
      closeCustomSelect(otherSelect);
    }
  });

  const trigger = selectEl.querySelector(".custom-select__trigger");
  const menu = selectEl.querySelector(".custom-select__menu");
  trigger.setAttribute("aria-expanded", "true");
  menu.hidden = false;
}

function toggleCustomSelect(selectEl) {
  const trigger = selectEl.querySelector(".custom-select__trigger");
  const isExpanded = trigger.getAttribute("aria-expanded") === "true";

  if (isExpanded) {
    closeCustomSelect(selectEl);
    return;
  }

  openCustomSelect(selectEl);
}

function syncCustomSelectState(selectEl, value, placeholder, valueEl) {
  valueEl.textContent = value || placeholder;
  valueEl.classList.toggle("custom-select__value--placeholder", !value);

  selectEl.querySelectorAll(".custom-select__option").forEach((optionEl) => {
    optionEl.classList.toggle("is-selected", optionEl.dataset.value === value);
  });
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  calendarDays.forEach((day) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `day-cell day-cell--${day.state}`;
    button.textContent = day.label;

    if (day.disabled) {
      button.disabled = true;
    } else {
      button.dataset.selectable = "true";
      button.addEventListener("click", () => {
        state.selectedDate = `April ${day.label}, 2026`;
        renderCalendar();
        syncSummary();
        validateStepOne();
      });
    }

    if (state.selectedDate === `April ${day.label}, 2026`) {
      button.classList.add("day-cell--selected");
    }

    calendarGrid.appendChild(button);
  });
}

function renderProducts() {
  productGrid.innerHTML = "";

  const visibleProducts = products.filter((product) => {
    if (state.category === "all") {
      return true;
    }

    if (state.category === "gifts") {
      return false;
    }

    return product.category === state.category;
  });

  const itemsToRender = visibleProducts.length
    ? visibleProducts
    : [
        {
          id: "gift-placeholder",
          name: "Gift sets coming soon",
          displayPrice: "Seasonal drops",
          actionLabel: "Unavailable",
          disabled: true,
          image: "assets/product-croissant-frame.png",
        },
      ];

  itemsToRender.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <div class="product-card__image" style="background-image: url('${product.image}')"></div>
      <h3 class="product-card__title">${product.name}</h3>
      <p class="product-card__price">${product.displayPrice}</p>
      <button class="product-card__action" type="button" ${product.disabled ? "disabled" : ""}>
        ${product.actionLabel}
      </button>
    `;

    const action = card.querySelector(".product-card__action");

    if (!product.disabled) {
      action.addEventListener("click", () => {
        if (["croissant", "baguette", "bagel"].includes(product.id)) {
          state.selectedItem = product.id;
          if (!state.selectedDate) {
            state.selectedDate = "April 22, 2026";
          }
          if (!state.selectedTime) {
            state.selectedTime = "11:00 AM";
            syncCustomSelectState(collectionTimeSelect, state.selectedTime, "Select Time", collectionTimeValue);
          }
          syncSummary();
          validateStepOne();
          renderItems();
          setScreen("step-two");
        }
      });
    }

    productGrid.appendChild(card);
  });
}

function renderCategoryChips() {
  categoryRow.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.category === state.category);
  });
}

function renderMenuState() {
  document.querySelectorAll("[data-menu-target]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.menuTarget === state.menuSelection);
  });
}

function renderItems() {
  itemList.innerHTML = "";

  products
    .filter((product) => ["croissant", "baguette", "bagel"].includes(product.id))
    .forEach((product) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "item-card";

      if (state.selectedItem === product.id) {
        card.classList.add("is-selected");
      }

      card.setAttribute("aria-pressed", String(state.selectedItem === product.id));
      card.innerHTML = `
        <div class="item-card__thumb" style="background-image: url('${product.image}')" aria-hidden="true"></div>
        <div class="item-card__content">
          <h3 class="item-card__title">${product.name}</h3>
          <p class="item-card__desc">${product.description}</p>
          <span class="item-card__price">${formatPrice(product.price)}</span>
        </div>
        <span class="item-card__toggle" aria-hidden="true"></span>
      `;

      card.addEventListener("click", () => {
        state.selectedItem = product.id;
        renderItems();
        syncSummary();
      });

      itemList.appendChild(card);
    });

  stepTwoNext.disabled = !state.selectedItem;
}

function syncSummary() {
  const product = getSelectedProduct();
  const hasProduct = Boolean(product);
  const productName = product ? product.name : "No item selected";
  const productPrice = product ? formatPrice(product.price) : "HK$0";

  summaryItemName.textContent = hasProduct ? product.name.toUpperCase() : "No item selected";
  summaryItemPrice.textContent = productPrice;
  summaryTotal.textContent = productPrice;

  reservationName.textContent = productName;
  reservationPrice.textContent = productPrice;
  reservationTotal.textContent = productPrice;
  confirmedItem.textContent = productName;
  confirmedPrice.textContent = productPrice;
  confirmedTotal.textContent = productPrice;

  setThumbImage(reservationThumb, product);
  setThumbImage(confirmedThumb, product);

  confirmDate.textContent = state.selectedDate || "April 22, 2026";
  confirmTime.textContent = state.selectedTime || "11:00 AM";
  confirmedDateTime.innerHTML = `${state.selectedDate || "April 22, 2026"}&nbsp;&nbsp;${state.selectedTime || "11:00 AM"}`;

  validateStepThree();
}

function validateStepOne() {
  stepOneNext.disabled = !(state.selectedDate && state.selectedTime);
}

function validateStepThree() {
  const isValid =
    Boolean(state.selectedItem) &&
    Boolean(state.selectedDate) &&
    Boolean(state.selectedTime) &&
    state.customerName.trim().length > 0 &&
    state.customerPhone.trim().length > 0 &&
    Boolean(state.paymentMethod);

  payButton.disabled = !isValid;
}

function clearTransitionTimers() {
  state.transitionTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.transitionTimeouts = [];
}

function playLandingTransition() {
  clearTransitionTimers();
  landingCopy.className = "landing-copy";

  const phaseOne = window.setTimeout(() => {
    landingCopy.classList.add("is-phase-1");
  }, 120);

  const phaseTwo = window.setTimeout(() => {
    landingCopy.classList.remove("is-phase-1");
    landingCopy.classList.add("is-phase-2");
  }, 420);

  const phaseThree = window.setTimeout(() => {
    landingCopy.classList.remove("is-phase-2");
    landingCopy.classList.add("is-phase-3");
  }, 760);

  const finish = window.setTimeout(() => {
    landingCopy.className = "landing-copy";
    setScreen("step-one");
  }, 1220);

  state.transitionTimeouts.push(phaseOne, phaseTwo, phaseThree, finish);
}

document.getElementById("secure-order").addEventListener("click", playLandingTransition);

document.getElementById("menu-toggle").addEventListener("click", () => {
  if (state.currentScreen === "menu") {
    setScreen(state.previousScreen === "menu" ? "landing" : state.previousScreen);
    return;
  }

  state.menuSelection = state.currentScreen === "products" ? "products" : "pickup";
  renderMenuState();
  setScreen("menu");
});

document.querySelectorAll("[data-menu-target]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.menuTarget === "pickup") {
      state.menuSelection = "pickup";
      setScreen("landing");
      return;
    }

    state.menuSelection = "products";
    state.category = "all";
    renderCategoryChips();
    renderProducts();
    setScreen("products");
  });
});

categoryRow.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    state.category = chip.dataset.category;
    renderCategoryChips();
    renderProducts();
  });
});

collectionTimeSelect.querySelector(".custom-select__trigger").addEventListener("click", () => {
  toggleCustomSelect(collectionTimeSelect);
});

collectionTimeSelect.querySelectorAll(".custom-select__option").forEach((optionEl) => {
  optionEl.addEventListener("click", () => {
    state.selectedTime = optionEl.dataset.value;
    syncCustomSelectState(collectionTimeSelect, state.selectedTime, "Select Time", collectionTimeValue);
    closeCustomSelect(collectionTimeSelect);
    syncSummary();
    validateStepOne();
  });
});

stepOneNext.addEventListener("click", () => {
  renderItems();
  syncSummary();
  setScreen("step-two");
});

stepTwoNext.addEventListener("click", () => {
  syncSummary();
  setScreen("step-three");
});

customerName.addEventListener("input", (event) => {
  state.customerName = event.target.value;
  validateStepThree();
});

customerPhone.addEventListener("input", (event) => {
  state.customerPhone = event.target.value.replace(/[^\d+()\-\s]/g, "");
  event.target.value = state.customerPhone;
  validateStepThree();
});

paymentMethodSelect.querySelector(".custom-select__trigger").addEventListener("click", () => {
  toggleCustomSelect(paymentMethodSelect);
});

paymentMethodSelect.querySelectorAll(".custom-select__option").forEach((optionEl) => {
  optionEl.addEventListener("click", () => {
    state.paymentMethod = optionEl.dataset.value;
    syncCustomSelectState(paymentMethodSelect, state.paymentMethod, "Select Method", paymentMethodValue);
    closeCustomSelect(paymentMethodSelect);
    validateStepThree();
  });
});

document.getElementById("back-to-step-two").addEventListener("click", () => {
  setScreen("step-two");
});

payButton.addEventListener("click", () => {
  setScreen("loading");
  window.setTimeout(() => {
    setScreen("confirmed");
  }, 1100);
});

document.getElementById("back-to-step-three").addEventListener("click", () => {
  setScreen("step-three");
});

window.addEventListener("resize", syncPhoneScale);
document.addEventListener("click", (event) => {
  document.querySelectorAll(".custom-select").forEach((selectEl) => {
    if (!selectEl.contains(event.target)) {
      closeCustomSelect(selectEl);
    }
  });
});

renderCalendar();
renderMenuState();
renderCategoryChips();
renderProducts();
renderItems();
syncSummary();
validateStepOne();
syncCustomSelectState(collectionTimeSelect, state.selectedTime, "Select Time", collectionTimeValue);
syncCustomSelectState(paymentMethodSelect, state.paymentMethod, "Select Method", paymentMethodValue);
syncPhoneScale();
