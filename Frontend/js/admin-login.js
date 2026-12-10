console.log("Admin login page loaded");


document.addEventListener("DOMContentLoaded", function () {

    const form =
        document.getElementById("adminLoginForm");

    if (!form) {

        console.error(
            "Admin login form not found."
        );

        return;
    }

    form.addEventListener(
        "submit",
        adminLogin
    );

});


async function adminLogin(event) {

    event.preventDefault();


    const emailElement =
        document.getElementById("adminEmail");

    const passwordElement =
        document.getElementById("adminPassword");

    const errorElement =
        document.getElementById(
            "adminLoginError"
        );

    const button =
        document.getElementById(
            "adminLoginButton"
        );


    if (
        !emailElement ||
        !passwordElement ||
        !errorElement ||
        !button
    ) {

        console.error(
            "One or more admin login elements are missing."
        );

        return;
    }


    const email =
        emailElement.value.trim();

    const password =
        passwordElement.value;


    errorElement.textContent = "";


    /* ===============================
       VALIDATION
    =============================== */

    if (!email || !password) {

        errorElement.textContent =
            "Please enter email and password.";

        return;
    }


    button.disabled = true;

    button.textContent =
        "Logging in...";


    try {

        console.log(
            "Trying admin login..."
        );


        /* ===============================
           LOGIN API
        =============================== */

        const response =
            await apiPost(
                "/auth/login",
                {
                    email: email,
                    password: password
                }
            );


        console.log(
            "Login response:",
            response
        );


        if (!response) {

            throw new Error(
                "Invalid login response."
            );
        }


        /* ===============================
           ADMIN CHECK
        =============================== */

        const role =
            String(
                response.role || ""
            ).toUpperCase();


        if (role !== "ADMIN") {

            throw new Error(
                "This account does not have administrator access."
            );
        }


        /* ===============================
           SAVE ADMIN
        =============================== */

        localStorage.setItem(
            "foodfusion_admin",
            JSON.stringify(response)
        );


        /*
         * Save the same account as the normal
         * FoodFusion user as well.
         */

        localStorage.setItem(
            "foodfusion_user",
            JSON.stringify(response)
        );


        console.log(
            "Admin login successful."
        );


        /* ===============================
           REDIRECT
        =============================== */

        window.location.href =
            "admin-dashboard.html";


    } catch (error) {

        console.error(
            "Admin login error:",
            error
        );


        errorElement.textContent =
            error.message ||
            "Invalid admin email or password.";


        button.disabled = false;

        button.textContent =
            "Login to Admin Panel";
    }

}