let partner = null;
let orders = [];
let locationWatchId = null;
let lastLocationSentAt = 0;
let availabilityLocationWatchId = null;

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
}[c]));

window.addEventListener("DOMContentLoaded", async () => {
    partner = getPartner();

    if (!partner) {
        location.href = "delivery-login.html";
        return;
    }

    document.getElementById("partnerName").textContent = partner.name || "Delivery Partner";
    await loadDashboard();
});

function getPartner() {
    try {
        const user = JSON.parse(localStorage.getItem("foodfusion_user") || "null");
        return user && String(user.role || "").toUpperCase() === "DELIVERY_PARTNER" ? user : null;
    } catch {
        return null;
    }
}

async function loadDashboard() {
    try {
        const [mapped, orderList, freshPartner] = await Promise.all([
            apiGet(`/delivery/partners/${partner.id}/restaurants`),
            apiGet(`/delivery/partners/${partner.id}/orders`),
            apiGet(`/delivery/partners/${partner.id}`)
        ]);

        partner = freshPartner || partner;
        localStorage.setItem("foodfusion_user", JSON.stringify(partner));

        orders = Array.isArray(orderList) ? orderList : [];

        document.getElementById("restaurantCount").textContent = Array.isArray(mapped) ? mapped.length : 0;
        document.getElementById("activeCount").textContent = orders.length;
        document.getElementById("availabilityStatus").textContent =
            partner.deliveryAvailable ? "AVAILABLE" : "BUSY";
        document.getElementById("partnerInfo").textContent =
            `${partner.vehicleType || "Vehicle"} · ${partner.vehicleNumber || "No vehicle number"}`;

        renderOrders();
        syncLiveLocationSharing();
    } catch (e) {
        document.getElementById("ordersMessage").textContent =
            e.message || "Unable to load delivery orders.";
    }
}

function renderOrders() {
    const container = document.getElementById("deliveryOrders");

    if (!orders.length) {
        container.innerHTML = `<div class="message delivery-empty">No orders are ready for your mapped restaurants.</div>`;
        return;
    }

    container.innerHTML = orders.map(order => {
        const status = String(order.status || "").toUpperCase();
        let action = "";

        if (status === "READY_FOR_PICKUP" && String(order.deliveryPartnerId || "") === String(partner.id)) {
            action = `<button class="primary" onclick="changeStatus('${order.id}','start')">Start Delivery</button><button class="secondary" onclick="changeStatus('${order.id}','decline')">Decline & Reassign</button>`;
        } else if (status === "ACCEPTED") {
            action = `<button class="primary" onclick="changeStatus('${order.id}','start')">Start Delivery</button>`;
        } else if (status === "PICKED_UP") {
            action = `<button class="primary" onclick="changeStatus('${order.id}','start')">Start Delivery</button>`;
        } else if (status === "OUT_FOR_DELIVERY") {
            action = `<button class="primary" onclick="changeStatus('${order.id}','delivered')">Mark as Delivered</button>`;
        }

        const restaurants = [...new Set(
            (order.items || []).map(i => i.restaurantName).filter(Boolean)
        )];

        const routing = order.cancelledRestaurantNames?.length
            ? `<div class="smart-order-note">📍 Far restaurant removed: ${esc(order.cancelledRestaurantNames.join(", "))}</div>`
            : "";

        return `
            <article class="delivery-card">
                <div class="delivery-card-top">
                    <div>
                        <h3>Order ${esc(order.orderId || order.id)}</h3>
                        <div class="restaurant-name">${esc(restaurants.join(", ") || "Restaurant")}</div>
                    </div>
                    <span class="status">${esc(status.replaceAll("_", " "))}</span>
                </div>

                ${routing}
                ${["PLACED", "PREPARING"].includes(status) ? `<div class="smart-order-note">Assigned to you. Waiting for the restaurant/admin to mark this order Ready for Pickup before delivery can start.</div>` : ""}

                <div class="detail-grid">
                    <div><b>Customer</b><br>${esc(order.customerName)}</div>
                    <div><b>Phone</b><br>${esc(order.phone || "Not provided")}</div>
                    <div><b>Address</b><br>${esc([order.address, order.city, order.pincode].filter(Boolean).join(", "))}</div>
                    <div><b>Total</b><br>₹${Number(order.total || 0).toFixed(2)}</div>
                </div>

                <div class="delivery-actions">${action}</div>
            </article>
        `;
    }).join("");
}

