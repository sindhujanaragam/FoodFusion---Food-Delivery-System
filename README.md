# FoodFusion — Food Delivery System

FoodFusion is a full-stack food delivery application where customers can browse restaurants, order meals, and track deliveries.
It includes dedicated customer, administrator, and delivery-partner experiences for managing the ordering and fulfillment workflow.
Customers can build a cart across restaurants, choose a demo payment method, and follow order status and delivery progress.
The project combines a responsive, multi-page frontend with a REST API and MongoDB-backed Spring Boot backend.
The frontend is deployed on Vercel, and the backend is deployed on Render.

## Live Demo

**Frontend:** [https://foodfusion-hu2ibyz9c-sindhu-ff9f.vercel.app](https://foodfusion-hu2ibyz9c-sindhu-ff9f.vercel.app)

The frontend is configured to use the deployed Render backend. The Vercel link above is the public demo URL.

## Features

- Browse restaurants and menus, manage a cart, and place orders.
- Customer registration, login, profile, and order history pages.
- Separate admin tools for managing restaurants, food, orders, and delivery partners.
- Delivery-partner dashboard and order assignment workflow.
- Multi-restaurant ordering with location-aware delivery handling.
- Order status updates and delivery tracking using browser geolocation, Leaflet, and OpenStreetMap.
- Cash on Delivery and demo UPI/card payment flows. **Payments are for demonstration only; no real money is charged.**

## Tech Stack

- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Java 17, Spring Boot, Spring Web MVC, Spring Data MongoDB
- **Database:** MongoDB
- **Maps:** Leaflet and OpenStreetMap
- **Deployment:** Vercel (frontend), Render (backend)

## Project Structure

```text
.
├── Backend/
│   └── foodfusion/       # Spring Boot application and Maven wrapper
├── Frontend/             # HTML pages, stylesheets, scripts, and assets
└── UPDATED_MODULES_README.txt
```

## Run Locally

### Prerequisites

- Java 17
- MongoDB, local or hosted
- A modern browser and a local static web server (for example, VS Code Live Server)

### Backend

1. Configure the MongoDB connection for your local environment using the Spring Boot application configuration.
2. From `Backend/foodfusion`, start the application:

   **Windows**
   ```bash
   mvnw.cmd spring-boot:run
   ```

   **macOS/Linux**
   ```bash
   ./mvnw spring-boot:run
   ```

3. The backend runs at `http://localhost:8082` by default.

### Frontend

1. Open the `Frontend` folder in your editor.
2. Serve it with a local static web server and open `index.html` (for example, use the VS Code Live Server extension).
3. When accessed from `localhost` or `127.0.0.1`, the frontend API configuration points to `http://localhost:8082`; on the deployed site, it uses the Render backend.

## Notes

- Allow browser location access to try real GPS-based features; a demo location option is available for demonstrations.
- The map requires an internet connection to load OpenStreetMap tiles.
- UPI and card options are simulated and do not process real payments.
