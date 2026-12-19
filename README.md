# Portfolio_Admin

## Connect to the backend

The local Vite server proxies `/api` to `http://127.0.0.1:5001`. Start the
backend, then run `npm run dev`. The backend must have an initial admin account
seeded; the sign-in page does not create accounts because the API only provides
login.

For a deployed frontend without the Vite proxy, set `VITE_API_BASE_URL` to the
backend API root, including `/api` (for example, `https://api.example.com/api`).
See [Admin_Routes.md](./Admin_Routes.md) for the routes and auth contract.