async function changeStatus(orderId, action) {
    try {
        let path = "";

        if (action === "accept") path = `/delivery/partners/${partner.id}/orders/${orderId}/accept`;
        if (action === "decline") path = `/delivery/partners/${partner.id}/orders/${orderId}/decline`;
        if (action === "pickup") path = `/delivery/partners/${partner.id}/orders/${orderId}/pickup`;
        if (action === "start") path = `/delivery/partners/${partner.id}/orders/${orderId}/start`;
        if (action === "delivered") path = `/delivery/partners/${partner.id}/orders/${orderId}/delivered`;

        await apiPut(path, {});

        if (action === "delivered") {
            stopLocationSharing();
            alert("Order marked as delivered. Admin has been notified.");
        } else if (action === "start") {
            alert("Delivery started. The order is now marked Out for Delivery.");
        } else if (action === "decline") {
            alert("Order released. The system will assign the next eligible available partner automatically.");
        } else {
            alert("Order status updated.");
        }

        await loadDashboard();
    } catch (e) {
        alert(e.message || "Unable to update order.");
    }
}

function syncLiveLocationSharing() {
    // Educational demo mode: assignment uses deterministic simulated coordinates
    // on the backend. Do not request or transmit the delivery partner's real GPS.
    const badge = document.getElementById("locationSharingStatus");
    if (badge) badge.textContent = "Demo mode · simulated partner location · no GPS required";
    stopLocationSharing();
    stopAvailabilityLocationSharing();
}

function startLocationSharing() {
    // Intentionally disabled in educational demo mode.
}

async function sendPartnerLocation() {
    // Intentionally disabled in educational demo mode.
}

function startAvailabilityLocationSharing() {
    // Intentionally disabled in educational demo mode.
}

function stopAvailabilityLocationSharing() {
    if (availabilityLocationWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(availabilityLocationWatchId);
    }
    availabilityLocationWatchId = null;
}

function stopLocationSharing() {
    if (locationWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(locationWatchId);
    }

    locationWatchId = null;
    lastLocationSentAt = 0;
}

function logoutPartner() {
    stopLocationSharing();
    stopAvailabilityLocationSharing();
    localStorage.removeItem("foodfusion_user");
    location.href = "delivery-login.html";
}


// ============================================================
// COLLEGE PRESENTATION DEMO TRACKING
// ============================================================
let demoTimer = null;
let demoOrderId = null;
let demoProgress = 0;
let demoRunning = false;

function getDemoCoordinates(progress) {
    // Fictional coordinates around the demo city. They are deliberately
    // independent of the student's real location.
    const start = { lat: 17.4020, lon: 78.4680 };
    const customer = { lat: 17.3850, lon: 78.4867 };
    const t = Math.max(0, Math.min(100, progress)) / 100;
    return {
        latitude: +(start.lat + (customer.lat - start.lat) * t).toFixed(6),
        longitude: +(start.lon + (customer.lon - start.lon) * t).toFixed(6)
    };
}

function updateDemoPanel(progress, stage, eta) {
    const bar = document.getElementById("demoProgressBar");
    const text = document.getElementById("demoProgressText");
    const stageText = document.getElementById("demoStageText");
    const etaText = document.getElementById("demoEtaText");
    const badge = document.getElementById("demoModeBadge");
    const dot = document.getElementById("demoPartnerDot");

    if (bar) bar.style.width = `${progress}%`;
    if (text) text.textContent = `${Math.round(progress)}%`;
    if (stageText) stageText.textContent = stage;
    if (etaText) etaText.textContent = `Demo ETA: ${eta}`;
    if (badge) {
        badge.textContent = demoRunning ? "SIMULATING" : (progress >= 100 ? "DELIVERED" : "READY");
        badge.classList.toggle("running", demoRunning);
    }
    if (dot) {
        // Map-image route from restaurant area to customer area.
        const left = 55 + (progress * 0.16);
        const top = 31 + (progress * 0.26);
        dot.style.left = `${left}%`;
        dot.style.top = `${top}%`;
    }
}

