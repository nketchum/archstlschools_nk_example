# Archdiocese of St. Louis Schools Migrate

Migrations for School content, files, and taxonomies from the previous website. **For developer use only.**

## Overview

This module provides a complete data migration system for importing school information from CSV files into Drupal. It handles:

- School content nodes with full field mapping
- Building photos and school logos (file entities)
- Grade level taxonomy terms
- School type taxonomy terms
- Complex field types (address, geofield, telephone)
- Multi-value taxonomy references

## Migration Group

**Group ID:** `schools`
**Description:** School nodes, images, and taxonomy terms

## Migrations

### 1. Taxonomy: Grades (`taxonomy_grades`)

**Purpose:** Import grade level taxonomy terms

**Source:** `data/grades.csv`

**Fields imported:**
- Grade level name (e.g., "Kindergarten", "1st Grade", "8th Grade")

**Destination:** `taxonomy_term:grades`

**Example data:**
```
Preschool
Pre-Kindergarten
Kindergarten
1st Grade
2nd Grade
...
12th Grade
```

### 2. Taxonomy: School Type (`taxonomy_school_type`)

**Purpose:** Import school type taxonomy terms

**Source:** `data/school-type.csv`

**Fields imported:**
- School type name (e.g., "Pre K-8", "High School")

**Destination:** `taxonomy_term:school_type`

**Example data:**
```
Pre K-8
High School
Elementary
Middle School
```

### 3. Files: Building Photos (`files_building_photo`)

**Purpose:** Import building/exterior photos for schools

**Source:** CSV column references from `schools.csv`

**Fields imported:**
- File path from original site
- Filename
- File size

**Destination:** `entity:file`

**Notes:**
- Files are downloaded from original URLs
- Alt text set to "Exterior of the school"
- Referenced in school nodes via `field_building_photo`

### 4. Files: School Logos (`files_school_logo`)

**Purpose:** Import school logo images

**Source:** CSV column references from `schools.csv`

**Fields imported:**
- File path from original site
- Filename
- File size

**Destination:** `entity:file`

**Notes:**
- Files are downloaded from original URLs
- Alt text set to "School logo"
- Referenced in school nodes via `field_school_logo`

### 5. Nodes: Schools (`node_school`)

**Purpose:** Import complete school content nodes

**Source:** `data/schools.csv`

**Dependencies:**
- `files_building_photo` (must run first)
- `files_school_logo` (must run first)
- `taxonomy_grades` (must run first)
- `taxonomy_school_type` (must run first)

**Fields imported:**

| CSV Column | Drupal Field | Type | Notes |
|------------|--------------|------|-------|
| UUID | - | ID | Unique identifier |
| Name | title | Text | School name |
| Body | field_body | Text (formatted) | Description (simple_html format) |
| Geofield | field_geofield | Geofield | Location coordinates (POINT format) |
| Phone_number | field_telephone | Telephone | Contact number |
| Principal_email | field_administrator_email | Email | Administrator email |
| Principal_name | field_administrator_name | Text | Administrator name |
| Principal_title | field_administrator_title | Text | Administrator title |
| Website | field_website | Link | School website URL |
| School_address_* | field_address | Address | Full postal address |
| Grades_display | field_grades_display | Text | Human-readable grades (e.g., "PK-8") |
| Grades_taxonomy | field_grades | Entity reference | Pipe-delimited grade terms |
| School_type_taxonomy | field_school_type | Entity reference | Pipe-delimited type terms |
| Building_photo_internal_url | field_building_photo | Image | Building photo reference |
| School_logo_internal_url | field_school_logo | Image | Logo reference |

**Destination:** `entity:node:school`

## Data Files

### schools.csv

Contains all school information including:
- 25+ columns of school data
- UUID-based unique identifiers
- Addresses formatted for Address module
- Geofields in POINT format: `POINT (longitude latitude)`
- Multi-value taxonomy fields pipe-delimited: `value1|value2|value3`
- File references using internal Drupal paths

**Sample structure:**
```csv
UUID,Name,Body,Geofield,Phone_number,...
ffdbcdb2-5a0d-4fc8-a907-4f9915a8e51b,"All Saints School","Welcome to All Saints...","POINT (-90.629078 38.796639)",636-397-1440,...
```

### grades.csv

Simple single-column CSV of grade levels:
```csv
Name
Preschool
Pre-Kindergarten
Kindergarten
1st Grade
...
```

### school-type.csv

Simple single-column CSV of school types:
```csv
Name
Pre K-8
High School
Elementary
```

## Running Migrations

### Prerequisites

1. Enable required modules:
   ```bash
   drush en migrate_plus migrate_tools migrate_source_csv
   ```

2. Enable this module:
   ```bash
   drush en archstlschools_migrate
   ```

3. Clear cache:
   ```bash
   drush cr
   ```

### Migration Commands

**Check migration status:**
```bash
drush migrate:status --group=schools
```

**Run all school migrations in correct order:**
```bash
drush migrate:import --group=schools
```

**Run individual migrations:**
```bash
drush migrate:import taxonomy_grades
drush migrate:import taxonomy_school_type
drush migrate:import files_building_photo
drush migrate:import files_school_logo
drush migrate:import node_school
```

