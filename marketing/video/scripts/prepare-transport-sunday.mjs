import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const repository = resolve(import.meta.dirname, "../../..");
const publicDirectory = resolve(repository, "marketing/video/public");
const catalog = JSON.parse(
  await readFile(
    resolve(repository, "src/main/resources/catalog/cards.json"),
    "utf8",
  ),
);
const cards = catalog.cards.filter((card) => card.themeId === "transport");
if (cards.length !== 14) {
  throw new Error("Transport storyboard requires fourteen catalog cards.");
}

await Promise.all(
  ["cards", "host"].map((path) =>
    mkdir(resolve(publicDirectory, path), { recursive: true }),
  ),
);
await Promise.all([
  ...cards.map(({ imagePath }) => {
    const path = imagePath.replace(/^\/assets\//, "");
    return copyFile(
      resolve(repository, "assets", path),
      resolve(publicDirectory, path),
    );
  }),
  ...["purrrfolio-anchor.png", "purrrfolio-anchor-outro.png"].map((name) =>
    copyFile(
      resolve(repository, "assets/marketing/host", name),
      resolve(publicDirectory, "host", name),
    ),
  ),
]);
console.log(
  "Prepared all fourteen Transport cards and two canonical Purrcy anchors.",
);
