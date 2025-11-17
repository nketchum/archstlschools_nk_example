# Archdiocese of St. Louis Schools Theme

A custom Drupal theme built with Tailwind CSS and Laravel Mix for the Archdiocese of St. Louis Schools website.

## Overview

This theme provides a modern, component-based design system with:
- **SCSS** for complex theme styling
- **Laravel Mix** for asset compilation
- **Component architecture** for modular CSS/JS
- **Responsive design** with mobile-first approach
- **Custom block templates** for content blocks
- **View-specific styling** for content displays
- **CKEditor 5 integration** with custom styles

## Tech Stack

- **Base theme:** Stable9
- **CSS Framework:** Tailwind CSS 3.2
- **Build tool:** Laravel Mix 6.0
- **Preprocessor:** Sass (SCSS)
- **JavaScript:** ES6+ (compiled with Mix)
- **Package manager:** npm
- **Node.js:** Required for builds

## Features

### Component-Based Architecture

**Structure:**
```
src/
├── js/
│   ├── global/           # Site-wide JavaScript
│   └── components/       # Component-specific JS
│       ├── block/        # Block type scripts
│       ├── content/      # Content type scripts
│       ├── field/        # Field scripts
│       └── navigation/   # Menu scripts
├── scss/
│   ├── global/           # Site-wide styles
│   └── components/       # Component-specific styles
│       ├── block/        # Block type styles
│       ├── content/      # Content type styles
│       ├── field/        # Field styles
│       ├── navigation/   # Menu styles
│       └── view/         # View styles
```

**Compilation:**
- Each component has independent CSS/JS files
- Automatically compiled to `compiled/` directory
- Laravel Mix handles dependency management

### Custom Block Types

**Styled block templates:**
- Card blocks
- Fast fact blocks
- Hero banner blocks
- Page banner blocks
- Image gallery blocks
- Video blocks
- Logo blocks
- Page header blocks

**Each block includes:**
- Custom Twig template
- Component-specific CSS
- Component-specific JavaScript (if needed)
- Drupal library definition

### Content Type Templates

**Custom node templates:**
- School (full, teaser, leaflet)
- Event (full, teaser, mini-teaser)
- Post (teaser)

**View modes:**
- Full content
- Teaser
- Mini teaser
- Leaflet popup

### Navigation Components

**Styled menus:**
- Main menu (with JavaScript mobile toggle)
- Footer menu
- Top menu
- Tab menu

### Tailwind Configuration

**Custom breakpoints:**
```javascript
xs: "320px"
sm: "576px"
md: "768px"
lg: "992px"
xl: "1300px"
```

**Container settings:**
- Centered by default
- 1rem padding
- Max-width: 1300px (2xl)

**Typography:**
- Font family: Franklin Gothic
- Font sizes: xs (12px) to 6xl (64px)
- Font weights: normal (400), bold (700)

**Custom colors:**
- Customizable color palette
- Semantic color names
- Support for missing-image backgrounds

### CKEditor 5 Integration

**Custom stylesheet:** `compiled/global/ckeditor5.css`

**Purpose:**
- Styles CKEditor 5 content area
- Matches front-end appearance
- Ensures WYSIWYG accuracy

**Usage:**
- Automatically loaded in CKEditor
- Based on global styles
- Supports custom components (accordions, etc.)

### Theme Regions

**Available regions:**
- `branding`: Logo and site branding
- `navigation`: Main navigation menu
- `banner`: Hero/page banners
- `precontent`: Content before main area
- `highlighted`: Highlighted content messages
- `help`: Help and system messages
- `content`: Main content area
- `sidebar_first`: Left sidebar
- `sidebar_second`: Right sidebar
- `subcontent`: Content after main area
- `prefooter`: Pre-footer content
- `footer`: Footer content

## Installation

### Prerequisites

- Node.js (v16+ recommended)
- npm
- Drupal 8/9/10/11

### Setup

1. **Install npm dependencies:**
   ```bash
   cd web/themes/custom/archstlschools
   npm install
   ```

2. **Build assets:**
   ```bash
   # Development build
   npm run development

   # Production build
   npm run production

   # Watch mode (auto-rebuild on changes)
   npm run watch
   ```

3. **Enable theme:**
   ```bash
   drush theme:enable archstlschools
   drush config:set system.theme default archstlschools
   drush cr
   ```

## Development

### Build Commands

**Development build:**
```bash
npm run development
```
- Unminified CSS/JS
- Source maps included
- Faster compilation

**Production build:**
```bash
npm run production
```
- Minified CSS/JS
- Optimized assets
- No source maps
- Smaller file sizes

**Watch mode:**
```bash
npm run watch
```
- Watches for file changes
- Auto-compiles on save
- Fast incremental builds
- Watches Twig files for cache busting