**Rollback (delete imported content):**
```bash
drush migrate:rollback node_school
drush migrate:rollback files_school_logo
drush migrate:rollback files_building_photo
drush migrate:rollback taxonomy_school_type
drush migrate:rollback taxonomy_grades
```

**Reset migration status (if stuck):**
```bash
drush migrate:reset-status node_school
```

**View migration messages/errors:**
```bash
drush migrate:messages node_school
```

## Migration Process Plugins Used

### Data Transformation

- **default_value**: Sets static values (e.g., content type, country code)
- **explode**: Splits pipe-delimited strings into arrays
- **migration_lookup**: References IDs from dependent migrations
- **skip_on_empty**: Skips processing if source field is empty

### Example: Multi-value Taxonomy Reference

```yaml
field_grades:
  - plugin: explode
    source: Grades_taxonomy
    delimiter: '|'
  - plugin: migration_lookup
    migration: taxonomy_grades
    source_ids:
      - name
```

**Input:** `"Kindergarten|1st Grade|2nd Grade|3rd Grade"`
**Process:** Split by `|`, look up term IDs
**Output:** Array of taxonomy term IDs

## Address Field Mapping

The address field is mapped from multiple CSV columns:

```yaml
field_address/address_line1: School_address_address_line_1
field_address/address_line2: School_address_address_line_2
field_address/locality: School_address_locality
field_address/postal_code: School_address_postal_code
field_address/country_code: US (default)
field_address/langcode: en (default)
```

**CSV example:**
```csv
School_address_address_line_1,School_address_locality,School_address_postal_code
"5 McMenamy Road","St. Peters",63376
```

**Result:** Complete formatted address compatible with Address module

## Geofield Coordinates

Geolocation data uses POINT format from GeoJSON:

**Format:** `POINT (longitude latitude)`
**Example:** `POINT (-90.629078 38.796639)`

**Note:** Order is longitude first, then latitude (standard GeoJSON order)

## File Migration

Files are migrated in two passes:

1. **File entity creation**: Downloads files from original URLs and creates file entities
2. **Node field reference**: School nodes reference the file entities by ID

**File paths in CSV:**
- Original URL: `/sites/default/files/logo/school-logo.png`
- Internal path: `public://logo/school-logo.png`

## Troubleshooting

### Migration Stuck

If migration shows as "Importing" but isn't running:
```bash
drush migrate:reset-status node_school
drush migrate:import node_school
```

### Check for Errors

```bash
drush migrate:messages node_school
```

### Missing Files

If files aren't importing:
1. Check file paths in CSV are correct
2. Verify file entities were created: `drush migrate:status files_school_logo`
3. Check file permissions on destination directory
4. Review migration messages for errors

### Duplicate Content

To avoid duplicates, always rollback before re-importing:
```bash
drush migrate:rollback --group=schools
drush migrate:import --group=schools
```

### Taxonomy Term Mismatches

If grade or type references aren't working:
1. Verify taxonomy migrations ran first
2. Check CSV values match exactly (case-sensitive)
3. Ensure pipe delimiter is `|` not `,` or other

## Updating Source Data

To update the CSV files:

1. Export updated data from source system
2. Replace files in `data/` directory
3. Maintain same column structure and headers
4. Rollback existing migration: `drush migrate:rollback node_school`
5. Re-import: `drush migrate:import node_school`

**Important:** Keep UUID column to maintain entity relationships

## Files Structure

```
archstlschools_migrate/
├── archstlschools_migrate.info.yml
├── config/
│   └── install/
│       └── migrate_plus.migration_group.schools.yml
├── data/
│   ├── grades.csv
│   ├── school-type.csv
│   └── schools.csv
└── migrations/
    ├── migrate_plus.migration.files_building_photo.yml
    ├── migrate_plus.migration.files_school_logo.yml
    ├── migrate_plus.migration.node_school.yml
    ├── migrate_plus.migration.taxonomy_grades.yml
    └── migrate_plus.migration.taxonomy_school_type.yml
```

## Dependencies

**Required Drupal modules:**
- migrate_plus
- migrate_tools
- migrate_source_csv
- taxonomy (core)
- file (core)
- telephone (core)
- geofield
- address

**Required content configuration:**
- `school` content type with all referenced fields
- `grades` vocabulary
- `school_type` vocabulary

## Notes for Developers

### Adding New Fields

To add a new field to the migration:

1. Add column to `schools.csv`
2. Update field mapping in `node_school.yml`:
   ```yaml
   field_new_field: NewColumnName
   ```
3. Rollback and re-import

### Creating New Migrations

To migrate additional content types:

1. Create CSV in `data/` directory
2. Create migration YAML in `migrations/` directory
3. Add to `schools` migration group
4. Define dependencies if needed
5. Clear cache and import

### Testing Migrations

1. Test on local/dev environment first
2. Start with small CSV subset
3. Verify field mappings and data quality
4. Check for errors: `drush migrate:messages`
5. Rollback and fix issues
6. Full import once verified

## Maintainer

Archdiocese of St. Louis

**Note:** This module is for one-time or periodic data imports. Once the initial migration is complete, it can be disabled (but not uninstalled, to preserve migration tracking).
