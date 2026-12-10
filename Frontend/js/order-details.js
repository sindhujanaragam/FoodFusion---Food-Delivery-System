let currentOrder = null;
let trackingTimer = null;
let orderRefreshTimer = null;
let trackingMap = null;
let partnerMarker = null;
let customerMarker = null;

document.addEventListener("DOMContentLoaded", () => {
    loadOrderDetails();
    updateCartCount();
});


async function loadOrderDetails() {

    const user = getCurrentUser();

    if (!user) {
        alert("Please login to view your order.");
        window.location.href = "login.html";
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const orderIdentifier = params.get("id") || params.get("orderId");

    const loading = document.getElementById("orderLoading");
    const errorBox = document.getElementById("orderError");
    const content = document.getElementById("orderContent");

    if (!orderIdentifier) {
        showOrderError("No order ID was provided.");
        return;
    }

    loading.classList.remove("hidden");
    errorBox.classList.add("hidden");
    content.classList.add("hidden");

    try {

        let order;

        try {
            order = await apiGet(
                `/orders/${encodeURIComponent(orderIdentifier)}`
            );
        } catch (error) {

            order = await apiGet(
                `/orders/order-id/${encodeURIComponent(orderIdentifier)}`
            );
        }

        if (!order) {
            throw new Error("Order not found.");
        }

        // Make sure the user can only view their own order
        if (
            order.userId &&
            user.id &&
            String(order.userId) !== String(user.id)
        ) {
            throw new Error(
                "You are not authorized to view this order."
            );
        }

        currentOrder = order;

        displayOrder(order);

        loading.classList.add("hidden");
        content.classList.remove("hidden");

    } catch (error) {

        console.error("Order details error:", error);

        loading.classList.add("hidden");

        showOrderError(
            error.message || "Unable to load this order."
        );
    }
}


function displayOrder(order) {

    const orderId =
        order.orderId ||
        order.id ||
        "N/A";

    document.getElementById("orderId").textContent =
        orderId;

    document.getElementById("orderDate").textContent =
        formatDate(order.orderDate);

    updateOrderStatus(order.status);

    displayOrderItems(order.items);

    displayDeliveryDetails(order);

    displayPaymentDetails(order);

    displayBill(order);
}


/* =========================================
   ORDER STATUS
========================================= */

function updateOrderStatus(status) {

    const normalizedStatus =
        normalizeStatus(status);

    const statusElement =
        document.getElementById("orderStatus");

    statusElement.textContent =
        formatStatus(normalizedStatus);

    statusElement.className =
        `large-status-badge ${getStatusClass(normalizedStatus)}`;


    const placed =
        document.getElementById("statusPlaced");

    const preparing =
        document.getElementById("statusPreparing");

    const delivery =
        document.getElementById("statusDelivery");

    const delivered =
        document.getElementById("statusDelivered");


    const steps = [
        {
            element: placed,
            status: "PLACED"
        },
        {
            element: preparing,
            status: "PREPARING"
        },
        {
            element: delivery,
            status: "OUT_FOR_DELIVERY"
        },
        {
            element: delivered,
            status: "DELIVERED"
        }
    ];


    // Handle cancelled orders
    if (normalizedStatus === "CANCELLED") {

        steps.forEach(step => {
            step.element.classList.remove(
                "completed",
                "current"
            );
        });

        placed.classList.add("completed");

        return;
    }


    const statusOrder = [
        "PLACED",
        "PREPARING",
        "READY_FOR_PICKUP",
        "PICKED_UP",
        "OUT_FOR_DELIVERY",
        "DELIVERED"
    ];

    const currentIndex =
        statusOrder.indexOf(normalizedStatus);


    steps.forEach((step, index) => {

        step.element.classList.remove(
            "completed",
            "current"
        );

        if (
            currentIndex >= 0 &&
            index < currentIndex
        ) {
            step.element.classList.add("completed");
        }

        if (
            currentIndex >= 0 &&
            index === currentIndex
        ) {
            step.element.classList.add("current");
        }

    });
}


/* =========================================
   ORDER ITEMS
========================================= */

function displayOrderItems(items) {

    const container =
        document.getElementById("orderItems");

    if (!container) {
        return;
    }

    if (!Array.isArray(items) || items.length === 0) {

        container.innerHTML = `
            <div class="order-item">
                <div class="order-item-info">
                    <p>No item information available.</p>
                </div>
            </div>
        `;

        return;
    }


    container.innerHTML = items.map(item => {

        const name =
            item.foodName || "Food Item";

        const quantity =
            Number(item.quantity || 1);

        const price =
            Number(item.price || 0);

        const itemTotal =
            price * quantity;


        return `
            <div class="order-item">

                <div class="order-item-image">

                    ${
                        item.image
                            ? `
                                <img
                                    src="${escapeHtml(item.image)}"
                                    alt="${escapeHtml(name)}"
                                    onerror="this.style.display='none';"
                                >
                              `
                            : `
                                <div
                                    style="
                                        width:100%;
                                        height:100%;
                                        display:flex;
                                        align-items:center;
                                        justify-content:center;
                                        font-size:30px;
                                        background:#f8f9fb;
                                    "
                                >
                                    🍴
                                </div>
                              `
                    }

                </div>


                <div class="order-item-info">

                    <h3>
                        ${escapeHtml(name)}
                    </h3>

                    ${
                        item.restaurantName
                            ? `
                                <p>
                                    ${escapeHtml(
                                        item.restaurantName
                                    )}
                                </p>
                              `
                            : ""
                    }

                    <p>
                        ₹${price.toFixed(2)}
                        × ${quantity}
                    </p>

                </div>


                <div class="order-item-price">

                    <strong>
                        ₹${itemTotal.toFixed(2)}
                    </strong>

                </div>

            </div>
        `;

    }).join("");
}


/* =========================================
   DELIVERY DETAILS
========================================= */

function displayDeliveryDetails(order) {

    document.getElementById("customerName").textContent =
        order.customerName || "--";

    document.getElementById("customerPhone").textContent =
        order.phone || "--";

    document.getElementById("customerAddress").textContent =
        order.address || "--";

    document.getElementById("customerCity").textContent =
        order.city || "--";

    document.getElementById("customerPincode").textContent =
        order.pincode || "--";

    document.getElementById("deliveryInstructions").textContent =
        order.instructions ||
        "No special instructions";
}


/* =========================================
   PAYMENT
========================================= */

function displayPaymentDetails(order) {

    const paymentElement =
        document.getElementById("paymentMethod");

    const method =
        order.paymentMethod || "N/A";

    const status = String(order.paymentStatus || "PENDING").toUpperCase();
    const reference = order.paymentReference
        ? ` · ${order.paymentReference}`
        : "";

    paymentElement.textContent =
        `${formatPaymentMethod(method)} · ${status}${reference}`;
}


/* =========================================
   BILL
========================================= */

function displayBill(order) {

    const subtotal =
        Number(order.subtotal || 0);

    const deliveryFee =
        Number(order.deliveryFee || 0);

    const tax =
        Number(order.tax || 0);

    const discount =
        Number(order.discount || 0);

    const total =
        Number(order.total || 0);


    document.getElementById("subtotal").textContent =
        `₹${subtotal.toFixed(2)}`;

    document.getElementById("deliveryFee").textContent =
        `₹${deliveryFee.toFixed(2)}`;

    document.getElementById("tax").textContent =
        `₹${tax.toFixed(2)}`;

    document.getElementById("discount").textContent =
        `₹${discount.toFixed(2)}`;

    document.getElementById("total").textContent =
        `₹${total.toFixed(2)}`;
}


function startOrderStatusPolling(orderId) {
    if (orderRefreshTimer) {
        clearInterval(orderRefreshTimer);
    }

    if (!orderId || normalizeStatus(currentOrder?.status) === "DELIVERED") {
        return;
    }

    orderRefreshTimer = setInterval(async () => {
        try {
            const latest = await apiGet(
                `/orders/order-id/${encodeURIComponent(orderId)}`
            );

            currentOrder = latest;
            updateOrderStatus(latest.status);
            displayPaymentDetails(latest);
            displaySmartRouting(latest);
            displayDeliveryDetails(latest);

            if (["PICKED_UP", "OUT_FOR_DELIVERY"].includes(normalizeStatus(latest.status))) {
                initializeLiveTracking(latest);
            }

            if (normalizeStatus(latest.status) === "DELIVERED") {
                clearInterval(orderRefreshTimer);
                orderRefreshTimer = null;
            }
        } catch (error) {
            console.debug("Order status refresh:", error.message);
        }
    }, 5000);
}

/* =========================================
   SMART ROUTING NOTICE
========================================= */

function displaySmartRouting(order) {
    const card = document.getElementById("smartRoutingNotice");
    const text = document.getElementById("smartRoutingText");
    const names = Array.isArray(order.cancelledRestaurantNames)
        ? order.cancelledRestaurantNames
        : [];

    if (!card || !text) return;

    if (names.length) {
        card.classList.remove("hidden");
        const refund = Number(order.refundAmount || 0);
        text.textContent =
            `Restaurants beyond 5 km were removed: ${names.join(", ")}. ` +
            `Delivery fee was recalculated for the nearby restaurants.` +
            (refund > 0 ? ` Demo refund amount: ₹${refund.toFixed(2)}.` : "");
    } else {
        card.classList.add("hidden");
    }
}

/* =========================================
   LIVE DELIVERY TRACKING
========================================= */

function initializeLiveTracking(order) {
    const card = document.getElementById("liveTrackingCard");
    if (!card) return;

    if (!order.deliveryPartnerId ||
        !["PICKED_UP", "OUT_FOR_DELIVERY"].includes(normalizeStatus(order.status))) {
        card.classList.add("hidden");
        if (trackingTimer) {
            clearInterval(trackingTimer);
            trackingTimer = null;
        }
        return;
    }

    card.classList.remove("hidden");
    refreshLiveTracking(order.orderId || order.id);

    if (!trackingTimer) {
        trackingTimer = setInterval(
            () => refreshLiveTracking(order.orderId || order.id),
            5000
        );
    }
}

async function refreshLiveTracking(orderId) {
    try {
        const data = await apiGet(`/delivery/tracking/order/${encodeURIComponent(orderId)}`);

        const card = document.getElementById("liveTrackingCard");
        if (!card) return;

        card.classList.remove("hidden");
        document.getElementById("trackingPartnerName").textContent =
            data.deliveryPartnerName || "Delivery Partner";

        const updated = document.getElementById("trackingUpdatedAt");
        if (updated) {
            updated.textContent = data.updatedAt
                ? `GPS updated ${formatDate(data.updatedAt)}`
                : "Waiting for partner GPS...";
        }

        const message = document.getElementById("trackingMessage");
        if (message) {
            if (data.demoTracking) {
                message.textContent = `🎬 Demo tracking active · ${Number(data.demoProgress || 0)}% of route completed.`;
            } else if (data.status === "DELIVERED") {
                message.textContent = "Delivery completed.";
                if (trackingTimer) {
                    clearInterval(trackingTimer);
                    trackingTimer = null;
                }
            } else {
                message.textContent = "The partner has picked up the order. Waiting for live GPS...";
            }
        }

        updateTrackingMap(data);
    } catch (error) {
        console.debug("Tracking update:", error.message);
    }
}

function updateTrackingMap(data) {
    if (typeof L === "undefined") return;

    const mapElement = document.getElementById("deliveryMap");
    if (!mapElement) return;

    const hasPartner = Number(data.latitude) !== 0 || Number(data.longitude) !== 0;
    const hasCustomer = Number(data.customerLatitude) !== 0 || Number(data.customerLongitude) !== 0;

    // College presentation mode: show the bundled FoodFusion map and animate
    // the partner marker using the same progress stored by the backend.
    if (data.demoTracking || !hasPartner) {
        renderBundledDemoMap(data);
        return;
    }

    if (!trackingMap) {
        const initial = hasPartner
            ? [Number(data.latitude), Number(data.longitude)]
            : hasCustomer
                ? [Number(data.customerLatitude), Number(data.customerLongitude)]
                : [17.3850, 78.4867];

        trackingMap = L.map(mapElement).setView(initial, 13);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(trackingMap);
    }

    if (hasPartner) {
        const partnerPosition = [Number(data.latitude), Number(data.longitude)];
        if (!partnerMarker) {
            partnerMarker = L.marker(partnerPosition).addTo(trackingMap)
                .bindPopup("🏍️ Delivery Partner");
        } else {
            partnerMarker.setLatLng(partnerPosition);
        }
    }

    if (hasCustomer) {
        const customerPosition = [Number(data.customerLatitude), Number(data.customerLongitude)];
        if (!customerMarker) {
            customerMarker = L.marker(customerPosition).addTo(trackingMap)
                .bindPopup("📍 Delivery Address");
        } else {
            customerMarker.setLatLng(customerPosition);
        }
    }

    const points = [];
    if (partnerMarker) points.push(partnerMarker.getLatLng());
    if (customerMarker) points.push(customerMarker.getLatLng());
    if (points.length > 1) {
        trackingMap.fitBounds(L.latLngBounds(points), { padding: [35, 35] });
    }
}

async function renderBundledDemoMap(data) {
    const mapElement = document.getElementById("deliveryMap");
    if (!mapElement) return;
    mapElement.classList.add("bundled-demo-map");

    let names = [];
    try {
        const restaurants = await apiGet("/restaurants");
        names = (Array.isArray(restaurants) ? restaurants : []).slice(0, 3).map(r => r.name).filter(Boolean);
    } catch (_) {}
    const a = names[0] || "Nearby Restaurant A";
    const b = names[1] || "Nearby Restaurant B";
    const c = names[2] || "Far Restaurant C";
    const progress = Math.max(0, Math.min(100, Number(data.demoProgress || 0)));
    const left = 55 + (progress * 0.16);
    const top = 31 + (progress * 0.26);

    mapElement.innerHTML = `
        <div class="bundled-map-image demo-live-map">
            <img src="assets/foodfusion-demo-map.png" alt="FoodFusion demo delivery map">
            <div class="demo-map-overlay customer"><span>🏠</span><b>Customer</b></div>
            <div class="demo-map-overlay r1"><span>🍴</span><b>${escapeHtml(a)}</b><small>Nearby</small></div>
            <div class="demo-map-overlay r2"><span>🍴</span><b>${escapeHtml(b)}</b><small>Nearby</small></div>
            <div class="demo-map-overlay r3 far"><span>🍴</span><b>${escapeHtml(c)}</b><small>Far / Cancelled</small></div>
            <div class="demo-map-overlay partner demo-moving-partner" style="left:${left}%;top:${top}%;"><span>🏍️</span><b>${escapeHtml(data.deliveryPartnerName || "Delivery Partner")}</b><small>${data.demoTracking ? `Demo ${Math.round(progress)}%` : "Demo position"}</small></div>
            <div class="demo-map-note">${data.demoTracking ? `🎬 Presentation demo · simulated GPS ${Math.round(progress)}%` : "Demo map · 5 km smart routing · partner position is simulated for the college demo"}</div>
        </div>`;
}


/* =========================================
   REORDER
========================================= */

async function reorderCurrentOrder() {

    if (!currentOrder) {
        alert("Order information is not available.");
        return;
    }

    if (
        !Array.isArray(currentOrder.items) ||
        currentOrder.items.length === 0
    ) {
        alert("This order has no items to reorder.");
        return;
    }


    const reorderedItems =
        currentOrder.items.map(item => {

            return {
                foodItemId: item.foodItemId,
                foodName: item.foodName,
                price: Number(item.price || 0),
                quantity: Number(item.quantity || 1),
                image: item.image || "",
                restaurantId: item.restaurantId || "",
                restaurantName: item.restaurantName || ""
            };

        });


    let existingCart = [];

    try {

        existingCart =
            JSON.parse(
                localStorage.getItem(
                    "foodfusion_cart"
                )
            ) || [];

    } catch (error) {

        existingCart = [];

    }


    reorderedItems.forEach(newItem => {

        const existingItem =
            existingCart.find(item =>
                String(item.foodItemId) ===
                String(newItem.foodItemId)
            );


        if (existingItem) {

            existingItem.quantity =
                Number(existingItem.quantity || 0) +
                newItem.quantity;

        } else {

            existingCart.push(newItem);

        }

    });


    localStorage.setItem(
        "foodfusion_cart",
        JSON.stringify(existingCart)
    );


    updateCartCount();

    alert("Items added to your cart!");

    window.location.href = "cart.html";
}


/* =========================================
   STATUS HELPERS
========================================= */

function normalizeStatus(status) {

    if (!status) {
        return "UNKNOWN";
    }

    return String(status)
        .trim()
        .toUpperCase();
}


function formatStatus(status) {

    const normalized =
        normalizeStatus(status);

    const statusMap = {

        PLACED: "Placed",

        PREPARING: "Preparing",

        OUT_FOR_DELIVERY:
            "Out for Delivery",

        DELIVERED:
            "Delivered",

        CANCELLED:
            "Cancelled",

        UNKNOWN:
            "Unknown"

    };

    return statusMap[normalized] ||
        normalized
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(
                /\b\w/g,
                letter => letter.toUpperCase()
            );
}


function getStatusClass(status) {

    switch (normalizeStatus(status)) {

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


function formatPaymentMethod(method) {

    if (!method) {
        return "N/A";
    }

    const normalized =
        String(method).toUpperCase();

    switch (normalized) {

        case "COD":
            return "Cash on Delivery";

        case "CARD":
            return "Credit / Debit Card";

        case "UPI":
            return "UPI";

        default:
            return method;
    }
}


/* =========================================
   DATE
========================================= */

function formatDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    try {

        const date =
            new Date(dateValue);

        if (isNaN(date.getTime())) {
            return String(dateValue);
        }

        return date.toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    } catch (error) {

        return String(dateValue);

    }
}


/* =========================================
   CART COUNT
========================================= */

function updateCartCount() {

    const cartCount =
        document.getElementById("cartCount");

    if (!cartCount) {
        return;
    }

    try {

        const cart =
            JSON.parse(
                localStorage.getItem(
                    "foodfusion_cart"
                )
            ) || [];

        const count =
            cart.reduce(
                (total, item) =>
                    total +
                    Number(item.quantity || 0),
                0
            );

        cartCount.textContent = count;

    } catch (error) {

        console.error(
            "Cart count error:",
            error
        );

        cartCount.textContent = "0";
    }
}


/* =========================================
   ERROR
========================================= */

function showOrderError(message) {

    const loading =
        document.getElementById("orderLoading");

    const errorBox =
        document.getElementById("orderError");

    const messageElement =
        document.getElementById(
            "orderErrorMessage"
        );

    const content =
        document.getElementById("orderContent");


    loading.classList.add("hidden");

    content.classList.add("hidden");

    errorBox.classList.remove("hidden");

    if (messageElement) {
        messageElement.textContent =
            message;
    }
}


/* =========================================
   SECURITY
========================================= */

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}