import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const source = resolve(root, "src/main/resources");
const target = resolve(root, "marketing/video/public");
const catalog = JSON.parse(
  await readFile(resolve(source, "catalog/cards.json"), "utf8"),
);
const cards = catalog.cards.filter((c) => c.themeId === "christmas-new-year");
if (cards.length !== 20) throw new Error("Expected twenty seasonal cards.");
for (const dir of ["host", "cards"])
  await mkdir(resolve(target, dir), { recursive: true });
for (const c of cards) {
  const art = await readFile(root + c.imagePath);
  if (
    !art.equals(await readFile(source + "/static" + c.imagePath)) ||
    !c.special ||
    c.availableFrom !== "2026-12-16" ||
    c.availableThrough !== "2027-01-15" ||
    c.groupChatOnly ||
    c.availableMonths?.length
  )
    throw new Error(c.id);
  await copyFile(
    root + c.imagePath,
    target + c.imagePath.replace(/^\/assets/, ""),
  );
}
for (const file of ["purrrfolio-anchor.png", "purrrfolio-anchor-outro.png"]) {
  await copyFile(
    resolve(root, "assets/marketing/host", file),
    resolve(target, "host", file),
  );
}
