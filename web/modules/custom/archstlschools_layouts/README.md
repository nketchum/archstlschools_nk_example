# Archdiocese of St. Louis Schools Layouts

Enhances Layout Builder blocks with dynamic CSS class generation based on field values, enabling content editors to control block styling. Also provides custom layout options for Layout Builder.

## Features

### Dynamic CSS Class Generation

Automatically generates CSS classes for blocks based on field values, allowing content editors to control styling without writing custom code.

**Currently supports:**
- Card blocks (`card` bundle)
- Background color field (`field_bgcolor`)

**How it works:**
1. Content editor selects a background color value in the card block
2. Module converts field value to CSS class
3. CSS class is added to block wrapper
4. Theme uses CSS class for styling

**Example:**
- Field value: `blue-light`
- Generated class: `block__content--bgcolor-blue-light`
- Theme CSS can then target: `.block__content--bgcolor-blue-light { background-color: #e3f2fd; }`

**Supported block types:**
- Standard Drupal content blocks
- Inline blocks created within Layout Builder

### Custom Layout Builder Layouts

Provides seven custom layout options optimized for content editing flexibility.

#### Two-Column Layouts

**1. Two column (15% 85%)**
- ID: `twocol_section_15_85`
- Regions: First (15%), Second (85%)
- Use case: Sidebar + main content

**2. Two column (50% 50%) with header (100%)**
- ID: `twocol_header_section_50_50`
- Regions: Header (100%), First (50%), Second (50%)
- Use case: Section header with two equal columns below

**3. Two column with center split**
- ID: `two_col_center_split`
- Regions:
  - Left sidebar
  - Center top (full width)
  - Center bottom left
  - Center bottom right
  - Center bottom (full width)
  - Right sidebar
- Use case: Complex layouts with flexible center content

#### Three-Column Layouts

**4. Three column (15% 60% 25%)**
- ID: `threecol_section_15_60_25`
- Regions: First (15%), Second (60%), Third (25%)
- Use case: Left nav, main content, right sidebar

**5. Three column (25% 60% 15%)**
- ID: `threecol_section_25_60_15`
- Regions: First (25%), Second (60%), Third (15%)
- Use case: Wide left sidebar, main content, narrow right sidebar

**6. Three column (33% 33% 33%) with header (100%)**
- ID: `threecol_header_section_33_33_33`
- Regions: Header (100%), First (33%), Second (33%), Third (33%)
- Use case: Section header with three equal columns below

**7. Three column with center split**
- ID: `three_col_center_split`
- Regions:
  - Left sidebar
  - Center top (full width)
  - Center bottom left
  - Center bottom middle
  - Center bottom right
  - Center bottom (full width)
  - Right sidebar
- Use case: Complex layouts with flexible center content and three-column split

## Installation

1. Enable the module:
   ```bash
   drush en archstlschools_layouts
   ```

2. Clear cache:
   ```bash
   drush cr
   ```

## Usage

### Using Custom Layouts

1. Navigate to Layout Builder for a node or entity
2. Click "Add section"
3. Choose a layout from the "Columns: 2" or "Columns: 3" category
4. Configure section and add blocks
5. Save layout

### Using Background Color Classes

1. Create or edit a Card block
2. Select a value in the "Background color" field (field_bgcolor)
3. Save the block
4. Module automatically generates CSS class on the block wrapper
5. Theme can style the block using the generated class

**Theme CSS example:**
```css
/* Light backgrounds */
.block__content--bgcolor-blue-light {
  background-color: #e3f2fd;
  color: #1565c0;
}

.block__content--bgcolor-green-light {
  background-color: #e8f5e9;
  color: #2e7d32;
}

/* Dark backgrounds */
.block__content--bgcolor-blue-dark {
  background-color: #1565c0;
  color: #ffffff;
}

.block__content--bgcolor-green-dark {
  background-color: #2e7d32;
  color: #ffffff;
}
```

### Extending to Other Fields

To add automatic class generation for other fields, edit `archstlschools_layouts.module`:

```php
// Example: Add image position class for hero blocks
if ($block_content->bundle() === 'hero' &&
    $block_content->hasField('field_image_position') &&
    !$block_content->get('field_image_position')->isEmpty()) {

  $position_value = $block_content->get('field_image_position')->value;
  $safe_class = preg_replace('/[^a-zA-Z0-9_-]/', '-', $position_value);
  $variables['attributes']['class'][] = 'block__content--image-' . $safe_class;
}
```

