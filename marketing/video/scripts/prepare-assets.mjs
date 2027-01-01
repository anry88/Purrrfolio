import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const videoDirectory = resolve(scriptDirectory, "..");
const repositoryRoot = resolve(videoDirectory, "../..");
const sourceDirectory = resolve(repositoryRoot, "assets/cards");
const targetDirectory = resolve(videoDirectory, "public/cards");
const hostSourceDirectory = resolve(repositoryRoot, "assets/marketing/host");
const hostTargetDirectory = resolve(videoDirectory, "public/host");
const selectedCards = [
  "december.png",
  "january.png",
  "season-winter.png",
  "sleepy.png",
  "tiny-gardener.png",
  "boxie.png",
  "sock-thief.png",
  "fireplace-friend.png",
  "pillow-fort.png",
  "baker.png",
  "clockmaker.png",
  "blanket-burrito.png",
  "yarn-keeper.png",
  "donut.png",
  "moonlight-fondue.png",
  "pumpkin-grower.png",
  "halloween-pumpkin-carver.png",
  "rainy.png",
  "rainbow-chaser.png",
  "aurora.png",
  "halloween-dragon-costume.png",
  "halloween-candy-sorter.png",
  "halloween-midnight-parade.png",
  "hitchhiker.png",
  "sailor.png",
  "mountain-climber.png",
  "camper.png",
  "worldwalker.png",
  "cookie.png",
  "treasure-hunter.png",
  "worm-friend.png",
  "octopus-puzzle.png",
  "opera-diva.png",
  "triangle-player.png",
  "christmas-new-year-sooty-pawprints.png",
  "christmas-new-year-christmas-story.png",
  "christmas-new-year-storybook-comes-alive.png",
];

const selectedHostFrames = [
  "purrrfolio-anchor.png",
  "purrrfolio-anchor-pack.png",
  "purrrfolio-anchor-mechanics.png",
  "purrrfolio-anchor-outro.png",
];

await mkdir(targetDirectory, { recursive: true });
await mkdir(hostTargetDirectory, { recursive: true });

for (const filename of selectedCards) {
  await copyFile(
    resolve(sourceDirectory, filename),
    resolve(targetDirectory, filename),
  );
}

for (const filename of selectedHostFrames) {
  await copyFile(
    resolve(hostSourceDirectory, filename),
    resolve(hostTargetDirectory, filename),
  );
}

console.log(
  `Prepared ${selectedCards.length} card assets and ${selectedHostFrames.length} host frames.`,
);
