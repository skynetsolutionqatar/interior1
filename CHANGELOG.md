# Changelog

## 2026-12-23

### Colour themes

- Added ten colour themes and a button to switch between them. Luxury (burgundy and champagne) is the default; the previous colours are kept as "Original Bronze".
- The figures band now uses the primary colour and the locations band a tint of the accent, so both colours of each pair show.

### Page structure

- Reordered the page to follow a 13-block landing page flow (see Page structure in the README).
- Added an announcement bar, a trust figures band, a locations band, an FAQ and a fuller footer. All text restates what was already on the site.
- The hamburger menu now shows below 1280 px, because the extra FAQ link no longer fit at 1024 px.

### Hero video

- The top of the page now plays a looping background video made from four site images, with a pause button. The image overlay is lighter so the video shows through.

### Typography

- Headings now use **Outfit** and all other text **Manrope**, replacing Bodoni Moda and Raleway. Red Hat Mono is no longer loaded.
- Headings are lighter and more tightly spaced, body text has more line spacing, and small labels have wider letter spacing.
- The scrolling category strip is now thin uppercase instead of italic serif.

The fixes below are all in `index.html`.

### Fixed

- **Errors in the editor's Problems panel.** Inline `onclick` and `style` attributes used `&#39;` where a plain quote works. Browsers read it correctly, but the editor flagged it.
- **WhatsApp button** linked back to the contact section. It now opens WhatsApp.
- **Room tabs** could not be changed from the keyboard. Arrow, Home and End keys now work.
- **Project popup** did not take keyboard focus or close with Escape. It now does both, keeps Tab inside, stops the page scrolling behind it, and returns focus when closed.
- **Mobile menu** did not close with Escape or stop the page scrolling behind it. It now does both and keeps Tab inside.
- **Screen reader labels.** The project filters now report which one is selected, and the popup and menu are announced as dialogs.

### Checked

Tested in headless Chrome at desktop (1440 px) and mobile (390 px) widths: popup, menu, room tabs, project filter, video slideshow, testimonials, images and horizontal overflow. The consultation form was not tested, as it does not send anything yet.