## Technical Details

### Hook Implementations

**hook_preprocess_block()**
- Adds dynamic CSS classes based on field values
- Supports both standard and inline blocks
- Sanitizes field values for safe CSS class names
- Currently handles `field_bgcolor` on card blocks

### Class Naming Convention

Format: `block__content--[field-name]-[field-value]`

**Examples:**
- `field_bgcolor: "blue-light"` → `block__content--bgcolor-blue-light`
- `field_bgcolor: "Red Dark"` → `block__content--bgcolor-Red-Dark`
- `field_bgcolor: "primary@color"` → `block__content--bgcolor-primary-color`

**Sanitization:**
- Non-alphanumeric characters (except hyphens and underscores) are converted to hyphens
- Spaces preserved from original value become hyphens
- Class names are BEM-inspired for consistency

### Layout Categories

Layouts are organized into categories in the Layout Builder UI:
- **Columns: 2** - Two-column layouts
- **Columns: 3** - Three-column layouts

### Templates and CSS

Each layout includes:
- Twig template (`.html.twig`)
- CSS file for layout structure
- Library definition in `.libraries.yml`

**Template structure:**
```twig
<div{{ attributes.addClass(classes, 'layout', 'layout--custom-id') }}>
  {% if content.region_name %}
    <div {{ region_attributes.region_name.addClass('layout__region') }}>
      {{ content.region_name }}
    </div>
  {% endif %}
</div>
```

## Files Structure

```
archstlschools_layouts/
├── archstlschools_layouts.info.yml
├── archstlschools_layouts.module
├── archstlschools_layouts.layouts.yml
├── archstlschools_layouts.libraries.yml
└── templates/
    ├── three-col-center-split.html.twig
    ├── three-column-15-60-25.html.twig
    ├── three-column-25-60-15.html.twig
    ├── three-column-header-33-33-33.html.twig
    ├── three_col_center_split.css
    ├── threecol_section.css
    ├── two-col-center-split.html.twig
    ├── two-column-15-85.html.twig
    ├── two-column-header-50-50.html.twig
    ├── two_col_center_split.css
    └── twocol_section.css
```

## Dependencies

- Drupal Core: ^10 || ^11
- Layout Builder (core)
- Block Content (core)

## Configuration

### Field Setup for Background Colors

To use the background color class generation:

1. Add a field to the Card block type:
   - Machine name: `field_bgcolor`
   - Type: List (text) or Text (plain)
   - Widget: Select list or Text field

2. Configure allowed values (if using List field):
   ```
   blue-light|Light Blue
   blue-dark|Dark Blue
   green-light|Light Green
   green-dark|Dark Green
   red-light|Light Red
   red-dark|Dark Red
   gray-light|Light Gray
   gray-dark|Dark Gray
   ```

3. Add corresponding CSS to your theme

## Best Practices

### Layout Selection

- **15/85 two-column**: Best for narrow sidebars (navigation, filters)
- **50/50 two-column**: Best for equal-weight content (features, comparisons)
- **15/60/25 three-column**: Best for nav + content + sidebar layouts
- **33/33/33 three-column**: Best for feature grids, team bios, service listings
- **Center split layouts**: Best for complex dashboards or flexible content sections

### Background Color Usage

- Use light backgrounds for subtle differentiation
- Use dark backgrounds for calls-to-action or emphasis
- Maintain sufficient contrast for accessibility (WCAG 2.1 AA minimum)
- Test with actual content to ensure readability

### Theme Integration

Add layout-specific styles to your theme for responsive behavior:

```css
/* Mobile-first approach */
.layout--three-column-15-60-25 .layout__region {
  width: 100%;
}

/* Tablet and up */
@media (min-width: 768px) {
  .layout--three-column-15-60-25 .layout__region--first {
    width: 15%;
  }
  .layout--three-column-15-60-25 .layout__region--second {
    width: 60%;
  }
  .layout--three-column-15-60-25 .layout__region--third {
    width: 25%;
  }
}
```

## Maintainer

Archdiocese of St. Louis
