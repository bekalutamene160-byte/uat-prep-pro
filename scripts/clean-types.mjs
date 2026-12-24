// Old generated route types in .next keep pointing at moved files; "next typegen" rebuilds them.
import { rmSync } from "node:fs";
for (const dir of [".next/types", ".next/dev/types"]) rmSync(dir, { recursive: true, force: true });
