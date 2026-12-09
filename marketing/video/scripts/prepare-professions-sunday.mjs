import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const repo = resolve(import.meta.dirname, "../../..");
const video = resolve(repo, "marketing/video");
const catalog = JSON.parse(await readFile(resolve(repo, "src/main/resources/catalog/cards.json"), "utf8"));
const cards = catalog.cards.filter((card) => card.themeId === "professions");
if (cards.length !== 20) throw new Error(`Expected twenty Professions cards, got ${cards.length}`);
await mkdir(resolve(video, "public/cards"), { recursive: true });
await mkdir(resolve(video, "public/host"), { recursive: true });
for (const card of cards) {
  const filename = card.imagePath.split("/").at(-1);
  await copyFile(resolve(repo, "assets/cards", filename), resolve(video, "public/cards", filename));
}
for (const name of ["purrrfolio-anchor.png", "purrrfolio-anchor-pack.png", "purrrfolio-anchor-mechanics.png", "purrrfolio-anchor-outro.png"]) {
  await copyFile(resolve(repo, "assets/marketing/host", name), resolve(video, "public/host", name));
}
console.log(`Prepared ${cards.length} Professions cards and four production host anchors.`);
