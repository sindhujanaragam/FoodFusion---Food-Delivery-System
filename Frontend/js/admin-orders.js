console.log("Admin orders page loaded");


let allAdminOrders = [];
let deliveryPartners = [];
let currentOrder = null;
let currentFilter = "ALL";


/* =====================================================
   PAGE LOAD
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const admin = getAdminUser();

    if (!admin) {
        window.location.href = "admin-login.html";
        return;
    }

    loadAdminOrders();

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
   LOAD ORDERS
===================================================== */

async function loadAdminOrders() {

    const loading =
        document.getElementById(
            "ordersLoading"
        );

    const errorElement =
        document.getElementById(
            "ordersError"
        );


    if (loading) {
        loading.classList.remove("hidden");
    }


    if (errorElement) {

        errorElement.classList.add(
            "hidden"
        );

        errorElement.textContent = "";
    }


    try {

        const response =
            await apiGet("/orders");


        allAdminOrders =
            Array.isArray(response)
                ? response
                : [];
        try {
            const partnerResponse = await apiGet("/delivery/partners");
            deliveryPartners = Array.isArray(partnerResponse) ? partnerResponse : [];
        } catch (partnerError) {
            console.warn("Unable to load delivery partners for admin assignment", partnerError);
            deliveryPartners = [];
        }

        displayAdminOrders();


    } catch (error) {

        console.error(
            "Admin order loading error:",
            error
        );


        if (errorElement) {

            errorElement.textContent =
                error.message ||
                "Unable to load orders.";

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
   FILTER ORDERS
===================================================== */

function filterAdminOrders(
    status,
    button
) {

    currentFilter = status;


    document
        .querySelectorAll(".filter-button")
        .forEach(function (item) {

            item.classList.remove(
                "active"
            );

        });


    if (button) {

        button.classList.add(
            "active"
        );
    }


    displayAdminOrders();
}


/* =====================================================
   DISPLAY ORDERS
===================================================== */

function displayAdminOrders() {

    const container =
        document.getElementById(
            "adminOrdersContainer"
        );


    if (!container) {
        return;
    }


    let orders =
        [...allAdminOrders];


    if (currentFilter !== "ALL") {

        orders =
            orders.filter(
                function (order) {

                    return String(
                        order.status || ""
                    ).toUpperCase() ===
                    currentFilter;

                }
            );
    }


    /*
     * Newest orders first.
     */

    orders.sort(
        function (a, b) {

            return new Date(
                b.orderDate || 0
            ) -
            new Date(
                a.orderDate || 0
            );

        }
    );


    if (orders.length === 0) {

        container.innerHTML = `
            <div class="loading-message">
                No orders found.
            </div>
        `;

        return;
    }


    container.innerHTML =
        orders.map(
            function (order) {

                return createOrderCard(
                    order
                );

            }
        ).join("");
}


/* =====================================================
   CREATE ORDER CARD
===================================================== */

function createOrderCard(order) {

    const orderId =
        order.orderId ||
        order.id ||
        "N/A";


    const customerName =
        order.customerName ||
        "Customer";


    const phone =
        order.phone ||
        "Not provided";


    const total =
        Number(
            order.total || 0
        ).toFixed(2);


    const status =
        String(
            order.status || "UNKNOWN"
        ).toUpperCase();


    const statusText =
        formatStatus(status);


    const date =
        formatDate(
            order.orderDate
        );


    const items =
        Array.isArray(order.items)
            ? order.items
            : [];


    const itemCount =
        items.reduce(
            function (total, item) {

                return total +
                    Number(
                        item.quantity || 0
                    );

            },
            0
        );


    return `
        <div class="admin-order-card">

            <div class="order-card-header">

                <div>

                    <h3>
                        #${escapeHtml(orderId)}
                    </h3>

                    <p>
                        ${escapeHtml(date)}
                    </p>

                </div>

                <span class="order-status">
                    ${escapeHtml(statusText)}
                </span>

            </div>


            <div class="order-card-body">

                <div class="customer-info">

                    <strong>
                        Customer
                    </strong>

                    <span>
                        ${escapeHtml(customerName)}
                    </span>

                    <span>
                        📞 ${escapeHtml(phone)}
                    </span>

                </div>


                <div class="order-info">

                    <strong>
                        Items
                    </strong>

                    <span>
                        ${itemCount} item(s)
                    </span>

                </div>


                <div class="order-info">

                    <strong>
                        Payment
                    </strong>

                    <span>
                        ${escapeHtml(
                            order.paymentMethod || "N/A"
                        )}
                    </span>

                </div>


                <div class="order-total">

                    <strong>
                        ₹${total}
                    </strong>

                </div>

            </div>


            <div class="order-card-actions">

                <button
                    class="view-button"
                    onclick="openOrderModal('${escapeHtml(
                        order.id || order.orderId
                    )}')"
                >
                    View / Update
                </button>

            </div>

        </div>
    `;
}


/* =====================================================
   OPEN ORDER MODAL
===================================================== */

function openOrderModal(id) {

    const order =
        allAdminOrders.find(
            function (item) {

                return String(
                    item.id || item.orderId
                ) === String(id);

            }
        );


    if (!order) {

        alert(
            "Order could not be found."
        );

        return;
    }


    currentOrder = order;


    const modal =
        document.getElementById(
            "orderModal"
        );


    const content =
        document.getElementById(
            "orderModalContent"
        );


    if (!modal || !content) {
        return;
    }


    const items =
        Array.isArray(order.items)
            ? order.items
            : [];


    const itemHtml =
        items.map(
            function (item) {

                return `
                    <div class="modal-order-item">

                        <span>
                            ${escapeHtml(
                                item.foodName || "Food"
                            )}
                            ×
                            ${Number(
                                item.quantity || 0
                            )}
                        </span>

                        <strong>
                            ₹${(
                                Number(item.price || 0) *
                                Number(item.quantity || 0)
                            ).toFixed(2)}
                        </strong>

                    </div>
                `;

            }
        ).join("");


    const currentStatus =
        String(
            order.status || "PLACED"
        ).toUpperCase();


    content.innerHTML = `

        <div class="order-detail-block">

            <h3>
                Order #${escapeHtml(
                    order.orderId || order.id || "N/A"
                )}
            </h3>

            <p>
                <strong>Customer:</strong>
                ${escapeHtml(
                    order.customerName || "Customer"
                )}
            </p>

            <p>
                <strong>Phone:</strong>
                ${escapeHtml(
                    order.phone || "Not provided"
                )}
            </p>

            <p>
                <strong>Address:</strong>
                ${escapeHtml(
                    order.address || "Not provided"
                )}
            </p>

            <p>
                <strong>City:</strong>
                ${escapeHtml(
                    order.city || "Not provided"
                )}
            </p>

            <p>
                <strong>Pincode:</strong>
                ${escapeHtml(
                    order.pincode || "Not provided"
                )}
            </p>

        </div>


        <div class="order-detail-block">

            <h3>
                Items
            </h3>

            ${itemHtml || "<p>No items found.</p>"}

        </div>


        <div class="order-detail-block">

            <h3>
                Payment
            </h3>

            <p>
                ${escapeHtml(
                    order.paymentMethod || "N/A"
                )}
            </p>

            <p>
                Total:
                <strong>
                    ₹${Number(
                        order.total || 0
                    ).toFixed(2)}
                </strong>
            </p>

        </div>


        <div class="order-detail-block assignment-block">
            <h3>🚴 Automatic Delivery Assignment</h3>
            <p class="assignment-help">
                Delivery partners are selected automatically using simulated demo coordinates. No live GPS is requested. The system chooses the nearest available partner mapped to every restaurant in this order. If no eligible partner is available, the order remains unassigned and an admin notification is created.
            </p>
            <div class="current-assignment">
                <strong>Current assignment:</strong>
                ${escapeHtml(order.deliveryPartnerName || "Unassigned: admin action may be required")}
            </div>
            ${order.deliveryAssignmentNote ? `<p>${escapeHtml(order.deliveryAssignmentNote)}</p>` : ""}
            <label for="deliveryPartnerSelect">Assign eligible delivery partner</label>
            <select id="deliveryPartnerSelect">
                ${createDeliveryPartnerOptions(order)}
            </select>
            <div class="assignment-actions" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
                <button type="button" class="btn btn-primary" onclick="assignCurrentOrderToPartner()">Assign Partner</button>
                ${order.deliveryPartnerId ? `<button type="button" class="btn btn-secondary" onclick="unassignCurrentOrder()">Unassign Partner</button>` : ""}
            </div>
        </div>


        <div class="order-detail-block">

            <h3>
                Update Status
            </h3>

            <select
                id="newOrderStatus"
            >

                ${createStatusOptions(
                    currentStatus
                )}

            </select>

        </div>
    `;


    modal.classList.remove(
        "hidden"
    );


}


/* =====================================================
   DELIVERY PARTNER ASSIGNMENT
===================================================== */

function getOrderRestaurantIds(order) {
    const ids = new Set();
    (Array.isArray(order?.items) ? order.items : []).forEach(item => {
        if (item?.restaurantId) ids.add(String(item.restaurantId));
    });
    return ids;
}

function createDeliveryPartnerOptions(order) {
    const currentId = String(order?.deliveryPartnerId || "");
    const orderRestaurantIds = getOrderRestaurantIds(order);

    if (!deliveryPartners.length) {
        return `<option value="">No delivery partners available</option>`;
    }

    const options = deliveryPartners.map(partner => {
        const mapped = new Set((partner.mappedRestaurantIds || []).map(String));
        const coversAll = orderRestaurantIds.size === 0 || [...orderRestaurantIds].every(id => mapped.has(id));
        const selected = String(partner.id) === currentId ? "selected" : "";
        const availability = partner.deliveryAvailable ? "AVAILABLE" : "BUSY";
        const coverage = coversAll ? "✓ mapped" : "⚠ missing restaurant mapping";
        const busy = !partner.deliveryAvailable && String(partner.id) !== currentId;
        const disabled = (!coversAll || busy) ? "disabled" : "";
        const reason = !coversAll ? coverage : (busy ? "⚠ busy with another order" : coverage);
        return `<option value="${escapeHtml(partner.id)}" ${selected} ${disabled}>${escapeHtml(partner.name || "Partner")} — ${availability} — ${reason}</option>`;
    }).join("");

    return `<option value="">Select a delivery partner</option>${options}`;
}

async function assignCurrentOrderToPartner() {
    if (!currentOrder) return;
    const select = document.getElementById("deliveryPartnerSelect");
    const partnerId = select?.value;
    if (!partnerId) {
        alert("Please select a delivery partner.");
        return;
    }

    const partner = deliveryPartners.find(p => String(p.id) === String(partnerId));
    if (!partner) {
        alert("Selected delivery partner was not found.");
        return;
    }

    if (!confirm(`Assign order ${currentOrder.orderId || currentOrder.id} to ${partner.name}?`)) return;

    try {
        const response = await apiPut(`/delivery/orders/${encodeURIComponent(currentOrder.orderId || currentOrder.id)}/assign`, {
            partnerId
        });

        const index = allAdminOrders.findIndex(o => String(o.id) === String(currentOrder.id));
        if (index !== -1) allAdminOrders[index] = response;
        currentOrder = response;

        alert(`Order assigned to ${partner.name} successfully.`);
        displayAdminOrders();
        openOrderModal(response.id || response.orderId);
    } catch (error) {
        alert(error.message || "Unable to assign delivery partner.");
    }
}

async function unassignCurrentOrder() {
    if (!currentOrder) return;
    if (!confirm("Remove the delivery partner assignment from this order?")) return;

    try {
        const response = await apiPut(`/delivery/orders/${encodeURIComponent(currentOrder.orderId || currentOrder.id)}/unassign`, {});
        const index = allAdminOrders.findIndex(o => String(o.id) === String(currentOrder.id));
        if (index !== -1) allAdminOrders[index] = response;
        currentOrder = response;
        alert("Delivery partner assignment removed.");
        displayAdminOrders();
        openOrderModal(response.id || response.orderId);
    } catch (error) {
        alert(error.message || "Unable to unassign delivery partner.");
    }
}


/* =====================================================
   STATUS OPTIONS
===================================================== */

function createStatusOptions(
    currentStatus
) {

    const statuses = [
        "PLACED",
        "PREPARING",
        "READY_FOR_PICKUP",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
    ];


    return statuses.map(
        function (status) {

            return `
                <option
                    value="${status}"
                    ${
                        status === currentStatus
                            ? "selected"
                            : ""
                    }
                >
                    ${formatStatus(status)}
                </option>
            `;

        }
    ).join("");
}


/* =====================================================
   UPDATE ORDER STATUS
===================================================== */

async function updateOrderStatus() {

    if (!currentOrder) {
        return;
    }


    const select =
        document.getElementById(
            "newOrderStatus"
        );


    if (!select) {
        return;
    }


    const newStatus =
        select.value;


    const currentStatus =
        String(
            currentOrder.status || ""
        ).toUpperCase();


    if (newStatus === currentStatus) {

        alert(
            "The order already has this status."
        );

        return;
    }


    const confirmed =
        confirm(
            `Change order status from ${formatStatus(
                currentStatus
            )} to ${formatStatus(
                newStatus
            )}?`
        );


    if (!confirmed) {
        return;
    }


    const button =
        document.getElementById(
            "updateOrderButton"
        );


    try {

        if (button) {

            button.disabled = true;

            button.textContent =
                "Updating...";
        }


        const response =
            await apiPut(
                `/orders/${currentOrder.id}/status`,
                {
                    status: newStatus
                }
            );


        /*
         * Update local copy.
         */

        const index =
            allAdminOrders.findIndex(
                function (order) {

                    return String(
                        order.id
                    ) === String(
                        currentOrder.id
                    );

                }
            );


        if (index !== -1) {

            allAdminOrders[index] =
                response || {
                    ...allAdminOrders[index],
                    status: newStatus
                };
        }


        currentOrder =
            response || currentOrder;


        alert(
            "Order status updated successfully!"
        );


        closeOrderModal();


        displayAdminOrders();


    } catch (error) {

        console.error(
            "Order status update error:",
            error
        );


        alert(
            error.message ||
            "Unable to update order status."
        );


    } finally {

        if (button) {

            button.disabled = false;

            button.textContent =
                "Update Status";
        }
    }
}


/* =====================================================
   CLOSE MODAL
===================================================== */

function closeOrderModal() {

    const modal =
        document.getElementById(
            "orderModal"
        );


    if (modal) {

        modal.classList.add(
            "hidden"
        );
    }


    currentOrder = null;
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


function goFood() {

    window.location.href =
        "admin-food.html";
}

function goDeliveryPartners() {
    window.location.href = "admin-delivery-partners.html";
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
   FORMAT STATUS
===================================================== */

function formatStatus(status) {

    if (!status) {
        return "Unknown";
    }


    return String(status)
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(
            /\b\w/g,
            function (letter) {
                return letter.toUpperCase();
            }
        );
}


/* =====================================================
   FORMAT DATE
===================================================== */

function formatDate(dateValue) {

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
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );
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