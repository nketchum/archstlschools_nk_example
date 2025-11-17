/**
 * @file
 * Toggles proximity distance field visibility based on ZIP code detection.
 *
 * Provides smart form behavior for the school search interface by showing or
 * hiding the "distance" (proximity) field based on whether the user enters
 * a 5-digit ZIP code in the main search field.
 *
 * User experience flow:
 * 1. User enters text in main search field
 * 2. After 500ms typing pause, check if input is a 5-digit ZIP
 * 3. If ZIP detected: Show distance field (e.g., "within X miles")
 * 4. If not ZIP: Hide distance field and clear any entered value
 *
 * This creates an intuitive search interface where:
 * - ZIP searches: Show proximity options (search by distance)
 * - Name/city searches: Hide proximity options (search alphabetically)
 *
 * Integration with backend:
 * Works with archstlschools_forms_views_pre_build() which geocodes ZIP codes
 * and performs proximity-based sorting. This JavaScript ensures users only
 * see the distance field when it's relevant to their search type.
 *
 * @see archstlschools_forms_views_pre_build()
 * @see archstlschools_forms_views_pre_render()
 */

(function($, Drupal) {

  /**
   * Toggles proximity field visibility based on ZIP code input detection.
   *
   * Monitors the main search field for changes and intelligently shows or
   * hides the distance/proximity input based on whether a 5-digit ZIP code
   * is detected. Uses debouncing to avoid excessive DOM operations while
   * the user is typing.
   *
   * Key features:
   * - Debounced input detection (500ms delay after typing stops)
   * - One-time initialization per element to prevent duplicate listeners
   * - Automatic value clearing when proximity field is hidden
   * - Initial state check on page load
   *
   * Element IDs:
   * - edit-full--2: Main search input (school name, city, or ZIP)
   * - edit-field-geofield-proximity-value--2: Distance input field
   * - edit-field-geofield-proximity-wrapper--2: Distance field wrapper/fieldset
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the proximity field toggle behavior to the search form.
   */
  Drupal.behaviors.toggleProximityField = {
    attach: function(context, settings) {
      // Get references to the form elements.
      var fullInput = document.getElementById('edit-full--2');
      var proximityInput = document.getElementById('edit-field-geofield-proximity-value--2');
      var proximityWrapper = document.getElementById('edit-field-geofield-proximity-wrapper--2');

      // Bail early if elements don't exist (form not on page).
      if (!fullInput || !proximityInput || !proximityWrapper) return;

      // Prevent duplicate initialization - only run once per element.
      // Critical for AJAX-enabled forms that re-run behaviors.
      if (fullInput.dataset.proximityToggleInit) return;
      fullInput.dataset.proximityToggleInit = 'true';

      // Debouncing timer to avoid excessive function calls.
      var typingTimer;
      var typingDelay = 500;

      /**
       * Checks if a string is a valid 5-digit ZIP code.
       *
       * Uses regex to match exactly 5 consecutive digits, no more, no less.
       * Does not validate if the ZIP code actually exists, only the format.
       *
       * @param {string} value - The input value to test.
       *
       * @return {boolean}
       *   True if the value is exactly 5 digits, false otherwise.
       */
      function isFiveDigits(value) {
        return /^\d{5}$/.test(value);
      }

      /**
       * Shows or hides the proximity field based on ZIP code detection.
       *
       * Controls the visibility and state of the distance/proximity input:
       *
       * When 5-digit ZIP detected:
       * - Shows proximity wrapper (fieldset)
       * - Shows proximity input field
       * - Keeps any user-entered distance value
       *
       * When non-ZIP input detected:
       * - Hides proximity wrapper
       * - Hides proximity input field
       * - Clears any entered distance value (prevents stale data)
       *
       * This clearing is important because a hidden field with a value could
       * still be submitted with the form, causing unexpected filtering.
       */
      function toggleProximityField() {
        var inputValue = fullInput.value.trim();
        if (isFiveDigits(inputValue)) {
          // ZIP code detected - show distance options.
          proximityWrapper.style.display = '';
          proximityInput.style.display = '';
        } else {
          // Not a ZIP - hide distance options and clear value.
          // Clearing prevents stale proximity values from affecting
          // name/city searches.
          proximityWrapper.style.display = 'none';
          proximityInput.style.display = 'none';
          proximityInput.value = '';
        }
      }

      // Set up debounced input listener.
      // Waits for user to pause typing before checking for ZIP code.
      // This prevents rapid DOM updates while typing, improving performance
      // and preventing visual flickering.
      fullInput.addEventListener('input', function() {
        clearTimeout(typingTimer);
        typingTimer = setTimeout(toggleProximityField, typingDelay);
      });

      // Check initial state on page load.
      // Important for back-button navigation or form validation failures
      // where the field may already have a value.
      toggleProximityField();
    }
  };
})(jQuery, Drupal);
