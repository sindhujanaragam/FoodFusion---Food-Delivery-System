let allOrders = [];
let currentFilter = "ALL";

document.addEventListener("DOMContentLoaded", () => {
    loadOrders();
    updateCartCount();
});

async function loadOrders() {
    const user = getCurrentUser();

    if (!user) {
        alert("Please login to view your orders.");
        window.location.href = "login.html";
        return;
    }

    const loading = document.getElementById("ordersLoading");
    const errorBox = document.getElementById("ordersError");
    const emptyBox = document.getElementById("emptyOrders");
    const ordersList = document.getElementById("ordersList");

    loading.classList.remove("hidden");
    errorBox.classList.add("hidden");
    emptyBox.classList.add("hidden");
    ordersList.classList.add("hidden");

    try {
        allOrders = await apiGet(`/orders/user/${user.id}`);

        loading.classList.add("hidden");

        if (!allOrders || allOrders.length === 0) {
            emptyBox.classList.remove("hidden");
            return;
        }

        displayOrders();

    } catch (error) {
        console.error("Failed to load orders:", error);

        loading.classList.add("hidden");
        errorBox.classList.remove("hidden");

        const errorMessage = document.getElementById("errorMessage");

        if (errorMessage) {
            errorMessage.textContent =
                error.message || "Unable to load your orders.";
        }
    }
}


function filterOrders(status, button) {
    currentFilter = status;

    const buttons = document.querySelectorAll(".filter-button");

    buttons.forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    displayOrders();
}


