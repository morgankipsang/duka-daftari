# Duka Daftari

Offline-first credit and inventory management prototype for small retail shops in Kenya.

## Features
- Shop sign up and login, with password reset by recovery code
- Encrypted records on the device (PBKDF2 and AES-256-GCM)
- Cash, M-Pesa and credit sales (M-Pesa codes are typed in by hand)
- Stock with low-stock warnings and item deletion
- Customer credit limits, repayments and reminder text
- Encrypted backup and restore; works offline after the first visit

## Run locally
    python -m http.server
Then open http://localhost:8000

## Files
- index.html: interface, screens, rules, encryption and storage
- sw.js: offline caching (change the cache name after updates)
- manifest.json, icons/: install settings

## Limitations
No server sync. Records are stored in the browser on one device. A lost password and recovery code cannot be recovered.
Do not upload backup text or real customer details to this repository.
