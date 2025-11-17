# Archdiocese of St. Louis Schools Forms

Provides intelligent ZIP code geocoding for school search, Layout Builder style organization, and form customizations throughout the site.

## Features

### Intelligent School Search System

Implements a sophisticated search system for the schools view that intelligently handles three distinct search scenarios:

#### 1. ZIP Code Proximity Search

When users enter a 5-digit ZIP code:
- Automatically geocodes the ZIP to latitude/longitude coordinates
- Performs proximity-based search sorted by distance
- Redirects to clean URL with lat/lon parameters
- Shows contextual messages ("schools within X miles of ZIP")
- Displays distance field for filtering results

#### 2. Text-Based Search

When users enter non-ZIP text (school name or city):
- Switches to alphabetical sorting by name
- Removes proximity filters
- Automatically converts "st " to "st. " for consistent results (e.g., "St Louis" becomes "St. Louis")
- Hides distance/proximity field (not relevant for name searches)

#### 3. Default Browse Mode

When no search is entered:
- Defaults to alphabetical sorting by name
- No proximity filters applied
- Shows all schools in alphabetical order

### Search Views Integration

**Applies to:**
- Schools List view (`schools:list`)
- Schools Map view (`schools:map`)

**Search processing flow:**
1. User enters search term
2. `hook_views_pre_build()` detects search type (ZIP vs text)
3. For ZIP: Geocodes and creates proximity parameters
4. For text: Switches to name-based sorting
5. Redirects with clean parameters
6. `hook_views_pre_render()` adds contextual messages
7. JavaScript toggles proximity field visibility

**Contextual messages:**
- List view: "Showing schools sorted nearest to farthest from zipcode **ZIP**"
- Map view: "Showing schools within **X miles** of zipcode **ZIP**"

### Layout Builder Style Organization

Organizes Layout Builder Styles fields into categorized, collapsible fieldsets for improved usability.

**Categories:**
- Alignments
- Backgrounds
- Borders
- Breakout
- Display direction
- Display hiding
- Effects
- Font size
- Gaps
- Height
- Justify
- Margins
- Ordering
- Padding
- Width
- Wrapping

**Benefits:**
- Reduces clutter from dozens of individual style options
- Groups related styles together logically
- Alphabetically sorted within categories
- Collapsible fieldsets for easy navigation
- Improves content editor experience

**Applies to:**
- Section configuration forms
- Block add forms
- Block update forms

### Event Subscriber

**ClearProximitySubscriber:**
Removes stale geofield proximity parameters from query strings to prevent UX issues.

**Purpose:**
- Prevents proximity parameters from persisting when switching search types
- Ensures users get expected results when navigating between searches
- Runs early in request cycle (priority 100) before Views processes parameters

**Why it's needed:**
Without this cleanup, users might experience:
- Searching by school name but getting distance-based results
- Proximity filters persisting after switching views
- Stale coordinates affecting new searches

### Form Customizations

#### Taxonomy Term Forms

Simplifies taxonomy term edit forms by:
- Hiding relations fieldset (term weight)
- Removing advanced vertical tabs container
- Streamlining the editing interface

#### Site-Wide Search Form

Improves search form UX by:
- Adding placeholder text ("Enter keywords...")
- Removing visible label
- Hiding help link
- Hiding advanced search options (content types, languages)

#### Schools Exposed Search Form

Enhances the schools search form by:
- Repopulating search field with ZIP when proximity search is active
- Reordering form elements for better UX
- Changing "All" grades option to "All grades"
- Adding helpful placeholder: "School name, city, or zip"

### JavaScript Libraries

#### Toggle Proximity Field

**File:** `js/toggle-proximity-field.js`

Smart form behavior that shows/hides the distance field based on ZIP code detection.

**How it works:**
1. User enters text in main search field
2. After 500ms typing pause, checks if input is a 5-digit ZIP
3. If ZIP detected: Shows distance field ("within X miles")
4. If not ZIP: Hides distance field and clears any entered value

