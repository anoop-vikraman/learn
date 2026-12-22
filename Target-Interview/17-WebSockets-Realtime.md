# 17 · WebSockets & Real-Time Communication

## 1. The One-Minute Answer

> **WebSocket** is a protocol (RFC 6455) that gives a **persistent, full-duplex (two-way) connection** between the browser and a server over a **single TCP connection**. After an initial HTTP **upgrade handshake**, either side can send messages at any time with very little overhead. There's no request/response cycle and no repeated headers. It's used for **chat, live notifications, multiplayer games, collaborative editing, live dashboards, and trading tickers**.

**HTTP vs WebSocket**

| | HTTP | WebSocket |
|---|---|---|
| Direction | Client asks, server answers | **Both** sides send any time |
| Connection | Short-lived (or kept-alive but request-driven) | **Persistent** |
| Overhead per message | Full headers (hundreds of bytes+) | **2–14 bytes** frame header |
| Server push | ❌ (needs polling/SSE) | ✅ |
| State | Stateless | **Stateful** (server keeps the connection) |
| URL | `http://` / `https://` | `ws://` / **`wss://`** (TLS) |
| Caching / CDNs / REST tooling | ✅ Easy | ❌ Not cacheable |

---

## 2. Real-Time Options Compared ⭐ (most asked)

| Technique | How it works | Direction | Pros | Cons | Use for |
|---|---|---|---|---|---|
| **Short polling** | `setInterval(fetch, 5000)` | Client → server | Simple, works everywhere | Wasteful, delayed, many empty responses | Rare updates, simple dashboards |
| **Long polling** | Request stays open until the server has data (or times out), then the client immediately re-requests | Server → client (simulated) | Works through any proxy; near real-time | Overhead of reconnecting; server holds many requests | Fallback when WS is blocked |
| **SSE (Server-Sent Events)** | `EventSource`: one long HTTP response streaming `text/event-stream` | **Server → client only** | Simple, plain HTTP, **auto-reconnect** + `Last-Event-ID` built in, works with HTTP/2 | One direction; text only; ~6 connections per domain on HTTP/1.1 | Notifications, live feeds, **LLM token streaming**, progress |
| **WebSocket** | Upgraded TCP connection | **Bidirectional** | Lowest latency, binary support, two-way | Stateful scaling, no auto-reconnect, proxies/firewalls, more infra | Chat, games, collaboration, presence |
| **WebTransport** | Over HTTP/3 (QUIC) | Bidirectional, multiple streams, unreliable datagrams | No head-of-line blocking | Newer, less support | Gaming, media (emerging) |
| **WebRTC** | Peer-to-peer (with signalling, often via WebSocket) | P2P | Audio/video, low latency P2P | Complex (STUN/TURN) | Video calls, screen share |

**Decision template:**
> "If only the server needs to push (notifications, live scores, streaming an LLM response), I'd use **SSE**: simpler, plain HTTP, reconnects automatically. If both sides talk frequently with low latency (chat with typing indicators, collaborative editing, games), I'd use **WebSockets**. For infrequent updates, **polling** or TanStack Query's `refetchInterval` is good enough and the simplest to operate."

---

## 3. How the WebSocket Handshake Works

```http
// 1. Client → Server: an ordinary HTTP/1.1 GET asking to upgrade
GET /chat HTTP/1.1
Host: api.example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==        // random base64
Sec-WebSocket-Version: 13
Sec-WebSocket-Protocol: chat.v1                    // optional sub-protocol
Origin: https://myapp.com

// 2. Server → Client
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=  // base64(SHA1(key + fixed GUID))
```
After **101 Switching Protocols**, the same TCP connection carries **WebSocket frames** instead of HTTP.

### Frames (good-to-know)
- **Opcodes:** text (`0x1`), binary (`0x2`), close (`0x8`), **ping** (`0x9`), **pong** (`0xA`), continuation (`0x0`).
- Client → server frames are **masked** (prevents cache-poisoning attacks on proxies).
- Large messages can be **fragmented** across frames.
- **Ping/pong** frames are control frames used for heartbeats. The browser answers pings automatically, but browser JS can't send pings, so apps also add app-level heartbeats.

### Close codes
| Code | Meaning |
|---|---|
| 1000 | Normal closure |
| 1001 | Going away (page closed, server restart) |
| 1006 | **Abnormal**: connection dropped with no close frame (network loss). You can't send it yourself. |
| 1008 | Policy violation (e.g. auth failed) |
| 1009 | Message too big |
| 1011 | Server error |
| 4000–4999 | Custom app codes (e.g. 4001 "token expired") |

