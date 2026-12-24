# Skyint

A single-page website for an interior design and architecture studio. It is plain HTML, CSS and JavaScript, with no install or build step.

## Run it

Open `index.html` in a browser. To serve it locally instead:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

An internet connection is needed, because Tailwind CSS, Google Fonts and the Motion animation library load from CDNs.

## Page structure

| # | Block | Section |
| --- | --- | --- |
| 1 | Announcement bar | `#announcement` |
| 2 | Header and menu | `header` |
| 3 | Hero | `#home` |
| 4 | Trust figures, then the category strip | `#trust` |
| 5 | Value proposition | `#about` |
| 6 | Social proof (locations) | `#locations` |
| 7 | Services, spaces and office | `#services`, `#spaces`, dark office band |
| 8 | How it works | `#process` |
| 9 | Projects, gallery and videos | `#projects`, `#gallery`, video showcase |
| 10 | Testimonials | carousel |
| 11 | FAQ | `#faq` |
| 12 | Final call to action | `#contact` |
| 13 | Footer | `footer` |

## Colour themes

The redesign uses one fixed palette, set at the top of `css/redesign.css`, and no longer loads the theme button. The notes below apply to `index-previous.html`.

Use the palette button at the bottom right to switch theme. The choice is remembered in that browser only, so it does not change what other visitors see. `?theme=original` brings back the previous bronze colours.

| Theme | Pair | Primary | Accent | Background | Tint | Text | Dark | Address |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Warm Earth | Terracotta + Sage | `#8A432C` | `#A2B48F` | `#FBF9F8` | `#E6E9DF` | `#261B17` | `#1C120F` | `?theme=warm-earth` |
| Luxury (default) | Burgundy + Champagne | `#6E1E33` | `#E6CFA3` | `#FBF8F9` | `#F6EFE6` | `#26171B` | `#1C0F13` | `?theme=luxury` |
| Modern Corporate | Navy + Orange | `#1B2A4E` | `#F39344` | `#F8F9FB` | `#F7E1D0` | `#171B26` | `#0F131C` | `?theme=corporate` |
| Nature | Forest Green + Rose | `#2F5D3A` | `#E8AAB1` | `#F8FBF9` | `#F4E7E7` | `#17261B` | `#0F1C12` | `?theme=nature` |
| Minimal | Black + Warm White | `#111111` | `#F3EEE4` | `#F9F9F9` | `#F8F7F4` | `#1F1F1F` | `#161616` | `?theme=minimal` |
| Ocean | Teal + Coral | `#0E676B` | `#FFA493` | `#F8FBFB` | `#FAE2DE` | `#172626` | `#0F1C1C` | `?theme=ocean` |
| Creative | Purple + Yellow | `#5B2D8E` | `#F5CB3D` | `#F9F8FB` | `#F8EED1` | `#1E1726` | `#150F1C` | `?theme=creative` |
| Soft Luxury | Mocha + Dusty Pink | `#6F4E3E` | `#DDAAA6` | `#FBF9F8` | `#F4E8E6` | `#261C17` | `#1C1410` | `?theme=soft-luxury` |
| Fresh | Mint + Charcoal | `#426456` | `#8FD9BC` | `#F8FBFA` | `#DBF1E9` | `#172620` | `#0F1C17` | `?theme=fresh` |
| Elegant | Olive + Cream | `#62622B` | `#F2E8C9` | `#FBFBF8` | `#F9F7EE` | `#262617` | `#1C1C0F` | `?theme=elegant` |

Primary and accent are adjusted where needed so text stays readable. To change a colour, edit `tools/make-themes.py` and run `python3 tools/make-themes.py`.

To set the theme for all visitors, change `key == 'luxury'` in `tools/make-themes.py` to your choice, run the script, and change `'luxury'` in `js/theme-switch.js` to match. To remove the button, delete the `theme-switch.js` script tag in `index.html`.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Page content, Tailwind theme, and the menu, tabs, filters, project popup, testimonials and form scripts |
| `css/motion.css` | Animation, hover and theme button styles |
| `css/redesign.css` | Current layout and look |
| `css/tailwind.css` | Built layout styles. After changing class names in the page, run `sh tools/build-css.sh` |
| `js/redesign.js` | Card sliders and mouse follower |
| `index-previous.html` | The page as it was before the redesign |
| `css/themes.css` | Generated colour themes |
| `js/theme-switch.js` | Theme button |
| `tools/make-themes.py` | Builds the colour themes |
| `js/motion-effects.js` | Scroll and pointer animations |
| `js/video.js` | Video showcase player |
| `js/images.js` | Falls back to an online image if a local one is missing |
| `images/` | The 12 site images |
| `videos/hero.mp4` | Background video for the top of the page |
| `tools/make-hero-video.swift` | Rebuilds the background video |
| `get-images.html` | Helper page with links for downloading the images again |

## Editing content

| To change | Edit |
| --- | --- |
| Text, sections, contact details | `index.html` |
| Project popup details | `projectData` in `index.html` |
| Testimonials | `testimonials` in `index.html`, and the first quote in the HTML |
| Colours | `tools/make-themes.py` |
| Fonts, spacing | `tailwind.config` at the top of `index.html` |
| An image | Replace the file in `images/`, keeping the same name |

## Fonts

Headings use [Outfit](https://fonts.google.com/specimen/Outfit) and all other text uses [Manrope](https://fonts.google.com/specimen/Manrope). To change them, edit the Google Fonts link and `fontFamily` in `index.html`, then the two `"Outfit"` rules in the `<style>` block and `css/motion.css`.

## Hero video

`videos/hero.mp4` is a 20-second silent loop rendered from four of the site images. To rebuild it after changing them (macOS with Xcode Command Line Tools):

```bash
swift tools/make-hero-video.swift
```

To use real footage, replace `videos/hero.mp4` with your own muted MP4. Visitors who have reduced motion turned on see a still image until they press play.

## Videos

The video showcase player further down the page looks for these files in `videos/`:

- `villa.mp4`
- `transformations.mp4`
- `office.mp4`
- `tours.mp4`
- `kitchen.mp4`

These files do not exist yet, so the player shows an image slideshow instead. The browser console reports a "file not found" message for the missing video; this is expected. The "Featured Film • 04:18" label on the page is placeholder text.

## Before going live

- [ ] **Connect the consultation form.** It shows a thank-you message but does not send or save anything. Enquiries are lost until it is connected to a form service or a server.
- [ ] **Check the contact details.** Confirm the phone number, email and addresses.
- [ ] **Set the WhatsApp number.** The button uses `+91 484 239 8410`, which looks like a landline. Change the `wa.me` link to a number registered on WhatsApp.
- [ ] **Check the claims.** Confirm the figures, project descriptions and testimonials are real.
- [ ] **Add what is missing.** Client logos, ratings, social media links, and privacy and terms pages are not on the site because there was no content for them.
- [ ] **Check the locations and FAQ.** Both were written from text already on the page.
- [ ] **Choose a colour theme** and remove the theme button if visitors should not change it.
- [ ] **Build Tailwind.** The CDN version is meant for development; compile a CSS file for production.

See [CHANGELOG.md](CHANGELOG.md) for the fixes made so far.
