import { existsSync } from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";

Config.setPublicDir("./public");
Config.setEntryPoint("./remotion/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

/**
 * Les binaires Remotion récents exigent macOS 15. Sur un macOS plus ancien, y déposer ceux de
 * `@remotion/compositor-darwin-x64@4.0.400` (voir remotion/README.md).
 */
const legacyBinaries = path.join(process.cwd(), "out/remotion-bin");
if (existsSync(legacyBinaries)) {
  Config.setBinariesDirectory(legacyBinaries);
}
