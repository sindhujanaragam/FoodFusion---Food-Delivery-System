let partners = [];
let restaurants = [];

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));

window.addEventListener("DOMContentLoaded", async () => {
    const admin = getAdminUser();
    if (!admin) { location.href = "admin-login.html"; return; }
    document.getElementById("partnerForm").addEventListener("submit", savePartner);
    await loadData();
});

function getAdminUser() {
    try {
        const value = JSON.parse(localStorage.getItem("foodfusion_admin") || "null");
        return value && String(value.role || "").toUpperCase() === "ADMIN" ? value : null;
    } catch { return null; }
}

async function loadData() {
    try {
        [partners, restaurants] = await Promise.all([apiGet("/delivery/partners"), apiGet("/restaurants")]);
        partners = Array.isArray(partners) ? partners : [];
        restaurants = Array.isArray(restaurants) ? restaurants : [];
        renderPartners();
    } catch (e) { document.getElementById("partnerMessage").textContent = e.message || "Unable to load delivery partners."; }
}

function renderPartners() {
    const container = document.getElementById("partnersContainer");
    if (!partners.length) { container.innerHTML = `<div class="loading-message">No delivery partners yet.</div>`; return; }
    container.innerHTML = partners.map(p => {
        const ids = Array.isArray(p.mappedRestaurantIds) ? p.mappedRestaurantIds : [];
        const names = ids.map(id => restaurants.find(r => String(r.id) === String(id))?.name || "Unknown restaurant");
        return `<article class="partner-card"><div class="partner-head"><div><h2>🏍️ ${esc(p.name)}</h2><div class="partner-meta">${esc(p.email)} · ${esc(p.phone || "No phone")}</div><div class="partner-meta">${esc(p.vehicleType || "Vehicle not set")} · ${esc(p.vehicleNumber || "Number not set")}</div></div><span class="partner-status ${p.deliveryAvailable ? "" : "busy"}">${p.deliveryAvailable ? "AVAILABLE" : "BUSY"}</span></div><div class="restaurant-tags">${names.length ? names.map(n => `<span class="restaurant-tag">🍴 ${esc(n)}</span>`).join("") : `<span class="partner-meta">No restaurants mapped</span>`}</div><div class="partner-actions"><button class="map-button" onclick="openPartnerForm('${p.id}')">Manage Restaurants</button><button class="edit-button" onclick="toggleAvailability('${p.id}', ${!p.deliveryAvailable})">Set ${p.deliveryAvailable ? "Busy" : "Available"}</button></div></article>`;
    }).join("");
}

function openPartnerForm(id = "") {
    const partner = partners.find(p => String(p.id) === String(id));
    document.getElementById("partnerModalTitle").textContent = partner ? "Manage Delivery Partner" : "Add Delivery Partner";
    document.getElementById("partnerId").value = partner?.id || "";
    document.getElementById("partnerName").value = partner?.name || "";
    document.getElementById("partnerPhone").value = partner?.phone || "";
    document.getElementById("partnerEmail").value = partner?.email || "";
    document.getElementById("partnerPassword").value = "";
    document.getElementById("partnerPassword").required = !partner;
    document.getElementById("vehicleType").value = partner?.vehicleType || "Bike";
    document.getElementById("vehicleNumber").value = partner?.vehicleNumber || "";
    const selected = new Set(partner?.mappedRestaurantIds || []);
    document.getElementById("restaurantChoices").innerHTML = restaurants.map(r => `<label class="restaurant-choice"><input type="checkbox" value="${esc(r.id)}" ${selected.has(r.id) ? "checked" : ""}> ${esc(r.name)}</label>`).join("");
    document.getElementById("partnerModal").classList.remove("hidden");
}
function closePartnerForm(){document.getElementById("partnerModal").classList.add("hidden");}

async function savePartner(event) {
    event.preventDefault();
    const id = document.getElementById("partnerId").value;
    const restaurantIds = [...document.querySelectorAll("#restaurantChoices input:checked")].map(i => i.value);
    try {
        if (!id) {
            await apiPost("/delivery/partners", {name:document.getElementById("partnerName").value.trim(),phone:document.getElementById("partnerPhone").value.trim(),email:document.getElementById("partnerEmail").value.trim(),password:document.getElementById("partnerPassword").value,vehicleType:document.getElementById("vehicleType").value,vehicleNumber:document.getElementById("vehicleNumber").value.trim(),mappedRestaurantIds:restaurantIds});
        } else {
            await apiPut(`/delivery/partners/${id}/restaurants`, {restaurantIds});
        }
        closePartnerForm(); await loadData();
        document.getElementById("partnerMessage").textContent = "Delivery partner saved successfully.";
    } catch(e) { alert(e.message || "Unable to save delivery partner."); }
}

async function toggleAvailability(id, available) {
    try { await apiPut(`/delivery/partners/${id}/availability`, {available}); await loadData(); } catch(e) { alert(e.message || "Unable to update availability."); }
}
function goDashboard(){location.href="admin-dashboard.html";}
function goOrders(){location.href="admin-orders.html";}
function goRestaurants(){location.href="admin-restaurants.html";}
function adminLogout(){localStorage.removeItem("foodfusion_admin");localStorage.removeItem("foodfusion_user");location.href="admin-login.html";}
