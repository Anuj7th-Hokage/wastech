# SG-Wastech

Run `npm run dev` to start the Vite app. Vehicle tracking uses labeled demo GPS
records by default.

The dashboard's fleet map starts a simulation of three vehicles along mapped
Hyderabad airport roads. Pause or resume it in the map header. The road circuits
are bundled with the app; only the Esri satellite or OpenStreetMap street tiles
need an internet connection. Opening one of those vehicles continues with a
single-vehicle moving simulation on its dedicated tracking page.

## Live GPS

Set `VITE_GPS_API_URL` in `.env.local` to a GPS endpoint, such as `/api/gps`,
and restart the dev server or rebuild. The dashboard and tracking page poll the
endpoint after each 15-second refresh interval. This endpoint should return
`{ "points": [...] }` for both requests:

- `GET /api/gps` returns the latest available sample for each vehicle.
- `GET /api/gps?vehicleId=2&date=2026-01-15` returns the samples for the requested vehicle and local date.

Each sample should use the app's numeric `vehicleId`, an ISO `LocationTime`
with the site's timezone offset, and `Latitude` and `longitude` for the map
position. Optional fields are `id`, `address`, `DeviceStatus` (`online` or
`offline`), `Speed` in km/h, `BatteryPercent`, `IsIgnitionOn`, and
`IgnitionChangeTime`. Keep provider credentials on the server. A cross-origin
endpoint must allow requests from the app through CORS.

## React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
# wastech