**Hot module replacement:**
```bash
npm run hot
```
- Live browser updates
- No page refresh needed
- Requires BrowserSync setup

### Using from Project Root

**Via ddev (recommended):**
```bash
./scripts/bash/theme-compile-development.sh -e watch
./scripts/bash/theme-compile-development.sh -e development
./scripts/bash/theme-compile-development.sh -e production
```

**Direct npm:**
```bash
npm --prefix ./web/themes/custom/archstlschools run watch
npm --prefix ./web/themes/custom/archstlschools run development
npm --prefix ./web/themes/custom/archstlschools run production
```

### File Structure

```
archstlschools/
├── compiled/                  # Compiled assets (auto-generated)
│   ├── global/               # Site-wide compiled files
│   └── components/           # Component compiled files
├── src/                      # Source files
│   ├── js/                  # JavaScript source
│   │   ├── global/          # Site-wide JS
│   │   └── components/      # Component JS
│   └── scss/                # Sass source
│       ├── global/          # Site-wide styles
│       └── components/      # Component styles
├── templates/               # Twig templates
│   ├── block/              # Block templates
│   ├── content/            # Content templates
│   ├── content-edit/       # Edit form templates
│   ├── dataset/            # Data display templates
│   ├── field/              # Field templates
│   ├── form/               # Form templates
│   ├── layout/             # Layout templates
│   ├── misc/               # Miscellaneous templates
│   ├── navigation/         # Navigation templates
│   └── views/              # Views templates
├── archstlschools.info.yml  # Theme definition
├── archstlschools.libraries.yml # Library definitions
├── archstlschools.theme     # Theme preprocessors
├── archstlschools.breakpoints.yml # Responsive breakpoints
├── package.json             # npm dependencies
├── tailwind.config.js       # Tailwind configuration
├── webpack.mix.js           # Build configuration
├── postcss.config.js        # PostCSS configuration
└── README.md               # This file
```

## Creating New Components

### Adding a Block Component

1. **Create templates:**
   ```bash
   templates/block/block--block-content--type--my-block.html.twig
   ```

2. **Create styles:**
   ```bash
   src/scss/components/block/my-block.scss
   ```

3. **Create JavaScript (if needed):**
   ```bash
   src/js/components/block/my-block.js
   ```

4. **Add library definition:**
   ```yaml
   # archstlschools.libraries.yml
   my-block:
     css:
       component:
         compiled/components/block/my-block.css: {}
     js:
       compiled/components/block/my-block.js: {}
   ```

5. **Attach library in template:**
   ```twig
   {# templates/block/block--block-content--type--my-block.html.twig #}
   {{ attach_library('archstlschools/my-block') }}
   <div class="my-block">
     {{ content }}
   </div>
   ```

6. **Build:**
   ```bash
   npm run development
   ```

The build process automatically compiles files matching these patterns:
- `src/scss/components/*/*.scss` → `compiled/components/*/`
- `src/js/components/*/*.js` → `compiled/components/*/`

## Styling Guidelines

### Using Tailwind Classes

**Prefer Tailwind utilities in templates:**
```twig
<div class="container mx-auto px-4">
  <h1 class="text-4xl font-bold mb-4">Title</h1>
  <p class="text-lg leading-relaxed">Content</p>
</div>
```

**Use @apply in SCSS for reusable components:**
```scss
.my-component {
  @apply flex items-center justify-between;
  @apply p-4 bg-white rounded shadow;
}
```

### Component CSS Organization

**Global styles:**
- `_base.scss`: HTML element defaults
- `_layout.scss`: Layout grid and containers
- `_block.scss`: Generic block styling
- `_field.scss`: Generic field styling
- `_form.scss`: Form elements
- `_navigation.scss`: Navigation structures
- `_node.scss`: Node display
- `_page.scss`: Page-level styles
- `_views.scss`: Views styling
- `_layout-styles.scss`: Layout Builder styles

**Component styles:**
- Self-contained
- BEM naming convention
- Scoped to component
- Import in component SCSS file

### JavaScript Guidelines

**Use Drupal behaviors:**
```javascript
(function ($, Drupal) {
  'use strict';

  Drupal.behaviors.myComponent = {
    attach: function (context, settings) {
      $('.my-component', context).once('myComponent').each(function() {
        // Component logic here
      });
    }
  };
})(jQuery, Drupal);
```

**Key principles:**
- Use `once()` to prevent duplicate initialization
- Use `context` for AJAX compatibility
- Use jQuery from Drupal core (external)
- Use strict mode

## Theme Preprocessors

### Body Classes

