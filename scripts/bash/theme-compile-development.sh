#! /bin/sh

# Run from Drupal project root, outside ddev.
# $ ./scripts/bash/theme-compile-development.sh -e watch

# Or run npm outside of ddev container using this command:
# $ npm --prefix ./web/themes/custom/archstlschools run watch

# Default environment if none is passed
ENV="development"

# Parse flags
while getopts "e:" opt; do
  case $opt in
    e) ENV=$OPTARG ;;
    *) echo "Usage: $0 -e <environment>"; exit 1 ;;
  esac
done

# Run npm in the theme directory with the chosen environment
ddev npm --prefix ./web/themes/custom/archstlschools run "$ENV"
