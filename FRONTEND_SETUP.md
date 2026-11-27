# BWB (Bismillah Walli Burger) frontend

The uploaded restaurant frontend has been restored at the project root. It retains the menu, product choices, cart, customer checkout/order tracking, admin dashboard, analytics, order management, billing/receipts, menu editing, website editing, team access management, and shop-order screens.

## Connecting the separate service

1. Deploy `backend/` to a Node.js 20+ host (`npm install` or `bun install` works there).
2. Copy `frontend.env.example` to the frontend host's environment settings.
3. Set `VITE_API_BASE_URL` to the backend API address ending in `/api`, and `VITE_WS_URL` to the secure `/orders/events` WebSocket address.
4. Add the frontend's exact HTTPS origin to the backend `FRONTEND_ORIGINS` value.
5. Follow the backend README to set private backend credentials, create the one-time administrator, and seed the starter menu.

For local frontend development, add the frontend's actual local address (such as `http://localhost:5173`) to the backend's comma-separated `FRONTEND_ORIGINS` setting.

No administrator password, database address, Cloudinary key, or email service password is included in the frontend or backend package. Run the backend's one-time bootstrap command privately after configuring MongoDB to create `imran@gmail.com`.