// ==========================================
// CART VARIABLES
// ==========================================

let cart = [];

const TAX_RATE = 0.05;
const DELIVERY_FEE = 40;


// ==========================================
// PAGE LOAD
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    loadCart();

    updateCartCount();

});


// ==========================================
// LOAD CART FROM LOCAL STORAGE
// ==========================================

function loadCart() {

    try {

        cart =
            JSON.parse(
                localStorage.getItem(
                    "foodfusion_cart"
                )
            ) || [];

    } catch (error) {

        console.error(
            "Cart loading error:",
            error
        );

        cart = [];
    }

    displayCart();

}


// ==========================================
// DISPLAY CART
// ==========================================

function displayCart() {

    const emptyCart =
        document.getElementById(
            "emptyCart"
        );

    const cartContent =
        document.getElementById(
            "cartContent"
        );

    const cartItems =
        document.getElementById(
            "cartItems"
        );


    // --------------------------------------
    // EMPTY CART
    // --------------------------------------

    if (
        !cart ||
        cart.length === 0
    ) {

        if (emptyCart) {

            emptyCart.classList.remove(
                "hidden"
            );
        }

        if (cartContent) {

            cartContent.classList.add(
                "hidden"
            );
        }

        if (cartItems) {

            cartItems.innerHTML = "";
        }

        updateSummary();

        return;
    }


    // --------------------------------------
    // CART HAS ITEMS
    // --------------------------------------

    if (emptyCart) {

        emptyCart.classList.add(
            "hidden"
        );
    }

    if (cartContent) {

        cartContent.classList.remove(
            "hidden"
        );
    }


    // --------------------------------------
    // CREATE CART ITEMS
    // --------------------------------------

    if (cartItems) {

        cartItems.innerHTML =
            cart
                .map(
                    (item, index) =>
                        createCartItem(
                            item,
                            index
                        )
                )
                .join("");
    }


    updateSummary();

}


// ==========================================
// CREATE CART ITEM
// ==========================================

function createCartItem(
    item,
    index
) {

    const price =
        Number(
            item.price || 0
        );

    const quantity =
        Number(
            item.quantity || 1
        );

    const itemTotal =
        price * quantity;

    const image =
        item.image ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c";


    return `
        <div class="cart-item">

            <div class="cart-item-image">

                <img
                    src="${image}"
                    alt="${escapeHtml(
                        item.foodName ||
                        "Food item"
                    )}"
                >

            </div>


            <div class="cart-item-details">

                <h3>
                    ${escapeHtml(
                        item.foodName ||
                        "Food Item"
                    )}
                </h3>


                <p class="cart-restaurant">

                    🍴 ${
                        escapeHtml(
                            item.restaurantName ||
                            "FoodFusion Restaurant"
                        )
                    }

                </p>


                <p class="cart-item-price">

                    ₹${price.toFixed(2)}

                </p>

            </div>


            <div class="cart-item-actions">

                <div class="quantity-control">

                    <button
                        onclick="decreaseQuantity(${index})"
                        aria-label="Decrease quantity"
                    >
                        −
                    </button>

                    <span>
                        ${quantity}
                    </span>

                    <button
                        onclick="increaseQuantity(${index})"
                        aria-label="Increase quantity"
                    >
                        +
                    </button>

                </div>


                <strong class="cart-item-total">

                    ₹${itemTotal.toFixed(2)}

                </strong>


                <button
                    class="remove-item-button"
                    onclick="removeItem(${index})"
                >
                    🗑️ Remove
                </button>

            </div>

        </div>
    `;
}


// ==========================================
// INCREASE QUANTITY
// ==========================================

function increaseQuantity(
    index
) {

    if (
        !cart[index]
    ) {
        return;
    }


    cart[index].quantity =
        Number(
            cart[index].quantity || 0
        ) + 1;


    saveCart();

}


// ==========================================
// DECREASE QUANTITY
// ==========================================

function decreaseQuantity(
    index
) {

    if (
        !cart[index]
    ) {
        return;
    }


    const currentQuantity =
        Number(
            cart[index].quantity || 1
        );


    if (
        currentQuantity <= 1
    ) {

        removeItem(
            index
        );

        return;
    }


    cart[index].quantity =
        currentQuantity - 1;


    saveCart();

}


// ==========================================
// REMOVE ITEM
// ==========================================

