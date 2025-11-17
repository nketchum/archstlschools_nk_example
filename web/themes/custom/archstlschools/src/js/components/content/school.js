/**
 * @file
 * Schoool node theme behaviors including full view, teaser, and leaflet.
 *
 * - Uses Drupal's behaviors system to ensure scripts are applied consistently
 *   on both initial page load and AJAX requests.
 * - Relies on Drupal core utilities (jQuery, once, and behaviors API).
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Creates fallback "Learn More" buttons for school nodes without website blocks.
   *
   * Scans school teaser and leaflet displays for missing website link blocks.
   * When a school has no external website block, creates an internal link
   * to the school node page with appropriate styling based on layout region.
   *
   * Detection logic:
   * - Check for .block-field-blocknodeschoolfield-website in layout region
   * - If found: Skip (external website link present)
   * - If not found: Create internal node link
   *
   * Link styling by layout:
   * - Two-column center layout (.col-bl region):
   *   Blue background, light text ("Learn More →")
   *
   * - Single column layout (.layout__region--content):
   *   Light background, dark text ("Learn More →")
   *
   * URL source:
   * Extracts href from title field link, which is conditionally set in Twig
   * templates to either website URL (if present) or node URL (if not).
   *
   * Target view modes:
   * - .node--type-school.node--view-mode-teaser
   * - .node--type-school.node--view-mode-leaflet
   *
   * @see Drupal.behaviors.ensureWebsiteLink
   */
  Drupal.behaviors.ensureSchoolWebsiteLink = {
    attach: function (context, settings) {

      // Run on page load for teasers.
      addMissingSchoolWebsiteLinks();

      // Run on view map leaflet popup clicks.
      $(document).on('click', '.leaflet-interactive', function() {
        setTimeout(function() {
          addMissingSchoolWebsiteLinks();
        }, 200);
      });
    }
  };

  function addMissingSchoolWebsiteLinks() {
    $('.node--type-school.node--view-mode-teaser, .node--type-school.node--view-mode-leaflet').each(function() {
      var $layoutRegion = $(this);

      // Check if website block already exists in this region
      if ($layoutRegion.find('.block-field-blocknodeschoolfield-website').length > 0) {
        return;
      }

      var $node = $layoutRegion.closest('.node--type-school');
      var $titleLink = $node.find('.field--name-title a').first();

      if ($titleLink.length === 0) {
        return;
      }

      // Grab link from title field, whose link
      // is toggled in fact toggled within a twig
      // template, since it is always present.
      var url = $titleLink.attr('href');

      // Find the center bottom left region and append
      if ($node.find('.layout--two-col-center-section .col-bl').length > 0) {
        var $secondRegion = $node.find('.layout--two-col-center-section .col-bl');
        if ($secondRegion.length > 0) {
          // Create the website link block
          var $websiteBlock = $('<div class="block block-layout-builder block-field-blocknodeschoolfield-website"><a class="content__text-button content__text-color-light content__text-bgcolor-blue field__items" href="' + url + '" rel="bookmark">Learn More →</a></div>');
          $secondRegion.append($websiteBlock);
        }
      }

      if ($node.find('.layout .layout__region--content').length > 0) {
        var $contentRegion = $node.find('.layout .layout__region--content');

        if ($contentRegion.length > 0) {
          // Create the website link block
          var $websiteBlock = $('<div class="block block-layout-builder block-field-blocknodeschoolfield-website"><a class="content__text-button content__text-color-dark content__text-bgcolor-light field__items" href="' + url + '" rel="bookmark">Learn More →</a></div>');
          $contentRegion.append($websiteBlock);
        }
      }
    });
  }

})(Drupal, jQuery, once);
