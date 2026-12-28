# Duka Daftari

Offline-first credit and inventory management prototype for small retail shops in Kenya.

## Features
- Cash, M-Pesa and credit sales (M-Pesa codes are typed in by hand)
- Stock with low-stock warnings
- Customer credit limits, repayments and reminder text
- Backup and restore; works offline after the first visit

## Run locally
    python -m http.server
Then open http://localhost:8000

## Files
- index.html, styles.css: interface
- app.js: screens, rules and storage
- sw.js: offline caching (change the cache name after updates)
- manifest.json, icons/: install settings

## Limitations
One device, no login, no encryption and no server sync. Records are stored in the browser.
Do not upload backup text or real customer details to this repository.
