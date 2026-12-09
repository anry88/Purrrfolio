import { cp, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const video = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(video, "../../assets/marketing/purrcy-rig/v2");
const target = resolve(video, "public/purrcy-rig/v2");
await mkdir(target, { recursive: true });
await cp(source, target, { recursive: true });
console.log(`Prepared reusable Purrcy rig: ${target}`);
