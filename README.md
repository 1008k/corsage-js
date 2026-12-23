# CorsageJS

<img src="demo/brand/logo-horizontal.svg" alt="CorsageJS" width="320">

English · [日本語](README.ja.md)

*Little utilities, naturally gathered.*

A lightweight JavaScript library that turns existing website metadata and browser capabilities into useful visitor controls.

**[Product website](https://1008k.github.io/corsage-js/)** · [Live demo and customizer](https://1008k.github.io/corsage-js/en/playground/) · [日本語デモ](https://1008k.github.io/corsage-js/playground/) · [Changelog](CHANGELOG.md)

## Quick start

Install the stable v0.5.0 release with one script in your shared HTML layout:

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v0.5.0/dist/corsage.js" defer></script>
```

A utilities button appears in the bottom-right corner. Available features are discovered automatically. No framework, runtime dependencies, external SDKs or tracking in the library.

For self-hosting, download the ZIP from [GitHub Releases](https://github.com/1008k/corsage-js/releases) and keep the distribution directory structure intact. Always use matching versions of the entry script and modules. The following examples use a self-hosted path.

The detailed examples below describe the v1.0.0-beta.3 preview, not the stable release. Use the [stable documentation](https://github.com/1008k/corsage-js/tree/v0.5.0) for production, and check [Releases](https://github.com/1008k/corsage-js/releases) before installing a preview.

## Features

| Utility | ID | Source or requirement |
| --- | --- | --- |
| Share | `share` | Web Share API, canonical URL or current URL |
| Copy URL | `copy` | Clipboard API with manual fallback |
| Google Favorites | `google` | Public hostname |
| RSS / Atom | `feed` | Alternate feed links |
| Social profiles | `social` | rel="me", publisher JSON-LD, X / Facebook metadata |
| Language | `language` | Alternate hreflang links |
| Appearance | `color-mode` | Explicit site theme integration |
| Contact | `contact` | Publisher JSON-LD ContactPoint URL |
| Privacy policy | `privacy` | rel="privacy-policy" |
| Terms | `terms` | rel="terms-of-service" |
| Search | `search` | Existing search URL template |

Unavailable utilities are omitted. Google Favorites links do not guarantee eligibility on Google's side. Feed selection prefers the page language; language switching uses existing alternate URLs, not machine translation.

For example, these existing metadata elements can enable several utilities:

```html
<link rel="canonical" href="https://example.com/article/">
<link rel="alternate" hreflang="en" href="https://example.com/en/">
<link rel="alternate" hreflang="ja" href="https://example.com/ja/">
<link rel="alternate" type="application/rss+xml" href="/feed.xml">
<link rel="me" href="https://github.com/example">
<link rel="privacy-policy" href="/privacy/">
```

## Placement and configuration

Choose which utilities appear in the dialog with `data-include`. Set placement to bottom-right (default), bottom-left, top-right, top-left, inline, trigger or none. On sufficiently large screens with a fine pointer and CSS Anchor Positioning support, the dialog opens beside the built-in trigger; otherwise it remains centered.

```html
<script src="/corsage.js" defer data-placement="bottom-left"
  data-include="share copy feed social"></script>
```

Use `data-placement-target` with inline or trigger placement to select an existing container or button.

### Direct placement

Place individual utilities wherever they belong in your layout, independently of the dialog.

```html
<div data-corsage="share copy"></div>
<footer data-corsage="social feed"></footer>
<script src="/corsage.js" defer data-placement="none"></script>
```

Omit `data-placement="none"` to keep the dialog as well. Direct placement uses standard item IDs, preserves existing children and ignores dialog-only include and custom-item settings. Use non-interactive containers, not buttons or forms.

### Appearance and search

```html
<script src="/corsage.js" defer
  data-theme-color-mode="attribute:data-theme"
  data-search="/?s={searchTerms}"></script>
```

Appearance integration supports `attribute:data-theme`, `class:dark` and `color-scheme`. Your site's CSS must implement the selected method. CorsageJS inherits the site's color-scheme and saves the user's preference locally. Search navigates to your existing results page; it does not provide a search engine.

### JSON and localization

```html
<script src="/corsage.js" defer data-config="/corsage.json"></script>
```

```json
{
  "contact": "/contact/",
  "social": ["https://github.com/example"],
  "locales": {
    "ja": {
      "contact": "/ja/contact/",
      "labels": {
        "copy": "コピー",
        "copyUrl": "URLコピー"
      }
    }
  }
}
```

Configuration can also be embedded in a script of type application/json and referenced by ID. HTML attributes take precedence. Locale overrides apply in common, primary language, then exact language-tag order, using the initial HTML lang. Unspecified UI labels remain English. External JSON is limited to 64 KiB and cannot configure DOM selectors or theme integration. Relative URLs resolve against the final configuration URL (or page base URI for inline JSON).

See [configuration example](demo/config.json) and [Japanese label example](demo/config.ja.json).

### Custom items and styles

```html
<div id="site-utilities" hidden>
  <button type="button" data-item="cookie-settings" slot="settings">Cookie settings</button>
</div>
<script src="/corsage.js" defer data-custom="#site-utilities"></script>
```

Custom elements retain their event listeners and input state when moved into the dialog. Use a standard item ID to replace that utility. The display order is Search → Settings → Share → Follow → Information, regardless of trigger placement. Use `slot` (`search`, `settings`, `actions`, `follow` or `information`) to choose the group. With an omitted, empty or unknown slot, replacements inherit the standard item's group; new items appear in Information. Use `data-include` to select and order items within their groups. Your site supplies the custom behavior.

Style the components using CSS custom properties and Shadow Parts, for example:

```css
#corsage-js::part(item-copy) {
  color: inherit;
}
```

The [live customizer](https://1008k.github.io/corsage-js/en/playground/) generates integration code, JSON and CSS examples and previews custom-item placement and ordering.

## Lightweight by design

| Distribution file (earlier 1.0.0 development build) | gzip |
| --- | ---: |
| corsage.js (entry) | 5,060 B |
| ui.js | 7,738 B |
| theme.js | 721 B |
| metadata.js | 3,071 B |
| Total | 16,590 B |

[CI build measurements](https://github.com/1008k/corsage-js/actions/runs/50710126422). The final beta.3 sizes are not yet measured. Sizes are individually gzip-compressed files; actual transfers depend on enabled features, compression and caching.

The UI loads on first interaction, or at startup for direct placement. Theme and metadata modules load only when needed. No discovery requests are made to third-party services; only distribution assets and explicitly configured external JSON are fetched for initialization and display.

## Compatibility and migration

Minimum browser design targets: Chrome / Edge / Android Chrome 120, Firefox 117, Safari / iOS Safari 17.2. These minimum versions have not all been individually verified. HTTPS is recommended for sharing and clipboard features.

When upgrading from 0.5.0, update all distribution assets together: internal modules are now ui.js and metadata.js. Standard labels default to English; optional translations use JSON configuration. Attribute- and class-based theme integration requires the site's CSS to set color-scheme. See the [Changelog](CHANGELOG.md).

## Development and documentation

Use Bun 1.4.5 or later. No additional package installation is required.

```sh
bun run dev
bun run check
bun run test:browser
```

The local demo runs at http://127.0.0.1:4173/. Browser smoke tests require a Chrome-based browser.

Detailed documentation is currently in Japanese: [integration reference](README.ja.md), [project specification](docs/project-spec.md), [design and styling](DESIGN.md), [architecture](ARCHITECTURE.md). Contributions in English or Japanese are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Icons from [Tabler Icons](https://github.com/tabler/tabler-icons) (MIT). Brand marks identify linked services and do not imply endorsement.

Report vulnerabilities privately using the [security policy](https://github.com/1008k/.github/blob/main/SECURITY.md).