---

## 4. Browser WebSocket API

```js
const ws = new WebSocket("wss://api.example.com/ws?room=42");   // ws.binaryType = "arraybuffer" | "blob"

ws.onopen = () => {
  ws.send(JSON.stringify({ type: "join", room: "42" }));
};
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  console.log(msg);
};
ws.onerror = (e) => console.error("WS error", e);     // always followed by onclose
ws.onclose = (e) => console.log("closed", e.code, e.reason, e.wasClean);

ws.readyState;   // 0 CONNECTING, 1 OPEN, 2 CLOSING, 3 CLOSED
ws.bufferedAmount; // bytes queued but not yet sent (backpressure hint)
ws.close(1000, "user left");
```
**Gotchas**
- `send()` before `OPEN` throws an error. Queue messages until `onopen`.
- No built-in **reconnect**, **heartbeat**, **rooms**, or **acknowledgements**. You build them, or use Socket.IO etc.
- The browser API **can't set custom headers** (e.g. `Authorization`). See the auth section.
- Messages are strings or binary. Use JSON with a `type` field as the message "protocol".

---

## 5. Production-Ready React Hook ⭐ (likely to be asked to code)

Features: connect on mount, **exponential backoff reconnect with jitter**, **heartbeat**, **message queue while offline**, cleanup on unmount, stable `send`.

```tsx
type Status = "connecting" | "open" | "closed";

export function useWebSocket<TIn = unknown>(url: string, onMessage: (msg: TIn) => void) {
  const [status, setStatus] = useState<Status>("connecting");
  const wsRef = useRef<WebSocket | null>(null);
  const queueRef = useRef<string[]>([]);
  const retryRef = useRef(0);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;                       // latest handler, no reconnect on change

  useEffect(() => {
    let closedByUs = false;
    let heartbeat: ReturnType<typeof setInterval>;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      setStatus("connecting");
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus("open");
        retryRef.current = 0;
        queueRef.current.forEach((m) => ws.send(m));      // flush offline queue
        queueRef.current = [];
        heartbeat = setInterval(() => ws.send(JSON.stringify({ type: "ping" })), 25_000);
      };

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        if (data.type === "pong") return;
        onMessageRef.current(data);
      };

      ws.onclose = (e) => {
        clearInterval(heartbeat);
        setStatus("closed");
        if (closedByUs || e.code === 1008) return;        // don't retry on unmount / auth failure
        const delay = Math.min(30_000, 1000 * 2 ** retryRef.current) + Math.random() * 1000; // backoff + jitter
        retryRef.current++;
        reconnectTimer = setTimeout(connect, delay);
      };
    };

    connect();
    return () => {                                         // cleanup (also handles StrictMode double-mount)
      closedByUs = true;
      clearInterval(heartbeat);
      clearTimeout(reconnectTimer);
      wsRef.current?.close(1000, "unmount");
    };
  }, [url]);

  const send = useCallback((msg: unknown) => {
    const data = JSON.stringify(msg);
    if (wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.send(data);
    else queueRef.current.push(data);                      // send when reconnected
  }, []);

  return { status, send };
}
```

```tsx
// Usage: chat room
function ChatRoom({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const { status, send } = useWebSocket<ServerEvent>(`${WS_URL}/rooms/${roomId}`, (evt) => {
    if (evt.type === "message") setMessages((prev) => [...prev, evt.payload]);   // functional update: no stale closure
  });

  const sendMessage = (text: string) => {
    const tempId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: tempId, text, status: "sending" }]);  // optimistic
    send({ type: "message", clientId: tempId, text });
  };

  return (
    <>
      {status !== "open" && <Banner>Reconnecting…</Banner>}
      <MessageList messages={messages} />
      <Composer onSend={sendMessage} />
    </>
  );
}
```

**Why these details matter (say them):**
- **Backoff + jitter:** if the server restarts, thousands of clients reconnecting at the same moment would DDoS it (the "thundering herd").
- **Heartbeat:** detects dead or "half-open" connections that never fire `onclose`, and stops idle proxies/load balancers (often a 60s timeout) from killing the connection.
- **`onMessageRef`:** avoids **stale closures** without reconnecting on every render.
- **Cleanup:** prevents duplicate connections (StrictMode mounts twice in dev) and memory leaks.
- **Reconnect resync:** after reconnecting, fetch missed messages (`GET /messages?after=lastId`), because WebSocket has no delivery guarantee across disconnects.

