# Profile photo

Date: 2026-12-14. Status: approved by the user ("go with private storage, build it").

## Why

People want their own face, not initials, on their account and in the weekly league.

## Decisions (the user's)

- **Who sees a photo:** the person and their league friends. No one else, including anyone
  who has the link (option B).
- **Storage:** a private Supabase Storage bucket with row-level rules, opened through signed
  links that expire after an hour (approach 1). The other option was storing the image as text
  in the profile row; it was turned down because it gets slow as a league grows.

## Calls made while building (the builder's)

- **Full accounts only.** Guests can't join leagues, so a guest sees "Create a free account to
  add a photo". This also avoids abandoned guest photos.
- **No Gogo avatar picker** for now. The user didn't ask for it; it can be added later.
- **Crop and zoom (the user asked for this while it was being built).** After picking a photo,
  a crop screen shows it under a circle. You can drag it to move it, zoom from 1× to 4× with the
  slider, the − and + buttons, a pinch or the mouse wheel, or use the arrow keys and + and −.
  The photo always covers the circle. The browser then saves that square at 256px as WebP
  (JPEG if the browser can't make WebP), about 5–30KB. The input must be an image of at most 15MB.
- **Themed controls.** The exam-date question uses a calendar drawn by the site instead of the
  browser's date box: Planigo colours, weeks from Sunday, days outside today to a year ahead
  can't be picked, and arrow keys move between days. The zoom slider is styled the same way.
- **Path:** `avatars/<user id>/<timestamp>.webp`. A new name for each upload means no stale
  cached picture. The old file is deleted after the new one is saved.
- **Where photos show:** the nav account button, the top of the account panel (with "Add photo",
  "Change photo" and "Remove"), and the rows of the weekly league. Anywhere without a photo
  keeps the initials.

## Data

- `profiles.avatar_path text` is set only through `set_avatar(p_path text)`. That function accepts
  null (to remove the photo) or a path that is the caller's own folder plus a safe file name.
- `me()` and `league()` return `avatar_path`. `league()` changes its return type, so it is dropped
  and created again.
- The bucket is `avatars`: private, 1MB limit, `image/webp` and `image/jpeg` only.
- Storage rules on `storage.objects` for `bucket_id = 'avatars'`:
  - **insert, update, delete:** only inside your own `<uid>/` folder, and not as a guest
    (`auth.jwt() ->> 'is_anonymous'`).
  - **select (which is what signing a link needs):** your own folder, or the folder of someone in
    `public.friends` where `user_id` is you.
- `privacy.html` gets a line saying the photo is optional, who sees it, and how to remove it.

## Not doing

A Gogo avatar picker, photos for guests, or moderation tools.
