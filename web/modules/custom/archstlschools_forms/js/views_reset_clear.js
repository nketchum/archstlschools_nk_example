/**
 * @file
 * Custom behavior to override Views exposed filter "Reset" button.
 *
 * Provides complete URL reset functionality for the school search views by
 * intercepting the "Reset" button and forcing a full page reload without any
 * query string parameters.
 *
 * Why this is needed:
 * Views' default "Reset" button only clears form values but leaves query
 * parameters in the URL intact. This causes problems with the custom school
 * search system because:
 *
 * 1. Stale proximity parameters (lat/lon) persist in the URL
 * 2. ZIP codes remain in the URL after reset, causing confusion
 * 3. Sort parameters don't reset to the default alphabetical order
 * 4. Users expect "Reset" to return to the original unfiltered view
 *
 * Integration with school search system:
 * Works alongside:
 * - archstlschools_forms_views_pre_build(): Handles ZIP geocoding and
 *   proximity search setup
 * - ClearProximitySubscriber: Removes stale proximity params from requests
 * - toggle-proximity-field.js: Shows/hides distance field based on ZIP input
 *
 * The complete reset ensures that after clicking "Reset", the view returns to
 * its default state (alphabetically sorted by school name, no filters) without
 * any URL artifacts from previous searches.
 *
 * Attachment:
 * This library is attached by archstlschools_forms_page_attachments() when
 * the current path starts with /schools.
 *
 * @see archstlschools_forms_page_attachments()
 * @see archstlschools_forms_views_pre_build()
 * @see \Drupal\archstlschools_forms\EventSubscriber\ClearProximitySubscriber
 */

(function ($, Drupal, once) {

  /**
   * Overrides Views "Reset" button to perform complete URL reset.
   *
   * Intercepts click events on the exposed filter "Reset" button for both
   * the schools list and map views. Instead of allowing Views' default
   * reset behavior (which only clears form values), this forces a page
   * reload to the base URL with no query parameters.
   *
   * Targeted forms:
   * - #views-exposed-form-schools-list (list display)
   * - #views-exposed-form-schools-map (map display)
   *
   * Behavior:
   * 1. Detects Reset button clicks via event delegation
   * 2. Prevents default form reset action
   * 3. Constructs clean URL (origin + pathname, no query/hash)
   * 4. Performs full page navigation to clean URL
   *
   * Result:
   * - All query parameters removed from URL
   * - View returns to default state (alphabetical sort, no filters)
   * - Fresh page load ensures all JavaScript and behaviors reinitialize
   * - No stale search state or parameters remain
   *
   * Uses Drupal's `once` utility to ensure event handlers are only attached
   * one time per element, preventing duplicate handlers on AJAX operations.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the reset override behavior to the exposed filter forms.
   */
  Drupal.behaviors.viewsResetClear = {
    attach: function (context) {
      // Use `once` to ensure we only attach the click handler once per button.
      // This prevents duplicate event handlers when Views uses AJAX or when
      // behaviors are re-run (e.g., after contextual filters change).

      $(once('viewsResetClear', '#views-exposed-form-schools-list .form-actions input[id*="edit-reset"], #views-exposed-form-schools-map .form-actions input[id*="edit-reset"]', context))
        .on('click', function (e) {
          // Prevent the default reset behavior.
          // Without this, Views would clear form values but leave URL params intact.
          e.preventDefault();

          // Reload the current path with no query string or hash fragment.
          // This ensures a completely clean slate:
          // - origin: protocol + hostname + port (e.g., https://example.com)
          // - pathname: the path portion (e.g., /schools/list or /schools/map)
          // No search params, no hash - just the base URL.
          //
          // Example transformation:
          // FROM: /schools/map?zip_display=63101&proximity=25&sort_by=distance
          // TO:   /schools/map
          window.location.href = window.location.origin + window.location.pathname;
        });
    }
  };
})(jQuery, Drupal, once);
