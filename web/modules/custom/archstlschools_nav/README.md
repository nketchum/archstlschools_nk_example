# Archdiocese of St. Louis Schools Navigation

Enhances navigation by preserving active menu trails for filtered views and automatically activating menu items based on content type context.

## Features

### Active Menu Trail Preservation for Views

Maintains active menu highlighting when viewing filtered content via query parameters.

**Problem solved:**
By default, Drupal's menu system doesn't recognize views with query strings (like `/?field_grades=5`) as matching their base menu link. This causes menu items to lose their "active" state when users filter views, creating a confusing navigation experience.

**Solution:**
This module explicitly sets menu items as active when their target view display is being shown, regardless of query parameters.

**Currently configured for:**
- **Menu:** `find-a-school`
- **View displays:**
  - `view.schools.list` (Schools list view)
  - `view.schools.map` (Schools map view)

**Example scenario:**
1. User clicks "Find a School" menu item
2. Views /schools (list view) - menu item is active ✓
3. User filters by 5th grade: /schools?field_grades=5
4. Without this module: menu item becomes inactive ✗
5. With this module: menu item stays active ✓

### Content Type-Based Menu Activation

Automatically activates menu items when viewing content of specific types, creating intuitive navigation breadcrumbs.

**Configured mappings:**
- **School nodes** → activates `/schools` menu item
- **Post nodes** (stories) → activates `/stories` menu item
- **Event nodes** → activates `/events` menu item

**Example scenario:**
1. User navigates to "Schools" section via menu
2. User clicks on individual school (node/123)
3. Menu keeps "Schools" item active to show current section
4. User can navigate back to schools list via highlighted menu

**Menu:** `main` (primary navigation)

### Menu Theme Suggestions

Adds menu-specific theme suggestions based on menu machine name, allowing for granular template customization.

**Generated suggestions:**
- `menu--{menu-name}.html.twig`
- Example: `menu--main.html.twig`, `menu--footer.html.twig`

**Use case:**
Theme developers can create specific templates for different menus without affecting all menus globally.

### Menu Link Form Simplification

Removes the revision log message field from menu link edit forms to streamline the interface for content editors.

**Hidden field:**
- Revision log message (rarely needed for menu links)

**Benefit:**
- Cleaner, less cluttered menu editing interface
- Reduces confusion for content editors
- Focuses on essential menu configuration options

## Installation

1. Enable the module:
   ```bash
   drush en archstlschools_nav
   ```

2. Clear cache:
   ```bash
   drush cr
   ```

## Configuration

### Adding Additional Views

To preserve active menu state for other filtered views:

Edit `archstlschools_nav.module` in `archstlschools_nav_preprocess_menu()`:

```php
// Add menu machine name
$menus = [];
$menus[] = 'find-a-school';
$menus[] = 'your-menu-name'; // Add here

// Add view display routes
$view_display_routes = [];
$view_display_routes[] = 'view.schools.list';
$view_display_routes[] = 'view.schools.map';
$view_display_routes[] = 'view.your_view.your_display'; // Add here
```

**Finding route names:**
```bash
drush route:debug | grep view.your_view
```

### Adding Content Type Mappings

To activate menu items for additional content types:

Edit `archstlschools_nav.module` in `archstlschools_nav_preprocess_menu()`:

```php
// Add content type check
if ($node instanceof Node && $node->getType() == 'your_type') {
  active_menu_fix_set_menu_active($variables['items'], '/your-path');
}
```

**Parameters:**
- `'your_type'`: Machine name of content type
- `'/your-path'`: Menu item path to activate

**Example: Adding blog posts:**
```php
if ($node instanceof Node && $node->getType() == 'blog_post') {
  active_menu_fix_set_menu_active($variables['items'], '/blog');
}
```

## Technical Details

### Hook Implementations

#### hook_theme_suggestions_menu()
- Adds menu-specific theme suggestions
- Allows per-menu template customization
- Suggestion format: `menu--{menu_name}`

#### hook_preprocess_menu()
- Handles active menu trail logic
- Checks current route against configured view displays
- Activates menu items based on content type
- Applies to both main and custom menus

#### hook_form_FORM_ID_alter()
- Simplifies menu link edit forms
- Hides revision log message field
- Improves content editor UX

### Helper Function

