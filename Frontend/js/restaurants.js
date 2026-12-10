// ==============================
// GLOBAL VARIABLES
// ==============================

let allRestaurants = [];
let filteredRestaurants = [];


// ==============================
// LOAD RESTAURANTS FROM BACKEND
// ==============================

async function loadRestaurants() {

    const container =
        document.getElementById("restaurantContainer");

    if (!container) {
        return;
    }

    try {

        container.innerHTML = `
            <div class="loading">
                Loading restaurants...
            </div>
        `;

        allRestaurants =
            await apiGet("/restaurants");

        filteredRestaurants =
            [...allRestaurants];

        applyFilters();

    } catch (error) {

        console.error(
            "Restaurant loading error:",
            error
        );

        container.innerHTML = "";

        const noRestaurants =
            document.getElementById("noRestaurants");

        if (noRestaurants) {
            noRestaurants.classList.remove("hidden");

            noRestaurants.querySelector("h3").textContent =
                "Unable to load restaurants";

            noRestaurants.querySelector("p").textContent =
                "Please make sure the Spring Boot backend is running.";
        }
    }
}


// ==============================
// APPLY ALL FILTERS
// ==============================

function applyFilters() {

    let restaurants =
        [...allRestaurants];

    // --------------------------
    // SEARCH
    // --------------------------

    const searchInput =
        document.getElementById(
            "restaurantSearch"
        );

    const searchText =
        searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

    if (searchText) {

        restaurants =
            restaurants.filter(
                restaurant => {

                    const name =
                        restaurant.name
                            ?.toLowerCase() || "";

                    const cuisine =
                        restaurant.cuisine
                            ?.toLowerCase() || "";

                    const description =
                        restaurant.description
                            ?.toLowerCase() || "";

                    return (
                        name.includes(searchText) ||
                        cuisine.includes(searchText) ||
                        description.includes(searchText)
                    );
                }
            );
    }


    // --------------------------
    // CUISINE FILTER
    // --------------------------

    const cuisineCheckboxes =
        document.querySelectorAll(
            ".cuisine-filter:checked"
        );

    const selectedCuisines =
        Array.from(
            cuisineCheckboxes
        ).map(
            checkbox =>
                checkbox.value.toLowerCase()
        );

    if (selectedCuisines.length > 0) {

        restaurants =
            restaurants.filter(
                restaurant => {

                    const cuisine =
                        restaurant.cuisine
                            ?.toLowerCase() || "";

                    return selectedCuisines
                        .some(
                            selected =>
                                cuisine.includes(selected)
                        );
                }
            );
    }


    // --------------------------
    // RATING FILTER
    // --------------------------

    const selectedRating =
        document.querySelector(
            ".rating-filter:checked"
        );

    if (
        selectedRating &&
        selectedRating.value !== "0"
    ) {

        const minimumRating =
            Number(
                selectedRating.value
            );

        restaurants =
            restaurants.filter(
                restaurant =>
                    Number(
                        restaurant.rating || 0
                    ) >= minimumRating
            );
    }


    // --------------------------
    // VEGETARIAN FILTER
    // --------------------------
    //
    // Your Restaurant model does not
    // currently contain a vegetarian
    // field.
    //
    // So we don't incorrectly filter
    // restaurants based on unavailable
    // backend data.
    //
    // This filter can be connected
    // later using food-item data.
    // --------------------------


    // --------------------------
    // SORT
    // --------------------------

    const sortSelect =
        document.getElementById(
            "sortRestaurants"
        );

    const sortValue =
        sortSelect
            ? sortSelect.value
            : "default";

    if (sortValue === "rating") {

        restaurants.sort(
            (a, b) =>
                Number(b.rating || 0) -
                Number(a.rating || 0)
        );

    } else if (sortValue === "delivery") {

        restaurants.sort(
            (a, b) =>
                getDeliveryMinutes(a.deliveryTime) -
                getDeliveryMinutes(b.deliveryTime)
        );

    } else if (sortValue === "name") {

        restaurants.sort(
            (a, b) =>
                (a.name || "")
                    .localeCompare(
                        b.name || ""
                    )
        );
    }


    filteredRestaurants =
        restaurants;

    displayRestaurants(
        restaurants
    );
}


// ==============================
// DELIVERY TIME CONVERSION
// ==============================

function getDeliveryMinutes(
    deliveryTime
) {

    if (!deliveryTime) {
        return 999;
    }

    const match =
        deliveryTime.match(
            /\d+/
        );

    if (!match) {
        return 999;
    }

    return Number(
        match[0]
    );
}


// ==============================
// DISPLAY RESTAURANTS
// ==============================

function displayRestaurants(
    restaurants
) {

    const container =
        document.getElementById(
            "restaurantContainer"
        );

    const noRestaurants =
        document.getElementById(
            "noRestaurants"
        );

    const resultCount =
        document.getElementById(
            "resultCount"
        );

    if (!container) {
        return;
    }


    // --------------------------
    // RESULT COUNT
    // --------------------------

    if (resultCount) {

        resultCount.textContent =
            `${restaurants.length} restaurant${
                restaurants.length === 1
                    ? ""
                    : "s"
            } found`;
    }


    // --------------------------
    // NO RESULTS
    // --------------------------

    if (
        !restaurants ||
        restaurants.length === 0
    ) {

        container.innerHTML = "";

        if (noRestaurants) {

            noRestaurants.classList
                .remove("hidden");
        }

        return;
    }


    if (noRestaurants) {

        noRestaurants.classList
            .add("hidden");
    }


    // --------------------------
    // RESTAURANT CARDS
    // --------------------------

    container.innerHTML =
        restaurants
            .map(
                restaurant =>
                    createRestaurantCard(
                        restaurant
                    )
            )
            .join("");
}


