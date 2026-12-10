// ==========================================
// ORDER SUCCESS PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    loadOrderDetails();

    updateCartCount();

});


// ==========================================
// LOAD ORDER DETAILS
// ==========================================

function loadOrderDetails() {

    const savedOrder =
        localStorage.getItem(
            "foodfusion_latest_order"
        );


    // --------------------------------------
    // NO ORDER FOUND
    // --------------------------------------

    if (!savedOrder) {

        showNoOrder();

        return;
    }


    let order;

    try {

        order =
            JSON.parse(
                savedOrder
            );

    } catch (error) {

        console.error(
            "Invalid saved order:",
            error
        );

        showNoOrder();

        return;
    }


    displayOrderDetails(
        order
    );
}


// ==========================================
// DISPLAY ORDER DETAILS
// ==========================================

function displayOrderDetails(
    order
) {

    const orderId =
        document.getElementById(
            "orderId"
        );

    const orderStatus =
        document.getElementById(
            "orderStatus"
        );

    const paymentMethod =
        document.getElementById(
            "paymentMethod"
        );

    const orderTotal =
        document.getElementById(
            "orderTotal"
        );


    // --------------------------------------
    // ORDER ID
    // --------------------------------------

    if (orderId) {

        orderId.textContent =
            order.orderId ||
            order.id ||
            "--";
    }


    // --------------------------------------
    // ORDER STATUS
    // --------------------------------------

    if (orderStatus) {

        orderStatus.textContent =
            order.status ||
            "PLACED";
    }


    // --------------------------------------
    // PAYMENT METHOD
    // --------------------------------------

    if (paymentMethod) {

        paymentMethod.textContent =
            formatPaymentMethod(
                order.paymentMethod
            );
    }


    // --------------------------------------
    // TOTAL
    // --------------------------------------

    if (orderTotal) {

        const total = Number(
            order.checkoutTotal ??
            order.total ??
            order.grandTotal ??
            0
        );

        orderTotal.textContent =
            `₹${(Number.isFinite(total) ? total : 0).toFixed(2)}`;
    }
}


// ==========================================
// FORMAT PAYMENT METHOD
// ==========================================

function formatPaymentMethod(
    paymentMethod
) {

    if (!paymentMethod) {
        return "--";
    }


    switch (
        paymentMethod.toUpperCase()
    ) {

        case "COD":
            return "Cash on Delivery";

        case "CARD":
            return "Credit / Debit Card";

        case "UPI":
            return "UPI";

        default:
            return paymentMethod;
    }
}


// ==========================================
// VIEW ORDER
// ==========================================

function viewOrder() {

    const savedOrder =
        localStorage.getItem(
            "foodfusion_latest_order"
        );


    if (!savedOrder) {

        alert(
            "Order information not found."
        );

        window.location.href =
            "orders.html";

        return;
    }


    let order;

    try {

        order =
            JSON.parse(
                savedOrder
            );

    } catch (error) {

        window.location.href =
            "orders.html";

        return;
    }


    const orderId =
        order.id ||
        order.orderId;


    if (!orderId) {

        window.location.href =
            "orders.html";

        return;
    }


    window.location.href =
        `order-details.html?id=${encodeURIComponent(
            orderId
        )}`;
}


// ==========================================
// CONTINUE SHOPPING
// ==========================================

function continueShopping() {

    window.location.href =
        "restaurants.html";
}


// ==========================================
// UPDATE CART COUNT
// ==========================================

function updateCartCount() {

    let cart = [];

    try {

        cart =
            JSON.parse(
                localStorage.getItem(
                    "foodfusion_cart"
                )
            ) || [];

    } catch (error) {

        cart = [];
    }


    const count =
        cart.reduce(
            (total, item) =>
                total +
                Number(
                    item.quantity || 0
                ),
            0
        );


    const cartCount =
        document.getElementById(
            "cartCount"
        );


    if (cartCount) {

        cartCount.textContent =
            count;
    }
}


// ==========================================
// NO ORDER MESSAGE
// ==========================================

function showNoOrder() {

    const orderId =
        document.getElementById(
            "orderId"
        );

    const orderStatus =
        document.getElementById(
            "orderStatus"
        );

    const paymentMethod =
        document.getElementById(
            "paymentMethod"
        );

    const orderTotal =
        document.getElementById(
            "orderTotal"
        );


    if (orderId) {

        orderId.textContent =
            "Not available";
    }


    if (orderStatus) {

        orderStatus.textContent =
            "Unknown";
    }


    if (paymentMethod) {

        paymentMethod.textContent =
            "Not available";
    }


    if (orderTotal) {

        orderTotal.textContent =
            "₹0.00";
    }


    console.warn(
        "No recent order found."
    );
}