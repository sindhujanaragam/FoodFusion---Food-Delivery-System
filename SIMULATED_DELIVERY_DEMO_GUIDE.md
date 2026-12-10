# Food Fusion: Simulated Delivery Assignment (Faculty Demo)

## What changed
- Delivery-partner assignment no longer requires browser GPS or stored live partner coordinates.
- The backend uses deterministic fictional coordinates generated from the active restaurant cluster and each partner ID. This keeps the nearest-partner comparison repeatable for a demonstration.
- Partner availability and restaurant mapping are still enforced. A partner must be available and mapped to every restaurant in the active order group.
- If no eligible partner exists, the order remains unassigned and an admin notification is created. When an eligible partner becomes available, the dispatcher can attempt to assign a ready order.
- The delivery-partner dashboard no longer requests `navigator.geolocation` or sends live location updates. It displays a demo-mode status instead.
- The optional delivery map remains, and its moving partner is presentation simulation only.
- Restaurant coordinates are still used for smart restaurant grouping and delivery-fee distance calculations. The checkout's **Use demo location** option avoids asking the customer browser for location during the presentation.

## Run on Windows
1. Extract the ZIP into a new folder.
2. Start MongoDB using the connection in `Backend\foodfusion\src\main\resources\application.properties`.
3. Open Command Prompt in `FoodFusion\Backend\foodfusion` and run:
   ```bat
   mvnw.cmd spring-boot:run
   ```
   If the wrapper cannot download Maven, install Maven and run `mvn spring-boot:run` instead. Keep this terminal open.
4. Open `FoodFusion\Frontend` in VS Code and start Live Server from the frontend's main HTML page.
5. Log in as a customer, add items, open checkout, and choose **Use demo location**. This is the repeatable way to exercise distance-based grouping without customer GPS permission.
6. Complete the demo payment flow only. Real payment-gateway integration is not included.
7. In the admin panel, move the order to `READY_FOR_PICKUP`. The backend automatically selects the nearest available eligible partner using simulated coordinates. Confirm the assignment and notification in the admin order details/notifications panel.
8. To demonstrate no-partner handling, set eligible partners to unavailable or ensure they are not mapped to every active restaurant. Mark the order ready and show the unassigned notification. Restore availability and retry with a ready order.
9. To demonstrate delivery progression, log in as the assigned delivery partner, use Pick Up Order, Start Delivery, and Mark as Delivered. Use the demo tracking controls if you want the map animation.

## Important demo setup
- At least one delivery partner account must exist.
- In Admin > Delivery Partners, ensure the partner is marked available and mapped to every restaurant in the active order group.
- The project seeds demo coordinates for known restaurants such as Spice Garden, Burger House, and Pizza Palace. If a custom restaurant has no coordinates, add demo coordinates in Manage Restaurants before testing distance-based grouping.
- Assignment is triggered when an order reaches `READY_FOR_PICKUP`, not merely when it is placed.
- The coordinates are simulated and must be described as simulated in the viva; they are not real-time GPS tracking.

## Checks performed on the patch
- JavaScript syntax checked with `node --check` for the edited frontend scripts.
- Source changes inspected to confirm assignment no longer filters partners by saved latitude/longitude and the delivery dashboard no longer starts browser geolocation watchers.
- Full Maven compile/runtime tests were not run in this environment. Run the command above locally and review the backend terminal for compilation errors before the faculty demo.
