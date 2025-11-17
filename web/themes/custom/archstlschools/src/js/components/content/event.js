import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Creates fallback "Learn More" buttons for event mini-teasers.
   *
   * Event mini-teasers behave differently than standard event teasers and
   * don't consistently show website links. This function ensures all event
   * mini-teasers have a "Learn More" button linking to the event node.
   *
   * Process:
   * 1. Find event mini-teaser nodes
   * 2. Extract URL from title link
   * 3. Locate the second layout region
   * 4. Append styled "Learn More →" button
   *
   * Button styling:
   * - Dark background, light text
   * - Matches site button component styles
   * - rel="bookmark" attribute for semantic meaning
   *
   * Target layout:
   * - .layout--twocol-section
   * - .layout__region--second
   * - .block-extra-field-blocknodeeventlinks (append location)
   *
   * Target view mode:
   * - .node--type-event.node--view-mode-mini-teaser
   *
   * @see Drupal.behaviors.ensureWebsiteLink
   */
  Drupal.behaviors.ensureEventWebsiteLink = {
    attach: function (context, settings) {

      $('.node--type-event.node--view-mode-mini-teaser').each(function() {
        var $layoutRegion = $(this);

        var $node = $layoutRegion.closest('.node--type-event');
        var $titleLink = $node.find('.field--name-title a').first();

        if ($titleLink.length === 0) {
          return;
        }

        // Grab link from title field.
        var url = $titleLink.attr('href');

        // Find the second region and append
        if ($node.find('.layout--twocol-section .layout__region--second').length > 0) {
          var $secondRegion = $node.find('.layout--twocol-section .layout__region--second .block-extra-field-blocknodeeventlinks');

          if ($secondRegion.length > 0) {
            // Create the website link block
            var $websiteBlock = $('<a class="content__text-button content__text-color-light content__text-bgcolor-dark field__items" href="' + url + '" rel="bookmark">Learn More →</a>');
            $secondRegion.append($websiteBlock);
          }
        }
      });
    }
  };

})(Drupal, jQuery, once);