**active_menu_fix_set_menu_active()**
- Recursively searches menu tree for target path
- Marks matched item and all parents as active
- Handles nested menu structures
- Returns TRUE if match found, FALSE otherwise

**Signature:**
```php
active_menu_fix_set_menu_active(&$menu_items, $target_path)
```

**Parameters:**
- `$menu_items` (array, by reference): Menu items to search
- `$target_path` (string): Path to match (e.g., '/schools')

**Returns:** boolean

### CSS Classes Applied

**Active trail classes:**
- `is-active`: Applied to exact matching items
- `menu-item--active-trail`: Applied to matching items and parents
- `in_active_trail`: Drupal property set to TRUE

**Usage in theme:**
```css
.menu-item--active-trail > a {
  color: #0066cc;
  font-weight: bold;
}

.menu-item.is-active > a {
  border-bottom: 2px solid #0066cc;
}
```

## Use Cases

### Filtered Views Navigation

**Scenario:** School directory with grade-level filters

1. Menu item: "Find a School" → `/schools`
2. User filters by grade: `/schools?field_grades=5`
3. Menu stays highlighted
4. User filters by type: `/schools?field_grades=5&field_school_type=2`
5. Menu stays highlighted
6. User switches to map: `/schools/map?field_grades=5`
7. Menu stays highlighted

### Content Detail Pages

**Scenario:** Viewing individual school from directory

1. User browses schools list
2. "Schools" menu item is active
3. User clicks school name → `/node/123`
4. "Schools" menu item stays active
5. User understands they're still in Schools section
6. Breadcrumb reflects proper location

### Multi-Level Menus

**Scenario:** Nested menu structure

```
Main Menu
├── About
│   ├── Mission
│   ├── Staff
│   └── History
└── Schools
    ├── Find a School
    ├── Enrollment
    └── Support
```

When viewing individual school:
- "Schools" is marked active (parent)
- "Find a School" is marked active (target)
- Both get active trail classes
- Visual hierarchy maintained

## Best Practices

### Menu Structure

For best results with content type activation:
- Create dedicated menu items for content listing pages
- Use consistent paths (e.g., `/schools`, `/stories`, `/events`)
- Match menu paths to view paths when possible

### Theme Integration

Leverage theme suggestions for menu customization:

```twig
{# menu--find-a-school.html.twig #}
<nav class="schools-menu">
  {% for item in items %}
    <a href="{{ item.url }}"
       class="{{ item.in_active_trail ? 'active' : '' }}">
      {{ item.title }}
    </a>
  {% endfor %}
</nav>
```

### Testing Active States

To verify menu activation:
1. Enable Drupal's "Show cache regions" in development
2. Navigate to content pages
3. Inspect menu items for active classes
4. Test with query string parameters
5. Check nested menu items

## Troubleshooting

### Menu Not Staying Active

**Possible causes:**
1. Menu machine name doesn't match configuration
2. Route name doesn't match view display
3. Cache not cleared after configuration change

**Solutions:**
```bash
# Check menu machine name
drush config:get system.menu.[menu-name]

# Check route name
drush route:debug | grep view.your_view

# Clear cache
drush cr
```

### Content Type Not Activating Menu

**Possible causes:**
1. Content type machine name mismatch
2. Menu path doesn't match configuration
3. Menu item not in main menu

**Solutions:**
```bash
# Verify content type
drush entity:info node

# Check configuration
grep "getType() == " web/modules/custom/archstlschools_nav/archstlschools_nav.module
```

### Parent Items Not Active

**Possible causes:**
1. Path matching exact but parent not being marked
2. Recursive function not reaching parent

**Solution:**
Verify `active_menu_fix_set_menu_active()` is returning TRUE for matches, which triggers parent marking.

## Files Structure

```
archstlschools_nav/
├── archstlschools_nav.info.yml
└── archstlschools_nav.module
```

## Dependencies

- Drupal Core: ^10 || ^11
- Node module (core)
- Menu Link Content module (core)

## Performance Considerations

- **Impact:** Minimal - only processes during menu rendering
- **Cache compatibility:** Fully compatible with Drupal's render cache
- **Active trail:** Calculated per-request based on current route
- **No database queries:** Uses existing route/node data

## Maintainer

Archdiocese of St. Louis