**Features:**
- Debounced input detection (500ms delay after typing stops)
- One-time initialization to prevent duplicate listeners
- Automatic value clearing when proximity field is hidden
- Initial state check on page load

#### Views Reset Clear

**File:** `js/views_reset_clear.js`

Attached to `/schools` pages to ensure the Views "Reset" button performs a complete URL reset, clearing all query parameters. This ensures searches return to their default state properly.

## Installation

1. Enable the module:
   ```bash
   drush en archstlschools_forms
   ```

2. Clear cache:
   ```bash
   drush cr
   ```

## Configuration

### Geocoding Service

The module uses the Geocoder module with OpenRouteService for geocoding ZIP codes.

**Required:**
- Geocoder module enabled
- OpenRouteService geocoding provider configured
- Valid API key for OpenRouteService

**Geocoding process:**
```php
$geocoder = \Drupal::service('geocoder');
$result = $geocoder->geocode($zip . ', USA', ['openrouteservice']);
```

### Required Fields

For proximity search to work, the schools view must have:
- `field_geofield`: Geofield on school content type
- `field_geofield_proximity`: Proximity filter in view
- Exposed filters configured for:
  - Combined search field (`full`)
  - Distance/proximity field (map view only)
  - Grades filter
  - Sort options

## Usage

### School Search Form

**For site builders:**
1. Create a view of schools with geofield
2. Add proximity filter (exposed on map view)
3. Add combined search filter (exposed as `full`)
4. Add grades filter (exposed)
5. Configure sort options
6. Module handles the rest automatically

**For content editors:**
- Enter ZIP code: Gets distance-based results
- Enter school name or city: Gets alphabetical results
- Select grade level: Filters by grades offered
- On map view: Set distance radius when using ZIP search

### Layout Builder

When configuring sections or blocks in Layout Builder:
1. Open configuration form
2. Scroll to style options
3. Styles are now organized in collapsible categories
4. Expand relevant category
5. Select desired styles
6. Save configuration

## Technical Details

### Hooks Implemented

- `hook_page_attachments()`: Attaches JavaScript to /schools pages
- `hook_form_alter()`: Sets up Layout Builder style grouping
- `hook_form_taxonomy_term_form_alter()`: Simplifies taxonomy forms
- `hook_views_pre_build()`: Processes search logic and geocoding
- `hook_views_pre_render()`: Adds contextual messages
- `hook_form_views_exposed_form_alter()`: Customizes schools search form
- `hook_theme_suggestions_form_alter()`: Adds theme suggestions
- `hook_form_search_form_alter()`: Simplifies site search form

### Custom Functions

- `archstlschools_forms_group_layout_styles()`: Groups styles into fieldsets
- `archstlschools_forms_sync_hidden_values()`: Syncs visible to hidden form elements

### Geocoding Flow

```
User enters ZIP
    ↓
views_pre_build() detects 5-digit ZIP
    ↓
Geocode via OpenRouteService
    ↓
Convert to lat/lon coordinates
    ↓
Create proximity parameters
    ↓
Redirect with clean URL
    ↓
Views processes proximity filter
    ↓
Results sorted by distance
    ↓
views_pre_render() adds message
```

### Cache Considerations

- Proximity parameters are cleaned early in request cycle
- Redirects ensure clean URLs without stale parameters
- Views caching respects search parameters
- Messages attached in pre_render for proper cache invalidation

## Files Structure

```
archstlschools_forms/
├── archstlschools_forms.info.yml
├── archstlschools_forms.module
├── archstlschools_forms.libraries.yml
├── archstlschools_forms.services.yml
├── js/
│   ├── toggle-proximity-field.js
│   └── views_reset_clear.js
└── src/
    └── EventSubscriber/
        └── ClearProximitySubscriber.php
```

## Dependencies

- Drupal Core: ^10 || ^11
- Views (core)
- Geocoder module
- Geofield module
- Layout Builder (core)
- Layout Builder Styles module

## Maintainer

Archdiocese of St. Louis
