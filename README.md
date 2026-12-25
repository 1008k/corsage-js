# CorsageJS

![CorsageJS turns canonical, RSS and hreflang metadata into visitor utilities](https://raw.githubusercontent.com/1008k/happas_jp/main/src/assets/corsage-js/brand/eyecatch.webp)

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

## Documentation

[Getting Started](https://1008k.github.io/corsage-js/en/guide/) · [Customize](https://1008k.github.io/corsage-js/en/customize/) · [v1 Reference](https://1008k.github.io/corsage-js/en/reference/) · [Playground](https://1008k.github.io/corsage-js/en/playground/)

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

## Development and documentation

Use Bun 1.4.5 or later. No additional package installation is required.

```sh
bun run dev
bun run check
bun run test:browser
```

The local demo runs at http://127.0.0.1:4173/. Browser smoke tests require a Chrome-based browser.

Detailed documentation is currently in Japanese: [project specification](docs/project-spec.md), [design and styling](DESIGN.md), [architecture](ARCHITECTURE.md). Contributions in English or Japanese are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Icons from [Tabler Icons](https://github.com/tabler/tabler-icons) (MIT). Brand marks identify linked services and do not imply endorsement.

Report vulnerabilities privately using the [security policy](https://github.com/1008k/.github/blob/main/SECURITY.md).
