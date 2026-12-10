document.addEventListener("DOMContentLoaded", () => {
    updateMultiCartCount();
    updateNavigation();
    loadMultiRestaurantMenus();
    document.getElementById("multiRestaurantMenus").addEventListener("click", handleMultiMenuClick);
});

async function loadMultiRestaurantMenus() {
    const message = document.getElementById("menuMessage");
    const container = document.getElementById("multiRestaurantMenus");

    try {
        const restaurants = await apiGet("/restaurants");
        const menus = await Promise.all(restaurants.map(async restaurant => ({
            restaurant,
            items: await apiGet(`/food-items/restaurant/${encodeURIComponent(restaurant.id)}`)
        })));

        container.innerHTML = menus.map(({ restaurant, items }) => `
            <section class="feature-restaurant">
                <div class="feature-restaurant-heading">
                    <h2>${escapeMultiHtml(restaurant.name)}</h2>
                    <p>${escapeMultiHtml(restaurant.cuisine || "Menu")}</p>
                </div>
                <div class="feature-menu-grid">
                    ${items.length ? items.map(item => `
                        <article class="feature-menu-item">
                            <div>
                                <h3>${escapeMultiHtml(item.name)}</h3>
                                <p>₹${Number(item.price || 0).toFixed(2)}</p>
                            </div>
                            <button class="feature-button feature-button-small" type="button" data-food-id="${escapeMultiHtml(item.id)}" data-restaurant-id="${escapeMultiHtml(restaurant.id)}" ${item.available === false ? "disabled" : ""}>
                                ${item.available === false ? "Unavailable" : "Add"}
                            </button>
                        </article>
                    `).join("") : `<p>No menu items are available right now.</p>`}
                </div>
            </section>
        `).join("");

        message.textContent = restaurants.length ? "Choose items from any of the menus." : "No restaurants are available right now.";
    } catch (error) {
        message.classList.add("feature-message-error");
        message.textContent = error.message || "Unable to load restaurant menus.";
    }
}

async function handleMultiMenuClick(event) {
    const button = event.target.closest("button[data-food-id]");
    if (!button || button.disabled) return;

    button.disabled = true;

    try {
        const [food, restaurant] = await Promise.all([
            apiGet(`/food-items/${encodeURIComponent(button.dataset.foodId)}`),
            apiGet(`/restaurants/${encodeURIComponent(button.dataset.restaurantId)}`)
        ]);
        const cart = readMultiCart();
        const existing = cart.find(item => String(item.foodItemId) === String(food.id));

        if (existing) {
            existing.quantity = Number(existing.quantity || 0) + 1;
        } else {
            cart.push({
                foodItemId: food.id,
                foodName: food.name,
                price: Number(food.price || 0),
                quantity: 1,
                image: food.image || "",
                restaurantId: restaurant.id,
                restaurantName: restaurant.name
            });
        }

        localStorage.setItem("foodfusion_cart", JSON.stringify(cart));
        updateMultiCartCount();
        button.textContent = "Added";
        button.disabled = false;
    } catch (error) {
        button.disabled = false;
        document.getElementById("menuMessage").textContent = error.message || "Unable to add this item.";
    }
}

function readMultiCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("foodfusion_cart") || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

function updateMultiCartCount() {
    const count = readMultiCart().reduce((total, item) => total + Number(item.quantity || 0), 0);
    const element = document.getElementById("cartCount");
    if (element) element.textContent = count;
}

function escapeMultiHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}