function selectDemoOrder() {
    return orders.find(o => String(o.deliveryPartnerId || "") === String(partner.id))
        || orders.find(o => ["READY_FOR_PICKUP", "PICKED_UP", "OUT_FOR_DELIVERY"].includes(String(o.status || "").toUpperCase()));
}

async function startDemoTracking() {
    if (demoRunning) return;

    const order = selectDemoOrder();
    if (!order) {
        alert("No assigned order is available for the demo. First make an order READY FOR PICKUP and assign/auto-assign it to this partner.");
        return;
    }

    demoOrderId = order.id || order.orderId;
    demoProgress = Number(order.demoProgress || 0);
    demoRunning = true;
    updateDemoPanel(demoProgress, "Preparing demo delivery...", "--");

    try {
        let status = String(order.status || "").toUpperCase();
        if (["READY_FOR_PICKUP", "ACCEPTED", "PICKED_UP"].includes(status)) {
            await apiPut(`/delivery/partners/${partner.id}/orders/${encodeURIComponent(demoOrderId)}/start`, {});
            status = "OUT_FOR_DELIVERY";
        }
        if (status !== "OUT_FOR_DELIVERY") {
            throw new Error("The assigned order must be Ready for Pickup before demo delivery can start.");
        }

        // Begin from 5% so the partner is visibly away from the customer.
        demoProgress = Math.max(5, demoProgress);
        await pushDemoLocation();

        clearInterval(demoTimer);
        demoTimer = setInterval(async () => {
            try {
                demoProgress += 10;
                if (demoProgress >= 100) {
                    demoProgress = 100;
                    await pushDemoLocation();
                    clearInterval(demoTimer);
                    demoTimer = null;
                    await apiPut(`/delivery/partners/${partner.id}/orders/${encodeURIComponent(demoOrderId)}/delivered`, {});
                    demoRunning = false;
                    updateDemoPanel(100, "Delivered successfully · partner is AVAILABLE again", "0 min");
                    alert("🎉 Demo delivery completed. The partner is available for the next order.");
                    await loadDashboard();
                    return;
                }
                await pushDemoLocation();
            } catch (e) {
                stopDemoTracking();
                alert(e.message || "Demo tracking stopped.");
            }
        }, 1500);
    } catch (e) {
        demoRunning = false;
        updateDemoPanel(demoProgress, "Unable to start demo delivery", "--");
        alert(e.message || "Unable to start demo delivery.");
    }
}

async function pushDemoLocation() {
    if (!demoOrderId) return;
    const pos = getDemoCoordinates(demoProgress);
    const stage = demoProgress < 20
        ? "🏍️ Partner is reaching the restaurant"
        : demoProgress < 55
            ? "📦 Order picked up · leaving restaurant"
            : demoProgress < 85
                ? "🛵 Out for delivery · moving toward customer"
                : "🏠 Almost at the customer";
    const eta = demoProgress < 55 ? "6 min" : demoProgress < 85 ? "3 min" : "1 min";

    await apiPut(`/delivery/partners/${partner.id}/orders/${encodeURIComponent(demoOrderId)}/demo-location`, {
        latitude: pos.latitude,
        longitude: pos.longitude,
        progress: demoProgress
    });
    updateDemoPanel(demoProgress, stage, eta);
}

function stopDemoTracking() {
    if (demoTimer) {
        clearInterval(demoTimer);
        demoTimer = null;
    }
    demoRunning = false;
    updateDemoPanel(demoProgress, demoProgress ? "Demo paused — press Start Demo Delivery to continue" : "Select a ready/assigned order and start the simulation.", "--");
}

window.addEventListener("beforeunload", () => {
    if (demoTimer) clearInterval(demoTimer);
});
