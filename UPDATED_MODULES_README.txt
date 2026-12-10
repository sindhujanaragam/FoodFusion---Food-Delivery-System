FOODFUSION - UPDATED MODULES
=============================

This version adds the requested payment, smart multi-restaurant delivery and live tracking features.

1. Separate Payment Module
- New Frontend/payment.html, payment.js and payment.css.
- Supports Cash on Delivery, demo UPI and demo Card.
- No real money is charged.
- Card/UPI generates a demo payment reference.
- Checkout now collects address/location first and opens the separate payment screen.

2. Smart Multi-Restaurant Delivery
- Delivery radius: 5 km.
- Customer can use browser GPS or the included Demo Location button.
- Restaurants with coordinates beyond 5 km are removed from a multi-restaurant order when at least one restaurant is nearby.
- Restaurants without coordinates are retained instead of being silently cancelled.
- Delivery fee is recalculated using only active restaurants.
- For Card/UPI, a demo refund amount is calculated for removed restaurants.
- An available delivery partner mapped to all active nearby restaurants is automatically assigned.
- When an order becomes READY_FOR_PICKUP, the backend also attempts automatic partner assignment if no partner was assigned earlier.

3. Live Delivery Tracking
- Delivery partner dashboard requests browser GPS after pickup.
- GPS location is sent to Spring Boot approximately every 4 seconds.
- Customer order details polls tracking approximately every 5 seconds.
- Leaflet + OpenStreetMap is used for the tracking map.
- Customer can see the delivery partner and delivery location markers.
- Live sharing stops after delivery.

4. Admin Delivery Partner Glitch
- Fixed admin dashboard openSection('delivery') routing.
- Manage Delivery Partners now opens admin-delivery-partners.html directly.
- Delivery Partner Dashboard is separate from Admin Dashboard.
- Delivered orders create an ADMIN notification.

5. Restaurant Coordinates
- Restaurant model now contains latitude and longitude.
- Admin -> Manage Restaurants has coordinate fields.
- Existing sample restaurants receive demo coordinates around a sample delivery zone.
- Admin should replace the demo coordinates with the real restaurant coordinates for the actual project/demo.

6. UI Refresh
- FoodFusion now uses a modern orange/coral + white visual style inspired by the supplied reference image.
- Rounded cards, pills, soft shadows, modern buttons and smart-delivery banners were added while preserving FoodFusion branding.

RUNNING
-------
Backend:
1. Start MongoDB locally.
2. Open Backend/foodfusion in VS Code.
3. Run mvnw.cmd spring-boot:run (Windows) or use Maven from your IDE.
4. Backend runs on http://localhost:8082.

Frontend:
1. Open Frontend in VS Code.
2. Use Live Server or another local static server.
3. Open index.html.

IMPORTANT
---------
- Browser location permission is required for actual GPS tracking.
- Use "Use Demo Location" at checkout if you want to demonstrate the 5 km routing immediately with the seeded sample restaurants.
- Leaflet/OpenStreetMap tiles require internet access for the visual map.
- No Docker is required.
- Payment is intentionally demo-only as requested.

BUILD FIX (2026-10-06)
----------------------
Fixed a Java compilation error in OrderService.java caused by the lambda variable `id` shadowing the method parameter `id` inside updateOrderStatus(). The lambda variable is now named `restaurantId`.

LATEST DELIVERY ASSIGNMENT / CART SPLIT FIX
- Existing delivery-partner records are repaired on backend startup so they include the fixed demo trio mappings: Spicy Garden, Pizza House (legacy Pizza Palace is normalized), and Burger House. Other mappings are preserved.
- New partner creation and admin mapping updates also retain the demo trio mappings, preventing the "missing one restaurant to be mapped" blocker for the fixed educational route.
- After an order is created, the backend immediately attempts automatic assignment using simulated demo coordinates. The partner can accept the order only after the admin marks it READY_FOR_PICKUP.
- If no available eligible partner exists, the order remains unassigned with a clear admin notification and manual assign controls remain available in the admin order details.
- Checkout still charges only for the active nearby group. Remaining restaurant items are not permanently deleted; after the first payment/order creation succeeds, they are restored to the cart for the customer to check out as the second order.
- Existing delivery-fee formula is unchanged by this assignment patch.
