# OctoMinds public website — phases 0–2 and 4–6
From repository root, install Python dependencies in a virtual environment and build:

    pip install -r requirements.txt && npm --prefix website ci --include=dev && npm --prefix website run build

Run python -m website.preview and open http://127.0.0.1:4195/website/. Keep website/.website-key private. Use synthetic information only. Run python -m website.test_flow for isolated checks.

Render: keep the service root at the repository root. Use the build command above and uvicorn api.main:app --host 0.0.0.0 --port $PORT. Existing Turso settings are reused with website_leads and website_posts tables. Set WEBSITE_ADMIN_TOKEN to a random secret of at least 32 characters. Never expose these as NEXT_PUBLIC variables. The single staff token authorizes all centres. Before collecting family data, arrange individual staff access, abuse prevention, privacy and retention review, backups and staging checks. No automated messages or calendar reservations are sent.

Staff publishing accepts hosted HTTPS image or video links and WebVTT captions. Use approved media with CORS enabled for video and captions. Uncheck Publish to withdraw a post.

## Editorial inventory and launch checks
Source reviewed 15 December 2026 at https://www.octominds.co.in/ including internal Programs, About, Contact, Gallery and Admissions screens.
- Preserve the horizontal logo, seven locality names, main phone, email, Three Hearts story and settling-first philosophy. Confirm opening year (2019), contact routing and list of centres with management.
- Programs currently lists playgroup at 2–3 while admissions lists 1.5–2.5. Obtain one academic-year cutoff table. Leave ages, fees, testimonials, family counts and credentials unpublished until verified.
- Confirm daycare locations, evening schedules, inclusion services and the teaching team's Panch Tatva terminology. Activity examples are original editorial suggestions. Request approved founder bios, portraits, leadership history and a representative daily timetable.
- Verify image provenance and reuse permission for play.jpg (existing site kids-philosophy-DOZb0KA9.png). Replace with consent-cleared campus photography before launch if uncertain.
- WhatsApp shortcuts use the central number. Application and visit forms save separately. Visit dates require staff confirmation.
- Preserve the existing site until later phases cover admissions, fee tools, tracking, centre pages, partnership, gallery, careers, legal pages and login. Map legacy links including program anchors to new URLs before changing DNS. Test shared links on the final host.
