# Archdiocese of St. Louis Schools Tweaks

Provides custom field formatters for address fields (City/State and Address with directions) and enhances Layout Builder with proper image style rendering.

## Features

### Custom Address Field Formatters

Two custom formatters for the Address field type, providing flexible display options for location data.

#### 1. City, State Formatter (`city_state_address`)

**Purpose:** Displays only city and state from address fields

**Output format:** `City, ST` (e.g., "St. Louis, MO")

**Use cases:**
- Location lists where full addresses would be too verbose
- Directory or finder interfaces showing general locations
- Teaser or card displays needing compact address representation
- School listings, event locations, office locations

**Example:**
- Full address: 123 Main Street, St. Louis, MO 63101
- Formatter output: **St. Louis, MO**

#### 2. Address with Directions Formatter (`directions_address`)

**Purpose:** Displays full address with interactive Google Maps directions link

**Output format:**
```
Street Address Line 1, Street Address Line 2
City, ST ZIP
Get Directions →
```

**How it works:**
1. Formatter outputs plain text address
2. JavaScript (attached globally) enhances the text
3. Creates Google Maps link from address
4. Adds "Get Directions →" button

**Use cases:**
- School and facility location pages
- Event locations requiring turn-by-turn directions
- Contact pages with physical addresses
- Any context where users need quick navigation

**Features:**
- Opens in new tab
- Works with standard page content
- Works with Leaflet map popups
- Progressive enhancement (works without JavaScript)

**Example:**
```
5 McMenamy Road
St. Peters, MO 63376
Get Directions →
```
(Link opens: `https://www.google.com/maps/place/5+McMenamy+Road+St.+Peters+MO+63376`)

### JavaScript Enhancement

**Library:** `archstlschools_tweaks/address-directions`

**Attached:** Globally on all pages via `hook_page_attachments()`

**Two behaviors:**

#### addressDirections
Enhances standard page content addresses

**Process:**
1. Finds address fields with directions formatter
2. Extracts plain text address
3. Wraps address in styled container
4. Appends Google Maps directions link
5. Prevents duplicate processing

**Target:** `.field--custom-formatter-directions-address`

#### addressDirectionsLeaflet
Enhances addresses within Leaflet map marker popups

**Process:**
1. Listens for marker clicks
2. Waits for popup to render (200ms delay)
3. Processes addresses within popup
4. Adds directions links
5. Marks as processed via data attribute

**Special handling:**
- Preserves line breaks for display
- Removes line breaks from Google Maps URL
- Handles both HTML-encoded and regular line breaks
- Uses event delegation for dynamic content

### Layout Builder Image Style Fix

**Problem solved:**
Layout Builder has a known issue where users without "Administer image styles" permission cannot view processed images with image styles applied, even when editing their own content. This breaks the Layout Builder preview, showing broken images instead of styled thumbnails.

**Solution:**
Implements `hook_image_style_access()` to grant universal view access to image styles while preserving normal access controls for administrative operations.

**Access granted:**
- **Operation:** View
- **Users:** All (authenticated and anonymous)
- **Effect:** Images render properly in Layout Builder

**Access NOT granted:**
- Administrative operations (create, update, delete)
- These remain controlled by standard permissions

**Drupal issue:** https://www.drupal.org/project/drupal/issues/2958457

## Installation

1. Enable the module:
   ```bash
   drush en archstlschools_tweaks
   ```

2. Clear cache:
   ```bash
   drush cr
   ```

## Usage

### Using City, State Formatter

1. Navigate to content type "Manage display"
2. Find your Address field
3. Change format to **City, State**
4. Save configuration

**No additional settings needed**

### Using Address with Directions Formatter

1. Navigate to content type "Manage display"
2. Find your Address field
3. Change format to **Address with directions**
4. Save configuration

**JavaScript automatically enhances output**

### Styling Directions Links

The JavaScript adds specific classes for styling:

```css
/* Address container */
.address {
  margin-bottom: 0.5rem;
  line-height: 1.5;
}

/* Directions link wrapper */
.address-directions {
  margin-top: 0.5rem;
}

/* Directions link styling */
.address-directions a {
  display: inline-block;
  padding: 0.5rem 1rem;
  background-color: #0066cc;
  color: #ffffff;
  text-decoration: none;
  border-radius: 4px;
  font-weight: bold;
}

.address-directions a:hover {
  background-color: #0052a3;
}
```

