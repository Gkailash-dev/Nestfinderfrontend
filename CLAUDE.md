# CLAUDE.md

NestFinder frontend: a React 19 + Vite 7 single-page app for browsing and listing rental properties (houses, parking, shops). The backend is a separate Spring Boot + MongoDB repo; this repo is UI only. Deployed on Vercel (Preview per PR, Production from `main`).

## Commands
- `npm ci` install, `npm run dev` dev server, `npm run build` production build, `npm run lint` ESLint.
- There is no test runner. Check UI changes with Playwright against a mocked API (route `**/nestfinder-2.onrender.com/**`), not the live backend.
- Lint enforces React Compiler rules: no synchronous `setState` in effects, and component files may only export components (put helpers in `src/components/propertyUtils.js`).

## Structure
- `src/main.jsx` -> `src/App.jsx` (react-router routes: `/`, `/login`, `/signup`, `/add-property`, `/admin/dashboard`, `/user/user_product`). `vercel.json` rewrites every path to `/` for SPA routing.
- `src/pages/`: one file per route. `src/components/`: `Navbar`, `Footer`, `AuthLayout`, `PropertyCard`, `PropertyDialog`, `PropertyArt` (SVG placeholder when a listing has no photo), `Icons`, `propertyUtils.js`, `useAuth.js`.
- `src/index.css` is the single design system (cream and coral CSS variables, `.btn`, `.card`, `.input`, `.chip`, dialog, table). Style with these classes; do not add per-page colour schemes.
- `src/services/api.js`: `apiFetch` sends cookies (`credentials: include`). `API_BASE` is `VITE_API_BASE` or `https://nestfinder-2.onrender.com`. `Login`, `Signup` and `AddProperty` call the backend with axios and a hardcoded URL.

## Backend contract (do not change from the frontend)
`/all`, `/search?keyword=`, `/counts` (houses, parking, shop), `POST /add` (multipart: ownerName, phoneNumber, email, propertyType, location, rent, description, imageUrls (file), advancePayment), `POST /adduser` and `POST /login` (form encoded), `/who`, Google at `/oauth2/authorization/google`, `/admin/getuser`, `DELETE /admin/delete/{id}`, `DELETE /admin/deletepro/{id}`.

## Auth and data notes
- Login state: localStorage `role`, `loggedIn`, `token`, `user`; favourites are in `favorites`. `/who` returns `{who, role}`, or `Guest` when logged out; it may come back as plain text. `useAuth` trusts the server over the saved flag.
- Login redirects with `window.location.origin` (never a hardcoded domain, or the saved flag is lost on other domains).
- Add property is deliberately open to guests (the backend `/add` is public). The admin page has no route guard.
- Property types are lowercase: `house`, `parking`, `shop`. Listing image field is `imageUrls` (one URL string).

## Workflow
- Branch from `main`, push, and open a PR only when asked. Merging `main` triggers the Production deploy.
- Do not commit `dist/` or `node_modules/`.
