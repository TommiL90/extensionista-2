import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

export function socialFonts() {
  return Promise.all(([400, 800] as const).map(async (weight) => ({
    name: "Onest",
    data: await readFile(path.join(process.cwd(), "public/fonts/Onest-" + weight + ".ttf")),
    weight,
  })));
}
