import {copyFile, mkdir, readFile} from "node:fs/promises";
import {resolve} from "node:path";

const repo = resolve(import.meta.dirname, "../../..");
const video = resolve(repo, "marketing/video");
const catalog = JSON.parse(await readFile(resolve(repo, "src/main/resources/catalog/cards.json"), "utf8"));
const cards = catalog.cards.filter(card => card.themeId === "cozy-home");
if (cards.length !== 10) throw new Error(`Expected ten Cozy Home cards, found ${cards.length}`);
await mkdir(resolve(video, "public/cards"), {recursive:true});
await mkdir(resolve(video, "public/host"), {recursive:true});
for (const card of cards) {
  const file = card.imagePath.split("/").at(-1);
  await copyFile(resolve(repo, "assets/cards", file), resolve(video, "public/cards", file));
}
for (const file of ["purrrfolio-anchor.png", "purrrfolio-anchor-outro.png"]) {
  await copyFile(resolve(repo, "assets/marketing/host", file), resolve(video, "public/host", file));
}
console.log("Prepared ten Cozy Home cards and canonical host anchors.");
