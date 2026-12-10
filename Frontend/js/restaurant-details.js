// ==========================================
// RESTAURANT DETAILS VARIABLES
// ==========================================

let restaurantId = null;
let restaurantData = null;
let allFoodItems = [];
let displayedFoodItems = [];
let selectedCategory = "all";


// ==========================================
// PAGE LOAD
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // Get restaurant ID from URL
    const urlParams = new URLSearchParams(
        window.location.search
    );

    restaurantId = urlParams.get("id");

    // Update cart count
    updateCartCount();

    // Check restaurant ID
    if (!restaurantId) {

        showRestaurantError(
            "Restaurant ID was not provided."
        );

        return;
    }

    // Load restaurant and menu
    loadRestaurantDetails();
    loadMenu();
});


// ==========================================
// LOAD RESTAURANT DETAILS
// ==========================================

async function loadRestaurantDetails() {

    const loading =
        document.getElementById(
            "restaurantLoading"
        );

    const restaurantInfo =
        document.getElementById(
            "restaurantInfo"
        );

    try {

        const restaurant =
            await apiGet(
                `/restaurants/${restaurantId}`
            );

        restaurantData =
            restaurant;

        displayRestaurantDetails(
            restaurant
        );

        if (loading) {
            loading.classList.add("hidden");
        }

        if (restaurantInfo) {
            restaurantInfo.classList.remove(
                "hidden"
            );
        }

    } catch (error) {

        console.error(
            "Restaurant details error:",
            error
        );

        showRestaurantError(
            error.message ||
            "Unable to load restaurant."
        );
    }
}


// ==========================================
// DISPLAY RESTAURANT DETAILS
// ==========================================

function displayRestaurantDetails(
    restaurant
) {

    const image =
        document.getElementById(
            "restaurantImage"
        );

    const name =
        document.getElementById(
            "restaurantName"
        );

    const description =
        document.getElementById(
            "restaurantDescription"
        );

    const cuisine =
        document.getElementById(
            "restaurantCuisine"
        );

    const rating =
        document.getElementById(
            "restaurantRating"
        );

    const delivery =
        document.getElementById(
            "restaurantDelivery"
        );

    const fee =
        document.getElementById(
            "restaurantFee"
        );

    const status =
        document.getElementById(
            "restaurantStatus"
        );


    // Image
    if (image) {

        image.src =
            restaurant.image ||
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4";

        image.alt =
            restaurant.name ||
            "Restaurant";
    }


    // Name
    if (name) {

        name.textContent =
            restaurant.name ||
            "Restaurant";
    }


    // Description
    if (description) {

        description.textContent =
            restaurant.description ||
            "Delicious food and great service.";
    }


    // Cuisine
    if (cuisine) {

        cuisine.textContent =
            `🍽️ ${
                restaurant.cuisine ||
                "Various Cuisine"
            }`;
    }


    // Rating
    if (rating) {

        rating.textContent =
            `⭐ ${
                Number(
                    restaurant.rating || 0
                ).toFixed(1)
            }`;
    }


    // Delivery
    if (delivery) {

        delivery.textContent =
            `🛵 ${
                restaurant.deliveryTime ||
                "30-40 min"
            }`;
    }


    // Delivery Fee
    if (fee) {

        fee.textContent =
            `💰 ₹${
                Number(
                    restaurant.deliveryFee || 0
                )
            } delivery`;
    }


    // Restaurant status
    if (status) {

        if (restaurant.open === true) {

            status.textContent =
                "● Open";

            status.className =
                "restaurant-status open";

        } else {

            status.textContent =
                "● Closed";

            status.className =
                "restaurant-status closed";
        }
    }
}


// ==========================================
// LOAD MENU
// ==========================================