### Where to keep the connection
- One connection per app (not per component): a **WebSocketProvider (Context)** or a module singleton, with components subscribing to events by type/channel.
- Feed incoming events into **Redux/Zustand** or update the **TanStack Query cache** (`queryClient.setQueryData`) so the UI stays consistent with REST data.

---

## 6. Server Side (Node.js)

### Raw `ws` library
```js
import { WebSocketServer } from "ws";
import http from "http";

const server = http.createServer();
const wss = new WebSocketServer({ noServer: true });
const rooms = new Map();                                    // roomId → Set<ws>

server.on("upgrade", async (req, socket, head) => {
  // AUTH during the handshake (see section 8)
  const user = await authenticate(req).catch(() => null);
  if (!user || !allowedOrigins.includes(req.headers.origin)) {
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n"); socket.destroy(); return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => { ws.user = user; wss.emit("connection", ws, req); });
});

wss.on("connection", (ws) => {
  ws.isAlive = true;
  ws.on("pong", () => (ws.isAlive = true));

  ws.on("message", (raw) => {
    let msg; try { msg = JSON.parse(raw); } catch { return ws.close(1003, "bad json"); }
    if (msg.type === "ping") return ws.send(JSON.stringify({ type: "pong" }));
    if (msg.type === "join") { (rooms.get(msg.room) ?? rooms.set(msg.room, new Set()).get(msg.room)).add(ws); ws.room = msg.room; }
    if (msg.type === "message") {
      const out = JSON.stringify({ type: "message", payload: { id: crypto.randomUUID(), text: msg.text, from: ws.user.name, clientId: msg.clientId } });
      rooms.get(ws.room)?.forEach((client) => client.readyState === 1 && client.send(out));   // broadcast to the room
    }
  });

  ws.on("close", () => rooms.get(ws.room)?.delete(ws));
});

// Server heartbeat: terminate dead connections
setInterval(() => wss.clients.forEach((ws) => {
  if (!ws.isAlive) return ws.terminate();
  ws.isAlive = false; ws.ping();
}), 30_000);

server.listen(8080);
```

### Socket.IO (very common in interviews)
**Socket.IO is NOT plain WebSocket.** It's a library with its **own protocol** on top (using WebSocket as the transport, with HTTP long-polling as a fallback). A plain `WebSocket` client **can't** talk to a Socket.IO server.

It adds: **auto-reconnect**, **rooms & namespaces**, **acknowledgements**, event names, broadcasting, buffering while offline, and the **Redis adapter** for multi-server scaling.
```js
// server
io.use((socket, next) => verifyJwt(socket.handshake.auth.token) ? next() : next(new Error("unauthorized")));
io.on("connection", (socket) => {
  socket.on("join", (room) => socket.join(room));
  socket.on("message", (msg, ack) => {
    io.to(msg.room).emit("message", msg);     // broadcast to room
    ack({ ok: true, id: savedId });           // acknowledgement callback
  });
});

// client (React)
const socket = io(URL, { auth: { token } });  // token sent in the handshake payload
socket.emit("message", { room, text }, (res) => markAsSent(res.id));
socket.on("message", addMessage);
```

| | Raw WebSocket (`ws`) | Socket.IO |
|---|---|---|
| Protocol | Standard | Custom (on top of WS/polling) |
| Reconnect, rooms, acks | Build yourself | Built in |
| Fallback | None | Long polling |
| Overhead | Minimal | Slightly more |
| Interop | Any WS client | Socket.IO clients only |

Other options: **uWebSockets.js** (high performance), managed services like **Pusher, Ably, AWS API Gateway WebSocket APIs, Azure Web PubSub, Supabase Realtime, Firebase**, plus **GraphQL subscriptions** (`graphql-ws`) and **Phoenix Channels** (Elixir).

---

## 7. Scaling WebSockets ⭐ (system design follow-up)

**Problem:** connections are **stateful**. User A is connected to server 1 and user B to server 2. When A sends a message, server 1 doesn't have B's socket.

```
             ┌──────── Load Balancer (supports Upgrade, long idle timeouts) ────────┐
             │                       │                        │                      │
        WS Server 1             WS Server 2              WS Server 3
         (users A, C)            (users B, D)             (users E…)
             │                       │                        │
             └──────── Pub/Sub: Redis Pub/Sub / Redis Streams / Kafka / NATS ───────┘
                                            │
                              Database (message history, source of truth)
```

