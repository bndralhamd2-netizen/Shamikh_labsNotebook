# SHAMIKH LABS

Static frontend served by GitHub Pages. The current published configuration points to the disposable Apps Script development web app for testing; it contains no production endpoint or credentials. The backend remains protected by Google account access and its authorization check.

The app loads `phase2-ui.js` and `phase2-ui.css` using relative paths from `index.html`, so the assets work from the repository root on GitHub Pages. Its API URL uses a versioned local-storage key so older saved endpoints are not carried forward.
