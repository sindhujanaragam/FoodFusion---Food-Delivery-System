let checkoutCart = [];

const TAX_RATE = 0.05;
let checkoutQuote = null;
const DEMO_LOCATION = { latitude: 17.3850, longitude: 78.4867 };

document.addEventListener("DOMContentLoaded", () => {
    const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;

    if (!user) {
        alert("Please login before checkout.");
        window.location.href = "login.html";
        return;
    }

    loadCheckoutCart();
    updateCartCount();
    loadUserDetails();

    const locationButton = document.getElementById("useLocationButton");
    if (locationButton) locationButton.addEventListener("click", captureLocation);

    const demoButton = document.getElementById("demoLocationButton");
    if (demoButton) demoButton.addEventListener("click", useDemoLocation);
});

function loadCheckoutCart() {
    try {
        checkoutCart = JSON.parse(localStorage.getItem("foodfusion_checkout_cart") || "[]");
    } catch {
        checkoutCart = [];
    }

    if (!checkoutCart.length) {
        try {
            checkoutCart = JSON.parse(localStorage.getItem("foodfusion_cart") || "[]");
        } catch {
            checkoutCart = [];
        }
    }

    if (!checkoutCart.length) {
        alert("Your cart is empty.");
        window.location.href = "restaurants.html";
        return;
    }

    displayCheckoutItems();
    updateCheckoutSummary();
}

function loadUserDetails() {
    const user = getCurrentUser();
    if (!user) return;

    const fields = {
        customerName: user.name,
        phone: user.phone,
        address: user.address,
        city: user.city,
        pincode: user.pincode
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element && value) element.value = value;
    });
}

function displayCheckoutItems(items = checkoutCart) {
    const container = document.getElementById("checkoutItems");
    if (!container) return;

    container.innerHTML = items.map(item => {
        const price = Number(item.price || 0);
        const quantity = Number(item.quantity || 1);
        return `
            <div class="checkout-item">
                <div class="checkout-item-image">
                    <img src="${escapeHtml(item.image || "")}" alt="${escapeHtml(item.foodName || "Food item")}">
                </div>
                <div class="checkout-item-info">
                    <h4>${escapeHtml(item.foodName || "Food Item")}</h4>
                    <p>${escapeHtml(item.restaurantName || "Restaurant")} · Qty ${quantity}</p>
                    <span>₹${(price * quantity).toFixed(2)}</span>
                </div>
            </div>
        `;
    }).join("");
}

function calculateSubtotal() {
    return checkoutCart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );
}

function calculateTax(subtotal) {
    return Math.round(subtotal * TAX_RATE * 100) / 100;
}

function updateCheckoutSummary() {
    refreshCheckoutQuote().catch(error => {
        const status = document.getElementById("locationStatus");
        if (status) status.textContent = `Unable to calculate checkout quote: ${error.message}`;
    });
}

async function refreshCheckoutQuote() {
    if (!checkoutCart.length) return null;
    try {
        const location = getCheckoutLocation();
        const user = getCurrentUser();
        const quote = await apiPost("/orders/quote", {
            userId: user?.id,
            customerLatitude: location?.latitude ?? null,
            customerLongitude: location?.longitude ?? null,
            items: checkoutCart.map(item => ({
                foodItemId: item.foodItemId,
                // OrderItem currently requires a non-null numeric price during JSON
                // deserialization. Send the cart price to satisfy the request model;
                // the backend quote service replaces it with the database price before
                // calculating any subtotal, tax, fee, or total.
                price: Number(item.price ?? 0),
                quantity: Number(item.quantity || 1)
            }))
        });
        checkoutQuote = quote;
        const set = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };
        set("checkoutSubtotal", `₹${Number(quote.subtotal || 0).toFixed(2)}`);
        set("checkoutDelivery", `₹${Number(quote.deliveryFee || 0).toFixed(2)}`);
        set("checkoutTax", `₹${Number(quote.tax || 0).toFixed(2)}`);
        set("checkoutDiscount", `- ₹${Number(quote.discount || 0).toFixed(2)}`);
        set("checkoutTotal", `₹${Number(quote.total || 0).toFixed(2)}`);
        displayCheckoutItems(quote.items || checkoutCart);
        let splitNotice = document.getElementById("smartSplitNotice");
        if (!splitNotice) {
            splitNotice = document.createElement("p");
            splitNotice.id = "smartSplitNotice";
            splitNotice.className = "location-status";
            const itemsContainer = document.getElementById("checkoutItems");
            itemsContainer?.parentElement?.insertBefore(splitNotice, itemsContainer.nextSibling);
        }
        const deferredNames = quote.cancelledRestaurantNames || [];
        splitNotice.textContent = deferredNames.length
            ? `First delivery: nearby restaurants only. Items from ${deferredNames.join(", ")} are saved as deferred items for a separate later order and are not included in this payment.`
            : "All cart restaurants qualify for this delivery group.";
        const status = document.getElementById("locationStatus");
        if (status && location) status.textContent = `✓ Smart delivery quote calculated using ${location.source === "DEMO" ? "demo" : "GPS"} location.`;
        if (status && !location) status.textContent = "Quote calculated without distance filtering. Select GPS or demo location to enable smart routing.";
        return quote;
    } catch (error) {
        checkoutQuote = null;
        throw error;
    }
}