**Key points**
1. **Pub/Sub backplane:** each server publishes incoming messages to a channel (e.g. `room:42`). Every server subscribed to it forwards them to its own local connections. (Socket.IO: `@socket.io/redis-adapter`.)
2. **Load balancer:** must support the HTTP `Upgrade` and have long idle timeouts (with heartbeats). **Sticky sessions** are needed if you use long-polling fallbacks (Socket.IO) or keep per-server session state.
3. **Persist first, then broadcast:** save the message to the DB (source of truth), then fan out. On reconnect, clients fetch missed messages from the DB.
4. **Connection limits:** each connection uses memory and a file descriptor. Tune the OS (`ulimit`), and use efficient servers (Node can handle tens of thousands of idle connections per instance; uWS/Go/Elixir can handle more).
5. **Presence** (online users): store it in Redis with TTLs refreshed by heartbeats.
6. **Graceful deploys:** draining servers send close code 1001 so clients reconnect (with jitter) to other instances.
7. **Separate the real-time tier** from the REST API so they scale independently.
8. **Backpressure:** slow clients pile up buffered messages. Watch `bufferedAmount`, and drop or close clients that fall too far behind.

---

## 8. Authentication & Security

### Authentication options (the browser can't set an `Authorization` header on `new WebSocket()`)
| Approach | How | Notes |
|---|---|---|
| **Cookie** (HttpOnly session) | The browser sends cookies with the handshake automatically (same site) | Simplest. **Must check `Origin`** (CSWSH, see below) |
| **Short-lived ticket in query** | `POST /ws-ticket` (authenticated REST) → one-time token valid for ~30s → `wss://…?ticket=abc` | Avoids long-lived JWTs in URLs (URLs get logged) |
| **Token in first message** | Connect, then send `{type:"auth", token}`; the server closes the connection if there's no valid auth within N seconds | Unauthenticated connection exists briefly |
| **`Sec-WebSocket-Protocol` trick** | Put the token in the sub-protocol header | Hacky. Avoid |
| **Socket.IO `auth` payload** | `io(url, { auth: { token } })` | Clean, built in |

**Token expiry on long-lived connections:** the connection outlives the access token. Either the server closes with a custom code (e.g. 4001) and the client reconnects with a fresh token, or the client sends a `reauth` message with the new token before expiry.

### Security checklist
- **Always `wss://`** (TLS). `ws://` is plaintext and often blocked by proxies.
- **Validate `Origin`** on the handshake. This prevents **Cross-Site WebSocket Hijacking (CSWSH)**: a malicious site opening a WebSocket to your server with the victim's cookies. **CORS doesn't apply to WebSockets.**
- **Authorise every message**, not just the connection (can this user post to room 42?).
- **Validate and sanitise payloads** (schema validation such as Zod; escape on render to prevent XSS).
- **Rate-limit** messages per connection, cap the **max message size** (`maxPayload`), and limit connections per user/IP.
- Heartbeats with timeouts to clean up dead sockets (resource exhaustion).
- Never trust client-sent identity fields (`from: "admin"`). Use the authenticated user on the server.

---

## 9. Reliability Patterns

| Concern | Solution |
|---|---|
| Messages lost during disconnect | Persist on the server; on reconnect request `?after=lastMessageId` |
| Duplicate messages (retries) | Client-generated **`clientId`** (idempotency key); dedupe on the server and client |
| Ordering | Server-assigned sequence numbers or timestamps; sort on the client |
| Delivery confirmation | **Ack** messages (`sending → sent → delivered → read` ticks) |
| Optimistic UI | Show immediately as "sending"; replace with the server copy (match by `clientId`); mark failed + retry on timeout |
| Network change (wifi ↔ 4G) | Listen to `online`/`offline` events and `visibilitychange`; reconnect quickly when back |
| Tab in background | Browsers throttle timers, so heartbeats may lag. Tolerate this server-side or reconnect on focus |
| Too many messages → re-renders | Batch updates (buffer for ~50–100ms, then apply), virtualise lists |

---

## 10. SSE Quick Reference (the common alternative)

