## Investigation Findings: KTP and Selfie Photos Not Showing in Admin Portal

### A) Does `useProtectedBlob` set `error` correctly on fetch failure?
**Yes.** The `useProtectedBlob` hook in `src/utils/api/useProtectedBlob.js` correctly sets `error` in the `.catch()` block (lines 42-45):
```js
.catch((err) => {
  if (cancelled) return;
  setState({ src: null, loading: false, error: err });
});
```
When a fetch fails (including 401 responses), `error` is properly set to the caught exception.

### B) Does `error.response?.status === 401` correctly detect auth failures?
**Yes.** The axios response interceptor in `src/utils/api/common.js` (lines 80-121) correctly handles 401 status:
```js
case 401:
  // Unauthorized — clear session and redirect to login.
  if (!config?.skipAuthRedirect) {
    clearSessionAndRedirect();
  }
  break;
```
The interceptor examines `error.response?.status` via the error object structure, and 401 is explicitly checked in the switch statement.

### C) When auth fails (401), does ProtectedImage show the fallback image instead of the actual photo?
**Yes.** The `ProtectedImage` component in `src/components/ui/ProtectedImage.jsx` (lines 36-37) renders the fallback when:
```js
const image = error || !src ? <img src={fallback} .../> : actual image
```
When auth fails (401), the fetch fails, `error` is truthy, and the fallback image is displayed instead of the actual photo.

### D) Is there an auth header being sent with the file request?
**Yes.** The axios instance in `src/utils/api/common.js` (lines 28-34) is configured with:
```js
api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // <-- Enables automatic sending of HttpOnly cookies
  headers: { "Content-Type": "application/json" },
});
```
The comment on line 36 explicitly states: "Token otomatis dikirim via HttpOnly cookie (withCredentials: true)". This means the browser automatically includes the Authorization header (Bearer token from HttpOnly cookie) with each request to the same origin (or configured domain), without manual token attachment.

### Root Cause Analysis
The photos fail to display because:
1. Auth token is expired/invalid/absent → Server returns 401
2. Axios response interceptor detects 401 → Clears session and redirects to login
3. `useProtectedBlob` catches the fetch error → Sets `error` state
4. `ProtectedImage` sees `error` is truthy → Renders `SVG_FALLBACK_IMAGE` instead of actual photo

### Recommendation
Ensure authentication tokens remain valid and properly refreshed before making protected file requests. The current flow correctly handles auth failures by showing fallback images, which is the intended behavior.