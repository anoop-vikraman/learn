# 07 · Auth & Browser Storage (localStorage vs sessionStorage vs Cookies)

## 1. Authentication vs Authorization

| | Authentication (AuthN) | Authorization (AuthZ) |
|---|---|---|
| Question | **Who are you?** | **What are you allowed to do?** |
| How | Login: password, OTP, OAuth, biometrics | Roles/permissions (RBAC), policies |
| HTTP status on failure | **401 Unauthorized** | **403 Forbidden** |

---

## 2. Session-Based vs Token-Based (JWT) Auth

### Session-based (stateful)
```
1. POST /login (credentials)
2. Server creates a session in the DB/Redis → sends Set-Cookie: sid=abc; HttpOnly; Secure; SameSite
3. Browser auto-sends the cookie on every request
4. Server looks up the session by sid → knows the user
5. Logout → server deletes the session (instant revoke)
```
✅ Easy to revoke, small cookie, HttpOnly protects from XSS
❌ Server must store sessions (scaling needs a shared store like Redis), CSRF risk (cookies auto-sent)

### Token-based / JWT (stateless)
```
1. POST /login
2. Server signs a JWT → returns it
3. Client sends it on each request: Authorization: Bearer <token>
4. Server VERIFIES the signature (no DB lookup) → reads claims
```
✅ Stateless, scales horizontally, works across domains/mobile/microservices
❌ Hard to revoke before expiry, larger, and if stored in JS-accessible storage it's vulnerable to XSS

### JWT structure
`header.payload.signature`, each part Base64URL encoded.
```json
// header
{ "alg": "HS256", "typ": "JWT" }
// payload (claims)
{ "sub": "user123", "role": "admin", "iat": 1700000000, "exp": 1700000900 }
// signature = HMACSHA256(base64(header) + "." + base64(payload), secret)
```
⚠️ The payload is **encoded, not encrypted**. Anyone can decode it, so **never put secrets/passwords in it**. The signature only guarantees it wasn't **tampered** with.

### Access token + Refresh token (best practice)
| | Access token | Refresh token |
|---|---|---|
| Lifetime | Short (5–15 min) | Long (days/weeks) |
| Sent to | Every API call | Only `/auth/refresh` |
| Storage | **In memory** (JS variable / state) | **HttpOnly, Secure, SameSite cookie** |

Flow: API returns 401 → client calls `/refresh` (cookie auto-sent) → gets a new access token → retries the original request. **Rotate** refresh tokens on each use, and revoke them on logout.

### Axios interceptor for auto-refresh
```js
const api = axios.create({ baseURL: "/api", withCredentials: true });
let accessToken = null;                          // in memory
export const setToken = (t) => { accessToken = t; };

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshPromise = null;                       // dedupe concurrent refreshes
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshPromise ??= api.post("/auth/refresh").finally(() => { refreshPromise = null; });
      const { data } = await refreshPromise;
      setToken(data.accessToken);
      return api(original);                      // retry
    }
    return Promise.reject(error);
  }
);
```

---

## 3. OAuth 2.0 / OpenID Connect (basics)

- **OAuth 2.0** = **authorization** delegation ("let this app access my Google Drive").
- **OIDC** = an identity layer on top of OAuth → gives an **ID token** (JWT) with user info ("Login with Google").
- For SPAs, use the **Authorization Code flow with PKCE**:
  1. App redirects to the provider with `code_challenge`.
  2. User logs in and consents → provider redirects back with `?code=...`.
  3. App exchanges `code` + `code_verifier` for tokens.
- The old **Implicit flow** is deprecated.
- **SSO**: one login for many apps (Okta, Auth0, Azure AD, Keycloak).
- 👉 Full deep dive with Google sign-in code: [15-OAuth-Google-Authentication](15-OAuth-Google-Authentication.md)

---

## 4. Auth in React: Protected Routes

```jsx
// AuthContext provides { user, loading, login, logout }
function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;                                    // wait for the session check
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />;
  return children;
}

// Routes
<Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminPage /></ProtectedRoute>} />

// After login: redirect back
const from = location.state?.from?.pathname || "/";
navigate(from, { replace: true });
```

### On app load (persisting login)
Call `/auth/me` or `/auth/refresh` on mount → if a valid cookie exists, set the user. Show a loader until it resolves, to avoid a "flash of login page".

### 🔑 Golden rule
**Frontend auth checks are for UX only.** Anyone can change client JS. **The backend must verify the token and permissions on every request.**

### Logout checklist
Clear in-memory token and user state → call `/logout` (server clears the refresh cookie / session) → clear cached queries (Redux / React Query) → redirect to login. Optionally sync logout across tabs with the `storage` event or `BroadcastChannel`.

---

## 5. Web Security Must-Knows