function displayOrders() {
    const ordersList = document.getElementById("ordersList");
    const emptyBox = document.getElementById("emptyOrders");

    if (!ordersList) {
        return;
    }

    let filteredOrders = allOrders;

    if (currentFilter !== "ALL") {
        filteredOrders = allOrders.filter(order => {
            return normalizeStatus(order.status) === currentFilter;
        });
    }

    if (filteredOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-orders">
                <div class="empty-icon">📦</div>

                <h2>No ${formatStatus(currentFilter)} Orders</h2>

                <p>
                    There are no orders with this status.
                </p>
            </div>
        `;

        ordersList.classList.remove("hidden");
        emptyBox.classList.add("hidden");

        return;
    }

    emptyBox.classList.add("hidden");
    ordersList.classList.remove("hidden");

    ordersList.innerHTML = filteredOrders
        .map(order => createOrderCard(order))
        .join("");
}


function createOrderCard(order) {
    const orderId = order.orderId || order.id || "N/A";

    const status = normalizeStatus(order.status);

    const statusText = formatStatus(status);

    const statusClass = getStatusClass(status);

    const orderDate = formatDate(order.orderDate);

    const total = Number(order.total || 0).toFixed(2);

    const itemCount = Array.isArray(order.items)
        ? order.items.reduce((sum, item) => {
            return sum + Number(item.quantity || 0);
        }, 0)
        : 0;

    const restaurantNames = getRestaurantNames(order.items);

    return `
        <div class="order-card">

            <div class="order-card-header">

                <div>
                    <span class="order-label">
                        Order ID
                    </span>

                    <h3>
                        ${escapeHtml(orderId)}
                    </h3>
                </div>

                <span class="order-status ${statusClass}">
                    ${statusText}
                </span>

            </div>


            <div class="order-card-info">

                <div class="order-info-item">

                    <span class="info-label">
                        Date
                    </span>

                    <span class="info-value">
                        ${orderDate}
                    </span>

                </div>


                <div class="order-info-item">

                    <span class="info-label">
                        Items
                    </span>

                    <span class="info-value">
                        ${itemCount}
                    </span>

                </div>


                <div class="order-info-item">

                    <span class="info-label">
                        Restaurant
                    </span>

                    <span class="info-value">
                        ${escapeHtml(restaurantNames)}
                    </span>

                </div>


                <div class="order-info-item">

                    <span class="info-label">
                        Total
                    </span>

                    <span class="info-value order-total">
                        ₹${total}
                    </span>

                </div>

            </div>


            <div class="order-card-items">

                ${createItemPreview(order.items)}

            </div>


            <div class="order-card-footer">

                <span class="payment-method">
                    Payment: ${escapeHtml(order.paymentMethod || "N/A")}
                </span>

                <button
                    class="view-order-button"
                    onclick="viewOrderDetails('${escapeHtml(order.id || order.orderId)}')">

                    View Details →

                </button>

            </div>

        </div>
    `;
}


function createItemPreview(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return `
            <p class="no-items">
                No item information available.
            </p>
        `;
    }

    return items.slice(0, 3).map(item => {

        const name = item.foodName || "Food Item";
        const quantity = Number(item.quantity || 1);
        const price = Number(item.price || 0);

        return `
            <div class="order-item-preview">

                <div class="item-image-wrapper">

                    ${
                        item.image
                            ? `<img
                                src="${escapeHtml(item.image)}"
                                alt="${escapeHtml(name)}"
                                class="item-image"
                                onerror="this.style.display='none';"
                              >`
                            : `<span class="item-placeholder">🍴</span>`
                    }

                </div>

                <div class="item-details">

                    <span class="item-name">
                        ${escapeHtml(name)}
                    </span>

                    <span class="item-quantity">
                        × ${quantity}
                    </span>

                </div>

                <span class="item-price">
                    ₹${(price * quantity).toFixed(2)}
                </span>

            </div>
        `;
    }).join("");
}


function getRestaurantNames(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return "FoodFusion";
    }

    const names = items
        .map(item => item.restaurantName)
        .filter(name => name);

    const uniqueNames = [...new Set(names)];

    if (uniqueNames.length === 0) {
        return "FoodFusion";
    }

    if (uniqueNames.length <= 2) {
        return uniqueNames.join(", ");
    }

    return `${uniqueNames.slice(0, 2).join(", ")} +${uniqueNames.length - 2}`;
}


function viewOrderDetails(orderId) {
    if (!orderId) {
        alert("Order details are unavailable.");
        return;
    }

    window.location.href =
        `order-details.html?id=${encodeURIComponent(orderId)}`;
}


function normalizeStatus(status) {
    if (!status) {
        return "UNKNOWN";
    }

    return String(status)
        .trim()
        .toUpperCase();
}


function formatStatus(status) {
    const normalized = normalizeStatus(status);

    const statusMap = {
        ALL: "All",
        PLACED: "Placed",
        PREPARING: "Preparing",
        READY_FOR_PICKUP: "Ready for Pickup",
        PICKED_UP: "Picked Up",
        OUT_FOR_DELIVERY: "Out for Delivery",
        DELIVERED: "Delivered",
        CANCELLED: "Cancelled",
        UNKNOWN: "Unknown"
    };

    return statusMap[normalized] || normalized
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, letter => letter.toUpperCase());
}


function getStatusClass(status) {
    const normalized = normalizeStatus(status);

    switch (normalized) {
        case "PLACED":
            return "status-placed";

        case "PREPARING":
            return "status-preparing";

        case "OUT_FOR_DELIVERY":
            return "status-delivery";

        case "DELIVERED":
            return "status-delivered";

        case "CANCELLED":
            return "status-cancelled";

        default:
            return "status-default";
    }
}


function formatDate(dateValue) {
    if (!dateValue) {
        return "Date unavailable";
    }

    try {
        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return String(dateValue);
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    } catch (error) {
        return String(dateValue);
    }
}


function updateCartCount() {
    const cartCountElement = document.getElementById("cartCount");

    if (!cartCountElement) {
        return;
    }

    try {
        const cart =
            JSON.parse(localStorage.getItem("foodfusion_cart")) || [];

        const count = cart.reduce((total, item) => {
            return total + Number(item.quantity || 0);
        }, 0);

        cartCountElement.textContent = count;

    } catch (error) {
        console.error("Cart count error:", error);
        cartCountElement.textContent = "0";
    }
}


function escapeHtml(value) {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}