import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Oculta el indicador de desarrollo (la "N" de abajo a la izquierda) para
  // grabar demos. Los errores de compilación o ejecución se siguen mostrando.
  // No afecta producción: ahí el indicador nunca aparece.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
