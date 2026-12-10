console.log("Admin food page loaded");


let allFoodItems = [];
let allRestaurants = [];
let editingFoodId = null;


/* =====================================================
   PAGE LOAD
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const admin = getAdminUser();

    if (!admin) {
        window.location.href = "admin-login.html";
        return;
    }

    loadPageData();


    const form =
        document.getElementById("foodForm");

    if (form) {
        form.addEventListener(
            "submit",
            saveFoodItem
        );
    }

});


/* =====================================================
   GET ADMIN USER
===================================================== */

function getAdminUser() {

    const adminData =
        localStorage.getItem("foodfusion_admin");

    if (!adminData) {
        return null;
    }

    try {

        const admin =
            JSON.parse(adminData);

        if (
            !admin ||
            String(admin.role || "").toUpperCase() !== "ADMIN"
        ) {
            return null;
        }

        return admin;

    } catch (error) {

        console.error(
            "Invalid admin data:",
            error
        );

        localStorage.removeItem(
            "foodfusion_admin"
        );

        return null;
    }
}


/* =====================================================
   LOAD PAGE DATA
===================================================== */

async function loadPageData() {

    const loading =
        document.getElementById(
            "foodLoading"
        );

    const errorElement =
        document.getElementById(
            "foodError"
        );


    if (loading) {
        loading.classList.remove("hidden");
    }

    if (errorElement) {
        errorElement.classList.add("hidden");
        errorElement.textContent = "";
    }


    try {

        /*
         * Load restaurants and food items
         * at the same time.
         */

        const results =
            await Promise.all([
                apiGet("/restaurants"),
                apiGet("/food-items")
            ]);


        allRestaurants =
            Array.isArray(results[0])
                ? results[0]
                : [];


        allFoodItems =
            Array.isArray(results[1])
                ? results[1]
                : [];


        populateRestaurantFilters();

        displayFoodItems(
            allFoodItems
        );


    } catch (error) {

        console.error(
            "Food page loading error:",
            error
        );


        if (errorElement) {

            errorElement.textContent =
                error.message ||
                "Unable to load food items.";

            errorElement.classList.remove(
                "hidden"
            );
        }


    } finally {

        if (loading) {
            loading.classList.add("hidden");
        }
    }
}


/* =====================================================
   RESTAURANT DROPDOWNS
===================================================== */

function populateRestaurantFilters() {

    const filter =
        document.getElementById(
            "restaurantFilter"
        );

    const restaurantSelect =
        document.getElementById(
            "foodRestaurant"
        );


    /*
     * Search/filter dropdown.
     */

    if (filter) {

        filter.innerHTML = `
            <option value="">
                All Restaurants
            </option>
        `;


        allRestaurants.forEach(
            function (restaurant) {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    restaurant.id;

                option.textContent =
                    restaurant.name;

                filter.appendChild(
                    option
                );
            }
        );
    }


    /*
     * Add/edit form dropdown.
     */

    if (restaurantSelect) {

        restaurantSelect.innerHTML = `
            <option value="">
                Select Restaurant
            </option>
        `;


        allRestaurants.forEach(
            function (restaurant) {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    restaurant.id;

                option.textContent =
                    restaurant.name;

                restaurantSelect.appendChild(
                    option
                );
            }
        );
    }
}


/* =====================================================
   DISPLAY FOOD ITEMS
===================================================== */

function displayFoodItems(foodItems) {

    const container =
        document.getElementById(
            "foodContainer"
        );


    if (!container) {
        return;
    }


    if (
        !foodItems ||
        foodItems.length === 0
    ) {

        container.innerHTML = `
            <div class="loading-message">
                No food items found.
            </div>
        `;

        return;
    }


    container.innerHTML =
        foodItems.map(
            function (food) {

                const id =
                    food.id || "";


                const name =
                    food.name ||
                    "Unnamed Food";


                const description =
                    food.description ||
                    "No description available.";


                const price =
                    Number(
                        food.price || 0
                    ).toFixed(0);


                const category =
                    food.category ||
                    "Uncategorized";


                const foodType =
                    food.foodType ||
                    "N/A";


                const image =
                    food.image ||
                    "https://via.placeholder.com/400x250?text=FoodFusion";


                const available =
                    food.available === true;


                const restaurant =
                    findRestaurantName(
                        food.restaurantId
                    );


                return `
                    <div class="food-card">

                        <div class="food-image-wrapper">

                            <img
                                src="${escapeHtml(image)}"
                                alt="${escapeHtml(name)}"
                                class="food-image"
                                onerror="this.src='https://via.placeholder.com/400x250?text=FoodFusion'"
                            >

                            <span class="food-status ${
                                available
                                    ? "status-available"
                                    : "status-unavailable"
                            }">
                                ${
                                    available
                                        ? "Available"
                                        : "Unavailable"
                                }
                            </span>

                        </div>


                        <div class="food-card-content">

                            <h3>
                                ${escapeHtml(name)}
                            </h3>


                            <p class="food-description">
                                ${escapeHtml(description)}
                            </p>


                            <div class="food-info">

                                <span>
                                    ₹${price}
                                </span>

                                <span>
                                    ${escapeHtml(foodType)}
                                </span>

                            </div>


                            <div class="food-info">

                                <span>
                                    ${escapeHtml(category)}
                                </span>

                                <span>
                                    ${escapeHtml(restaurant)}
                                </span>

                            </div>


                            <div class="food-actions">

                                <button
                                    class="edit-button"
                                    onclick="editFoodItem('${escapeHtml(id)}')"
                                >
                                    Edit
                                </button>


                                <button
                                    class="delete-button"
                                    onclick="deleteFoodItem('${escapeHtml(id)}')"
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    </div>
                `;

            }
        ).join("");
}