function captureLocation() {
    const status = document.getElementById("locationStatus");

    if (!navigator.geolocation) {
        if (status) status.textContent = "Geolocation is not supported by this browser.";
        return;
    }

    if (status) status.textContent = "Requesting your current location...";

    navigator.geolocation.getCurrentPosition(
        position => {
            const location = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                source: "GPS"
            };
            localStorage.setItem("foodfusion_checkout_location", JSON.stringify(location));
            if (status) status.textContent = `✓ Location ready (${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)})`;
            updateCheckoutSummary();
        },
        error => {
            if (status) {
                status.textContent = "Location permission was not granted. You can continue without smart distance filtering.";
            }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
}

function useDemoLocation() {
    const location = {
        ...DEMO_LOCATION,
        source: "DEMO"
    };
    localStorage.setItem("foodfusion_checkout_location", JSON.stringify(location));
    const status = document.getElementById("locationStatus");
    if (status) status.textContent = "✓ Demo delivery location selected for testing smart 5 km routing.";
    updateCheckoutSummary();
}

function getCheckoutLocation() {
    try {
        return JSON.parse(localStorage.getItem("foodfusion_checkout_location") || "null");
    } catch {
        return null;
    }
}

async function preparePayment() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    const values = {
        customerName: document.getElementById("customerName")?.value.trim(),
        phone: document.getElementById("phone")?.value.trim(),
        address: document.getElementById("address")?.value.trim(),
        city: document.getElementById("city")?.value.trim(),
        pincode: document.getElementById("pincode")?.value.trim(),
        instructions: document.getElementById("instructions")?.value.trim() || ""
    };

    if (!values.customerName) return alert("Please enter your full name.");
    if (!/^[0-9]{10}$/.test(values.phone || "")) return alert("Please enter a valid 10-digit phone number.");
    if (!values.address) return alert("Please enter your address.");
    if (!values.city) return alert("Please enter your city.");
    if (!/^[0-9]{6}$/.test(values.pincode || "")) return alert("Please enter a valid 6-digit pincode.");

    const distinctRestaurants = new Set(checkoutCart.map(item => item.restaurantId).filter(Boolean));
    if (distinctRestaurants.size > 1 && !getCheckoutLocation()) {
        alert("Select your GPS location or choose the demo location before placing a multi-restaurant order. Smart delivery needs a customer location.");
        return;
    }

    const quote = await refreshCheckoutQuote();
    if (!quote) {
        alert("The server could not calculate the checkout total. Please retry.");
        return;
    }

    const pendingCheckout = {
        userId: user.id,
        ...values,
        items: checkoutCart,
        customerLocation: getCheckoutLocation(),
        subtotal: Number(quote.subtotal || 0),
        deliveryFeeEstimate: Number(quote.deliveryFee || 0),
        taxEstimate: Number(quote.tax || 0),
        discountEstimate: Number(quote.discount || 0),
        totalEstimate: Number(quote.total || 0),
        quotedItems: quote.items || [],
        deferredItems: Array.isArray(quote.deferredItems) ? quote.deferredItems : [],
        cancelledRestaurantNames: quote.cancelledRestaurantNames || [],
        cancelledSubtotal: Number(quote.cancelledSubtotal || 0)
    };

    localStorage.setItem("foodfusion_pending_checkout", JSON.stringify(pendingCheckout));
    window.location.href = "payment.html";
}

function updateCartCount() {
    const element = document.getElementById("cartCount");
    if (!element) return;

    try {
        const cart = JSON.parse(localStorage.getItem("foodfusion_cart") || "[]");
        element.textContent = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    } catch {
        element.textContent = "0";
    }
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[c]));
}
