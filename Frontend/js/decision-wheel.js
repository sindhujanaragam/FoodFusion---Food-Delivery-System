let wheelItems = [];
let wheelRotation = 0;
let isSpinning = false;
const customItemsStorageKey = "foodfusion_decision_wheel_items";
const excludedItemsStorageKey = "foodfusion_decision_wheel_excluded_items";

const wheelColors = [
    "#a43622",
    "#8d6f0a",
    "#426b3e",
    "#256b68",
    "#a54f20",
    "#536f79",
    "#7d303c",
    "#64733d"
];

document.addEventListener("DOMContentLoaded", () => {
    updateFeatureCartCount();
    updateNavigation();
    document.getElementById("spinWheel").addEventListener("click", spinWheel);
    document.getElementById("customItemForm").addEventListener("submit", addCustomItem);
    document.getElementById("wheelItemList").addEventListener("click", removeWheelItem);
    document.getElementById("restoreWheelItems").addEventListener("click", restoreWheelItems);
    void loadWheelItems();
});

async function loadWheelItems() {
    const button = document.getElementById("spinWheel");
    const message = document.getElementById("decisionMessage");
    button.disabled = true;

    try {
        const [restaurants, foodItems] = await Promise.all([
            apiGet("/restaurants"),
            apiGet("/food-items")
        ]);
        const restaurantNames = new Map(
            restaurants.map(restaurant => [String(restaurant.id), restaurant.name || "Restaurant"])
        );
        const excludedItemIds = readExcludedFoodIds();

        wheelItems = foodItems
            .filter(item => item?.id && !excludedItemIds.has(String(item.id)))
            .map(item => ({
                ...item,
                restaurantName: restaurantNames.get(String(item.restaurantId)) || "Restaurant menu"
            }))
            .concat(readCustomItems());

        renderWheelItems();
        drawWheel();

        if (wheelItems.length) {
            button.disabled = false;
            button.textContent = "Spin the wheel";
            message.textContent = `${wheelItems.length} dishes from all restaurant menus are included.`;
        } else {
            button.disabled = true;
            button.textContent = "No dishes to spin";
            message.textContent = "No items are on the wheel. Add your own or restore removed restaurant dishes.";
        }
    } catch (error) {
        wheelItems = [];
        renderWheelItems();
        drawWheel();
        button.textContent = "Menu unavailable";
        message.classList.add("feature-message-error");
        message.textContent = error.message || "Unable to load the restaurant menus.";
    }
}

function addCustomItem(event) {
    event.preventDefault();
    if (isSpinning) return;

    const input = document.getElementById("customItemName");
    const name = input.value.trim();
    if (!name) return;

    const customItems = readCustomItems();
    const item = {
        id: `custom-${window.crypto.randomUUID()}`,
        name,
        restaurantName: "Your item",
        isCustom: true
    };

    try {
        customItems.push(item);
        localStorage.setItem(customItemsStorageKey, JSON.stringify(customItems));
    } catch {
        document.getElementById("decisionMessage").textContent = "Unable to save your item in this browser.";
        return;
    }

    wheelItems.push(item);
    input.value = "";
    renderWheelItems();
    drawWheel();
    document.getElementById("spinWheel").disabled = false;
    document.getElementById("spinWheel").textContent = "Spin the wheel";
    document.getElementById("decisionMessage").textContent = `${name} was added to the wheel.`;
}

function readCustomItems() {
    try {
        const items = JSON.parse(localStorage.getItem(customItemsStorageKey) || "[]");
        return Array.isArray(items)
            ? items.filter(item => typeof item?.name === "string" && item.name.trim())
                .map(item => ({ ...item, isCustom: true, restaurantName: "Your item" }))
            : [];
    } catch {
        return [];
    }
}

function readExcludedFoodIds() {
    try {
        const ids = JSON.parse(localStorage.getItem(excludedItemsStorageKey) || "[]");
        return new Set(Array.isArray(ids) ? ids.map(String) : []);
    } catch {
        return new Set();
    }
}

