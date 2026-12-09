import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const videoDirectory = resolve(scriptDirectory, "..");
const outputDirectory = resolve(videoDirectory, "public/audio/generated");
const garageBandLoops =
  "/Library/Audio/Apple Loops/Apple/Apple Loops for GarageBand";
const phraseA = resolve(garageBandLoops, "Alternative Acoustic 07.caf");
const phraseB = resolve(garageBandLoops, "Alternative Acoustic 09.caf");
const fireplace = resolve(garageBandLoops, "Fireplace All.caf");
const sequence = [
  phraseA,
  phraseB,
  phraseA,
  phraseA,
  phraseB,
  phraseA,
  phraseB,
  phraseB,
  phraseA,
  phraseB,
  phraseA,
  phraseA,
  phraseB,
  phraseB,
  phraseA,
  phraseB,
  phraseA,
  phraseB,
  phraseA,
  phraseB,
  phraseA,
  phraseB,
];

const run = (args) => {
  const result = spawnSync("ffmpeg", args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
};

mkdirSync(outputDirectory, { recursive: true });
const concatPath = resolve(outputDirectory, "sunday-pawcast-phrases.ffconcat");
const phrasePath = resolve(outputDirectory, "sunday-pawcast-phrases.wav");
const outputPath = resolve(
  outputDirectory,
  "youtube-full-20260927-sunday-01-music.wav",
);

writeFileSync(
  concatPath,
  `ffconcat version 1.0\n${sequence
    .map((path) => `file '${path.replaceAll("'", "'\\''")}'`)
    .join("\n")}\n`,
);

run([
  "-y",
  "-f",
  "concat",
  "-safe",
  "0",
  "-i",
  concatPath,
  "-ar",
  "48000",
  "-ac",
  "2",
  phrasePath,
]);

run([
  "-y",
  "-i",
  phrasePath,
  "-stream_loop",
  "-1",
  "-i",
  fireplace,
  "-filter_complex",
  "[0:a]highpass=f=70,lowpass=f=12500,volume=0.74,afade=t=in:d=1.2,afade=t=out:st=86.6:d=1.4[music];[1:a]highpass=f=180,lowpass=f=5000,volume=0.055,atrim=duration=88,afade=t=in:d=2,afade=t=out:st=86:d=2[fire];[music][fire]amix=inputs=2:duration=first:normalize=0,aecho=0.8:0.82:42:0.08,loudnorm=I=-28.5:TP=-9:LRA=8[out]",
  "-map",
  "[out]",
  "-t",
  "88",
  "-ar",
  "48000",
  "-ac",
  "2",
  outputPath,
]);

console.log(`Prepared warm Sunday soundtrack: ${outputPath}`);
