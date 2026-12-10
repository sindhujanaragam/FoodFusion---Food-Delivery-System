document.addEventListener("DOMContentLoaded", () => {
    const user = getCurrentUser();

    if (!user) {
        window.location.replace("login.html");
        return;
    }

    document.getElementById("profileName").value = user.name || "";
    document.getElementById("profileEmail").value = user.email || "";
    document.getElementById("profilePhone").value = user.phone || "";
    document.getElementById("profileAddress").value = user.address || "";
    document.getElementById("profileCity").value = user.city || "";
    document.getElementById("profilePincode").value = user.pincode || "";
    document.getElementById("profileForm").addEventListener("submit", event => saveProfile(event, user));
    document.getElementById("logoutButton").addEventListener("click", logoutUser);
    updateProfileCartCount();
});

async function saveProfile(event, user) {
    event.preventDefault();

    const message = document.getElementById("profileMessage");
    const button = event.currentTarget.querySelector("button[type='submit']");
    const form = event.currentTarget;
    const updatedFields = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        address: form.elements.address.value.trim(),
        city: form.elements.city.value.trim(),
        pincode: form.elements.pincode.value.trim()
    };

    message.classList.remove("feature-message-error");
    message.textContent = "Saving your profile...";
    button.disabled = true;

    try {
        const updatedUser = await apiPut(`/auth/users/${encodeURIComponent(user.id)}`, updatedFields);
        const safeUser = { ...user, ...updatedUser };
        delete safeUser.password;
        localStorage.setItem("foodfusion_user", JSON.stringify(safeUser));
        message.textContent = "Profile saved.";
    } catch (error) {
        message.classList.add("feature-message-error");
        message.textContent = error.message || "Unable to save your profile.";
    } finally {
        button.disabled = false;
    }
}

function updateProfileCartCount() {
    const element = document.getElementById("cartCount");
    if (!element) return;

    try {
        const cart = JSON.parse(localStorage.getItem("foodfusion_cart") || "[]");
        element.textContent = Array.isArray(cart)
            ? cart.reduce((total, item) => total + Number(item.quantity || 0), 0)
            : 0;
    } catch {
        element.textContent = "0";
    }
}