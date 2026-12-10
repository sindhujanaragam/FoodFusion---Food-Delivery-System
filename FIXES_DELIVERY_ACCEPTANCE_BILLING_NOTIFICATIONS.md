# Food Fusion fixes: assignment, split fee, map and notifications

## What changed
- Delivery partner order lists now show only orders whose `deliveryPartnerId` exactly matches the logged-in partner. Restaurant mapping alone no longer exposes someone else's assigned order.
- Added explicit workflow: `READY_FOR_PICKUP` -> partner `ACCEPTED` -> `PICKED_UP` -> `OUT_FOR_DELIVERY` -> `DELIVERED`. Acceptance and pickup are separate actions.
- Partner ownership is checked before every action. Assigned partners can accept even though the dispatcher marks them busy to reserve the order. A partner can decline before pickup; the backend releases the lock and automatically routes to another eligible available partner.
- Admin notifications are saved for acceptance, pickup, out-for-delivery and delivery completion, with more helpful dashboard error text.
- Single-restaurant follow-up orders use a standard ₹40 delivery fee. The existing smart fee formula for multi-restaurant groups is unchanged. This avoids a far restaurant's distance surcharge turning a one-restaurant deferred checkout into ₹85.
- Delivery partner map labels now explain pickup, partner, customer and the action sequence. It remains simulated and does not need real GPS.

## Test sequence
1. Start MongoDB and run `Backend/foodfusion/mvnw.cmd spring-boot:run` (or `mvn spring-boot:run`).
2. Run `Frontend` using VS Code Live Server.
3. Use an order with Spice Garden + Burger House + Sweet Pastries and select the demo location.
4. Confirm the first quote only includes the active nearby group. Its deferred Sweet Pastries item should remain excluded from the first payment.
5. Later place the deferred Gulab Jamun as a separate single-restaurant order. Its delivery fee should be ₹40, plus the normal food subtotal and tax.
6. In admin, move the first order to `READY_FOR_PICKUP`. Verify the assigned partner is shown on the order.
7. Log in as that exact delivery partner. Only that partner should see the order. Click `Accept Order`, then `Confirm Pickup`, `Start Delivery`, and `Mark as Delivered`. To test reassignment, click `Decline & Reassign` before pickup and verify another available mapped partner receives it.
8. Verify admin notifications appear for new order, assignment, acceptance, pickup, out-for-delivery and completion.

## Notes
- Existing stored orders assigned to a different partner will correctly not appear in another partner's list. Test with a newly routed order or verify the saved `deliveryPartnerId` matches the partner account ID.
- This project uses demo payment flows, not live payment gateway charging.
