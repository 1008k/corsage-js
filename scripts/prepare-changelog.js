import { join } from "node:path";

const output = process.argv[2];
if (!output) throw new Error("Missing content output directory");

const versions = (source) => [...source.matchAll(/^## (\d+\.\d+\.\d+(?:-[\w.-]+)?)$/gm)].map((match) => match[1]);
const en = await Bun.file("CHANGELOG.md").text();
const ja = await Bun.file("CHANGELOG.ja.md").text();
if (!versions(en).length || JSON.stringify(versions(en)) !== JSON.stringify(versions(ja))) {
  throw new Error("English and Japanese changelog versions must match");
}

for (const [source, locale, title, description, link] of [
  [ja, "", "更新履歴", "CorsageJSのバージョンごとの変更内容と移行情報。", "GitHubでリリースを見る"],
  [en, "en", "Changelog", "CorsageJS changes and migration notes by version.", "View release on GitHub"],
]) {
  const body = source.replace(/^# .+\r?\n+/, "").replace(
    /^## (\d+\.\d+\.\d+(?:-[\w.-]+)?)$/gm,
    (_, version) => `## ${version}\n\n[${link}](https://github.com/1008k/corsage-js/releases/tag/v${version})`,
  );
  await Bun.write(join(output, locale, "changelog.md"), `---\ntitle: ${title}\ndescription: ${description}\nsidebar:\n  order: 7\n---\n\n${body}`);
}