/* =====================================================
   FIND RESTAURANT NAME
===================================================== */

function findRestaurantName(
    restaurantId
) {

    const restaurant =
        allRestaurants.find(
            function (item) {

                return String(item.id) ===
                    String(restaurantId);

            }
        );


    if (restaurant) {
        return restaurant.name;
    }


    return "Restaurant unavailable";
}


/* =====================================================
   SEARCH + FILTER
===================================================== */

function filterFoodItems() {

    const searchInput =
        document.getElementById(
            "foodSearch"
        );

    const restaurantFilter =
        document.getElementById(
            "restaurantFilter"
        );


    const searchText =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const restaurantId =
        restaurantFilter
            ? restaurantFilter.value
            : "";


    const filtered =
        allFoodItems.filter(
            function (food) {

                const name =
                    String(
                        food.name || ""
                    ).toLowerCase();


                const description =
                    String(
                        food.description || ""
                    ).toLowerCase();


                const category =
                    String(
                        food.category || ""
                    ).toLowerCase();


                const matchesSearch =
                    !searchText ||
                    name.includes(searchText) ||
                    description.includes(searchText) ||
                    category.includes(searchText);


                const matchesRestaurant =
                    !restaurantId ||
                    String(food.restaurantId) ===
                    String(restaurantId);


                return (
                    matchesSearch &&
                    matchesRestaurant
                );
            }
        );


    displayFoodItems(filtered);
}


/* =====================================================
   OPEN ADD FOOD
===================================================== */

function openAddFood() {

    editingFoodId = null;


    const modal =
        document.getElementById(
            "foodModal"
        );


    const title =
        document.getElementById(
            "modalTitle"
        );


    const form =
        document.getElementById(
            "foodForm"
        );


    const errorElement =
        document.getElementById(
            "formError"
        );


    if (title) {

        title.textContent =
            "Add Food Item";
    }


    if (form) {
        form.reset();
    }


    /*
     * Restore default values.
     */

    document.getElementById(
        "foodType"
    ).value = "VEG";


    document.getElementById(
        "foodAvailable"
    ).checked = true;


    document.getElementById(
        "foodId"
    ).value = "";


    if (errorElement) {
        errorElement.textContent = "";
    }


    if (modal) {
        modal.classList.remove("hidden");
    }
}


/* =====================================================
   EDIT FOOD
===================================================== */

function editFoodItem(id) {

    const food =
        allFoodItems.find(
            function (item) {

                return String(item.id) ===
                    String(id);

            }
        );


    if (!food) {

        alert(
            "Food item could not be found."
        );

        return;
    }


    editingFoodId =
        food.id;


    document.getElementById(
        "foodId"
    ).value =
        food.id || "";


    document.getElementById(
        "foodName"
    ).value =
        food.name || "";


    document.getElementById(
        "foodDescription"
    ).value =
        food.description || "";


    document.getElementById(
        "foodPrice"
    ).value =
        food.price ?? "";


    document.getElementById(
        "foodCategory"
    ).value =
        food.category || "";


    document.getElementById(
        "foodType"
    ).value =
        food.foodType || "VEG";


    document.getElementById(
        "foodRestaurant"
    ).value =
        food.restaurantId || "";


    document.getElementById(
        "foodImage"
    ).value =
        food.image || "";


    document.getElementById(
        "foodAvailable"
    ).checked =
        food.available === true;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Edit Food Item";


    document.getElementById(
        "formError"
    ).textContent = "";


    document.getElementById(
        "foodModal"
    ).classList.remove(
        "hidden"
    );
}


/* =====================================================
   SAVE FOOD ITEM
===================================================== */

