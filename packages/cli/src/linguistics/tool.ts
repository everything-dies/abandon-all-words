import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { RawLinguisticsToolOptions } from "./types.js";

export function defaultRawLinguisticsTool(metaUrl: string): RawLinguisticsToolOptions {
  const here = dirname(fileURLToPath(metaUrl));
  const candidates = [
    join(here, "..", "..", "tools", "linguistics", "worker.py"),
    join(here, "..", "..", "..", "tools", "linguistics", "worker.py"),
  ];
  const fallback = join(here, "..", "..", "tools", "linguistics", "worker.py");

  return {
    args: [candidates.find((candidate) => existsSync(candidate)) ?? fallback],
    command: "python3",
  };
}
