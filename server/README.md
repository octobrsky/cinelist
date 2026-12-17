# CineList API (Server)

Backend service for CineList (Express, MongoDB, JWT cookie auth, TMDB integration).

## Local Setup

1. Install dependencies with `npm install`.
2. Create a `.env` file inside `server/` based on `.env.example` and fill in the required values. Never commit `.env` to Git.
3. Start the server in development mode with `npm run dev`.

## Troubleshooting

- **MongoDB Atlas connection / DNS lookup failed:** Make sure your current IP address is listed under MongoDB Atlas **Security -> Network Access**.
- **Restricted Wi-Fi or VPN:** If a school/dorm network or VPN blocks DNS lookups, disable the VPN or test with a mobile hotspot.
- **Audit warnings after install:** Avoid running `npm audit fix --force`, as it can break pinned package versions.
