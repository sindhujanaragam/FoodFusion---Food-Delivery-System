console.log("Admin restaurants page loaded");


let allRestaurants = [];
let editingRestaurantId = null;


/* =====================================================
   PAGE LOAD
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /*
     * Check admin login.
     */
    const admin = getAdminUser();

    if (!admin) {
        window.location.href = "admin-login.html";
        return;
    }


    /*
     * Load restaurants.
     */
    loadRestaurants();


    /*
     * Handle restaurant form submission.
     */
    const form =
        document.getElementById("restaurantForm");

    if (form) {
        form.addEventListener(
            "submit",
            saveRestaurant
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
   LOAD RESTAURANTS
===================================================== */

async function loadRestaurants() {

    const loading =
        document.getElementById(
            "restaurantLoading"
        );

    const errorElement =
        document.getElementById(
            "restaurantError"
        );

    const container =
        document.getElementById(
            "restaurantContainer"
        );


    if (loading) {
        loading.classList.remove("hidden");
    }

    if (errorElement) {
        errorElement.classList.add("hidden");
        errorElement.textContent = "";
    }


    try {

        const response =
            await apiGet("/restaurants");


        allRestaurants =
            Array.isArray(response)
                ? response
                : [];


        displayRestaurants(
            allRestaurants
        );


    } catch (error) {

        console.error(
            "Restaurant loading error:",
            error
        );


        if (errorElement) {

            errorElement.textContent =
                error.message ||
                "Unable to load restaurants.";

            errorElement.classList.remove(
                "hidden"
            );
        }


        if (container) {

            container.innerHTML = "";
        }

    } finally {

        if (loading) {
            loading.classList.add("hidden");
        }
    }
}


/* =====================================================
   DISPLAY RESTAURANTS
===================================================== */

function displayRestaurants(restaurants) {

    const container =
        document.getElementById(
            "restaurantContainer"
        );


    if (!container) {
        return;
    }


    if (
        !restaurants ||
        restaurants.length === 0
    ) {

        container.innerHTML = `
            <div class="loading-message">
                No restaurants found.
            </div>
        `;

        return;
    }


    container.innerHTML =
        restaurants.map(function (restaurant) {

            const id =
                restaurant.id || "";


            const name =
                restaurant.name ||
                "Unnamed Restaurant";


            const description =
                restaurant.description ||
                "No description available.";


            const cuisine =
                restaurant.cuisine ||
                "Not specified";


            const rating =
                Number(
                    restaurant.rating || 0
                ).toFixed(1);


            const deliveryTime =
                restaurant.deliveryTime ||
                "Not specified";


            const deliveryFee =
                Number(
                    restaurant.deliveryFee || 0
                ).toFixed(0);


            const image =
                restaurant.image ||
                "https://via.placeholder.com/400x250?text=FoodFusion";


            const isOpen =
                restaurant.open === true;


            return `
                <div class="restaurant-card">

                    <div class="restaurant-image-wrapper">

                        <img
                            src="${escapeHtml(image)}"
                            alt="${escapeHtml(name)}"
                            class="restaurant-image"
                            onerror="this.src='https://via.placeholder.com/400x250?text=FoodFusion'"
                        >

                        <span class="restaurant-status ${
                            isOpen
                                ? "status-open"
                                : "status-closed"
                        }">
                            ${
                                isOpen
                                    ? "Open"
                                    : "Closed"
                            }
                        </span>

                    </div>


                    <div class="restaurant-card-content">

                        <h3>
                            ${escapeHtml(name)}
                        </h3>


                        <p class="restaurant-description">
                            ${escapeHtml(description)}
                        </p>


                        <div class="restaurant-info">

                            <span>
                                🍴 ${escapeHtml(cuisine)}
                            </span>

                            <span>
                                ⭐ ${rating}
                            </span>

                        </div>


                        <div class="restaurant-info">

                            <span>
                                🕐 ${escapeHtml(deliveryTime)}
                            </span>

                            <span>
                                ₹${deliveryFee} delivery
                            </span>

                        </div>


                        <div class="restaurant-actions">

                            <button
                                class="edit-button"
                                onclick="editRestaurant('${escapeHtml(id)}')"
                            >
                                Edit
                            </button>


                            <button
                                class="delete-button"
                                onclick="deleteRestaurant('${escapeHtml(id)}')"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                </div>
            `;

        }).join("");
}


/* =====================================================
   SEARCH / FILTER
===================================================== */

function filterRestaurants() {

    const searchInput =
        document.getElementById(
            "restaurantSearch"
        );


    const searchText =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    if (!searchText) {

        displayRestaurants(
            allRestaurants
        );

        return;
    }


    const filtered =
        allRestaurants.filter(
            function (restaurant) {

                const name =
                    String(
                        restaurant.name || ""
                    ).toLowerCase();


                const cuisine =
                    String(
                        restaurant.cuisine || ""
                    ).toLowerCase();


                const description =
                    String(
                        restaurant.description || ""
                    ).toLowerCase();


                return (
                    name.includes(searchText) ||
                    cuisine.includes(searchText) ||
                    description.includes(searchText)
                );
            }
        );


    displayRestaurants(filtered);
}


/* =====================================================
   OPEN ADD RESTAURANT
===================================================== */

function openAddRestaurant() {

    editingRestaurantId = null;


    const modal =
        document.getElementById(
            "restaurantModal"
        );


    const title =
        document.getElementById(
            "modalTitle"
        );


    const form =
        document.getElementById(
            "restaurantForm"
        );


    const formError =
        document.getElementById(
            "formError"
        );


    if (title) {
        title.textContent =
            "Add Restaurant";
    }


    if (form) {
        form.reset();
    }


    /*
     * Restore default values after reset.
     */

    document.getElementById(
        "restaurantRating"
    ).value = "4.0";


    document.getElementById(
        "restaurantFee"
    ).value = "40";


    document.getElementById(
        "restaurantOpen"
    ).checked = true;

    document.getElementById("restaurantLatitude").value = "";
    document.getElementById("restaurantLongitude").value = "";


    document.getElementById(
        "restaurantId"
    ).value = "";


    if (formError) {
        formError.textContent = "";
    }


    if (modal) {
        modal.classList.remove("hidden");
    }
}


/* =====================================================
   EDIT RESTAURANT
===================================================== */

function editRestaurant(id) {

    const restaurant =
        allRestaurants.find(
            function (item) {
                return String(item.id) === String(id);
            }
        );


    if (!restaurant) {

        alert(
            "Restaurant details could not be found."
        );

        return;
    }


    editingRestaurantId =
        restaurant.id;


    document.getElementById(
        "restaurantId"
    ).value =
        restaurant.id || "";


    document.getElementById(
        "restaurantName"
    ).value =
        restaurant.name || "";


    document.getElementById(
        "restaurantDescription"
    ).value =
        restaurant.description || "";


    document.getElementById(
        "restaurantCuisine"
    ).value =
        restaurant.cuisine || "";


    document.getElementById(
        "restaurantRating"
    ).value =
        restaurant.rating ?? 4.0;


    document.getElementById(
        "restaurantDelivery"
    ).value =
        restaurant.deliveryTime || "";


    document.getElementById(
        "restaurantFee"
    ).value =
        restaurant.deliveryFee ?? 40;


    document.getElementById(
        "restaurantImage"
    ).value =
        restaurant.image || "";

    document.getElementById("restaurantLatitude").value =
        restaurant.latitude ?? "";

    document.getElementById("restaurantLongitude").value =
        restaurant.longitude ?? "";


    document.getElementById(
        "restaurantOpen"
    ).checked =
        restaurant.open === true;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Edit Restaurant";


    document.getElementById(
        "formError"
    ).textContent = "";


    document.getElementById(
        "restaurantModal"
    ).classList.remove("hidden");
}


/* =====================================================
   SAVE RESTAURANT
===================================================== */

async function saveRestaurant(event) {

    event.preventDefault();


    const formError =
        document.getElementById(
            "formError"
        );


    const saveButton =
        document.getElementById(
            "saveRestaurantButton"
        );


    const name =
        document.getElementById(
            "restaurantName"
        ).value.trim();


    const description =
        document.getElementById(
            "restaurantDescription"
        ).value.trim();


    const cuisine =
        document.getElementById(
            "restaurantCuisine"
        ).value.trim();


    const rating =
        Number(
            document.getElementById(
                "restaurantRating"
            ).value
        );


    const deliveryTime =
        document.getElementById(
            "restaurantDelivery"
        ).value.trim();


    const deliveryFee =
        Number(
            document.getElementById(
                "restaurantFee"
            ).value
        );


    const image =
        document.getElementById(
            "restaurantImage"
        ).value.trim();

    const latitudeValue = document.getElementById("restaurantLatitude").value.trim();
    const longitudeValue = document.getElementById("restaurantLongitude").value.trim();
    const latitude = latitudeValue === "" ? null : Number(latitudeValue);
    const longitude = longitudeValue === "" ? null : Number(longitudeValue);

    if (latitude !== null && (Number.isNaN(latitude) || latitude < -90 || latitude > 90)) {
        showFormError("Latitude must be between -90 and 90.");
        return;
    }

    if (longitude !== null && (Number.isNaN(longitude) || longitude < -180 || longitude > 180)) {
        showFormError("Longitude must be between -180 and 180.");
        return;
    }


    const open =
        document.getElementById(
            "restaurantOpen"
        ).checked;


    if (formError) {
        formError.textContent = "";
    }


    /* =================================================
       VALIDATION
    ================================================= */

    if (!name) {

        showFormError(
            "Please enter restaurant name."
        );

        return;
    }


    if (!description) {

        showFormError(
            "Please enter restaurant description."
        );

        return;
    }


    if (!cuisine) {

        showFormError(
            "Please enter cuisine."
        );

        return;
    }


    if (
        isNaN(rating) ||
        rating < 0 ||
        rating > 5
    ) {

        showFormError(
            "Rating must be between 0 and 5."
        );

        return;
    }


    if (!deliveryTime) {

        showFormError(
            "Please enter delivery time."
        );

        return;
    }


    if (
        isNaN(deliveryFee) ||
        deliveryFee < 0
    ) {

        showFormError(
            "Delivery fee cannot be negative."
        );

        return;
    }


    const restaurantData = {

        name: name,

        description: description,

        cuisine: cuisine,

        rating: rating,

        deliveryTime: deliveryTime,

        deliveryFee: deliveryFee,

        image: image,

        open: open,

        latitude: latitude,

        longitude: longitude
    };


    try {

        if (saveButton) {

            saveButton.disabled = true;

            saveButton.textContent =
                editingRestaurantId
                    ? "Updating..."
                    : "Saving...";
        }


        /* =================================================
           UPDATE
        ================================================= */

        if (editingRestaurantId) {

            await apiPut(
                `/restaurants/${editingRestaurantId}`,
                restaurantData
            );


            alert(
                "Restaurant updated successfully!"
            );


        }

        /* =================================================
           ADD
        ================================================= */

        else {

            await apiPost(
                "/restaurants",
                restaurantData
            );


            alert(
                "Restaurant added successfully!"
            );
        }


        closeRestaurantModal();


        await loadRestaurants();


    } catch (error) {

        console.error(
            "Save restaurant error:",
            error
        );


        showFormError(
            error.message ||
            "Unable to save restaurant."
        );


    } finally {

        if (saveButton) {

            saveButton.disabled = false;

            saveButton.textContent =
                "Save Restaurant";
        }
    }
}


/* =====================================================
   DELETE RESTAURANT
===================================================== */

async function deleteRestaurant(id) {

    const restaurant =
        allRestaurants.find(
            function (item) {
                return String(item.id) === String(id);
            }
        );


    if (!restaurant) {
        return;
    }


    const confirmed =
        confirm(
            `Are you sure you want to delete "${restaurant.name}"?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiDelete(
            `/restaurants/${id}`
        );


        alert(
            "Restaurant deleted successfully!"
        );


        await loadRestaurants();


    } catch (error) {

        console.error(
            "Delete restaurant error:",
            error
        );


        alert(
            error.message ||
            "Unable to delete restaurant."
        );
    }
}


/* =====================================================
   CLOSE MODAL
===================================================== */

function closeRestaurantModal() {

    const modal =
        document.getElementById(
            "restaurantModal"
        );


    if (modal) {

        modal.classList.add(
            "hidden"
        );
    }


    editingRestaurantId = null;


    const formError =
        document.getElementById(
            "formError"
        );


    if (formError) {
        formError.textContent = "";
    }
}


/* =====================================================
   DASHBOARD
===================================================== */

function goDashboard() {

    window.location.href =
        "admin-dashboard.html";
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