### Using with Leaflet Maps

The module automatically works with Leaflet map markers:

1. Configure view with Leaflet map display
2. Add Address field to popup content
3. Format as "Address with directions"
4. JavaScript enhances addresses when popup opens

**No additional configuration needed**

## Technical Details

### Field Formatters

#### CityStateAddressFormatter

**Extends:** `AddressDefaultFormatter`

**Methods:**
- `settingsSummary()`: Returns "Show the city and state"
- `viewElements()`: Iterates through field items
- `viewElement()`: Formats single address as "City, ST"

**Data extraction:**
- Uses `$this->addressFormatRepository` to get format
- Extracts `locality` (city) and `administrativeArea` (state)
- Uses abbreviated state name (e.g., "MO" not "Missouri")

#### DirectionsAddressFormatter

**Extends:** `FormatterBase`

**Methods:**
- `settingsSummary()`: Returns "Address with directions link"
- `viewElements()`: Formats all addresses as plain text

**Output structure:**
```
address_line1, address_line2
<br>locality, administrative_area postal_code
```

**Plain text output:**
- Uses `#plain_text` render array element
- JavaScript progressively enhances
- Works without JavaScript (displays plain text)

### JavaScript Behaviors

#### addressDirections

**Drupal behavior:** Attaches on page load and AJAX updates

**Selector:** `.field--custom-formatter-directions-address`

**Google Maps URL format:**
```
https://www.google.com/maps/place/{encoded_address}
```

**Features:**
- Duplicate prevention via link detection
- Preserves line breaks in display
- Opens in new tab (`target="_blank"`)
- Arrow icon in link text: "Get Directions →"

#### addressDirectionsLeaflet

**Event listener:** Click on `.leaflet-interactive` (map markers)

**Timing:** 200ms delay for popup rendering

**Duplicate prevention:** `data('leaflet-processed', true)`

**Address cleaning:**
```javascript
// Remove all line breaks and normalize spaces
var cleanHref = addressText
  .replace(/&lt;br&gt;/g, '')
  .replace(/<br>/g, '')
  .replace(/\n/g, '')
  .replace(/\s+/g, ' ')
  .trim();
```

### Hook Implementations

#### hook_page_attachments()
- Attaches `archstlschools_tweaks/address-directions` library globally
- Ensures JavaScript is available on all pages
- Required for both standard and Leaflet enhancements

#### hook_image_style_access()
- Grants view access to image styles for all users
- Fixes Layout Builder broken images issue
- Returns `AccessResult::allowed()` for view operations
- Returns `AccessResult::neutral()` for other operations

## Examples

### City, State in Views

**Configuration:**
```
Content type: School
Field: Address (field_address)
Format: City, State
```

**Output:**
```
St. Louis, MO
Chesterfield, MO
St. Peters, MO
```

### Directions in Node Display

**Configuration:**
```
Content type: School
Field: Address (field_address)
Format: Address with directions
Display: Full content
```

**Rendered output:**
```html
<div class="field--custom-formatter-directions-address">
  <div class="field__item">
    <div class="address">
      5 McMenamy Road<br>
      St. Peters, MO 63376
    </div>
    <div class="address-directions">
      <a href="https://www.google.com/maps/place/..." target="_blank">
        Get Directions →
      </a>
    </div>
  </div>
</div>
```

### Directions in Leaflet Popup

**View configuration:**
- Format: Leaflet Map
- Popup content: Address field
- Address format: Address with directions

**User experience:**
1. User views map with school markers
2. User clicks school marker
3. Popup opens with school info
4. Address automatically includes directions link
5. User clicks "Get Directions →"
6. Google Maps opens in new tab

## Troubleshooting

### Directions Link Not Appearing

**Possible causes:**
1. JavaScript not loading
2. Field class doesn't match selector
3. Address already processed

**Solutions:**
```bash
# Clear cache
drush cr

# Check JavaScript is attached
# Look in page source for: archstlschools_tweaks/address-directions

# Inspect address field HTML
# Should have class: field--custom-formatter-directions-address
```

### Broken Images in Layout Builder

