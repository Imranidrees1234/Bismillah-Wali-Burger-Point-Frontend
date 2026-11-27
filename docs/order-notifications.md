# Order notifications

The frontend remains mock-only until the separate MERN backend is available. In demo mode new online and physical orders publish alerts through browser storage events (including other tabs on the same origin). No WebSocket server is running in demo mode; different devices cannot share these mock orders.

## Connecting the MERN backend

Configure `VITE_API_BASE_URL` for the REST API and `VITE_WS_URL=wss://your-backend.example/orders/events` for a **native WebSocket** endpoint (not Socket.IO). HTTPS pages require WSS.

On opening the socket, the client sends:

```json
{"type":"authenticate","token":"<login access token>","last_event_at":"<latest received order timestamp or null>"}
```

The server must verify the access token and admin role before subscribing this connection. Never broadcast customer information to unauthenticated users, staff, or public connections. Close unauthorized connections with 1008, 4401, or 4403. The client does not retry authorization failures.

After authorization, send `{"type":"ready"}`. Publish this event only after successfully saving either an online or physical order:

```json
{
  "type": "order.created",
  "order": {
    "id": "order-id",
    "order_number": "BB-1001",
    "order_source": "physical",
    "customer_name": "Walk-in Customer",
    "total": 1160,
    "created_at": "2026-11-09T03:37:00.000Z"
  }
}
```

Replay events since `last_event_at` inclusively after authentication, including upon reconnection; the client deduplicates by order ID. On first connection, replay recent orders according to the backend's retention policy. The client reconnects transient disconnects with exponential backoff up to 30 seconds. Orders remain available through the existing REST order list, refreshed on incoming alerts.

The bell stores the latest 200 notifications in this browser and read state per admin. Admins see source, order number, customer, PKR total and time, can mark all read, or open the corresponding order. Read state is not synchronized across devices; backend inbox persistence can replace the service later.