async function loadMenu() {

    const container =
        document.getElementById(
            "menuContainer"
        );

    try {

        if (container) {

            container.innerHTML = `
                <div class="loading">
                    Loading menu...
                </div>
            `;
        }

        allFoodItems =
            await apiGet(
                `/food-items/restaurant/${restaurantId}`
            );

        if (!Array.isArray(allFoodItems)) {

            allFoodItems = [];
        }

        createCategories();

        selectedCategory = "all";

        displayedFoodItems =
            [...allFoodItems];

        displayMenu(
            displayedFoodItems
        );

    } catch (error) {

        console.error(
            "Menu loading error:",
            error
        );

        if (container) {

            container.innerHTML = `
                <div class="loading">
                    Unable to load menu.
                </div>
            `;
        }
    }
}


// ==========================================
// CREATE CATEGORIES
// ==========================================

function createCategories() {

    const categoryContainer =
        document.getElementById(
            "categoryContainer"
        );

    if (!categoryContainer) {
        return;
    }


    // Get unique categories
    const categories =
        [
            ...new Set(
                allFoodItems
                    .map(
                        item =>
                            item.category
                    )
                    .filter(
                        category =>
                            category &&
                            category.trim() !== ""
                    )
            )
        ];


    // Start with All button
    let html = `
        <button
            class="category-button active"
            onclick="filterCategory('all', this)"
        >
            All
        </button>
    `;


    // Add category buttons
    categories.forEach(
        category => {

            html += `
                <button
                    class="category-button"
                    onclick="filterCategory(
                        '${escapeHtml(
                            category
                        )}',
                        this
                    )"
                >
                    ${escapeHtml(
                        category
                    )}
                </button>
            `;
        }
    );


    categoryContainer.innerHTML =
        html;
}


// ==========================================
// FILTER BY CATEGORY
// ==========================================

function filterCategory(
    category,
    button
) {

    selectedCategory =
        category;


    // Update active button
    document
        .querySelectorAll(
            ".category-button"
        )
        .forEach(
            item => {

                item.classList.remove(
                    "active"
                );
            }
        );


    if (button) {

        button.classList.add(
            "active"
        );
    }


    applyMenuFilters();
}


// ==========================================
// SEARCH MENU
// ==========================================

function searchMenu() {

    applyMenuFilters();
}


// ==========================================
// APPLY MENU FILTERS
// ==========================================

function applyMenuFilters() {

    const searchInput =
        document.getElementById(
            "menuSearch"
        );

    const searchText =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    displayedFoodItems =
        allFoodItems.filter(
            item => {

                // Category filter
                if (
                    selectedCategory !==
                    "all"
                ) {

                    const itemCategory =
                        (
                            item.category ||
                            ""
                        ).toLowerCase();

                    if (
                        itemCategory !==
                        selectedCategory.toLowerCase()
                    ) {

                        return false;
                    }
                }


                // Search filter
                if (searchText) {

                    const foodName =
                        (
                            item.name ||
                            ""
                        ).toLowerCase();

                    const description =
                        (
                            item.description ||
                            ""
                        ).toLowerCase();

                    const category =
                        (
                            item.category ||
                            ""
                        ).toLowerCase();

                    if (
                        !foodName.includes(
                            searchText
                        ) &&
                        !description.includes(
                            searchText
                        ) &&
                        !category.includes(
                            searchText
                        )
                    ) {

                        return false;
                    }
                }


                return true;
            }
        );


    displayMenu(
        displayedFoodItems
    );
}


// ==========================================
// DISPLAY MENU
// ==========================================

function displayMenu(
    foodItems
) {

    const container =
        document.getElementById(
            "menuContainer"
        );

    const noItems =
        document.getElementById(
            "noMenuItems"
        );


    if (!container) {
        return;
    }


    // No items
    if (
        !foodItems ||
        foodItems.length === 0
    ) {

        container.innerHTML = "";

        if (noItems) {

            noItems.classList.remove(
                "hidden"
            );
        }

        return;
    }


    // Hide no-items message
    if (noItems) {

        noItems.classList.add(
            "hidden"
        );
    }


    container.innerHTML =
        foodItems
            .map(
                item =>
                    createFoodCard(
                        item
                    )
            )
            .join("");
}