function removeWheelItem(event) {
    const button = event.target.closest("button[data-item-id]");
    if (!button || isSpinning) return;

    const itemId = button.dataset.itemId;
    const item = wheelItems.find(wheelItem => String(wheelItem.id) === itemId);
    if (!item) return;

    try {
        if (item.isCustom) {
            const customItems = readCustomItems().filter(customItem => String(customItem.id) !== itemId);
            localStorage.setItem(customItemsStorageKey, JSON.stringify(customItems));
        } else {
            const excludedIds = readExcludedFoodIds();
            excludedIds.add(itemId);
            localStorage.setItem(excludedItemsStorageKey, JSON.stringify([...excludedIds]));
        }
    } catch {
        document.getElementById("decisionMessage").textContent = "Unable to save this change in your browser.";
        return;
    }

    wheelItems = wheelItems.filter(wheelItem => String(wheelItem.id) !== itemId);
    renderWheelItems();
    drawWheel();

    const spinButton = document.getElementById("spinWheel");
    spinButton.disabled = wheelItems.length === 0;
    spinButton.textContent = wheelItems.length ? "Spin the wheel" : "No dishes to spin";

    const winner = document.querySelector(".decision-winner");
    if (winner?.dataset.itemId === itemId) {
        winner.remove();
        const empty = document.createElement("p");
        empty.className = "decision-empty";
        empty.textContent = "Your selected dish will appear here after the spin.";
        document.getElementById("selectedFood").append(empty);
    }

    document.getElementById("decisionMessage").textContent = `${item.name} was removed from the wheel.`;
}

function restoreWheelItems() {
    try {
        localStorage.removeItem(excludedItemsStorageKey);
    } catch {
        document.getElementById("decisionMessage").textContent = "Unable to restore restaurant dishes in this browser.";
        return;
    }

    document.getElementById("spinWheel").disabled = true;
    document.getElementById("spinWheel").textContent = "Loading menu...";
    document.querySelector(".decision-winner")?.remove();
    document.getElementById("decisionMessage").textContent = "Restoring restaurant dishes...";
    void loadWheelItems();
}

function renderWheelItems() {
    const list = document.getElementById("wheelItemList");
    const count = document.getElementById("menuCount");
    const fragment = document.createDocumentFragment();

    count.textContent = String(wheelItems.length);
    document.getElementById("restoreWheelItems").hidden = readExcludedFoodIds().size === 0;

    wheelItems.forEach((item, index) => {
        const entry = document.createElement("li");
        const copy = document.createElement("div");
        const name = document.createElement("strong");
        const details = document.createElement("span");
        const removeButton = document.createElement("button");
        const formattedPrice = Number(item.price || 0).toFixed(2);
        let detailsText = "Added by you";
        if (!item.isCustom) {
            detailsText = `${item.restaurantName} | ₹${formattedPrice}`;
            if (item.available === false) detailsText += " | Unavailable";
        }

        name.textContent = `${index + 1}. ${item.name || "Unnamed dish"}`;
        details.textContent = detailsText;
        copy.className = "decision-menu-item-copy";
        copy.append(name, details);
        removeButton.type = "button";
        removeButton.className = "decision-remove-button";
        removeButton.dataset.itemId = String(item.id);
        removeButton.setAttribute("aria-label", `Remove ${item.name || "unnamed dish"}`);
        removeButton.textContent = "Remove";
        entry.append(copy, removeButton);
        fragment.append(entry);
    });

    list.replaceChildren(fragment);
}

function drawWheel() {
    const canvas = document.getElementById("decisionWheel");
    const context = canvas.getContext("2d");
    const center = canvas.width / 2;
    const radius = center - 8;

    context.clearRect(0, 0, canvas.width, canvas.height);

    if (!wheelItems.length) {
        context.beginPath();
        context.arc(center, center, radius, 0, Math.PI * 2);
        context.fillStyle = "#e9e5df";
        context.fill();
        drawWheelHub(context, center);
        return;
    }

    const sliceAngle = (Math.PI * 2) / wheelItems.length;

    wheelItems.forEach((item, index) => {
        const startAngle = -Math.PI / 2 + index * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        context.beginPath();
        context.moveTo(center, center);
        context.arc(center, center, radius, startAngle, endAngle);
        context.closePath();
        context.fillStyle = wheelColors[index % wheelColors.length];
        context.fill();
        context.strokeStyle = "#fffaf3";
        context.lineWidth = 2;
        context.stroke();

        if (wheelItems.length <= 64) {
            drawWheelLabel(context, center, radius, startAngle + sliceAngle / 2, item, index);
        }
    });

    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.strokeStyle = "#fffaf3";
    context.lineWidth = 6;
    context.stroke();
    drawWheelHub(context, center);
}

