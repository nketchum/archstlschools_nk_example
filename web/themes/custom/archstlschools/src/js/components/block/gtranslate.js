/**
 * @file
 * Gtranslate block theme behaviors and UI enhancements.
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Adjusts Google Translate language selector width to fit selected option.
   *
   * Problem being solved:
   * Google Translate's default language dropdown is too wide, taking up
   * excessive space in the header. This behavior narrows the dropdown to
   * only the width of the currently selected language.
   *
   * Solution:
   * Remove the first option from the select dropdown, causing the browser
   * to base the select width on the second option (the selected language)
   * rather than the longest option in the list.
   *
   * Timing:
   * Runs 500ms after page load to ensure Google Translate script has
   * initialized and created the language selector.
   *
   * Target element: select.gt_selector (Google Translate's language dropdown)
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the language selector width adjustment behavior.
   */
  Drupal.behaviors.adjustLanguageSelectWidth = {
    attach: function (context, settings) {
      // Run after Gtranslate is loaded.
      setTimeout(function() {
        const select = document.querySelector('select.gt_selector');

        if (!select) {
          return;
        }

        // Remove the first option so that
        // the pre-selected default language
        // determines the width.
        if (select.options.length > 0) {
          select.remove(0);
        }
      }, 500);
    }
  };

})(Drupal, jQuery, once);
