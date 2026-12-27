import path from "path";
import { fileURLToPath } from "url";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.js");

const projectDir = path.dirname(fileURLToPath(import.meta.url));
/** Build complet (WebGLCubeRenderTarget, etc.) — évite la résolution Turbopack vers `three.core.js`. */
const threeModuleAbs = path.join(projectDir, "node_modules/three/build/three.module.js");
/** Turbopack exige un alias relatif au projet, pas un chemin absolu. */
const threeModule = "./node_modules/three/build/three.module.js";

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["mysql2"],
  turbopack: {
    resolveAlias: {
      three: threeModule,
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      three: threeModuleAbs,
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "medias.house.dandela.com",
        pathname: "/**",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
