WEATHERPRO WEBSITE STARTER
=========================

Included:
- Responsive WeatherPro weather dashboard
- Live current weather and 24-hour forecast
- 14-day forecast
- City search worldwide using Open-Meteo geocoding
- Browser location button (requires HTTPS or localhost and user permission)
- Light/dark theme toggle
- Advertising placeholder
- Starter About and Privacy pages
- Basic SEO title and description

RUN LOCALLY:
1. Extract this folder.
2. Open index.html in your browser to preview (city search and weather generally work).
3. For best geolocation support, serve the folder from localhost:
   - Install Python if needed
   - Open PowerShell in this folder
   - Run: python -m http.server 8000
   - Visit: http://localhost:8000

PUBLISH:
Upload these files to a static hosting service such as GitHub Pages or Cloudflare Pages.
Use HTTPS for browser location permission.

IMPORTANT BEFORE PUBLIC LAUNCH:
- Replace/confirm contact and legal details.
- Review Open-Meteo terms and attribution requirements.
- Add real AdSense code only after approval; do not click your own ads.
- Add proper privacy/cookie disclosures if using ads, analytics or tracking.
- Add real app store link once the Android listing is public.
- This starter uses Open-Meteo forecast/geocoding APIs. AQI and visibility are placeholders and need a separate API/data integration to show verified live values.