async function saveFoodItem(event) {

    event.preventDefault();


    const formError =
        document.getElementById(
            "formError"
        );


    const saveButton =
        document.getElementById(
            "saveFoodButton"
        );


    const name =
        document.getElementById(
            "foodName"
        ).value.trim();


    const description =
        document.getElementById(
            "foodDescription"
        ).value.trim();


    const price =
        Number(
            document.getElementById(
                "foodPrice"
            ).value
        );


    const category =
        document.getElementById(
            "foodCategory"
        ).value.trim();


    const foodType =
        document.getElementById(
            "foodType"
        ).value;


    const restaurantId =
        document.getElementById(
            "foodRestaurant"
        ).value;


    const image =
        document.getElementById(
            "foodImage"
        ).value.trim();


    const available =
        document.getElementById(
            "foodAvailable"
        ).checked;


    if (formError) {
        formError.textContent = "";
    }


    /* =================================================
       VALIDATION
    ================================================= */

    if (!name) {

        showFormError(
            "Please enter food name."
        );

        return;
    }


    if (!description) {

        showFormError(
            "Please enter food description."
        );

        return;
    }


    if (
        isNaN(price) ||
        price < 0
    ) {

        showFormError(
            "Please enter a valid food price."
        );

        return;
    }


    if (!category) {

        showFormError(
            "Please enter food category."
        );

        return;
    }


    if (!foodType) {

        showFormError(
            "Please select food type."
        );

        return;
    }


    if (!restaurantId) {

        showFormError(
            "Please select a restaurant."
        );

        return;
    }


    const foodData = {

        name: name,

        description: description,

        price: price,

        category: category,

        foodType: foodType,

        image: image,

        available: available,

        restaurantId: restaurantId
    };


    try {

        if (saveButton) {

            saveButton.disabled = true;

            saveButton.textContent =
                editingFoodId
                    ? "Updating..."
                    : "Saving...";
        }


        /* =================================================
           UPDATE
        ================================================= */

        if (editingFoodId) {

            await apiPut(
                `/food-items/${editingFoodId}`,
                foodData
            );


            alert(
                "Food item updated successfully!"
            );

        }


        /* =================================================
           ADD
        ================================================= */

        else {

            await apiPost(
                "/food-items",
                foodData
            );


            alert(
                "Food item added successfully!"
            );
        }


        closeFoodModal();


        await loadPageData();


    } catch (error) {

        console.error(
            "Save food item error:",
            error
        );


        showFormError(
            error.message ||
            "Unable to save food item."
        );


    } finally {

        if (saveButton) {

            saveButton.disabled = false;

            saveButton.textContent =
                "Save Food Item";
        }
    }
}


/* =====================================================
   DELETE FOOD ITEM
===================================================== */

async function deleteFoodItem(id) {

    const food =
        allFoodItems.find(
            function (item) {

                return String(item.id) ===
                    String(id);

            }
        );


    if (!food) {
        return;
    }


    const confirmed =
        confirm(
            `Are you sure you want to delete "${food.name}"?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiDelete(
            `/food-items/${id}`
        );


        alert(
            "Food item deleted successfully!"
        );


        await loadPageData();


    } catch (error) {

        console.error(
            "Delete food item error:",
            error
        );


        alert(
            error.message ||
            "Unable to delete food item."
        );
    }
}


/* =====================================================
   CLOSE MODAL
===================================================== */

function closeFoodModal() {

    const modal =
        document.getElementById(
            "foodModal"
        );


    if (modal) {

        modal.classList.add(
            "hidden"
        );
    }


    editingFoodId = null;


    const formError =
        document.getElementById(
            "formError"
        );


    if (formError) {
        formError.textContent = "";
    }
}


/* =====================================================
   NAVIGATION
===================================================== */

function goDashboard() {

    window.location.href =
        "admin-dashboard.html";
}


function goRestaurants() {

    window.location.href =
        "admin-restaurants.html";
}


/* =====================================================
   ADMIN LOGOUT
===================================================== */

function adminLogout() {

    const confirmed =
        confirm(
            "Are you sure you want to logout?"
        );


    if (!confirmed) {
        return;
    }


    localStorage.removeItem(
        "foodfusion_admin"
    );

    localStorage.removeItem(
        "foodfusion_user"
    );

    localStorage.removeItem(
        "foodfusion_latest_order"
    );


    window.location.href =
        "admin-login.html";
}


/* =====================================================
   FORM ERROR
===================================================== */

function showFormError(message) {

    const formError =
        document.getElementById(
            "formError"
        );


    if (formError) {

        formError.textContent =
            message;
    }
}


/* =====================================================
   HTML ESCAPE
===================================================== */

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