function removeItem(
    index
) {

    if (
        !cart[index]
    ) {
        return;
    }


    const itemName =
        cart[index].foodName ||
        "this item";


    const confirmed =
        confirm(
            `Remove ${itemName} from your cart?`
        );


    if (!confirmed) {
        return;
    }


    cart.splice(
        index,
        1
    );


    saveCart();

}


// ==========================================
// CLEAR ENTIRE CART
// ==========================================

function clearCart() {

    if (
        !cart ||
        cart.length === 0
    ) {
        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to clear your entire cart?"
        );


    if (!confirmed) {
        return;
    }


    cart = [];


    saveCart();

}


// ==========================================
// SAVE CART
// ==========================================

function saveCart() {

    localStorage.setItem(
        "foodfusion_cart",
        JSON.stringify(cart)
    );


    displayCart();

    updateCartCount();

}


// ==========================================
// UPDATE CART COUNT
// ==========================================

function updateCartCount() {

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
// CALCULATE SUBTOTAL
// ==========================================

function calculateSubtotal() {

    return cart.reduce(
        (total, item) => {

            const price =
                Number(
                    item.price || 0
                );

            const quantity =
                Number(
                    item.quantity || 0
                );

            return total +
                (price * quantity);

        },
        0
    );

}


// ==========================================
// CALCULATE DELIVERY FEE
// ==========================================

function calculateDeliveryFee() {

    if (
        !cart ||
        cart.length === 0
    ) {
        return 0;
    }


    return DELIVERY_FEE;

}


// ==========================================
// CALCULATE TAX
// ==========================================

function calculateTax(
    subtotal
) {

    return subtotal *
        TAX_RATE;

}


// ==========================================
// CALCULATE DISCOUNT
// ==========================================

function calculateDiscount() {

    // No coupon system has been
    // implemented yet.

    return 0;

}


// ==========================================
// UPDATE ORDER SUMMARY
// ==========================================

function updateSummary() {

    const subtotal =
        calculateSubtotal();

    const deliveryFee =
        calculateDeliveryFee();

    const tax =
        calculateTax(
            subtotal
        );

    const discount =
        calculateDiscount();


    const total =
        subtotal +
        deliveryFee +
        tax -
        discount;


    // --------------------------------------
    // ITEMS
    // --------------------------------------

    const summaryItems =
        document.getElementById(
            "summaryItems"
        );

    if (summaryItems) {

        summaryItems.textContent =
            `₹${subtotal.toFixed(2)}`;
    }


    // --------------------------------------
    // DELIVERY
    // --------------------------------------

    const summaryDelivery =
        document.getElementById(
            "summaryDelivery"
        );

    if (summaryDelivery) {

        summaryDelivery.textContent =
            `₹${deliveryFee.toFixed(2)}`;
    }


    // --------------------------------------
    // TAX
    // --------------------------------------

    const summaryTax =
        document.getElementById(
            "summaryTax"
        );

    if (summaryTax) {

        summaryTax.textContent =
            `₹${tax.toFixed(2)}`;
    }


    // --------------------------------------
    // DISCOUNT
    // --------------------------------------

    const summaryDiscount =
        document.getElementById(
            "summaryDiscount"
        );

    if (summaryDiscount) {

        summaryDiscount.textContent =
            `- ₹${discount.toFixed(2)}`;
    }


    // --------------------------------------
    // TOTAL
    // --------------------------------------

    const summaryTotal =
        document.getElementById(
            "summaryTotal"
        );

    if (summaryTotal) {

        summaryTotal.textContent =
            `₹${total.toFixed(2)}`;
    }

}


// ==========================================
// PROCEED TO CHECKOUT
// ==========================================

function proceedToCheckout() {

    if (
        !cart ||
        cart.length === 0
    ) {

        alert(
            "Your cart is empty."
        );

        return;
    }


    // Check login
    const user =
        typeof getCurrentUser ===
        "function"
            ? getCurrentUser()
            : null;


    if (!user) {

        const goLogin =
            confirm(
                "Please login before checkout. Go to login page?"
            );


        if (goLogin) {

            window.location.href =
                "login.html";
        }

        return;
    }


    // Save latest cart
    localStorage.setItem(
        "foodfusion_checkout_cart",
        JSON.stringify(cart)
    );


    // Go to checkout
    window.location.href =
        "checkout.html";

}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHtml(
    value
) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}