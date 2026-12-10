console.log("Admin dashboard loaded");


document.addEventListener("DOMContentLoaded", function () {

    /*
     * Check whether an admin is logged in.
     */
    const admin = getAdminUser();

    if (!admin) {
        window.location.href = "admin-login.html";
        return;
    }


    /*
     * Display admin name.
     */
    const adminName =
        document.getElementById("adminName");

    if (adminName) {
        adminName.textContent =
            admin.name || "Admin";
    }


    /*
     * Load dashboard data.
     */
    loadDashboard();


    /*
     * Check backend.
     */
    checkBackendStatus();

    // Keep admin delivery notifications live without requiring a manual refresh.
    loadDeliveryNotifications();
    window.setInterval(loadDeliveryNotifications, 10000);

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
   LOAD DASHBOARD
===================================================== */

async function loadDashboard() {

    try {

        /*
         * Load all dashboard information.
         */

        await Promise.all([
            loadUserCount(),
            loadRestaurants(),
            loadFoodItems(),
            loadOrders(),
            loadDeliveryNotifications()
        ]);

    } catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );
    }
}


/* =====================================================
   TOTAL USERS
===================================================== */

async function loadUserCount() {

    const element =
        document.getElementById("totalUsers");

    try {

        const count =
            await apiGet(
                "/auth/users/count"
            );

        element.textContent =
            count?.count ?? count ?? 0;

    } catch (error) {

        console.error(
            "User count error:",
            error
        );

        element.textContent = "0";
    }
}


/* =====================================================
   RESTAURANTS
===================================================== */

async function loadRestaurants() {

    const element =
        document.getElementById(
            "totalRestaurants"
        );

    try {

        const restaurants =
            await apiGet(
                "/restaurants"
            );

        const list =
            Array.isArray(restaurants)
                ? restaurants
                : [];

        element.textContent =
            list.length;

    } catch (error) {

        console.error(
            "Restaurant loading error:",
            error
        );

        element.textContent = "0";
    }
}


/* =====================================================
   FOOD ITEMS
===================================================== */

async function loadFoodItems() {

    const element =
        document.getElementById(
            "totalFoodItems"
        );

    try {

        const foodItems =
            await apiGet(
                "/food-items"
            );

        const list =
            Array.isArray(foodItems)
                ? foodItems
                : [];

        element.textContent =
            list.length;

    } catch (error) {

        console.error(
            "Food item loading error:",
            error
        );

        element.textContent = "0";
    }
}


/* =====================================================
   ORDERS
===================================================== */

async function loadOrders() {

    const element =
        document.getElementById(
            "totalOrders"
        );

    const recentOrders =
        document.getElementById(
            "recentOrders"
        );

    try {

        const orders =
            await apiGet(
                "/orders"
            );

        const list =
            Array.isArray(orders)
                ? orders
                : [];

        /*
         * Total order count.
         */

        element.textContent =
            list.length;


        /*
         * Display recent orders.
         */

        displayRecentOrders(list);

    } catch (error) {

        console.error(
            "Order loading error:",
            error
        );

        element.textContent = "0";

        if (recentOrders) {

            recentOrders.innerHTML = `
                <div class="dashboard-loading">
                    Unable to load recent orders.
                </div>
            `;
        }
    }
}


/* =====================================================
   RECENT ORDERS
===================================================== */

function displayRecentOrders(orders) {

    const container =
        document.getElementById(
            "recentOrders"
        );

    if (!container) {
        return;
    }


    if (!orders || orders.length === 0) {

        container.innerHTML = `
            <div class="dashboard-loading">
                No orders found.
            </div>
        `;

        return;
    }


    /*
     * Sort newest first.
     */

    const sortedOrders =
        [...orders].sort(function (a, b) {

            const dateA =
                new Date(a.orderDate || 0);

            const dateB =
                new Date(b.orderDate || 0);

            return dateB - dateA;
        });


    /*
     * Show only latest 5 orders.
     */

    const recentOrders =
        sortedOrders.slice(0, 5);


    container.innerHTML =
        recentOrders.map(function (order) {

            const orderId =
                order.orderId ||
                order.id ||
                "N/A";

            const customerName =
                order.customerName ||
                "Customer";

            const total =
                Number(order.total || 0)
                    .toFixed(2);

            const status =
                formatOrderStatus(
                    order.status
                );

            const date =
                formatOrderDate(
                    order.orderDate
                );


            return `
                <div class="recent-order">

                    <div class="recent-order-info">

                        <strong>
                            #${escapeHtml(orderId)}
                        </strong>

                        <span>
                            ${escapeHtml(customerName)}
                        </span>

                        <small>
                            ${escapeHtml(date)}
                        </small>

                    </div>


                    <div class="recent-order-right">

                        <strong>
                            ₹${total}
                        </strong>

                        <span class="order-status">
                            ${escapeHtml(status)}
                        </span>

                    </div>

                </div>
            `;

        }).join("");
}


