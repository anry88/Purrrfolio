import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const output = resolve(import.meta.dirname, "../public/audio/generated");
const loopRoot = "/Library/Audio/Apple Loops/Apple/Apple Loops for GarageBand";
const a = resolve(loopRoot, "Alternative Acoustic 07.caf");
const b = resolve(loopRoot, "Alternative Acoustic 09.caf");
const fire = resolve(loopRoot, "Fireplace All.caf");
const sequence = [a,b,b,a,b,a,a,b,a,b,b,a,b,a,b,a,a,b,b,a,b,a,b,b,a,b,a,b];
const source = resolve(output, "youtube-full-20261011-sunday-01-phrases.ffconcat");
const bed = resolve(output, "youtube-full-20261011-sunday-01-music.wav");
mkdirSync(output, { recursive: true });
writeFileSync(source, `ffconcat version 1.0\n${sequence.map((file) => `file '${file}'`).join("\n")}\n`);
const run = (args) => {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
};
run([
  "-f","concat","-safe","0","-i",source,"-stream_loop","-1","-i",fire,
  "-filter_complex",
  "[0:a]highpass=f=70,lowpass=f=12500,volume=0.74,atrim=duration=105,afade=t=in:d=1,afade=t=out:st=103.5:d=1.5[m];[1:a]highpass=f=180,lowpass=f=5000,volume=0.055,atrim=duration=105,afade=t=in:d=2,afade=t=out:st=103:d=2[f];[m][f]amix=inputs=2:duration=first:normalize=0,aecho=0.8:0.82:42:0.08,loudnorm=I=-28.5:TP=-9:LRA=8[out]",
  "-map","[out]","-t","105","-ar","48000","-ac","2",bed,
]);
console.log(`Prepared licensed warm acoustic bed: ${bed}`);
