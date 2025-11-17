/*
 |--------------------------------------------------------------------------
 | Mix Asset Management
 |--------------------------------------------------------------------------
 |
 | Mix provides a clean, fluent API for defining some Webpack build steps
 | for your application. See https://github.com/JeffreyWay/laravel-mix.
 |
 */
// Import packages.
require('dotenv').config()
require("laravel-mix-copy-watched");
const mix = require("laravel-mix");
const glob = require("glob");
const path = require("path");
const tailwindcss = require("tailwindcss");

// General configuration.
mix
  .webpackConfig({
    externals: {
      jquery: "jQuery", // Use Drupal jquery to avoid conflicts.
    },
  })
  .setPublicPath("compiled")
  .disableNotifications()
  .options({
    processCssUrls: false,
  });

// Process sitewide JS.
mix.js("src/js/global/index.js", "compiled/global");

// Process global SCSS into single index.css
mix.sass("src/scss/global/index.scss", "compiled/global");

// Process CKEditor SCSS into compiled/global/ckeditor.css
mix.sass("src/scss/global/ckeditor5.scss", "compiled/global/ckeditor5.css");

// Include tailwind.
mix
  .options({
    postCss: [tailwindcss("./tailwind.config.js")],
  })
  .version()
  .copy("templates/**/*.twig", "compiled/.twig-watch");

// Process SCSS components files.
glob.sync("src/scss/components/*/*.scss").forEach(file => {
  const subdir = path.basename(path.dirname(file));
  mix.sass(file, `compiled/components/${subdir}`);
});

// Process JS component files.
glob.sync("src/js/components/*/*.js").forEach(file => {
  const subdir = path.basename(path.dirname(file));
  mix.js(file, `compiled/components/${subdir}`);
});
