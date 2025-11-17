# Archdiocese of St. Louis Blocks

Provides custom block plugins, user profile visibility conditions, block deletion protection, and hero banner video autoplay functionality.

## Features

### Custom Block Plugins

#### 1. Hero Banner Block (`hero_banner`)

Context-aware block that automatically displays hero banners associated with nodes being viewed.

**Key features:**
- Automatically displays hero banner from node's `field_banner` field
- Supports video content with automatic autoplay functionality
- Proper cache handling (route-based contexts and cache tags)
- Single block placement handles all pages contextually

**How it works:**
1. Checks if viewing a node
2. Looks for `field_banner` field on that node
3. If banner exists and is type 'hero_banner', renders it
4. Attaches video autoplay JavaScript for embedded videos
5. Returns empty if no banner or wrong context

**Field setup required:**
- `field_banner`: Entity reference field targeting block_content entities
- Bundle filter should limit to 'hero_banner' block type

**JavaScript integration:**
- Attaches `hero-banner-autoplay.js` to enable automatic video playback
- Videos are configured to autoplay muted for better UX and browser compatibility

#### 2. Logo Block (`logo`)

Configurable dual-logo block with responsive image switching.

**Key features:**
- Displays two logo images within a single link
- CSS-based switching between logos
- Automatic SVG type detection
- Supports responsive, theme-based, and hover-state logo switching

**Common use cases:**
- Responsive logos: Show simplified logo on mobile, detailed logo on desktop
- Theme switching: Light logo for dark backgrounds, dark logo for light
- Hover states: Default logo switches to alternate on hover
- Print optimization: Screen logo vs. print-friendly logo

**Configuration:**
- Link URL: Where clicking the logo takes users (typically homepage)
- Default logo path: Primary logo image path
- Alternate logo path: Secondary logo image path

**CSS class structure:**
```html
<a href="[configured URL]">
  <img class="logo logo__type--default" src="..." alt="..." />
  <img class="logo logo__type--alt" src="..." alt="..." />
</a>
```

**Theme CSS example:**
```css
.logo__type--alt { display: none; }
@media (max-width: 768px) {
  .logo__type--default { display: none; }
  .logo__type--alt { display: block; }
}
```

#### 3. Page Banner Block (`page_banner`)

Context-aware block for standard content page headers.

**Key features:**
- Similar to Hero Banner but for standard page headers
- No video functionality or JavaScript overhead
- Cleaner markup for simpler banners
- Proper cache handling (route-based contexts and cache tags)

**Difference from Hero Banner:**
- **Hero Banner**: Full-width, video-enabled, typically for homepage/landing pages
- **Page Banner**: Standard content page headers, simpler styling, no video

**How it works:**
1. Checks if viewing a node
2. Looks for `field_banner` field on that node
3. If banner exists and is type 'page_banner', renders it
4. Returns empty if no banner or wrong context

**Field setup required:**
- `field_banner`: Entity reference field targeting block_content entities
- Bundle filter can include both 'hero_banner' and 'page_banner' types

**Note:** Both Hero Banner and Page Banner blocks can use the same `field_banner` field, differentiated by the block content bundle type.

### Visibility Condition Plugin

#### User Profile Page Only Condition

Condition plugin that restricts blocks to main user profile pages only (`/user/[uid]`), excluding sub-pages like `/user/[uid]/edit`.

**Use cases:**
- User profile widgets or contact forms
- Profile completion progress indicators
- Social sharing buttons for profiles

**Configuration:**
- Checkbox: "Restrict to user profile page only"
- When enabled: Shows block only on `entity.user.canonical` route
- When disabled: No restriction (always visible)

### Block Protection

Protects critical content blocks from accidental deletion by non-administrative users.

**Access control logic:**
- User 1 and administrators: Always allowed (bypass protection)
- Protected blocks: Deletion forbidden for other users
- Non-protected blocks: Normal access checks apply

**Configuration:**
- Settings form available at: `/admin/config/content/archstlschools_blocks`
- Select which blocks to protect from deletion
- Prevents content editors from removing important site-wide blocks

## Installation

1. Enable the module:
   ```bash
   drush en archstlschools_blocks
   ```

2. Clear cache:
   ```bash
   drush cr
   ```

## Usage

### Setting up Hero or Page Banners

1. Create a `field_banner` entity reference field on your content types
2. Configure it to target `block_content` entities
3. Set bundle filter to allow `hero_banner` and/or `page_banner` types
4. Place the Hero Banner and/or Page Banner block in your theme region
5. Create banner content using block types
6. Reference banners in your nodes via the `field_banner` field

### Setting up Logo Block

1. Place the Logo block in your theme's header region
2. Configure the block:
   - Enter link URL (e.g., `/` for homepage)
   - Enter default logo path (e.g., `/themes/custom/archstlschools/images/logo.svg`)
   - Enter alternate logo path (e.g., `/themes/custom/archstlschools/images/logo-alt.svg`)
3. Add CSS to your theme to control logo visibility based on your requirements

### Protecting Blocks from Deletion

1. Navigate to `/admin/config/content/archstlschools_blocks`
2. Select blocks that should be protected from deletion
3. Save configuration
4. Protected blocks cannot be deleted by non-administrators

### Using User Profile Page Condition

1. Configure a block's visibility settings
2. Under "Conditions", enable "User profile page only"
3. Check "Restrict to user profile page only"
4. Save block configuration
5. Block will now only appear on main user profile pages

## Technical Notes

### Cache Handling

**Hero Banner and Page Banner blocks:**
- Use `route` cache context for per-page caching
- Include node and block content cache tags
- Automatically invalidate when nodes or banners are edited

**User Profile Page Condition:**
- Uses `route.name` cache context
- Ensures blocks are cached separately for different user-related routes

### JavaScript Libraries

**Hero Banner Autoplay:**
- Library: `archstlschools_blocks/hero_banner_autoplay`
- File: `js/hero-banner-autoplay.js`
- Automatically attached when Hero Banner block is rendered
- Enables muted autoplay for embedded videos

## Permissions

- **Administer Archdiocese of St. Louis Blocks settings**: Access to block protection configuration form

## Configuration Schema

Block protection settings are stored in `archstlschools_blocks.settings` config object:
- `protected_blocks`: Array of block UUIDs that are protected from deletion

## Files Structure

```
archstlschools_blocks/
├── archstlschools_blocks.info.yml
├── archstlschools_blocks.module
├── archstlschools_blocks.libraries.yml
├── archstlschools_blocks.permissions.yml
├── archstlschools_blocks.routing.yml
├── archstlschools_blocks.links.menu.yml
├── config/
│   └── schema/
│       └── archstlschools_blocks.schema.yml
├── js/
│   └── hero-banner-autoplay.js
└── src/
    ├── Form/
    │   └── BlockProtectSettingsForm.php
    └── Plugin/
        ├── Block/
        │   ├── HeroBannerBlock.php
        │   ├── LogoBlock.php
        │   └── PageBannerBlock.php
        └── Condition/
            └── UserProfilePageCondition.php
```

## Dependencies

- Drupal Core: ^10 || ^11
- Block Content module (core)
- Node module (core)

## Maintainer

Archdiocese of St. Louis
