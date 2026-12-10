document.addEventListener("DOMContentLoaded", () => {
    updateNotificationCartCount();
    updateNavigation();
    loadOrderUpdates();
});

async function loadOrderUpdates() {
    const user = getCurrentUser();
    const message = document.getElementById("updatesMessage");
    const container = document.getElementById("orderUpdates");

    if (!user) {
        window.location.replace("login.html");
        return;
    }

    try {
        const orders = await apiGet(`/orders/user/${encodeURIComponent(user.id)}`);
        const sortedOrders = [...orders].sort((left, right) => new Date(right.orderDate) - new Date(left.orderDate));

        if (!sortedOrders.length) {
            message.textContent = "No order updates yet.";
            return;
        }

        container.innerHTML = sortedOrders.map(order => {
            const identifier = order.orderId || order.id;
            const status = String(order.status || "PLACED").replaceAll("_", " ");
            const date = order.orderDate ? new Date(order.orderDate).toLocaleString() : "Date unavailable";

            return `
                <article class="feature-update">
                    <div>
                        <h2>Order ${escapeNotificationHtml(identifier)}</h2>
                        <p>${escapeNotificationHtml(date)} · ₹${Number(order.total || 0).toFixed(2)}</p>
                        <a class="view-all" href="order-details.html?id=${encodeURIComponent(order.id || order.orderId)}">View order</a>
                    </div>
                    <span class="feature-update-status">${escapeNotificationHtml(status)}</span>
                </article>
            `;
        }).join("");
        message.textContent = `${sortedOrders.length} recent order update${sortedOrders.length === 1 ? "" : "s"}.`;
    } catch (error) {
        message.classList.add("feature-message-error");
        message.textContent = error.message || "Unable to load order updates.";
    }
}

function updateNotificationCartCount() {
    const element = document.getElementById("cartCount");
    if (!element) return;

    try {
        const cart = JSON.parse(localStorage.getItem("foodfusion_cart") || "[]");
        element.textContent = Array.isArray(cart)
            ? cart.reduce((total, item) => total + Number(item.quantity || 0), 0)
            : 0;
    } catch {
        element.textContent = "0";
    }
}

function escapeNotificationHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}