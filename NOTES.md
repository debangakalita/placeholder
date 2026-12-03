# Where we are (handoff notes)

Read `CLAUDE.md` first. This file is the short state of the build, for starting a new chat.

Live app: https://placeholder-three-flax.vercel.app (Vercel deploys every push to `main`).

## Done
- Add a photo to a Pin only place (4 Dec, option A from the "Pin only: Add picture options" canvas, https://claude.ai/artifact/5yV3bhHzZ5nEuQFCtxca8P, then changed to gallery only). The dashed pin card in Places shows an 88 px photos button, "Add a photo / Pick one from your phone", and "Edit details" (flips the card). The button is a file picker (accept image/*): the picked photo is cut to 3:4 and shrunk like a camera shot (src/lib/image.js), the place becomes kind 'photo' (same id, location, title, note, groups) and "Photo added" shows on the card. No camera mode: a first version opened the camera for the place; Debanga changed it to gallery only. iPhone's picker may still offer "Take Photo" itself; that's the phone, not us. No retake/replace photo yet. Sync needed no change (an unsynced place with a photo and no photoPath uploads it; other phones download it on pull).
- New save animation tried and reverted (17 Nov): back to the old Saved screen (photo drops into the pin, title, back to camera after 2 s). The trial is in git history ("Save animation: photo morphs into the pin…") if we want to revisit it.
- Groups (17 Nov), replacing tags. Mockups: "Groups feature" canvas. A place can be in several groups or none.
  - Preview: "+" circle (88 px, bottom left, opposite Save) opens the picker sheet (src/components/GroupPicker.jsx): dashed "New group" row (type + Create), groups with latest-photo thumbnail + count, green tick / dashed empty circle, Done. Picked groups show as pills under the note.
  - Places "…" menu → Groups (src/screens/GroupsScreen.jsx): two per row, newest photo as cover, dashed "New group" tile. Opening a group filters the same viewer, filmstrip, grid and map; top bar shows "Name · N places" and a back arrow; its "…" menu has Rename group / Delete group (deleting never deletes places). Empty group has its own dashed card.
  - Card back: "Groups" pills + dashed "+ group" open the same picker (tags removed). On very narrow cards (<240 px) the pills scroll sideways in one row.
  - Data: IndexedDB v2 adds a `groups` store; places keep `groups: [ids]`. Supabase migration add_groups: `groups` table (owner-only rules) + `places.group_ids uuid[]`. Sync pushes groups before places, newest change wins. Old tags are ignored and cleared on next upload. Tested: privacy (another user sees nothing), old-phone upgrade, 320–430 px widths.
- Retake cross visibility (17 Nov): it disappeared on dark photos. Now a near-solid dark circle (rgba 28,28,28,0.86) with a thin light ring (white 28%) and a soft background blur, so it reads on dark and bright photos alike.
- Preview (14 Nov): Retake is now a cross on the photo's top-left corner (44 px, see-through black circle, white cross) so it can't be hit by the thumb by mistake; tags (+ tag) moved into the bottom bar on the left, next to the 88 px Save on the right; title has the full width again.
- Preview option D tried and reverted (14 Nov): back to the same-size 88 px cross + Save circles with tags beside the title.
- Preview layout (14 Nov): Retake is now a cross icon in an 88 px circle, same size as Save (both 64 px while typing), no text label. Tags moved to the right of the title, top-aligned with it (title keeps at least 54% of the width; tags stack downward, right-aligned).
- Logo back to option 2a "spot as the o" (14 Nov): dashed-box trial reverted; SW cache bumped to v4 so phones that got the dashed box refresh.
- Logo (14 Nov): option 2a "spot as the o" from the Placeholder logo directions canvas. Fredoka SemiBold turned into vector paths (no font download); wordmark replaces the dashed text in the camera top bar; new app icon (green spot on black) for home screen, Android and favicon; service worker cache bumped to v2 so installed apps refresh. Files: src/components/Logo.jsx, src/assets/logo-wordmark.json, public/logo.svg, public/icon*.
- Tags are pills (14 Nov): "+ tag" (dashed) and added tags (solid) are fully rounded, on the preview and on the card back. Style guide corners updated (was 4 px).
- Tappable location in Places (14 Nov, trial — option I from the "Clickable location options" canvas): the area under the title shows a green pin and opens Google Maps directions; grey text, 44 px tap height, turns white while pressed. Pin-less/no-coords places stay plain text. To undo: revert the commit "Places: location opens directions (option I)".
- "Open in Maps" renamed to "Directions" (14 Nov), on the card back and in the … menu; the link now opens Google Maps directions to the place instead of a pin.
- Tap outside flips back (14 Nov): while the Places card shows its back, a tap anywhere outside the card turns it back to the photo; a half-typed tag is saved first and the keyboard closes.
- Fewer camera prompts on iPhone (14 Nov): iOS never remembers camera permission for Home Screen web apps, and asks again every time getUserMedia is called. We used to stop the camera whenever the app went to the background, so it re-asked on every return. Now on iOS the stream is kept and reused (iOS pauses it itself); Android still stops it (permission is remembered there, saves battery). Result: one prompt per launch on iPhone. Only a phone setting removes that one: Settings → Apps → Safari → Camera → Allow (applies to all sites).
- Grid view (14 Nov): "…" menu → Grid view opens all places 3 per row (3:4 tiles, 10 px corners, Pin only = dashed tile, current place outlined white, opens scrolled to it). Tap a tile to jump to that place. src/screens/GridScreen.jsx.
- Haptics (14 Nov): src/lib/haptics.js. Android uses navigator.vibrate (8/14/22 ms); iPhone (iOS 18+) flips a hidden `<input type=checkbox switch>` for a native tick, since Safari has no vibrate. Used on shutter, Pin only, opening Places, photo page change, filmstrip ticks and thumbnail taps. Filmstrip-drag ticks may not fire on iPhone (Safari may only allow them inside taps) — check on device.
- Places swipe feels like iPhone Photos (14 Nov, used Emil Kowalski's `gestures` skill): one position value drives both the big photo and the filmstrip (src/hooks/useGallery.js). Finger down = 1:1 tracking with direct style writes (no React re-render per move); release = critically damped spring seeded with finger speed, one photo per swipe; iOS rubber band at the ends; can be caught mid-slide. Filmstrip drag scrubs (big photo swaps instantly), flick glides then settles; thumbnail tap glides there. Reduced motion: settles instantly.
- Camera screen restyle (14 Nov): tall 3:4 frame centred between top bar and buttons; Pin only and shutter both 84 px (Pin only is a dashed circle, no label); swipe-hint bar removed (swipe up and the places pill still open Places). Photos are now captured 3:4 instead of square.
- Step 5 (changed): manual tags only. Preview shows "+ tag"; added tags are solid chips, tap to remove. Fake suggestions removed.
- Step 1: camera screen (opens straight into the back camera, GPS starts on open, Pin only + shutter, swipe up or the small bottom bar or the "places" pill opens Places).
- Step 2: preview + save on the phone (IndexedDB), Saved pin animation, area names filled in when online (OpenStreetMap Nominatim).
- Step 3: Places viewer (big card, swipe left/right, filmstrip), flip card to edit title/note/tags, "…" menu (Open in Maps, Delete with confirm), dark Leaflet map with photo pins.
- Step 4: cloud backup (Supabase) + Google sign-in. Tested and working on both phones (iPhone home-screen app and Android), 7 Nov 2026.

## Step 4 details
- Supabase project `placeholder`, id `piucpyzjxjmidevhahtx`, region Mumbai. Schema in `supabase/schema.sql` (table `places`, private bucket `photos/<user id>/<place id>.jpg`, owner-only rules).
- Public settings in `src/config.js` (Supabase URL, publishable key, Google client ID). None are secret.
- Sign-in: Google's own button (popup) gives an ID token, then `supabase.auth.signInWithIdToken` with a nonce (`src/components/GoogleButton.jsx`, `src/hooks/useAuth.js`). If this fails inside the iPhone home-screen app, the fallback is Supabase's redirect sign-in (`signInWithOAuth`); the Google client already has the Supabase callback URL for that.
- Sync (`src/lib/sync.js`, `src/hooks/useSync.js`): phone first. Each place has `updatedAt`, `synced`, `deleted`. Push uploads unsynced places and photos; deletes are sent as `deleted = true`. Pull reads all rows; latest `updatedAt` wins; photos are downloaded for places the phone doesn't have. Runs on sign-in, every local change (1.5 s later), when the internet returns, when the app reopens, and every minute.
- Sign out clears places from the phone (warns if some are not backed up).

## Next
1. UI feedback batch from Debanga (visual changes) — do as one pass, Opus.
2. Step 6: polish, then run the web-design-guidelines skill review.

## Parked
- Auto tags: dropped (17 Nov 2026). Tags were replaced by groups; suggesting groups from the photo could come back as an idea later.

## Known small things
- Photos are captured square; the Places card is 3:4, so edges are cropped a little.
- Map streets need internet; offline it shows pins on black.
