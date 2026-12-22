# 15 · OAuth 2.0, OpenID Connect & Google Authentication

## 1. The One-Minute Answer

> **OAuth 2.0** is an **authorization** framework: it lets an app get **limited access** to a user's resources on another service (e.g. read their Google Calendar) **without ever seeing their password**. It issues **access tokens**.
>
> **OpenID Connect (OIDC)** is an **identity layer on top of OAuth 2.0**: it adds an **ID token** (a signed JWT) that tells the app **who the user is**. "Sign in with Google" is OIDC.
>
> For browser apps the recommended flow is the **Authorization Code flow with PKCE**.

| | OAuth 2.0 | OpenID Connect |
|---|---|---|
| Purpose | **Authorization** (access to APIs) | **Authentication** (login / identity) |
| Main token | Access token | **ID token** (JWT) + access token |
| Question answered | "What can this app do on my behalf?" | "Who is this user?" |
| Trigger | `scope=https://www.googleapis.com/auth/calendar.readonly` | `scope=openid email profile` |
| Example | App reads your Google Drive files | "Sign in with Google" |

**Analogy:** OAuth is a **hotel key card**: it opens specific doors (scopes) for a limited time, but it doesn't say who you are. OIDC adds an **ID card** with your name and photo.

> ⚠️ Using a plain OAuth **access token** as proof of login is a classic mistake. Access tokens are meant for the API, not for your app's identity check. Use the OIDC **ID token** (and verify it).

---

## 2. Why OAuth Exists (the problem)

Before OAuth, a third-party app asking "give me your Gmail password so I can import your contacts" meant:
- The app had **full access** to your account.
- You couldn't **revoke** one app's access without changing your password.
- The password was stored in yet another place, so leaks were likely.

OAuth replaces this with **scoped, time-limited, revocable tokens**, and the user logs in **only on the provider's own page**.

---

## 3. Roles & Key Terms

| Term | Meaning | Google example |
|---|---|---|
| **Resource Owner** | The user who owns the data | You |
| **Client** | The app requesting access | Your React app / backend |
| **Authorization Server** | Authenticates the user, gets consent, issues tokens | `accounts.google.com` |
| **Resource Server** | API holding the protected data | Gmail API, Calendar API |
| **Client ID** | Public identifier of your app | `123-abc.apps.googleusercontent.com` |
| **Client Secret** | Private app password, **server-side only** | Never in frontend code |
| **Redirect URI** | Where the provider sends the user back (must be pre-registered and match exactly) | `https://myapp.com/auth/callback` |
| **Scope** | Permissions requested | `openid email profile`, `drive.readonly` |
| **Consent screen** | "App X wants to access…" | Google's consent page |
| **Authorization code** | Short-lived, one-time code exchanged for tokens | `?code=4/0Ab...` |
| **Access token** | Sent to APIs (`Authorization: Bearer`); short-lived (Google: ~1 hour) | `ya29...` |
| **Refresh token** | Gets new access tokens without asking the user again; long-lived | Only with `access_type=offline` |
| **ID token** | Signed JWT with the user's identity (OIDC) | `eyJhbGciOiJSUzI1NiIs...` |
| **state** | Random value to prevent **CSRF** on the callback | Generated per login |
| **nonce** | Random value bound into the ID token to prevent **replay** | OIDC |
| **PKCE** | `code_verifier` / `code_challenge`: proves the same client that started the flow finishes it | Required for SPAs/mobile |

### Public vs confidential clients
- **Confidential client:** can keep a secret (a backend server). Uses a client secret.
- **Public client:** **can't** keep a secret (SPA, mobile app; anyone can read the bundle). Uses **PKCE** instead of a secret.

---

## 4. OAuth 2.0 Grant Types (Flows)

| Flow | Use case | Status |
|---|---|---|
| **Authorization Code + PKCE** | SPAs, mobile, and also server apps | ✅ **Recommended for everything with a user** |
| **Authorization Code** (with client secret) | Traditional server-rendered apps | ✅ (PKCE recommended on top, per OAuth 2.1) |
| **Client Credentials** | Machine-to-machine (service → service), no user | ✅ |
| **Device Authorization** | TVs, CLIs, devices with no browser/keyboard ("go to google.com/device, enter code ABCD") | ✅ |
| **Refresh Token** | Get a new access token | ✅ |
| **Implicit** | Old SPAs: token returned directly in the URL `#fragment` | ❌ **Deprecated**: tokens leak through history/referrer, no refresh tokens |
| **Resource Owner Password** | App collects the username/password directly | ❌ **Deprecated**: defeats the purpose of OAuth |

