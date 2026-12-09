import {copyFile, mkdir} from "node:fs/promises";
import {resolve} from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const destination = resolve(root, "marketing/video/public/cards");
await mkdir(destination, {recursive: true});
for (const id of ["august", "september", "season-summer", "season-autumn"]) {
  await copyFile(resolve(root, `assets/cards/${id}.png`), resolve(destination, `${id}.png`));
}
console.log("Prepared four catalog calendar card assets.");
