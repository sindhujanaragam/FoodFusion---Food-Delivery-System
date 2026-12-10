const deliveryLoginForm = document.getElementById("deliveryLoginForm");
const deliveryLoginError = document.getElementById("deliveryLoginError");

if (deliveryLoginForm) {
    deliveryLoginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        await loginDeliveryPartner();
    });
}

async function loginDeliveryPartner() {
    const email = document.getElementById("deliveryEmail").value.trim().toLowerCase();
    const password = document.getElementById("deliveryPassword").value;
    const submitButton = document.getElementById("deliveryLoginSubmit");

    deliveryLoginError.classList.add("hidden");
    deliveryLoginError.textContent = "";

    if (!email || !password) {
        showDeliveryLoginError("Please enter your email and password.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Logging in...";

    try {
        const user = await apiPost("/auth/login", { email, password });
        const role = String(user.role || "").toUpperCase();

        if (role !== "DELIVERY_PARTNER") {
            throw new Error("These credentials are not registered as a delivery partner account.");
        }

        localStorage.setItem("foodfusion_user", JSON.stringify(user));
        window.location.href = "delivery-dashboard.html";
    } catch (error) {
        showDeliveryLoginError(error.message || "Delivery partner login failed.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Login as Delivery Partner";
    }
}

function showDeliveryLoginError(message) {
    deliveryLoginError.textContent = message;
    deliveryLoginError.classList.remove("hidden");
}