// ==============================
// CREATE RESTAURANT CARD
// ==============================

function createRestaurantCard(
    restaurant
) {

    const image =
        restaurant.image ||
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4";

    const rating =
        Number(
            restaurant.rating || 0
        ).toFixed(1);

    const deliveryTime =
        restaurant.deliveryTime ||
        "30-40 min";

    const deliveryFee =
        Number(
            restaurant.deliveryFee || 0
        );

    const cuisine =
        restaurant.cuisine ||
        "Various Cuisine";

    const description =
        restaurant.description ||
        "Delicious food and great service.";

    const isOpen =
        restaurant.open === true;


    return `
        <article
            class="restaurant-card"
        >

            <div class="restaurant-image-wrapper">

                <img
                    src="${image}"
                    alt="${escapeHtml(
                        restaurant.name
                    )}"
                    class="restaurant-image"
                >

                <span
                    class="${
                        isOpen
                            ? "restaurant-status open"
                            : "restaurant-status closed"
                    }"
                >
                    ${
                        isOpen
                            ? "● Open"
                            : "● Closed"
                    }
                </span>

            </div>


            <div class="restaurant-info">

                <div class="restaurant-title-row">

                    <h3>
                        ${escapeHtml(
                            restaurant.name ||
                            "Restaurant"
                        )}
                    </h3>

                    <span class="restaurant-rating">
                        ⭐ ${rating}
                    </span>

                </div>


                <p class="restaurant-cuisine">
                    ${escapeHtml(cuisine)}
                </p>


                <p class="restaurant-description">
                    ${escapeHtml(description)}
                </p>


                <div class="restaurant-meta">

                    <span>
                        🕒 ${escapeHtml(
                            deliveryTime
                        )}
                    </span>

                    <span>
                        🚚 ₹${deliveryFee}
                    </span>

                </div>


                <button
                    class="view-menu-button"
                    onclick="openRestaurant('${restaurant.id}')"
                    ${
                        isOpen
                            ? ""
                            : "disabled"
                    }
                >
                    ${
                        isOpen
                            ? "View Menu"
                            : "Currently Closed"
                    }
                </button>

            </div>

        </article>
    `;
}


// ==============================
// OPEN RESTAURANT
// ==============================

function openRestaurant(
    restaurantId
) {

    if (!restaurantId) {

        alert(
            "Restaurant ID not found."
        );

        return;
    }

    window.location.href =
        `restaurant-details.html?id=${encodeURIComponent(
            restaurantId
        )}`;
}


// ==============================
// SEARCH BUTTON
// ==============================

function performRestaurantSearch() {

    applyFilters();
}


// ==============================
// CLEAR FILTERS
// ==============================

function clearFilters() {

    // Search
    const searchInput =
        document.getElementById(
            "restaurantSearch"
        );

    if (searchInput) {
        searchInput.value = "";
    }


    // Cuisine checkboxes
    document
        .querySelectorAll(
            ".cuisine-filter"
        )
        .forEach(
            checkbox =>
                checkbox.checked = false
        );


    // Rating
    document
        .querySelectorAll(
            ".rating-filter"
        )
        .forEach(
            radio =>
                radio.checked = false
        );


    // Sort
    const sortSelect =
        document.getElementById(
            "sortRestaurants"
        );

    if (sortSelect) {
        sortSelect.value = "default";
    }


    applyFilters();
}


// ==============================
// CART COUNT
// ==============================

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
}


// ==============================
// HTML ESCAPE
// ==============================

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


// ==============================
// EVENT LISTENERS
// ==============================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        // Load restaurants
        loadRestaurants();


        // Search button
        const searchButton =
            document.getElementById(
                "searchRestaurantButton"
            );

        if (searchButton) {

            searchButton.addEventListener(
                "click",
                performRestaurantSearch
            );
        }


        // Search using Enter key
        const searchInput =
            document.getElementById(
                "restaurantSearch"
            );

        if (searchInput) {

            searchInput.addEventListener(
                "keydown",
                function (event) {

                    if (
                        event.key === "Enter"
                    ) {

                        performRestaurantSearch();
                    }
                }
            );
        }


        // Cuisine filters
        document
            .querySelectorAll(
                ".cuisine-filter"
            )
            .forEach(
                checkbox => {

                    checkbox.addEventListener(
                        "change",
                        applyFilters
                    );
                }
            );


        // Rating filters
        document
            .querySelectorAll(
                ".rating-filter"
            )
            .forEach(
                radio => {

                    radio.addEventListener(
                        "change",
                        applyFilters
                    );
                }
            );


        // Sorting
        const sortSelect =
            document.getElementById(
                "sortRestaurants"
            );

        if (sortSelect) {

            sortSelect.addEventListener(
                "change",
                applyFilters
            );
        }


        // Clear filters
        const clearButton =
            document.getElementById(
                "clearFilters"
            );

        if (clearButton) {

            clearButton.addEventListener(
                "click",
                clearFilters
            );
        }


        // Cart
        updateCartCount();
    }
);