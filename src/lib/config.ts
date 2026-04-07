import path from "node:path";

export const projectRoot = /* turbopackIgnore: true */ process.cwd();
export const dataDir = path.join(/* turbopackIgnore: true */ process.cwd(), "data");
export const dbFilePath = path.join(dataDir, "calls.json");
export const recordingsDir = path.join(/* turbopackIgnore: true */ process.cwd(), "storage", "call-recordings");

export const supportedAudioExtensions = new Set([".mp3", ".wav", ".m4a"]);
