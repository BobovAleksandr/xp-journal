import type { NextConfig } from "next";

// Тестовый API для instant()-тестов (Playwright). Включается только явным флагом, в боевой сборке выключен
const exposeTestingApi = process.env.EXPOSE_TESTING_API === "1";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,

  experimental: {
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },

  images: {
    // Единственное разрешённое качество: Next 16 не отдаёт другие значения (см. IMAGE_QUALITY)
    qualities: [80],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.igdb.com",
        pathname: "/igdb/image/upload/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },

  turbopack: {
    rules: {
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              replaceAttrValues: {
                "#CFDFE2": "currentColor",
              },
              dimensions: false,
              svgo: true,
              icon: true,
              expandProps: "start",
              svgoConfig: {
                plugins: [
                  {
                    name: "preset-default",
                    params: {
                      overrides: {
                        removeViewBox: false,
                      },
                    },
                  },
                  "removeDimensions",
                ],
              },
            },
          },
        ],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