// ==========================================
// CREATE FOOD CARD
// ==========================================

function createFoodCard(
    food
) {

    const image =
        food.image ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c";

    const price =
        Number(
            food.price || 0
        ).toFixed(2);

    const available =
        food.available !== false;


    return `
        <div class="food-card">

            <div class="food-image-wrapper">

                <img
                    src="${image}"
                    alt="${escapeHtml(
                        food.name ||
                        "Food item"
                    )}"
                    class="food-image"
                >

                ${
                    food.foodType
                        ? `
                            <span
                                class="food-type"
                            >
                                ${escapeHtml(
                                    food.foodType
                                )}
                            </span>
                        `
                        : ""
                }

            </div>


            <div class="food-info">

                <h3>
                    ${escapeHtml(
                        food.name ||
                        "Food Item"
                    )}
                </h3>


                ${
                    food.description
                        ? `
                            <p class="food-description">
                                ${escapeHtml(
                                    food.description
                                )}
                            </p>
                        `
                        : ""
                }


                ${
                    food.category
                        ? `
                            <span class="food-category">
                                ${escapeHtml(
                                    food.category
                                )}
                            </span>
                        `
                        : ""
                }


                <div class="food-bottom">

                    <strong class="food-price">
                        ₹${price}
                    </strong>


                    <button
                        class="add-cart-button"
                        onclick="addToCart('${food.id}')"
                        ${
                            available
                                ? ""
                                : "disabled"
                        }
                    >
                        ${
                            available
                                ? "+ Add"
                                : "Unavailable"
                        }
                    </button>

                </div>

            </div>

        </div>
    `;
}


// ==========================================
// ADD FOOD TO CART
// ==========================================

function addToCart(
    foodId
) {

    const food =
        allFoodItems.find(
            item =>
                String(item.id) ===
                String(foodId)
        );


    if (!food) {

        alert(
            "Food item not found."
        );

        return;
    }


    if (food.available === false) {

        alert(
            "This food item is currently unavailable."
        );

        return;
    }


    // Get existing cart
    let cart =
        JSON.parse(
            localStorage.getItem(
                "foodfusion_cart"
            )
        ) || [];


    // Check whether item already exists
    const existingItem =
        cart.find(
            item =>
                String(
                    item.foodItemId
                ) ===
                String(food.id)
        );


    if (existingItem) {

        existingItem.quantity =
            Number(
                existingItem.quantity || 0
            ) + 1;

    } else {

        cart.push({

            foodItemId:
                food.id,

            foodName:
                food.name,

            price:
                Number(
                    food.price || 0
                ),

            quantity:
                1,

            image:
                food.image || "",

            restaurantId:
                restaurantData
                    ? restaurantData.id
                    : restaurantId,

            restaurantName:
                restaurantData
                    ? restaurantData.name
                    : ""
        });
    }


    // Save cart
    localStorage.setItem(
        "foodfusion_cart",
        JSON.stringify(cart)
    );


    // Update UI
    updateCartCount();


    // Feedback
    alert(
        `${food.name} added to cart!`
    );
}


// ==========================================
// UPDATE CART COUNT
// ==========================================

function updateCartCount() {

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


    const floatingCartCount =
        document.getElementById(
            "floatingCartCount"
        );

    if (floatingCartCount) {

        floatingCartCount.textContent =
            count;
    }
}


// ==========================================
// GO BACK
// ==========================================

function goBack() {

    window.location.href =
        "restaurants.html";
}


// ==========================================
// RESTAURANT ERROR
// ==========================================

function showRestaurantError(
    message
) {

    const loading =
        document.getElementById(
            "restaurantLoading"
        );

    if (loading) {

        loading.classList.remove(
            "hidden"
        );

        loading.innerHTML = `
            <div class="error-message">
                <h3>
                    Unable to load restaurant
                </h3>

                <p>
                    ${escapeHtml(
                        message
                    )}
                </p>

                <button
                    onclick="goBack()"
                >
                    Back to Restaurants
                </button>
            </div>
        `;
    }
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