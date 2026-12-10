let pendingCheckout = null;

document.addEventListener("DOMContentLoaded", () => {
    pendingCheckout = readPendingCheckout();

    if (!pendingCheckout) {
        showError("Your checkout session has expired. Please return to checkout.");
        return;
    }

    renderSummary();
    bindPaymentMethods();

    document.getElementById("confirmPaymentButton")
        ?.addEventListener("click", confirmPayment);

    updateCartCount();
});

function readPendingCheckout() {
    try {
        const data = JSON.parse(localStorage.getItem("foodfusion_pending_checkout") || "null");
        return data && Array.isArray(data.items) && data.items.length ? data : null;
    } catch {
        return null;
    }
}

function renderSummary() {
    const subtotal = Number(pendingCheckout.subtotal || 0);
    const delivery = Number(pendingCheckout.deliveryFeeEstimate || 0);
    const tax = Number(pendingCheckout.taxEstimate || 0);
    const discount = Number(pendingCheckout.discountEstimate || 0);
    const total = Number(pendingCheckout.totalEstimate ?? (subtotal + delivery + tax - discount));

    document.getElementById("paymentSubtotal").textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById("paymentDelivery").textContent = `₹${delivery.toFixed(2)}`;
    document.getElementById("paymentTax").textContent = `₹${tax.toFixed(2)}`;
    const discountElement = document.getElementById("paymentDiscount");
    if (discountElement) discountElement.textContent = `- ₹${discount.toFixed(2)}`;
    document.getElementById("paymentTotal").textContent = `₹${total.toFixed(2)}`;

    const routing = document.getElementById("routingMessage");
    const loc = pendingCheckout.customerLocation;

    if (loc?.source === "DEMO") {
        routing.textContent = (pendingCheckout.cancelledRestaurantNames || []).length
            ? `Nearby first delivery. Deferred restaurants: ${pendingCheckout.cancelledRestaurantNames.join(", ")}. They are excluded from this payment.`
            : "Demo location selected. The server-calculated smart delivery group is shown in this quote.";
    } else if (loc?.latitude && loc?.longitude) {
        routing.textContent = (pendingCheckout.cancelledRestaurantNames || []).length
            ? `GPS routing split this cart. Deferred restaurants: ${pendingCheckout.cancelledRestaurantNames.join(", ")}.`
            : "GPS location captured. The server-calculated smart delivery group is shown in this quote.";
    } else {
        routing.textContent = "No GPS location selected. The order will not cancel restaurants by distance.";
    }
}

function bindPaymentMethods() {
    document.querySelectorAll('input[name="paymentMethod"]').forEach(input => {
        input.addEventListener("change", () => {
            document.querySelectorAll(".payment-method").forEach(card => card.classList.remove("selected"));
            input.closest(".payment-method")?.classList.add("selected");

            const fields = document.getElementById("demoPaymentFields");
            const label = document.getElementById("demoFieldLabel");
            const value = document.getElementById("demoPaymentValue");

            if (input.value === "COD") {
                fields.classList.add("hidden");
            } else {
                fields.classList.remove("hidden");
                label.textContent = input.value === "UPI" ? "Demo UPI ID / number" : "Demo card number";
                value.placeholder = input.value === "UPI" ? "example@upi" : "4111 1111 1111 1111";
            }
        });
    });
}

async function confirmPayment() {
    if (!pendingCheckout) return;

    const user = getCurrentUser();
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || "COD";
    const demoValue = document.getElementById("demoPaymentValue")?.value.trim();

    if (selected !== "COD" && !demoValue) {
        showError("Enter a demo payment value to continue.");
        return;
    }

    const button = document.getElementById("confirmPaymentButton");
    button.disabled = true;
    button.textContent = selected === "COD" ? "Placing Order..." : "Processing Demo Payment...";

    const location = pendingCheckout.customerLocation;

    const orderData = {
        userId: user.id,
        customerName: pendingCheckout.customerName,
        phone: pendingCheckout.phone,
        address: pendingCheckout.address,
        city: pendingCheckout.city,
        pincode: pendingCheckout.pincode,
        instructions: pendingCheckout.instructions,
        paymentMethod: selected,
        paymentStatus: selected === "COD" ? "PENDING" : "PAID",
        paymentReference: selected === "COD"
            ? ""
            : `DEMO-${Date.now().toString(36).toUpperCase()}`,
        customerLatitude: location?.latitude ?? null,
        customerLongitude: location?.longitude ?? null,
        subtotal: pendingCheckout.subtotal,
        deliveryFee: pendingCheckout.deliveryFeeEstimate,
        tax: pendingCheckout.taxEstimate,
        discount: 0,
        total: pendingCheckout.totalEstimate,
        items: pendingCheckout.items.map(item => ({
            foodItemId: item.foodItemId,
            foodName: item.foodName,
            price: Number(item.price || 0),
            quantity: Number(item.quantity || 1),
            image: item.image || "",
            restaurantId: item.restaurantId,
            restaurantName: item.restaurantName || ""
        }))
    };

    try {
        const response = await apiPost("/orders", orderData);

        localStorage.setItem("foodfusion_latest_order", JSON.stringify(response));
        localStorage.removeItem("foodfusion_pending_checkout");
        // Keep the excluded restaurant items available for the customer's next,
        // separate checkout instead of silently deleting them with the first order.
        // Order creation receives only the active quote items, so the server may not
        // repeat the deferred items. Restore the saved quote split only after the order
        // API succeeds, ensuring the remaining cart is neither lost nor charged twice.
        const deferredItems = Array.isArray(response.deferredItems) && response.deferredItems.length
            ? response.deferredItems
            : (Array.isArray(pendingCheckout.deferredItems) ? pendingCheckout.deferredItems : []);
        if (deferredItems.length) {
            localStorage.setItem("foodfusion_cart", JSON.stringify(deferredItems));
            localStorage.setItem("foodfusion_deferred_cart_notice", JSON.stringify({
                message: "Your nearby order was placed. Deferred restaurant items are in your cart for the next order.",
                createdAt: new Date().toISOString()
            }));
        } else {
            localStorage.removeItem("foodfusion_cart");
            localStorage.removeItem("foodfusion_deferred_cart_notice");
        }
        localStorage.removeItem("foodfusion_checkout_cart");
        localStorage.removeItem("foodfusion_checkout_location");

        window.location.href = `order-success.html?id=${encodeURIComponent(response.orderId || response.id || "")}`;
    } catch (error) {
        showError(error.message || "Unable to place the order.");
        button.disabled = false;
        button.textContent = "Confirm Payment & Place Order";
    }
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

function showError(message) {
    const element = document.getElementById("paymentError");
    if (!element) return;
    element.textContent = message;
    element.classList.remove("hidden");
}