function drawWheelLabel(context, center, radius, angle, item, index) {
    context.save();
    const position = radius * 0.64;
    const sliceAngle = (Math.PI * 2) / wheelItems.length;
    const label = wheelItems.length <= 12 ? item.name || "Dish" : String(index + 1);
    const fontSize = wheelItems.length <= 8 ? 14 : 11;
    const x = center + Math.cos(angle) * position;
    const y = center + Math.sin(angle) * position;
    const maxWidth = Math.max(34, position * 2 * Math.sin(sliceAngle / 2) - 12);

    context.fillStyle = "#fffaf3";
    context.font = `700 ${fontSize}px sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, x, y, maxWidth);
    context.restore();
}

function drawWheelHub(context, center) {
    context.beginPath();
    context.arc(center, center, 43, 0, Math.PI * 2);
    context.fillStyle = "#fffaf3";
    context.fill();
    context.lineWidth = 5;
    context.strokeStyle = "#29251f";
    context.stroke();
}

async function spinWheel() {
    if (isSpinning || !wheelItems.length) return;

    isSpinning = true;
    const button = document.getElementById("spinWheel");
    const wheel = document.getElementById("decisionWheel");
    const message = document.getElementById("decisionMessage");
    const selection = document.getElementById("selectedFood");
    const randomValue = new Uint32Array(1);
    window.crypto.getRandomValues(randomValue);
    const winnerIndex = randomValue[0] % wheelItems.length;
    const sliceDegrees = 360 / wheelItems.length;
    const targetDegrees = (360 - ((winnerIndex + 0.5) * sliceDegrees) % 360) % 360;
    const currentDegrees = wheelRotation % 360;
    const extraDegrees = (targetDegrees - currentDegrees + 360) % 360;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animationDuration = reducedMotion ? 50 : 5400;

    wheelRotation += 360 * 6 + extraDegrees;
    button.disabled = true;
    button.textContent = "Spinning...";
    selection.querySelector(".decision-winner")?.remove();
    selection.querySelector(".decision-empty")?.remove();
    message.classList.remove("feature-message-error");
    message.textContent = "The wheel is spinning...";

    await new Promise(resolve => {
        let finished = false;
        const finish = event => {
            if (event && (event.target !== wheel || event.propertyName !== "transform")) return;
            if (finished) return;
            finished = true;
            clearTimeout(fallback);
            wheel.removeEventListener("transitionend", finish);
            resolve();
        };
        const fallback = setTimeout(() => finish(), animationDuration + 300);

        wheel.addEventListener("transitionend", finish);
        requestAnimationFrame(() => {
            wheel.style.transform = `rotate(${wheelRotation}deg)`;
        });
    });

    const winner = wheelItems[winnerIndex];
    showWinner(winner);
    message.textContent = `The wheel picked ${winner.name} from ${winner.restaurantName}.`;
    button.disabled = false;
    button.textContent = "Spin again";
    isSpinning = false;
}

function showWinner(item) {
    const article = document.createElement("article");
    const image = document.createElement("img");
    const content = document.createElement("div");
    const label = document.createElement("p");
    const name = document.createElement("h2");
    const restaurant = document.createElement("p");
    const price = document.createElement("strong");
    const button = document.createElement("button");

    article.className = "decision-winner";
    article.dataset.itemId = String(item.id);
    image.src = item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c";
    image.alt = item.name || "Selected dish";
    content.className = "decision-winner-content";
    label.className = "section-label";
    label.textContent = "THE WHEEL PICKED";
    name.textContent = item.name || "Selected dish";
    restaurant.className = "decision-winner-restaurant";
    restaurant.textContent = item.restaurantName;
    price.textContent = item.isCustom ? "Added by you" : `₹${Number(item.price || 0).toFixed(2)}`;
    button.type = "button";
    button.className = "feature-button feature-button-small";

    if (item.isCustom) {
        button.hidden = true;
    } else if (item.available === false) {
        button.textContent = "Currently unavailable";
        button.disabled = true;
    } else {
        button.textContent = "Add to cart";
        button.addEventListener("click", () => addWinnerToCart(item, button));
    }

    content.append(label, name, restaurant, price, button);
    article.append(image, content);
    document.getElementById("selectedFood").append(article);
}

function addWinnerToCart(item, button) {
    const cart = readFeatureCart();
    const existing = cart.find(cartItem => String(cartItem.foodItemId) === String(item.id));

    if (existing) {
        existing.quantity = Number(existing.quantity || 0) + 1;
    } else {
        cart.push({
            foodItemId: item.id,
            foodName: item.name,
            price: Number(item.price || 0),
            quantity: 1,
            image: item.image || "",
            restaurantId: item.restaurantId,
            restaurantName: item.restaurantName
        });
    }

    localStorage.setItem("foodfusion_cart", JSON.stringify(cart));
    updateFeatureCartCount();
    button.textContent = "Added to cart";
    button.disabled = true;
}

function readFeatureCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("foodfusion_cart") || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

function updateFeatureCartCount() {
    const count = readFeatureCart().reduce((total, item) => total + Number(item.quantity || 0), 0);
    const element = document.getElementById("cartCount");
    if (element) element.textContent = count;
}
