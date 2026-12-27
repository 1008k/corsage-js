# Contributing to CorsageJS

Follow the [common contribution guidelines](https://github.com/1008k/.github/blob/main/CONTRIBUTING.md). Project-specific instructions take precedence.

Bug reports, ideas, documentation improvements, and pull requests are welcome. Japanese and English are both welcome.

## Design principles

CorsageJS makes existing website metadata and browser capabilities useful to visitors. Keep the default experience simple: one script, minimal configuration, no runtime dependencies, and no tracking in the library. Prefer web standards, progressive enhancement, and solutions that respect the host site's existing behavior.

Improvements to accessibility, compatibility, metadata detection, performance, and documentation are particularly welcome. For new features, explain the use case and consider whether existing configuration or custom items already solve it. Discuss substantial changes in an issue before implementing them.

## Reporting bugs

Search [existing issues](https://github.com/1008k/corsage-js/issues) before opening a new one. Include the CorsageJS version, browser and OS, relevant HTML or configuration, steps to reproduce, and expected and actual behavior. A minimal example is helpful. Remove credentials and personal information.

Report security vulnerabilities privately as described in [the shared security policy](https://github.com/1008k/.github/blob/main/SECURITY.md).

## Development

Use the Bun version specified in [package.json](package.json). No additional package installation is required.

```sh
bun run dev
```

Open http://127.0.0.1:4173/ to try the demo. See the [README](README.md) for usage, [project specification](docs/project-spec.md) for behavior, [architecture](ARCHITECTURE.md) for implementation, and [design guide](DESIGN.md) for UI and styling. These documents are primarily in Japanese.

## CI and maintenance

Code and build changes trigger unit tests, a build and browser smoke tests, including on draft PRs. Download the `corsage-dist` artifact from Actions to test the generated distribution. CI artifacts are not official releases. The `CI_RUNNER` repository variable selects the runner (default: `ubuntu-latest`).

For PRs from the same repository targeting main, apply the `maintenance:format` label to run Format PR. Remove and reapply the label to rerun it. Vendor demo assets are excluded. After an automated formatting commit, manually run Check on the new head because pushes using GITHUB_TOKEN do not trigger ordinary PR workflows.

## Releases

Maintainers update the version in package.json and the matching version heading in CHANGELOG.md, then manually run Release from main. After tests, build and browser smoke checks succeed, the workflow tags a distribution commit and publishes a ZIP and release notes. Generated files are not committed to main. Versions matching `x.y.z-beta.N` (N ≥ 1) are prereleases.

If the workflow fails before tagging, fix the cause and rerun. If tagging succeeds but release creation fails, package dist/ and LICENSE from the existing tag and manually create the release with the matching changelog and prerelease status. If a release already exists, check its assets and add only missing files. Never move published tags or overwrite assets with different contents.

After publication, verify the CDN entry and module URLs, CORS, MIME types and first interaction on a real site. See [website publication](website/README.md) for the separate product site workflow.

Security fixes are applied to the current development version and distributed in a new release; older releases are not maintained separately.

## Pull requests

- Branch from `main` or use a fork, and keep the changes focused on the problem.
- Follow existing conventions. Run `bun run format` for source changes and `bun run check` for code changes.
- Run `bun run test:browser` (requires a Chrome-based browser) when changes affect browser integration or UI. Add or update tests where they protect meaningful behavior.
- Update relevant documentation when public behavior changes. Do not commit generated `dist/` files.
- Explain why the change is needed, what changed, and how it was verified. Link relevant issues and disclose any untested behavior.

Contributions are distributed under the project's [MIT license](LICENSE). Include appropriate attribution and license notices for any third-party material.
