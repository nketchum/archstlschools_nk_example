#!/bin/bash
set -e

# Adapted from Brooks Digital

# Conditionally build theme
echo -e "Building the theme..."

# Build custom themes
cd /app/web/themes/custom/archstlschools
npm install
npm run production
cd -
