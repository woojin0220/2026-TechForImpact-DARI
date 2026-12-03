# Photo preparation: Naver Maps handoff

Scheduler → Preparation → Photo → Photo size and studios.

- Shows the photo dimensions, recency, quantity and original-form source.
- “Find studios near me” opens a Naver Maps search for `내 주변 증명사진`.
- Location permission, the current-location button, nearby results and routing are handled by Naver Maps. DARI does not read, transmit or save GPS coordinates. The user may need to allow location access or press the current-location button in Maps.
- An alternative search accepts a station, area or office name. Unfinished appointments supply suggested places; appointment notes and application answers are never included in the query.
- Android uses the official `nmap://search?query=...&appname=...` scheme. If the Naver Maps app is unavailable, the native bridge opens the HTTPS search URL in the browser. Web builds use the HTTPS search URL directly. A visible web-map link remains available.
- A Korean phrase can be shown or copied to request one printed 3.5 × 4.5 cm photo. It does not imply any studio is certified or that map results meet submission requirements.
- Korean, English, French, Russian, Arabic and Persian interface copy; the phrase intended for the studio remains Korean.

No map SDK, API key, background location permission, geocoding service or application-data upload was added.

Reference: [Naver Maps URL scheme](https://guide-gov.ncloud-docs.com/docs/naveropenapiv3-maps-url-scheme-url-scheme).
