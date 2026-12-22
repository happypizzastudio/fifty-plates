# Fifty Plates

An offline iPhone web app for collecting photos of US state license plates. Photos and notes stay on the phone in IndexedDB; the host only serves the empty app.

- `public/`: the app (`index.html`, `store.js`, `sw.js`, `manifest.webmanifest`)
- `build.mjs`: copies the Barlow fonts and makes the icons from the Twemoji US flag (CC-BY 4.0)

Run `npm install && npm run build`, then serve `public/` over HTTPS or localhost.

After changing the app, raise the version at the top of `public/sw.js` so installed phones pick up the update. Keep the same web address: saved plates are tied to it.