**Symptoms:**
- Image placeholders instead of thumbnails
- 403 Forbidden errors in browser console
- Only affects non-admin users

**Solution:**
Module automatically fixes this via `hook_image_style_access()`

**Verify fix:**
1. Log in as non-admin user
2. Edit page with Layout Builder
3. Images should display properly

### Google Maps Link Incorrect

**Possible causes:**
1. Address contains special characters
2. Line breaks not cleaned properly
3. Encoding issues

**Solutions:**
```javascript
// Address should be URL-encoded
var directionsUrl = 'https://www.google.com/maps/place/' +
  encodeURIComponent(addressText);
```

**Test addresses:**
- Addresses with commas, ampersands, or special characters
- Multi-line addresses
- Addresses with suite/unit numbers

### Leaflet Popup Not Enhanced

**Possible causes:**
1. Popup renders before JavaScript executes
2. Event listener not attached
3. Timing issue (200ms delay too short)

**Solutions:**
- Increase timeout in `addressDirectionsLeaflet` behavior
- Check browser console for JavaScript errors
- Verify Leaflet markers have class `.leaflet-interactive`

## Extending

### Adding Additional Address Formats

Create new formatter in `src/Plugin/Field/FieldFormatter/`:

```php
<?php

namespace Drupal\archstlschools_tweaks\Plugin\Field\FieldFormatter;

use Drupal\address\Plugin\Field\FieldFormatter\AddressDefaultFormatter;
use Drupal\Core\Field\FieldItemListInterface;

/**
 * @FieldFormatter(
 *   id = "street_only_address",
 *   label = @Translation("Street address only"),
 *   field_types = {"address"}
 * )
 */
class StreetOnlyAddressFormatter extends AddressDefaultFormatter {

  public function viewElements(FieldItemListInterface $items, $langcode) {
    $elements = [];
    foreach ($items as $delta => $item) {
      $address = $item->getValue();
      $elements[$delta] = [
        '#markup' => $address['address_line1'],
      ];
    }
    return $elements;
  }
}
```

### Customizing Directions URL

To use a different mapping service, edit JavaScript:

```javascript
// Use Apple Maps instead
var directionsUrl = 'http://maps.apple.com/?address=' +
  encodeURIComponent(addressText);

// Use Waze
var directionsUrl = 'https://waze.com/ul?q=' +
  encodeURIComponent(addressText);
```

### Adding Formatter Settings

To add configurable settings to a formatter:

```php
public function defaultSettings() {
  return [
    'show_zip' => TRUE,
  ] + parent::defaultSettings();
}

public function settingsForm(array $form, FormStateInterface $form_state) {
  $elements['show_zip'] = [
    '#type' => 'checkbox',
    '#title' => $this->t('Show ZIP code'),
    '#default_value' => $this->getSetting('show_zip'),
  ];
  return $elements;
}
```

## Files Structure

```
archstlschools_tweaks/
├── archstlschools_tweaks.info.yml
├── archstlschools_tweaks.module
├── archstlschools_tweaks.libraries.yml
├── js/
│   └── address-directions.js
└── src/
    └── Plugin/
        └── Field/
            └── FieldFormatter/
                ├── CityStateAddressFormatter.php
                └── DirectionsAddressFormatter.php
```

## Dependencies

- Drupal Core: ^10 || ^11
- Address module (provides Address field type)
- Image module (core) - for image style access fix
- jQuery (core)

## Best Practices

### Formatter Selection

- **City, State**: Use in views, teasers, directory listings
- **Address with directions**: Use on full node displays, contact pages
- **Default formatter**: Use for complete mailing address display

### JavaScript Performance

- JavaScript runs on all pages (globally attached)
- Minimal performance impact due to simple selectors
- Uses efficient jQuery methods
- Event delegation for Leaflet (handles dynamic content)

### Accessibility

Add ARIA attributes for better accessibility:

```javascript
$address.append(
  '<div class="address-directions">' +
  '<a href="' + directionsUrl + '" target="_blank" ' +
  'aria-label="Get directions to ' + addressText + '">' +
  'Get Directions →' +
  '</a></div>'
);
```

### Security

- All addresses are URL-encoded via `encodeURIComponent()`
- Prevents XSS via address injection
- External links open in new tab (user control maintained)

## Maintainer

Archdiocese of St. Louis