> **OAuth 2.1** (consolidating best practices): PKCE required for all code flows, Implicit and Password grants removed, exact redirect URI matching, refresh token rotation for public clients.

---

## 5. Authorization Code Flow + PKCE: Step by Step ⭐

```
 ┌────────┐                                ┌──────────────────────┐                ┌──────────┐
 │ User / │                                │ Authorization Server │                │ Resource │
 │Browser │         Client (your app)      │ (accounts.google.com)│                │  Server  │
 └───┬────┘                                └──────────┬───────────┘                └────┬─────┘
     │ 1. Click "Sign in with Google"                  │                                  │
     │──────────────▶ App creates:                     │                                  │
     │                code_verifier (random 43-128 ch) │                                  │
     │                code_challenge = BASE64URL(SHA256(verifier))                        │
     │                state (random), nonce (random)   │                                  │
     │ 2. Redirect ───────────────────────────────────▶│                                  │
     │   /authorize?response_type=code&client_id=...&redirect_uri=...                     │
     │   &scope=openid email profile&state=...&nonce=...                                  │
     │   &code_challenge=...&code_challenge_method=S256                                   │
     │ 3. User logs in at Google + consents            │                                  │
     │ 4. Redirect back ◀──────────────────────────────│                                  │
     │   https://myapp.com/callback?code=AUTH_CODE&state=...                              │
     │ 5. App checks state matches ✔                   │                                  │
     │ 6. POST /token  code + code_verifier (+ client_secret if backend) ─▶│              │
     │                                                  │ verifies SHA256(verifier)==challenge
     │ 7. ◀──── { access_token, id_token, refresh_token?, expires_in } ────│              │
     │ 8. Verify ID token (signature, iss, aud, exp, nonce) → user is logged in           │
     │ 9. Call API with Authorization: Bearer access_token ──────────────────────────────▶│
```

### Why PKCE matters
If a malicious app or a leaked log captures the **authorization code** on the redirect, it still can't exchange it, because the attacker doesn't have the **code_verifier** that only lives in the original client. That's why public clients can safely use the code flow without a client secret.

### Generating PKCE values in the browser
```js
function base64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function createPkce() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const challenge = base64url(digest);
  return { verifier, challenge };
}

// Before redirecting: store verifier + state in sessionStorage (survives the redirect, tab-scoped)
const { verifier, challenge } = await createPkce();
const state = crypto.randomUUID();
sessionStorage.setItem("pkce_verifier", verifier);
sessionStorage.setItem("oauth_state", state);

const params = new URLSearchParams({
  client_id: GOOGLE_CLIENT_ID,
  redirect_uri: "https://myapp.com/auth/callback",
  response_type: "code",
  scope: "openid email profile",
  state,
  code_challenge: challenge,
  code_challenge_method: "S256",
});
window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
```
> In practice, use a library (oidc-client-ts, Auth.js, Firebase, Auth0/Keycloak SDKs) rather than hand-rolling this. But you should be able to **explain** every parameter.

---

## 6. Tokens in Depth