**Automatically added classes:**
- `full-width-bgcolor`: When node has full-width background color
- `has-hero-banner`: When hero banner is present and rendered
- `has-page-banner`: When page banner region contains images
- `page-view`: On any Views page
- `page-view--[view_id]`: Specific view (e.g., `page-view--schools`)
- `page-view--[view_id]--[display_id]`: Specific display (e.g., `page-view--schools--map`)
- `page-user-login`: On user login page

**Usage in CSS:**
```scss
.has-hero-banner {
  .page-header {
    margin-top: 0; // Remove header margin when hero present
  }
}

.page-view--schools--map {
  #content {
    padding: 0; // Remove padding for map view
  }
}
```

### Custom Preprocessors

**Implemented in `archstlschools.theme`:**
- Banner detection and body classes
- Full-width background color support
- Video poster thumbnail handling
- Title field enhancements with website links
- Template suggestions for views and blocks
- Filter caption link extraction

## Customization

### Changing Colors

**Edit `tailwind.config.js`:**
```javascript
colors: {
  primary: "#your-color",
  secondary: "#your-color",
  // Add custom colors
}
```

**Rebuild:**
```bash
npm run development
```

### Changing Fonts

**Edit `tailwind.config.js`:**
```javascript
fontFamily: {
  sans: ["Your Font", "sans-serif"],
  // Add custom fonts
}
```

**Include font files:**
- Add to `src/scss/global/_base.scss`
- Or use web fonts in `html.html.twig`

### Changing Breakpoints

**Edit `tailwind.config.js`:**
```javascript
screens: {
  'tablet': '640px',
  'laptop': '1024px',
  'desktop': '1280px',
}
```

**Update `archstlschools.breakpoints.yml`** for Drupal's responsive image system

### Adding Global Styles

**Edit `src/scss/global/index.scss`:**
```scss
@import 'variables';
@import 'base';
@import 'layout';
// Add your custom imports
@import 'custom';
```

## Performance

### Production Builds

**Optimizations:**
- Minified CSS (via Laravel Mix)
- Minified JavaScript (via Laravel Mix)
- Purged unused CSS (via Tailwind)
- Versioned assets (cache busting)
- Optimized images (manual)

**Enable production mode:**
```bash
npm run production
```

### CSS Purging

Tailwind automatically purges unused CSS in production based on:
```javascript
content: [
  "./templates/**/*.twig",
  "./src/**/*.{js,ts,jsx,tsx,scss}",
]
```

**Safelist classes if needed:**
```javascript
safelist: [
  'class-that-might-be-purged',
  /^prefix-/,  // Regex pattern
]
```

## Troubleshooting

### Build Errors

**"Module not found":**
```bash
rm -rf node_modules package-lock.json
npm install
```

**"ENOSPC: System limit for number of file watchers reached":**
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### Styles Not Updating

1. **Clear Drupal cache:**
   ```bash
   drush cr
   ```

2. **Rebuild assets:**
   ```bash
   npm run development
   ```

3. **Hard refresh browser:**
   - Chrome/Firefox: Ctrl+Shift+R (Cmd+Shift+R on Mac)

4. **Check file compilation:**
   - Verify files exist in `compiled/` directory
   - Check for build errors in terminal

### Tailwind Classes Not Working

1. **Verify content paths in `tailwind.config.js`**
2. **Check for typos in class names**
3. **Rebuild with purge disabled temporarily**
4. **Add to safelist if dynamic classes**

### JavaScript Not Loading

1. **Check library attachment in template**
2. **Verify library definition in `.libraries.yml`**
3. **Check for JavaScript errors in browser console**
4. **Ensure jQuery is available (Drupal core dependency)**

## Browser Support

**Supported browsers:**
- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)
- Mobile browsers (iOS Safari, Chrome Android)

**Autoprefixer:**
- Automatically adds vendor prefixes
- Configured in `postcss.config.js`
- Targets based on browserslist

## Accessibility

**WCAG 2.1 AA compliance:**
- Semantic HTML in templates
- Proper heading hierarchy
- ARIA attributes where needed
- Keyboard navigation support
- Color contrast requirements
- Focus indicators

**Testing:**
- Use WAVE browser extension
- Test with screen readers
- Validate HTML
- Check color contrast

## Credits

**Based on Starterkit:**
The theme structure is based on Drupal core's Starterkit theme, which provides reasonably un-opinionated templates and styles that eliminate much of the initial work required to create a theme.

**Build process inspired by Faith Syndicated:**
Brooks Digital supplied a particular npm setup for theme processing that is loosely duplicated in this website to align practices across websites.

## Maintainer

Archdiocese of St. Louis

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Laravel Mix Documentation](https://laravel-mix.com/docs)
- [Drupal Theming Guide](https://www.drupal.org/docs/theming-drupal)
- [Twig Documentation](https://twig.symfony.com/doc/)
