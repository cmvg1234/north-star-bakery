/* North Star Bakery Touchstone 4: interactive pre-order demo */
"use strict";

const PRODUCTS = [
  { id: "signature-loaf", name: "Signature Loaf", price: 8.00 },
  { id: "pastry-box", name: "Assorted Pastry Box", price: 14.00 },
  { id: "cookie-box", name: "Cookie Box", price: 12.00 },
  { id: "celebration-cake", name: "Celebration Cake", price: 35.00 }
];

const STORAGE_KEY = "northStarBakeryOrderDraft";
const orderItems = [];
const form = document.querySelector("#preorder-form");
const productSelect = document.querySelector("#product");
const quantityInput = document.querySelector("#quantity");
const orderList = document.querySelector("#order-list");
const orderEmpty = document.querySelector("#order-empty");
const orderTotal = document.querySelector("#order-total");
const statusMessage = document.querySelector("#form-status");
const storageMessage = document.querySelector("#storage-status");
const pickupInput = document.querySelector("#pickup");

const money = (amount) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
}).format(amount);

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

function renderOrder() {
  orderList.replaceChildren();
  orderEmpty.hidden = orderItems.length > 0;

  orderItems.forEach((item, index) => {
    const row = document.createElement("li");
    row.className = "order-item";

    const description = document.createElement("span");
    description.textContent = `${item.name} × ${item.quantity} — ${money(item.price * item.quantity)}`;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-item";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${item.name} from order`);
    removeButton.addEventListener("click", () => {
      orderItems.splice(index, 1);
      renderOrder();
      saveDraft();
    });

    row.append(description, removeButton);
    orderList.append(row);
  });

  const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  orderTotal.textContent = money(total);
}

function getFormData() {
  return {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    phone: form.elements.phone.value.trim(),
    request: form.elements.request.value,
    pickup: form.elements.pickup.value,
    details: form.elements.details.value.trim(),
    allergies: form.elements.allergies.value.trim(),
    items: orderItems.map((item) => ({ ...item }))
  };
}

function saveDraft() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getFormData()));
    showMessage(storageMessage, "Draft saved in this browser.");
  } catch (error) {
    showMessage(storageMessage, "Browser storage is unavailable. Your draft may not be saved.", true);
  }
}

function restoreDraft() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const draft = JSON.parse(saved);

    ["name", "email", "phone", "request", "pickup", "details", "allergies"].forEach((key) => {
      if (typeof draft[key] === "string" && form.elements[key]) {
        form.elements[key].value = draft[key];
      }
    });

    if (Array.isArray(draft.items)) {
      draft.items.forEach((savedItem) => {
        const product = PRODUCTS.find((item) => item.id === savedItem.id);
        const quantity = Number(savedItem.quantity);
        if (product && Number.isInteger(quantity) && quantity > 0 && quantity <= 20) {
          orderItems.push({ ...product, quantity });
        }
      });
    }
    renderOrder();
    showMessage(storageMessage, "Your saved draft was restored.");
  } catch (error) {
    showMessage(storageMessage, "A saved draft could not be restored.", true);
  }
}

function validateForm() {
  const name = form.elements.name;
  const email = form.elements.email;
  const pickup = form.elements.pickup;
  const details = form.elements.details;
  const request = form.elements.request;
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);
  pickup.min = localToday;

  const checks = [
    { field: name, valid: name.value.trim().length >= 2, message: "Enter your name (at least 2 characters)." },
    { field: email, valid: email.validity.valid && email.value.trim() !== "", message: "Enter a valid email address." },
    { field: request, valid: request.value !== "", message: "Choose what you need help with." },
    { field: pickup, valid: pickup.value !== "" && pickup.value >= localToday, message: "Choose today or a future pickup date." },
    { field: details, valid: details.value.trim().length >= 10, message: "Add at least 10 characters describing your request." }
  ];

  let firstInvalid = null;
  checks.forEach(({ field, valid, message }) => {
    const error = document.querySelector(`#${field.id}-error`);
    field.setAttribute("aria-invalid", String(!valid));
    error.textContent = valid ? "" : message;
    if (!valid && !firstInvalid) firstInvalid = field;
  });

  const hasItems = orderItems.length > 0;
  document.querySelector("#order-error").textContent = hasItems ? "" : "Add at least one product to your order.";
  if (!hasItems && !firstInvalid) firstInvalid = productSelect;

  if (firstInvalid) {
    firstInvalid.focus();
    return false;
  }
  return true;
}

document.querySelector("#add-item").addEventListener("click", () => {
  const product = PRODUCTS.find((item) => item.id === productSelect.value);
  const quantity = Number(quantityInput.value);

  if (!product) {
    showMessage(document.querySelector("#product-error"), "Choose a product first.", true);
    productSelect.focus();
    return;
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    showMessage(document.querySelector("#product-error"), "Choose a quantity from 1 to 20.", true);
    quantityInput.focus();
    return;
  }

  const existing = orderItems.find((item) => item.id === product.id);
  if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
  else orderItems.push({ ...product, quantity });

  showMessage(document.querySelector("#product-error"), "");
  renderOrder();
  saveDraft();
});

form.addEventListener("input", (event) => {
  if (event.target.matches("input, select, textarea")) {
    const error = document.querySelector(`#${event.target.id}-error`);
    if (error) error.textContent = "";
    event.target.setAttribute("aria-invalid", "false");
    saveDraft();
  }
});

form.addEventListener("change", saveDraft);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm()) {
    showMessage(statusMessage, "Please fix the highlighted fields before saving.", true);
    return;
  }
  saveDraft();
  showMessage(statusMessage, "Your pre-order draft is complete and saved in this browser. This demo does not send an order to the bakery.");
});

form.addEventListener("reset", () => {
  orderItems.splice(0, orderItems.length);
  window.setTimeout(() => {
    renderOrder();
    try {
      localStorage.removeItem(STORAGE_KEY);
      showMessage(storageMessage, "Saved draft cleared.");
    } catch (error) {
      showMessage(storageMessage, "Could not clear browser storage.", true);
    }
    showMessage(statusMessage, "");
    document.querySelectorAll(".field-error").forEach((element) => { element.textContent = ""; });
  }, 0);
});

const today = new Date();
pickupInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
restoreDraft();
renderOrder();