| Attack | What | Prevention |
|---|---|---|
| **XSS** (Cross-Site Scripting) | Attacker injects JS into your page → can read localStorage, make requests as the user | React escapes JSX by default. Avoid `dangerouslySetInnerHTML` (sanitize with DOMPurify). **Content Security Policy (CSP)**. HttpOnly cookies for tokens. |
| **CSRF** (Cross-Site Request Forgery) | Malicious site makes the browser send a request **with your cookies** | `SameSite=Lax/Strict` cookies, CSRF tokens, check the `Origin` header. Not an issue for Bearer tokens in headers. |
| **Clickjacking** | Your site loaded in a hidden iframe | `X-Frame-Options: DENY` / CSP `frame-ancestors` |
| **MITM** | Traffic sniffed | HTTPS everywhere, HSTS, `Secure` cookies |

**CORS** isn't a security attack. It's a browser rule: the server must send `Access-Control-Allow-Origin` for cross-origin JS requests. With cookies, you need `credentials: "include"` + `Access-Control-Allow-Credentials: true` + a specific (non-`*`) origin.

---

## 6. Browser Storage: localStorage vs sessionStorage vs Cookies

| Feature | **localStorage** | **sessionStorage** | **Cookies** |
|---|---|---|---|
| Capacity | ~5–10 MB | ~5 MB | **~4 KB** per cookie |
| Lifetime | **Until manually cleared** | **Until the tab is closed** | Until `Expires`/`Max-Age` (or session end) |
| Scope | Same **origin**, shared across all tabs/windows | Same origin **and same tab** (each tab is separate) | Domain + path. Sent to the server. |
| Sent with HTTP requests? | ❌ | ❌ | ✅ **Automatically** on every matching request |
| Accessible from JS? | ✅ | ✅ | ✅ unless **HttpOnly** |
| API | Sync, strings only | Sync, strings only | `document.cookie` string / `Set-Cookie` header |
| XSS-safe? | ❌ | ❌ | ✅ with HttpOnly |
| CSRF risk? | ❌ | ❌ | ⚠️ yes (mitigate with SameSite) |

```js
// localStorage / sessionStorage share the same API
localStorage.setItem("theme", "dark");
localStorage.getItem("theme");            // "dark" (null if missing)
localStorage.removeItem("theme");
localStorage.clear();

// Only strings: serialize objects
localStorage.setItem("user", JSON.stringify({ id: 1 }));
const user = JSON.parse(localStorage.getItem("user") ?? "null");

// Cross-tab sync: fires in OTHER tabs of the same origin
window.addEventListener("storage", (e) => {
  if (e.key === "logout") window.location.href = "/login";
});
```

```js
// Cookies (server-side set is preferred)
// Set-Cookie: refreshToken=xyz; HttpOnly; Secure; SameSite=Strict; Path=/auth; Max-Age=604800
document.cookie = "lang=en; max-age=31536000; path=/; SameSite=Lax";   // JS can't set HttpOnly
```

### Cookie attributes to know
- `HttpOnly`: JS can't read it (XSS protection).
- `Secure`: sent only over HTTPS.
- `SameSite=Strict | Lax | None`: controls cross-site sending (CSRF). `None` requires `Secure`.
- `Domain`, `Path`, `Expires` / `Max-Age`.

### When to use what
| Use case | Choice |
|---|---|
| Theme, language, UI preferences | **localStorage** |
| Persist a cart / draft for a guest | **localStorage** |
| Multi-step form wizard data for the current tab only | **sessionStorage** |
| One-time state across a redirect (OAuth `state`, PKCE verifier) | **sessionStorage** |
| Session ID / refresh token | **HttpOnly Secure SameSite cookie** |
| Access token | **Memory** (lost on refresh → restored via the refresh cookie) |
| Large structured/offline data | **IndexedDB** (async, hundreds of MB) |
| Cache network responses for offline use | **Cache API + Service Worker** |

### "Where should I store the JWT?" (the most common question)
> "Storing tokens in localStorage is simple and survives refresh, but any XSS can read it. The safer pattern is a short-lived access token in memory, plus a refresh token in an HttpOnly, Secure, SameSite cookie that JS can't read. On page load I call the refresh endpoint to get a new access token. Cookies bring CSRF risk, which I mitigate with SameSite and CSRF tokens. And whatever the storage, the real defence is preventing XSS: escaping, CSP, and sanitizing HTML."

### Storage gotchas
- localStorage is **synchronous**: big reads/writes block the main thread.
- Throws `QuotaExceededError` when full, and can throw in some private modes. Wrap in try/catch.
- Not available during SSR (Next.js): check `typeof window !== "undefined"` or access it inside `useEffect`.
- Never store **sensitive data** (passwords, PII, card details) in web storage.
- Duplicating a tab copies its sessionStorage into the new tab (they then diverge).

---

## 🎤 Interview Questions

1. AuthN vs AuthZ? 401 vs 403?
2. Session vs JWT auth: pros and cons?
3. What's inside a JWT? Is it encrypted? → encoded only, signed.
4. Where would you store tokens and why?
5. How does refresh token rotation work?
6. How do you implement protected routes in React?
7. localStorage vs sessionStorage vs cookies?
8. What are XSS and CSRF, and how do you prevent them?
9. What does HttpOnly / SameSite / Secure do?
10. How do you log a user out across all tabs? → `storage` event / BroadcastChannel.
11. Explain OAuth 2.0 with PKCE at a high level.
