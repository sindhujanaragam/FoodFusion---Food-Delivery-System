# FoodFusion source audit and patch notes

## Changes made in this patch

1. **Server-authoritative checkout quote**
   - Added `POST /api/orders/quote`.
   - Checkout now requests a quote from the same backend calculation used to create an order, instead of using the old hard-coded `₹40 × restaurant count` calculation.
   - Quote calculation validates food item IDs and quantities against backend records and returns server prices, active items, delivery fee, tax, and total.

2. **Smart restaurant grouping**
   - The fixed demo trio is Spicy Garden + Pizza House (legacy Pizza Palace is normalized to Pizza House) + Burger House.
   - When all three are in the cart and each is within 5 km of the customer and all three are within 5 km of each other, they become the first delivery group.
   - Other restaurant items are excluded from the first checkout and retained in `deferredItems` so they are not silently lost.
   - For other carts, the server attempts to select the largest mutually-close group within the 5 km customer radius.
   - Multi-restaurant checkout now requires GPS or the demo location so distance-based routing cannot be accidentally skipped.

3. **Smart delivery fee**
   - Replaced the previous `₹40 per restaurant` fee with a fee based on both active restaurant count and farthest pickup distance:
     `₹20 base + ₹10 per active restaurant + ₹5 × ceil(farthest pickup distance in km)`.
   - Example: three active restaurants with the farthest pickup about 3 km away produce a delivery fee of ₹65, compared with the old ₹120.
   - The formula is implemented on the backend and is used by the checkout quote and order creation.

4. **Checkout and deferred items**
   - The checkout summary now uses the backend quote.
   - The first checkout displays only active items and indicates which restaurants were deferred.
   - After the first order is created, deferred items are retained in the customer's cart for a separate subsequent checkout.

5. **Admin notifications**
   - Added persisted notifications for new orders and smart-delivery splits.
   - Added notifications when no eligible partner is available at ready-for-pickup time and when an order is delivered.
   - Existing dashboard polling remains in place.

6. **Automatic delivery assignment and admin fallback**
   - At order creation, the backend attempts to reserve the nearest available partner for the active restaurant group using simulated coordinates. The partner can accept only after the order reaches READY_FOR_PICKUP.
   - On startup, existing partner records are repaired so each demo partner is mapped to the three fixed nearby demo restaurants. Newly created partners and mapping updates also retain those three demo mappings while preserving other selected mappings.
   - If no eligible partner is available, the order stays unassigned with a clear admin notification and the admin can assign an available mapped partner manually from the order detail screen.
   - When an order becomes READY_FOR_PICKUP, the backend retries automatic assignment if it is still unassigned. When a partner becomes available, the existing dispatcher retries ready orders.

7. **Refund bookkeeping**
   - Removed the old assumption that every cancelled restaurant's delivery fee should be refunded, because that fee was not included in the active order total.
   - `refundAmount` remains an estimate only; an actual refund must be issued and verified by the payment provider.

## Important limitation: real payment gateway

The supplied project currently uses demo UPI/card fields and generates a `DEMO-...` payment reference in the browser. It does **not** have a real payment-gateway integration. This patch does not pretend that demo payment is a real charge. A real gateway such as Razorpay requires server-side order creation, signature verification, webhook/reconciliation handling, and test/live credentials configured securely as environment variables. Those credentials were not supplied, so real gateway charging and real refunds are not activated in this patch. Do not use the current demo payment mode for real money.

## Build and run

Prerequisites:
- Java 17 or newer
- Maven 3.9+ (or the project's Maven wrapper, if it can download Maven)
- MongoDB running at `mongodb://localhost:27017/foodfusion`

Backend (Windows PowerShell):
```powershell
cd FoodFusion\Backend\foodfusion
.\mvnw.cmd spring-boot:run
```

If the wrapper cannot download Maven, install Maven and run:
```powershell
mvn spring-boot:run
```

Backend API base URL: `http://localhost:8082/api`.

Frontend:
- Open the `FoodFusion/Frontend` folder in VS Code.
- Start it with the Live Server extension (or another local static web server).
- Use `http://localhost`/the Live Server URL rather than opening the HTML files with `file://`, especially for browser GPS.

## Manual verification checklist

1. Start MongoDB and the backend; confirm the API is reachable.
2. Log in as a customer and add food from Spice Garden, Burger House, Pizza Palace, and one additional restaurant.
3. At checkout, select GPS or **Use demo location**.
4. Confirm the quote shows only the eligible first group, a reduced distance/count-based delivery fee, and a total calculated from server-verified prices.
5. Continue to payment in demo mode and place the order. Verify the stored order's `subtotal + deliveryFee + tax - discount` equals `total` to two decimal places.
6. Verify the order response has `deferredItems` and the deferred items are left in the cart for the next checkout.
7. In Admin Dashboard, verify new-order and split notifications appear. Confirm the order is automatically assigned at creation when an eligible partner is available; otherwise use the manual assignment controls and verify the admin receives a clear reason.
8. Mark the order ready for pickup and verify the assigned partner sees the same order and can accept it.
9. Mark the order delivered and verify the completion notification and partner availability recovery.
10. Confirm every demo partner is mapped to Spicy Garden, Pizza House/Pizza Palace legacy, and Burger House after backend restart.

## Verification performed in this environment

- JavaScript syntax checks passed for `checkout.js`, `payment.js`, `admin-dashboard.js`, and `admin-orders.js`.
- Full Maven tests could not be run in this environment because Maven was not installed and the wrapper could not download Maven from Maven Central. Run the commands above locally to complete compilation and integration testing.


### Checkout quote 400 fix (latest)
The checkout quote request now includes a numeric `price` for each item because the current `OrderItem.price` Java field is a primitive `double` and the request deserializer rejects a missing/null value before `OrderService` can look up authoritative prices. This client-supplied value is only to satisfy request deserialization: `OrderService.processOrder` replaces each item's price with the price loaded from the database before computing the quote. Verify the quote response and totals after restarting the backend and refreshing checkout.
