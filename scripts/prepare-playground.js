import { readFileSync, writeFileSync } from "node:fs";

const start = "<!-- playground:start -->";
const end = "<!-- playground:end -->";

function controls(name) {
  const html = readFileSync(
    new URL("../demo/" + name, import.meta.url),
    "utf8",
  );
  const sections = html.split(start);
  const fragments = sections[1]?.split(end);
  if (
    sections.length !== 2 ||
    fragments?.length !== 2 ||
    !fragments[0].trim()
  ) {
    throw new Error(
      "Expected one playground controls fragment in demo/" + name,
    );
  }
  return fragments[0].trim();
}

writeFileSync(
  process.argv[2],
  JSON.stringify({ ja: controls("index.html"), en: controls("en.html") }),
);