```js
// Client
const es = new EventSource("/api/notifications", { withCredentials: true });   // cookies only, no custom headers
es.onmessage = (e) => addNotification(JSON.parse(e.data));
es.addEventListener("order-updated", (e) => updateOrder(JSON.parse(e.data)));  // named events
es.onerror = () => { /* browser auto-reconnects, sending the Last-Event-ID header */ };
es.close();
```
```js
// Server (Express)
app.get("/api/notifications", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();
  const send = (event, data, id) => res.write(`id: ${id}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  const timer = setInterval(() => res.write(": keep-alive\n\n"), 15000);   // comment line = heartbeat
  req.on("close", () => clearInterval(timer));
});
```
> **LLM streaming** (ChatGPT-style token-by-token answers) usually uses **SSE-formatted responses read with `fetch` + `ReadableStream`** (because you need POST + an Authorization header, which `EventSource` can't do). That's what the chat in your Multimodal LLM project resembles; see [Resume answers](Resume-Questions/09-Answers-Projects.md#4-multimodal-llm-knowledge-platform).

---

## 11. Testing & Debugging
- **Chrome DevTools → Network → WS filter → Messages tab:** see every frame sent and received.
- CLI: `npx wscat -c wss://localhost:8080` to send messages manually.
- Unit tests: mock `WebSocket` with **`mock-socket`** or `jest-websocket-mock`; or with MSW (it supports WebSocket interception in newer versions).
- E2E: Playwright supports `page.routeWebSocket()` to mock or inspect WS traffic.
- Load testing: k6, Artillery (WebSocket scenarios).

---

## 12. Linking to Your Resume
- **Multimodal LLM chat:** streaming responses (SSE/fetch streams), auto-scroll, error handling on stream failure, abort to stop generation.
- **Internal social platform:** live posts, comments and reactions → polling vs WebSocket trade-off; "New posts" banner instead of inserting.
- **Secret Santa chat:** real-time anonymous chat → WebSocket/managed service, server-side identity mapping, authorising each message.
- **QuickSight "real-time analytics":** dashboards refreshed via SPICE schedules, not WebSockets. Be precise.

> Only claim WebSocket experience you actually have. If you used polling or SSE, say why it was the right choice. That's a strong answer too.

---

## 🎤 Interview Questions & Short Answers

1. **What is a WebSocket?** → A persistent, full-duplex connection over one TCP socket, established by an HTTP Upgrade handshake.
2. **How does the handshake work?** → GET with `Upgrade: websocket` + `Sec-WebSocket-Key` → `101 Switching Protocols` + `Sec-WebSocket-Accept`.
3. **WebSocket vs HTTP?** → Two-way and persistent with tiny frames vs request/response with full headers.
4. **Polling vs long polling vs SSE vs WebSocket?** → See the table. Push-only → SSE; two-way, low latency → WS; rare updates → polling.
5. **When would you choose SSE over WebSockets?** → Server → client only (notifications, LLM streaming). Simpler, plain HTTP, auto-reconnect.
6. **How do you handle reconnection?** → Exponential backoff + jitter, resync missed messages, flush the queued outgoing messages.
7. **Why heartbeats?** → Detect dead/half-open connections and keep proxies from timing out idle connections.
8. **How do you authenticate a WebSocket?** → Cookie + Origin check, a short-lived ticket in the URL, a first-message auth, or the Socket.IO auth payload. Handle token expiry.
9. **What is CSWSH?** → Cross-Site WebSocket Hijacking: validate `Origin`, because CORS doesn't protect WebSockets.
10. **How do you scale WebSockets across servers?** → A pub/sub backplane (Redis/Kafka), an LB with Upgrade support, persisting before broadcast, and sticky sessions if needed.
11. **Socket.IO vs WebSocket?** → Socket.IO is a library and protocol on top: rooms, acks, reconnect, fallback. Not interoperable with raw WS.
12. **How do you use WebSockets in React without leaks or stale state?** → One connection in a provider or custom hook, cleanup in `useEffect`, a ref for handlers, functional `setState`.
13. **How do you guarantee message delivery and order?** → Acks, server sequence IDs, idempotency keys, persistence + resync.
14. **What happens with close code 1006?** → An abnormal drop with no close frame. Reconnect.
15. **Can you send custom headers with the browser WebSocket API?** → No (only the sub-protocol). Use cookies or tokens.
16. **What is backpressure in WebSockets?** → The sender is faster than the receiver. Monitor `bufferedAmount` and drop or slow down.
17. **Design a chat app.** → [09-System-Design § Chat](09-Frontend-System-Design.md#7-design-chat-application-brief) + this file's scaling and reliability sections.

## ⚠️ Traps
- Calling `send()` before the socket is `OPEN`.
- Creating a new socket on every render, or forgetting cleanup, so you get duplicate messages (especially in StrictMode).
- Reconnecting instantly in a tight loop with no backoff.
- Assuming the connection is alive because there was no `onclose` (half-open connections). Use heartbeats.
- Trusting the client's `userId` in messages.
- Putting long-lived JWTs in the WebSocket URL (they get logged by proxies).
- Saying "Socket.IO is WebSockets". It *uses* WebSockets but is its own protocol.
- Using WebSockets when SSE or polling would be simpler and enough.
