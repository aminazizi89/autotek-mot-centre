AUTOTEK MOT CENTRE WEBSITE

Files:
- index.html: public website and MOT appointment request form
- assets/autotek-logo.jpeg: supplied AutoTek logo
- functions/api/appointments.js: stores appointment requests in Cloudflare D1
- functions/api/admin-appointments.js: token-protected admin list endpoint
- admin.html: private-by-token appointment viewer at /admin.html
- schema.sql: create the bookings table in D1
- wrangler.toml: Cloudflare Pages configuration; replace the D1 database ID

IMPORTANT DEPLOYMENT STEPS
1. Create a Cloudflare D1 database named autotek-bookings.
2. Run schema.sql against that D1 database.
3. Copy the database ID into wrangler.toml, replacing the placeholder.
4. In Cloudflare Pages project settings, bind D1 database as DB (production and preview if used).
5. Add an encrypted Pages secret named ADMIN_TOKEN with a long random value. Do not commit this value to GitHub.
6. Connect the GitHub repository to Cloudflare Pages. Set build command to blank/no build and output directory to / (root).
7. Add www.autoteknewcastle.co.uk as a custom domain in Pages. Ensure DNS is managed by Cloudflare and follow the domain activation instructions.

Booking requests are NOT confirmed automatically. The site tells customers AutoTek will contact them to confirm. The admin page requires the ADMIN_TOKEN secret and lists up to 200 recent requests. It does not currently send email or SMS notifications, and it does not provide status editing.

Before going live, test a booking end-to-end and verify it appears in /admin.html. Protect the admin page with Cloudflare Access as an additional security layer if possible. Do not publish the ADMIN_TOKEN in source files or share it with customers.
