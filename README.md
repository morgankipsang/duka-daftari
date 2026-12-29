# Duka Daftari

Offline-first credit and inventory management prototype for small retail shops in Kenya.

## Features
- Shop sign up and login, with password reset by recovery code
- Encrypted records on the device (PBKDF2 and AES-256-GCM)
- Cash, M-Pesa and credit sales (M-Pesa codes are typed in by hand)
- Stock with low-stock warnings, editing and deletion
- Sale and repayment confirmation, reversal, and input checks
- Customer credit limits, repayments and reminder text
- Encrypted backup and restore; works offline after the first visit

## Run locally
    python -m http.server
Then open http://localhost:8000

## Files
- supabase.sql: database tables and access rules
- index.html: interface, screens, rules, encryption and storage
- sw.js: offline caching (change the cache name after updates)
- manifest.json, icons/: install settings

## Limitations
Cloud sync is optional (Supabase; run supabase.sql first). Cloud records are not end-to-end encrypted, there is no cloud password reset, and two offline phones can oversell the same stock. A lost password and recovery code cannot be recovered.
Do not upload backup text or real customer details to this repository.
