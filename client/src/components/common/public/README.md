# Public portfolio UI

The public website uses a scoped theme in `src/styles/public.css`. Its ivory, forest-green and editorial styles do not replace the admin theme.

Reusable components live here: header, footer, portrait, section heading, project/service cards, contact CTA, form field and data states. Page composition remains in `src/pages/public`; the homepage hero is in `src/components/home/Hero.jsx`.

## Change the portrait

Open **Admin → Site Settings → Profile photo URL**, enter a direct image URL and save. `settings.profileImageUrl` is returned by `/api/site-data` and displayed in the hero and About page. The portrait frame uses initials when the URL is missing or fails to load. No stock portrait is presented as the owner.

The backend schema is extended by `server/sql/004_profile_photo.sql`. Run migrations and restart the backend after updating an already-running installation. Changing the photo does not require editing frontend code.

Developer name/initials and baseline service copy are in `src/config/portfolio.js`. Published projects, configured services, skills, testimonials and portfolio settings continue to use the Redux/API data flow. Default service descriptions are only baseline copy when no service records are configured; no example projects, reviews or performance statistics are fabricated.
