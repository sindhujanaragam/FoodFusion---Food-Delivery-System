// ==============================
// REGISTER USER
// ==============================

const registerForm =
    document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        void registerUser();
    });
}

async function registerUser() {

    const name =
        document.getElementById("name").value.trim();

    const email =
        document.getElementById("email").value.trim().toLowerCase();

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const phone =
        document.getElementById("phone")?.value.trim() || "";

    const address =
        document.getElementById("address")?.value.trim() || "";

    const city =
        document.getElementById("city")?.value.trim() || "";

    const pincode =
        document.getElementById("pincode")?.value.trim() || "";

    if (!name || !email || !password) {

        alert(
            "Please enter name, email and password."
        );

        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    try {

        const user = await apiPost(
            "/auth/register",
            {
                name: name,
                email: email,
                password: password,
                phone: phone,
                address: address,
                city: city,
                pincode: pincode,
                role: "USER"
            }
        );

        alert(
            "Registration successful!"
        );

        // Automatically store logged-in user
        localStorage.setItem(
            "foodfusion_user",
            JSON.stringify(user)
        );

        window.location.href =
            "restaurants.html";

    } catch (error) {

        alert(
            error.message ||
            "Registration failed."
        );
    }
}


// ==============================
// LOGIN USER
// ==============================

const loginForm =
    document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        void loginUser();
    });
}

async function loginUser() {

    const email =
        document.getElementById("email").value.trim().toLowerCase();

    const password =
        document.getElementById("password").value;

    if (!email || !password) {

        alert(
            "Please enter email and password."
        );

        return;
    }

    try {

        const user = await apiPost(
            "/auth/login",
            {
                email: email,
                password: password
            }
        );

        // Save complete user information
        localStorage.setItem(
            "foodfusion_user",
            JSON.stringify(user)
        );

        alert(
            "Login successful!"
        );

        const role = String(user.role || "").toUpperCase();

        if (role === "ADMIN") {
            localStorage.setItem("foodfusion_admin", JSON.stringify(user));
            window.location.href = "admin-dashboard.html";
        } else if (role === "DELIVERY_PARTNER") {
            window.location.href = "delivery-dashboard.html";
        } else {
            window.location.href = "restaurants.html";
        }

    } catch (error) {

        alert(
            error.message ||
            "Login failed."
        );
    }
}


// ==============================
// GET CURRENT USER
// ==============================

function getCurrentUser() {

    const user =
        localStorage.getItem(
            "foodfusion_user"
        );

    if (!user) {
        return null;
    }

    try {

        return JSON.parse(user);

    } catch (error) {

        console.error(
            "Invalid user data:",
            error
        );

        localStorage.removeItem(
            "foodfusion_user"
        );

        return null;
    }
}


// ==============================
// UPDATE AUTHENTICATED NAVIGATION
// ==============================

function updateNavigation() {

    const isLoggedIn = Boolean(getCurrentUser());
    const loginButton = document.getElementById("loginButton");
    const profileButton = document.getElementById("profileButton");

    if (loginButton) {
        loginButton.classList.toggle("hidden", isLoggedIn);
    }

    if (profileButton) {
        profileButton.classList.toggle("hidden", !isLoggedIn);
    }
}


// ==============================
// LOGOUT
// ==============================

function logoutUser() {

    localStorage.removeItem(
        "foodfusion_user"
    );

    localStorage.removeItem(
        "foodfusion_latest_order"
    );

    window.location.href =
        "index.html";
}


// ==============================
// PROTECT LOGIN-ONLY PAGES
// ==============================

function requireLogin() {

    const user =
        getCurrentUser();

    if (!user) {

        alert(
            "Please login to continue."
        );

        window.location.href =
            "login.html";

        return null;
    }

    return user;
}


// ==============================
// PROTECT ADMIN PAGES
// ==============================

function requireAdmin() {

    const user =
        getCurrentUser();

    if (!user) {

        alert(
            "Please login first."
        );

        window.location.href =
            "admin-login.html";

        return null;
    }

    if (
        user.role?.toUpperCase() !== "ADMIN"
    ) {

        alert(
            "Admin access required."
        );

        window.location.href =
            "restaurants.html";

        return null;
    }

    return user;
}