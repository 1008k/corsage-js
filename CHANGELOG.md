# Changelog

## 1.0.0

- Support direct placement of standard utilities with `data-corsage` and disabling the dialog trigger with `data-placement="none"`.
- Share configuration across languages with locale-specific `locales` and customizable UI `labels`.
- Place the modal near the built-in trigger on spacious, fine-pointer screens with CSS Anchor Positioning, and animate dialog and backdrop opening and closing with reduced-motion support.
- Consolidate styling hooks with `::part(label)`, `::part(item)` and `::part(group)`, refine the circular trigger and light/dark close button, and preload the UI on pointer entry, focus or pointer down.
- Discover JSON-LD scripts across the entire document and clear copy status announcements on feedback reset for repeated screen-reader notifications.
- Standardize default UI labels in English and inherit the site's CSS `color-scheme` (accepting an initial `auto` attribute value in `attribute:` mode and removing the attribute when switching to Auto).

**Migration from 0.5.0:** Update all distribution files together (internal modules are now `ui.js` and `metadata.js`). Standard labels default to English; use JSON `labels` / `locales` for translations. Attribute- and class-based appearance integration requires the site's CSS to set `color-scheme`. Unassigned custom items now appear in Information (standard replacements retain their group); choose a group with `slot`. Replace `::part(custom)` with the target group's part, `::part(action-label)` with `::part(label)`, and `::part(action)` with `::part(item)`.

## 1.0.0-beta.6

- Animate dialog and backdrop opening and closing with the existing duration setting, respecting reduced motion.
- Use a circular default trigger and light/dark close-button palettes.
- Consolidate internal palette and hover styles while retaining public styling tokens.

## 1.0.0-beta.5

- Refine dialog close placement, corner radii and hover feedback.
- Simplify internal UI layout and styling selectors.

- Hide optional settings headings and icon captions with `::part(label)` for compact layouts while retaining accessible control names.
- Style standard items and groups together with `::part(item)` and `::part(group)`.
- **Migration:** Replace `::part(action-label)` with `::part(label)` and `::part(action)` with `::part(item)`. Use item-specific parts to limit styles to individual tools.

## 1.0.0-beta.4

- Start loading the dialog UI on pointer entry, focus or pointer down to reduce first-open waiting.
- Reserve space for pending social links to reduce layout shifts.
- Increase the default opening animation to 200ms while respecting reduced-motion preferences.
- Simplify trigger handling, dialog cleanup and deferred rendering without changing public settings or distribution files.

## 1.0.0-beta.3

- Share configuration across languages with locale-specific URLs, social profiles, search templates and optional UI translations.
- Place search and appearance/language settings before sharing and following, and keep the group order consistent across placements.
- Open the modal near the built-in trigger on spacious, fine-pointer screens with CSS Anchor Positioning support.
- Insert custom items into existing groups with `slot` instead of a separate Custom group.
- Provide copyable direct-placement examples and a downloadable JSON configuration in the customizer.

**Migration from 0.5.0:** Update all distribution files together (internal modules are now ui.js and metadata.js). Standard labels default to English; use configuration labels for translations. Attribute- and class-based appearance integration requires the site's CSS to set color-scheme. Unassigned custom items now appear in Information (standard replacements retain their group); choose a group with `slot`. Replace custom-group CSS targeting `::part(custom)` with the target group's part or styles on the custom HTML itself. The existing `slot="actions"` continues to work.

## 1.0.0-beta.2

- Inherit the site's CSS color-scheme instead of setting it on CorsageJS components.
- Remove built-in Japanese translations and use English for standard UI labels and messages. Language names and language-specific feed selection remain unchanged.
- Reduce unnecessary initialization, metadata candidate queries, and DOM creation for direct placement.
- Simplify the customizer with a collapsible preview and downloadable JSON configuration.

**Migration:** For attribute- or class-based appearance integration, ensure the site's CSS also sets color-scheme. Standard UI labels are now English on all pages.

## 1.0.0-beta.1

- Add direct placement of standard utilities through data-corsage.
- Support disabling the dialog trigger with data-placement="none".
- Rename internal distribution modules to ui.js and metadata.js without changing loading conditions or public settings.

## 0.5.0

- Add an opt-in search form that navigates to an existing search results page using a configured URL template.
- Support search configuration and preview in the bilingual customizer.
- Add six flower-inspired CSS presets to the customizer.

## 0.4.0

- Load optional JSON configuration from a file or an inline script ID, with per-site data attribute overrides. External files are limited to non-DOM settings and 64 KiB; inline JSON also has a 64 KiB limit.
- Generate and edit configuration JSON in the bilingual demo customizer, with inline or file integration code and a local preview.
- Consolidate placement into `data-placement` and `data-placement-target`, and clarify selection, custom item and color mode settings.
- Limit generic social link widths and truncate long host labels without changing their accessible names.

**Migration:** Rename `data-position` to `data-placement`, `data-target` to `data-placement-target`, `data-items` to `data-include`, `data-key` to `data-item`, and `data-theme` to `data-theme-color-mode`. Add `data-placement="inline"` to existing target placements; replace `data-trigger="..."` with `data-placement="trigger" data-placement-target="..."`. Rename item IDs `rss` and `theme` to `feed` and `color-mode`, including corresponding item/icon Shadow Parts. Site-side theme attributes and saved preferences remain unchanged.

## 0.3.0

- Detect a contact page from the site publisher's JSON-LD ContactPoint URL.
- Customize or hide individual standard items and social services through new Shadow Parts.
- Give custom items their own group between settings and site information.
- Simplify the dialog layout with tighter icon spacing, no visible group headings, and adjustable section padding.
- Hide optional features that fail to load or resolve, logging diagnostics to the developer console instead of displaying an error in the dialog.
- Simplify item reordering in the demo customizer and expand metadata examples and customization references.

**Custom CSS migration:** Rename `--corsage-gap` to `--corsage-spacing` (default: 0.75rem), now used for both row spacing and group padding. The `group-label` Shadow Part is removed; accessible group names remain.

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
