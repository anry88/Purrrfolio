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
const cards = catalog.cards.filter((card) => card.themeId === "food");
if (cards.length !== 20) {
  throw new Error("Food & Drinks storyboard requires 20 catalog cards.");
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
  ...["purrrfolio-anchor.png", "purrrfolio-anchor-outro.png"].map((filename) =>
    copyFile(
      resolve(repository, "assets/marketing/host", filename),
      resolve(publicDirectory, "host", filename),
    ),
  ),
]);
console.log(
  "Prepared the 20 Food & Drinks cards and two canonical Purrcy anchors.",
);