/* =====================================================
   ORDER STATUS
===================================================== */

function formatOrderStatus(status) {

    if (!status) {
        return "Unknown";
    }

    return String(status)
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, function (letter) {
            return letter.toUpperCase();
        });
}


/* =====================================================
   ORDER DATE
===================================================== */

function formatOrderDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    const date =
        new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}


/* =====================================================
   QUICK ACTIONS
===================================================== */

function openSection(section) {

    switch (section) {

        case "restaurants":

            window.location.href =
                "admin-restaurants.html";

            break;


        case "food":

            window.location.href =
                "admin-food.html";

            break;


 case "orders":
    window.location.href = "admin-orders.html";
    break;

        case "delivery":
            window.location.href = "admin-delivery-partners.html";
            break;

        default:

            console.warn(
                "Unknown dashboard section:",
                section
            );
    }
}


async function loadDeliveryNotifications() {
    const container = document.getElementById("deliveryNotifications");
    const message = document.getElementById("deliveryNotificationMessage");
    if (!container) return;

    try {
        const [notifications, unread] = await Promise.all([
            apiGet("/notifications/admin"),
            apiGet("/notifications/admin/unread-count")
        ]);
        const list = Array.isArray(notifications) ? notifications.slice(0, 5) : [];
        const badge = document.getElementById("notificationBadge");
        const unreadCount = Number(unread?.count || 0);
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount ? "inline-flex" : "none";
        }
        if (message) message.textContent = list.length ? `${list.length} recent notification${list.length === 1 ? "" : "s"} · ${unreadCount} unread.` : "No delivery notifications yet.";
        container.innerHTML = list.map(n => `
            <div class="recent-order-item ${n.read ? "notification-read" : "notification-unread"}">
                <div>
                    <strong>${escapeHtml(n.title || "Delivery update")}</strong>
                    <p>${escapeHtml(n.message || "")}</p>
                    ${n.orderId ? `<small>Order: ${escapeHtml(n.orderId)}</small>` : ""}
                </div>
                <small>${formatDate(n.createdAt)}</small>
            </div>
        `).join("");
    } catch (error) {
        console.error("Admin notifications could not be loaded:", error);
        if (message) message.textContent = `Unable to load notifications: ${error.message || "API error"}`;
        container.innerHTML = "";
    }
}

/* =====================================================
   ADMIN LOGOUT
===================================================== */

function adminLogout() {

    const confirmLogout =
        confirm(
            "Are you sure you want to logout?"
        );

    if (!confirmLogout) {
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
   BACKEND STATUS
===================================================== */

async function checkBackendStatus() {

    const backendStatus =
        document.getElementById(
            "backendStatus"
        );

    const databaseStatus =
        document.getElementById(
            "databaseStatus"
        );

    const [healthResult, databaseResult] = await Promise.allSettled([
        fetch(https://foodfusion-food-delivery-system.onrender.com + "/actuator/health"),
        apiGet("/restaurants")
    ]);

    const backendOnline = healthResult.status === "fulfilled" ||
        databaseResult.status === "fulfilled";
    const databaseAvailable = databaseResult.status === "fulfilled" &&
        Array.isArray(databaseResult.value);

    if (backendStatus) {
        backendStatus.textContent = backendOnline ? "Online" : "Offline";
        backendStatus.className = backendOnline ? "status-online" : "status-offline";
    }

    if (databaseStatus) {
        databaseStatus.textContent = databaseAvailable ? "Available" : "Unavailable";
        databaseStatus.className = databaseAvailable ? "status-online" : "status-offline";
    }
}


/* =====================================================
   HTML ESCAPE
===================================================== */

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
