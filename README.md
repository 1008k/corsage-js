# CorsageJS

![CorsageJS turns canonical, RSS and hreflang metadata into visitor utilities](https://raw.githubusercontent.com/1008k/happas_jp/main/src/assets/corsage-js/brand/eyecatch.webp)

English · [日本語](README.ja.md)

*Little utilities, naturally gathered.*

A lightweight JavaScript library that turns existing website metadata and browser capabilities into useful visitor controls—without maintaining duplicate UI for tags you already publish.

- **Automatic from metadata:** Share, copy URL, RSS/Atom feeds, language switcher (`hreflang`), social profiles (11 services via `rel="me"`, meta tags or JSON-LD), contact, privacy policy and terms.
- **Opt-in extras:** Site search form and light/dark/auto appearance switcher.
- **Flexible placement:** One menu button, an existing site trigger, or direct placement via `data-corsage`.
- **Easy to style:** Shadow DOM defaults customizable with CSS custom properties and Shadow Parts.

**[Product website](https://corsage-js.happas.jp/en/)** · [Live demo and customizer](https://corsage-js.happas.jp/en/playground/) · [Changelog](CHANGELOG.md)

## Quick start

Install the stable v1.0.0 release with one script in your shared HTML layout:

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v1.0.0/dist/corsage.js" defer></script>
```

A utilities button appears in the bottom-right corner. Available features are discovered automatically. No framework, runtime dependencies, external SDKs or tracking in the library.

For self-hosting, download the ZIP from [GitHub Releases](https://github.com/1008k/corsage-js/releases) and keep the distribution directory structure intact. Always use matching versions of the entry script and modules.

## Documentation

[Getting Started](https://corsage-js.happas.jp/en/guide/) · [Customize](https://corsage-js.happas.jp/en/customize/) · [Reference](https://corsage-js.happas.jp/en/reference/) · [Playground](https://corsage-js.happas.jp/en/playground/)

## Lightweight by design

Initial load is about 5 KB gzipped (`corsage.js`). The UI loads on first interaction, or at startup for direct placement. Theme and metadata modules load only when needed. No discovery requests are made to third-party services; only distribution assets and explicitly configured external JSON are fetched for initialization and display.

## AI-assisted installation

Ask your coding agent to install CorsageJS using the [installation prompt](docs/install-with-ai.md).

## Development and contributions

[Contributing and development](CONTRIBUTING.md) · [Project specification](docs/project-spec.md) · [Design](DESIGN.md) · [Architecture](ARCHITECTURE.md) · [Website publication](website/README.md)

Internal specifications and design documents are primarily in Japanese. Contributions in either language are welcome.

## License

[MIT](LICENSE). Icons from [Tabler Icons](https://github.com/tabler/tabler-icons) (MIT). Brand marks identify linked services and do not imply endorsement.

Report vulnerabilities privately using the [security policy](https://github.com/1008k/.github/blob/main/SECURITY.md).
