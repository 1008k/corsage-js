# Changelog

## Unreleased

- Rename the CSS custom property `--corsage-gap` to `--corsage-spacing` to reflect its use for both row spacing and group padding. Update existing custom CSS to use the new name.
- Simplify the dialog layout with tighter icon spacing, no visible group headings, and adjustable section padding. The `group-label` Shadow Part is removed; accessible group names remain.
- Customize or hide individual standard items and social services through new Shadow Parts.
- Hide optional features that fail to load or resolve, logging diagnostics to the developer console instead of displaying an error in the dialog.
- Detect a contact page from the site publisher's JSON-LD ContactPoint URL.
- Give custom items their own group between settings and site information.

## 0.2.0

- Use a Sun Moon icon for Auto appearance mode, independent of device type.
- Disable standard appearance integration and preference restoration when the theme item is excluded or replaced. Saved preferences remain intact.
- Deduplicate additional social profile aliases and resolve publisher nodes sharing a local identity.
- Use the language's display name when supplementing the current language option.

## 0.1.5

- Show copy confirmation directly on the action button without shifting the dialog.
- Align the trigger vertically in inline layouts to avoid extra baseline spacing.
- Simplify dialog spacing and give short icon labels a consistent minimum action width.
- Share the representative feed URL from the Feed button, with clipboard and manual-copy fallbacks.

## 0.1.4

- Remove the visible dialog title for a more compact utilities panel, retaining the accessible name and close button. The `header` Shadow Part is removed; the `close` Part remains available.

## 0.1.3

- Fix customization of default menu styles from site cascade layers.
- Reduce distribution size by keeping default styles inside the Shadow DOM.

## 0.1.2

- Avoid loading theme modules, registering styles or moving custom items when placement settings are invalid.
- Add practical CSS customization examples to the Japanese and English playground, including circular triggers, border and shadow removal, dialog width and individual icon colors.
- Simplify metadata discovery using standard rel-token selectors.
- Document measured download sizes and on-demand module loading in the README.

## 0.1.1

- Use Tabler outline icons for standard utilities and supported social profiles.
- Show one representative RSS/Atom feed in the follow icon row, preferring a feed matching the page language.
- Close the menu by clicking the backdrop, without dismissing it when dragging from inside the dialog.
- Add a short, customizable fade-in for the dialog and backdrop, respecting reduced-motion preferences.

## 0.1.0

Initial public release for early adoption. The API and appearance may change before 1.0.

### Features

- Add a compact site menu with a single script, using existing metadata and browser capabilities.
- Share the current page using the Web Share API where available, or copy its canonical URL.
- Discover RSS/Atom feeds, social profiles, alternate languages, and privacy/terms links.
- Offer a Google Favorites link for public hosts, subject to eligibility on Google's side.
- Integrate light, dark, and system appearance modes with an existing site theme using `data-theme`.
- Choose placement, use an existing trigger, customize visible items, and add custom HTML actions.
- Customize the appearance through CSS custom properties and Shadow Parts.
- Support Japanese and English menu labels, with optional features loaded on demand.

### Distribution

- Version-pinned jsDelivr delivery and a ZIP for self-hosting.
- No runtime dependencies, analytics, or third-party SDKs in the library itself.
- Interactive demo with editable metadata, CSS, and generated integration code.

Browser minimum versions are design targets; cross-browser and production-site verification is ongoing.