### ID token (OIDC): a JWT
```json
{
  "iss": "https://accounts.google.com",          // issuer: must be Google
  "aud": "123-abc.apps.googleusercontent.com",   // audience: must be YOUR client ID
  "sub": "110169484474386276334",                // stable unique Google user ID → use THIS as the key
  "email": "user@gmail.com",
  "email_verified": true,
  "name": "Asha K",
  "picture": "https://lh3.googleusercontent.com/...",
  "hd": "company.com",                           // Google Workspace domain (if any)
  "nonce": "abc123",
  "iat": 1765360000,
  "exp": 1765363600                              // ~1 hour
}
```
**Verify before trusting:** signature (against Google's public keys at the JWKS endpoint), `iss`, `aud` = your client ID, `exp` not passed, `nonce` matches, and `email_verified` if you rely on email.

> 🔑 Use **`sub`** as the user's primary identifier, not email. Emails can change, and `sub` is stable per Google account.

### Access token vs ID token vs refresh token

| | ID token | Access token | Refresh token |
|---|---|---|---|
| Audience | **Your app** | **The API** (resource server) | Authorization server |
| Format | Always JWT | Opaque or JWT (Google's are opaque) | Opaque |
| Use | Know who logged in | Call APIs | Get new access tokens |
| Lifetime | ~1h | ~1h (Google) | Long (until revoked) |
| Send to your backend? | ✅ to establish a session | Only if the backend calls the API | Keep server-side |

### Refresh tokens with Google
- Only returned if you request **`access_type=offline`**, and typically only on the **first** consent. Use `prompt=consent` to force it again.
- Store refresh tokens **server-side, encrypted**. Never in localStorage.
- Revoke via `https://oauth2.googleapis.com/revoke?token=...` (e.g. on account disconnect).
- Users can revoke app access at myaccount.google.com → Security → Third-party apps.

---

## 7. Google Authentication in Practice

### Setup (Google Cloud Console)
1. Create a project → **APIs & Services → OAuth consent screen**: app name, logo, support email, scopes, **test users** while in "Testing" mode.
2. **Credentials → Create OAuth client ID → Web application**.
3. Add **Authorized JavaScript origins** (`http://localhost:5173`, `https://myapp.com`) and **Authorized redirect URIs** (exact match!).
4. Copy the **Client ID** (public). The **Client Secret** goes only in backend env variables.
5. Sensitive or restricted scopes (Gmail, Drive) require **Google verification** before going public.

### Option A: Google Identity Services (GIS) "Sign in with Google" button + One Tap
GIS is Google's current library. The old `gapi.auth2` / Google Sign-In platform library is **deprecated**.

Using `@react-oauth/google` (a wrapper around GIS):
```tsx
// main.tsx
import { GoogleOAuthProvider } from "@react-oauth/google";
<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
  <App />
</GoogleOAuthProvider>

// LoginPage.tsx: returns an ID token ("credential") directly
import { GoogleLogin, useGoogleOneTapLogin } from "@react-oauth/google";

function LoginPage() {
  const { setUser } = useAuth();

  const handleCredential = async (credentialResponse) => {
    // credentialResponse.credential = Google ID token (JWT)
    const res = await fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",                          // receive the HttpOnly session cookie
      body: JSON.stringify({ idToken: credentialResponse.credential }),
    });
    if (!res.ok) throw new Error("Login failed");
    setUser(await res.json());
  };

  useGoogleOneTapLogin({ onSuccess: handleCredential, onError: () => {} }); // optional One Tap prompt

  return <GoogleLogin onSuccess={handleCredential} onError={() => alert("Login failed")} />;
}
```

**Backend: verify the ID token and create your own session** (Node/Express):
```js
import { OAuth2Client } from "google-auth-library";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

app.post("/api/auth/google", async (req, res) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken: req.body.idToken,
      audience: process.env.GOOGLE_CLIENT_ID,          // must match YOUR client ID
    });
    const p = ticket.getPayload();                      // signature, iss, exp checked by the library
    if (!p.email_verified) return res.status(401).json({ error: "Email not verified" });
    // optional: restrict to a company domain
    // if (p.hd !== "company.com") return res.status(403).end();

    const user = await db.user.upsert({                 // find or create by Google `sub`
      where: { googleId: p.sub },
      create: { googleId: p.sub, email: p.email, name: p.name, avatar: p.picture },
      update: { name: p.name, avatar: p.picture },
    });

    const sessionToken = signAppJwt({ userId: user.id, role: user.role }); // YOUR token, not Google's
    res.cookie("session", sessionToken, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 7 * 864e5 });
    res.json({ id: user.id, name: user.name, email: user.email, avatar: user.avatar });
  } catch {
    res.status(401).json({ error: "Invalid Google token" });
  }
});
```
> **Key point:** Google proves identity **once**. After that, your app issues **its own session** (HttpOnly cookie or your own JWT). You don't send Google's token on every request to your API.

### Option B: Authorization Code flow (when you need Google APIs / offline access)
```tsx
import { useGoogleLogin } from "@react-oauth/google";

const login = useGoogleLogin({
  flow: "auth-code",                                    // returns a code, not tokens
  scope: "openid email profile https://www.googleapis.com/auth/calendar.readonly",
  onSuccess: async ({ code }) => {
    await fetch("/api/auth/google/code", { method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
  },
});
<button onClick={() => login()}>Connect Google Calendar</button>
```
```js
// Backend exchanges the code using the CLIENT SECRET (never exposed to the browser)
const oauth = new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, "postmessage"); // "postmessage" for the GIS popup code flow
const { tokens } = await oauth.getToken(req.body.code);   // { access_token, refresh_token?, id_token, expiry_date }
// verify tokens.id_token, store refresh_token encrypted, create a session
```

### Option C: Auth libraries / providers (what most real apps use)
| Tool | Notes |
|---|---|
| **Auth.js (NextAuth)** | Next.js: add `Google` provider with ID + secret; handles the code flow, state, PKCE, sessions and callbacks |
| **Firebase Authentication** | `signInWithPopup(auth, new GoogleAuthProvider())`; backend verifies the Firebase ID token with the Admin SDK |
| **Auth0 / Okta / Clerk / Cognito / Supabase Auth** | Hosted identity; Google is one "social connection" |
| **Keycloak** | **Identity brokering**: add Google as an Identity Provider; users click "Google" on the Keycloak login page, and your app still only talks to Keycloak |

```ts
// Next.js App Router with Auth.js (v5)
// auth.ts
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],                     // reads AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET from env
  callbacks: {
    async signIn({ profile }) { return profile?.email_verified === true; },
    async session({ session, token }) { session.user.id = token.sub!; return session; },
  },
});
// app/api/auth/[...nextauth]/route.ts
export const { GET, POST } = handlers;
// Server Component
const session = await auth(); if (!session) redirect("/login");
```

### Keycloak + Google (link to your resume)
> "In Keycloak you can add Google as an **Identity Provider** (identity brokering). The React app keeps using Keycloak's OIDC flow; Keycloak redirects to Google, receives the Google identity, maps it to a Keycloak user (first-login flow), and issues **Keycloak tokens** with **our** roles. So the app gets social login without changing frontend code, and authorization stays centralised in Keycloak."

---

## 8. Where to Store What (frontend)

| Item | Where |
|---|---|
| Google **Client ID** | Frontend env var (public) ✅ |
| **Client Secret** | Backend env only ❌ never in frontend |
| `state`, `code_verifier`, `nonce` during the redirect | **sessionStorage** (tab-scoped, survives the redirect) or memory for popup flows |
| Google ID token | Send to the backend once, then discard |
| Your app session | **HttpOnly, Secure, SameSite cookie** |
| Access token (if the SPA calls Google APIs directly) | **Memory** only |
| Refresh token | **Backend database, encrypted** |

→ Full storage comparison in [07-Auth-Storage](07-Auth-Storage.md#6-browser-storage-localstorage-vs-sessionstorage-vs-cookies).

---

## 9. Security Checklist & Common Attacks

| Threat | Mitigation |
|---|---|
| **CSRF on the callback** (attacker makes you log in to *their* account) | Random `state`, verified on return |
| **Authorization code interception** | **PKCE** |
| **ID token replay** | `nonce`, `exp` check |
| **Token meant for another app** (confused deputy) | Verify `aud` == your client ID |
| **Open redirect / redirect URI manipulation** | Exact-match registered redirect URIs; no wildcards |
| **Token leakage via URL** | Don't use the implicit flow; tokens never in query strings |
| **XSS stealing tokens** | No tokens in localStorage; HttpOnly cookies; CSP; sanitise HTML |
| **Trusting unverified email** | Check `email_verified`; key users on `sub` |
| **Account takeover via email linking** | Only auto-link an existing account by email if the provider says it's verified, otherwise ask the user to confirm |
| **Over-requesting scopes** | Least privilege; **incremental authorization** (request extra scopes only when the feature is used) |
| **Leaked client secret** | Server-only env vars / secrets manager; rotate if exposed |

---

## 10. Logout with Google / OAuth

- **Your app's logout** = destroy **your** session (clear the cookie, delete the server session, clear client state). That's usually all you need.
- It does **not** log the user out of Google itself, and you shouldn't. The user expects to stay signed in to Gmail.
- With GIS One Tap, call `google.accounts.id.disableAutoSelect()` on logout so it doesn't silently sign them back in.
- To **disconnect** your app's access (e.g. "Unlink Google"), revoke the token: `google.accounts.oauth2.revoke(token)` or the revoke endpoint.
- With **Keycloak/Auth0** as a broker: logging out of the IdP ends the SSO session across your apps (RP-initiated logout via the `end_session_endpoint`).

---

## 11. Related Concepts

- **SSO (Single Sign-On):** log in once, access many apps. Usually built on OIDC or SAML.
- **SAML 2.0:** older XML-based enterprise SSO (Okta/ADFS ↔ enterprise apps). OIDC is the modern JSON/JWT alternative.
- **Social login:** OIDC/OAuth with Google, GitHub, Microsoft, Apple. GitHub is OAuth-only (no ID token, so you call `/user` with the access token).
- **Identity Provider (IdP)** vs **Service Provider / Relying Party (RP):** Google/Keycloak vs your app.
- **Discovery document:** `https://accounts.google.com/.well-known/openid-configuration` lists the authorize/token/userinfo/JWKS endpoints.
- **JWKS:** the public keys used to verify JWT signatures (`https://www.googleapis.com/oauth2/v3/certs`). Libraries cache them and handle rotation.
- **UserInfo endpoint:** returns profile claims for an access token.
- **Token introspection:** a resource server asks the auth server whether an opaque token is valid.
- **Incremental authorization:** ask for basic login first, and request Drive/Calendar scopes later only when needed.
- **Passkeys (WebAuthn):** passwordless login with device biometrics. Increasingly offered alongside social login.

---

## 🎤 Interview Questions & Short Answers

1. **What is OAuth 2.0?** → An authorization framework for delegated, scoped, revocable API access without sharing passwords.
2. **OAuth vs OIDC?** → OAuth = authorization (access token). OIDC = authentication on top (ID token JWT).
3. **Authentication vs authorization?** → Who you are vs what you can do (401 vs 403).
4. **Explain the Authorization Code flow.** → Redirect to authorize → login/consent → redirect back with code + state → exchange code (+ verifier/secret) for tokens → verify the ID token → create a session.
5. **What is PKCE and why?** → A verifier/challenge pair that makes a stolen auth code useless; it lets public clients (SPA/mobile) use the code flow safely.
6. **Why is the implicit flow deprecated?** → Tokens are returned in the URL (leak via history/referrer/logs), there are no refresh tokens, and it's vulnerable to injection.
7. **What is the `state` parameter?** → A random value that protects the callback against CSRF.
8. **What is `nonce`?** → It binds the ID token to the request to prevent replay.
9. **Access token vs ID token vs refresh token?** → Access is for the API; ID is identity for the app; refresh gets new access tokens.
10. **How do you implement "Sign in with Google" in React?** → GIS / `@react-oauth/google` → send the ID token to the backend → `verifyIdToken` (audience) → upsert the user by `sub` → issue our HttpOnly session cookie.
11. **Why verify the Google token on the backend?** → The client can be tampered with. Only a server-side signature + `aud` + `iss` + `exp` check proves the token is genuine and meant for us.
12. **Which user field should be the primary key?** → `sub`, not email.
13. **Where do you store the client secret?** → Backend only. SPAs use PKCE, not secrets.
14. **How do you get a Google refresh token?** → `access_type=offline` (and `prompt=consent`). Store it encrypted server-side.
15. **What happens on logout?** → Clear our session. Don't log the user out of Google. `disableAutoSelect` for One Tap. Revoke only to disconnect.
16. **What scopes would you request for login only?** → `openid email profile`.
17. **Client Credentials flow: when?** → Service-to-service, with no user.
18. **How does social login work with Keycloak?** → Identity brokering: Google as an IdP inside Keycloak, and the app still receives Keycloak tokens with our roles.
19. **What is SSO, and how is it different from OAuth?** → SSO is the user experience (log in once). OIDC/SAML are protocols that implement it. OAuth alone is authorization.
20. **What does an attacker gain if they steal an authorization code (with PKCE)?** → Nothing. They can't exchange it without the code_verifier.

## ⚠️ Traps
- Saying "OAuth is an authentication protocol". It's **authorization**. OIDC adds authentication.
- Decoding the JWT on the frontend and trusting it **without verifying the signature** on the server.
- Putting the **client secret** in a React `.env` file. Anything with a `VITE_`/`NEXT_PUBLIC_` prefix ends up in the bundle.
- Redirect URI mismatch errors (`redirect_uri_mismatch`) from trailing slashes, http vs https, or localhost ports. They must match **exactly**.
- Consent screen left in "Testing" mode means only listed test users can log in.
- Expecting a refresh token on every login. Google returns it only on the first consent unless you use `prompt=consent`.
- Linking accounts by email without checking `email_verified`.
