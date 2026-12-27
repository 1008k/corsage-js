# AI-assisted installation

Copy this prompt into your coding agent.

```text
Install CorsageJS on this website.

Read the README and relevant documentation at
https://github.com/1008k/corsage-js
and check the published releases:
https://github.com/1008k/corsage-js/releases

Follow this project's existing instructions and conventions.
Inspect the shared layout, rendered HTML metadata, existing site controls,
theme implementation, and security policy before editing.

Use the latest stable release unless the user explicitly requests a prerelease.
Read documentation matching the selected version.
Use a version-pinned jsDelivr script, or self-host the complete distribution
if required by the project. Add the script once using the existing layout
or asset-loading mechanism. Do not install unrelated dependencies.

Reuse existing canonical, RSS/Atom, hreflang, social profile and policy
metadata. Compare what the site already exposes with the features supported
by CorsageJS.

Before editing, summarize which features and profiles are already available.
Ask the user in one concise set of optional questions about relevant assets
they already have but the site does not yet expose: additional social
profiles (name the supported services not yet found), existing RSS/Atom
feeds, translated pages, and privacy policy or terms pages.
Also identify existing theme controls that could be integrated if relevant.
Ask for actual public URLs or settings, not credentials. Do not ask again
for information already found or supplied. Allow partial answers or skipping
all optional items, and wait for the user's response before adding them.
If interactive clarification is unavailable, use only confirmed information
and report the remaining opportunities.

Add only confirmed, relevant metadata using the site's existing metadata
generation mechanism. Do not invent URLs, accounts or translations, create
new accounts or pages, or introduce a new theme system as part of installation.

Use the default menu unless the existing layout calls for another placement.
Configure data-theme-color-mode only when compatible with the site's actual theme
implementation and state management. Do not replace existing controls or
change unrelated site behavior without approval.

Verify the generated HTML, menu opening and closing, detected items,
responsive layout, theme behavior where configured, and loading of the
version-matched modules. Run the project's relevant checks.

Report changed files, the installed version, enabled features,
test results, and any missing information or unresolved limitations.
Do not deploy or publish without authorization.
```
