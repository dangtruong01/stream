/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
    prependData: `@import "@styles/_vars.scss";
    @import "@styles/_mixins.scss";
  `,
  },
   typescript: {
    ignoreBuildErrors: true, 
  },
  images: {
    domains: ['api.sweepstakes.market', 'api.sweepstake.market',"i.ytimg.com","i2.seadn.io","i.pinimg.com","i.pravatar.cc","media.istockphoto.com","prod-livestream-thumbnails-841162682567.s3.us-east-1.amazonaws.com","static-cdn.jtvnw.net","encrypted-tbn0.gstatic.com"],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'github.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  env: {
    NEXT_PUBLIC_ENVIRONMENT: process.env.NEXT_PUBLIC_ENVIRONMENT,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: {
        loader: '@svgr/webpack',
        options: {
          svgoConfig: {
            plugins: [
              {
                name: 'preset-default',
                params: {
                  overrides: {
                    removeViewBox: false,
                  },
                },
              },
              'prefixIds',
            ],
          },
        },
      },
    });
    return config;
  },
  experimental: {
    swcPlugins: [
      [
        "@preact-signals/safe-react/swc",
        {
          mode: "auto",
        },
      ],
    ],
  },
  output: "standalone",
};

module.exports = nextConfig;
