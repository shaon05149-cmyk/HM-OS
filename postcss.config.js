// =============================================================================
// POSTCSS CONFIG
// File: postcss.config.js
//
// Required by Tailwind CSS v3.
// autoprefixer adds vendor prefixes for cross-browser CSS support.
// =============================================================================

/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

module.exports = config;

