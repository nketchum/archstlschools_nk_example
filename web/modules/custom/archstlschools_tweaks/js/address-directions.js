/**
 * @file
 * Enhances address fields with interactive Google Maps directions links.
 *
 * Detects addresses formatted by the DirectionsAddressFormatter and dynamically
 * converts them into clickable links that open in Google Maps. Supports both:
 * - Standard page content (via addressDirections behavior)
 * - Leaflet map popups (via addressDirectionsLeaflet behavior)
 *
 * Works in conjunction with the DirectionsAddressFormatter field formatter
 * plugin, which outputs addresses as plain text that this JavaScript
 * progressively enhances.
 *
 * @see \Drupal\archstlschools_tweaks\Plugin\Field\FieldFormatter\DirectionsAddressFormatter
 */

(function ($, Drupal) {
  'use strict';

  /**
   * Detects and enhances address fields with directions links on page load.
   *
   * Targets address fields formatted with the DirectionsAddressFormatter
   * (.field--custom-formatter-directions-address) and adds a "Get Directions"
   * link that opens the address in Google Maps in a new tab.
   *
   * Process:
   * 1. Finds all address field items on the page
   * 2. Extracts the plain text address
   * 3. Wraps address in a styled container
   * 4. Appends a Google Maps directions link
   * 5. Prevents duplicate processing
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the address directions enhancement behavior.
   */
  Drupal.behaviors.addressDirections = {
    attach: function (context, settings) {

      // Target the actual field structure for address fields
      $('.field--custom-formatter-directions-address .field__item, .field--custom-formatter-directions-address.field__item', context).each(function() {
        var $address = $(this);
        var addressText = $address.text().trim();;

        // Skip if already processed
        if ($address.find('a').length > 0) {
          return;
        }

        // Clear the current content and replace with linked version
        var originalText = addressText.replace(/\n/g, '<br>');
        $address.html('<div class="address">' + originalText + '</div>');

        // Add a directions link after
        var directionsUrl = 'https://www.google.com/maps/place/' + encodeURIComponent(addressText);
        $address.append('<div class="address-directions"><a href="' + directionsUrl + '" target="_blank">Get Directions →</a></div>');
      });
    }
  };

  /**
   * Enhances addresses within Leaflet map marker popups with directions links.
   *
   * Leaflet map popups are rendered dynamically when markers are clicked,
   * requiring special handling separate from standard page content. This
   * behavior listens for marker clicks, waits for the popup to render,
   * then processes any addresses within it.
   *
   * Uses event delegation on the document to catch marker clicks that happen
   * after page load, including those from AJAX-loaded maps.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the Leaflet popup address enhancement behavior.
   */
  Drupal.behaviors.addressDirectionsLeaflet = {
    attach: function (context, settings) {

      // Listen for clicks on leaflet markers
      $(document).on('click', '.leaflet-interactive', function() {
        // Wait for popup to render
        setTimeout(function() {
          processLeafletAddresses();
        }, 200);
      });
    }
  };

  /**
   * Processes addresses within Leaflet map popups and adds directions links.
   *
   * This helper function handles the actual enhancement of addresses found
   * within Leaflet popup content. It's separate from the behavior to allow
   * for cleaner code organization and potential reuse.
   *
   * Process:
   * 1. Finds all address fields in the current popup
   * 2. Checks if already processed (via data attribute)
   * 3. Extracts and formats the address text
   * 4. Creates a Google Maps link with cleaned address string
   * 5. Marks as processed to prevent duplication
   *
   * Special handling:
   * - Preserves line breaks for display
   * - Removes line breaks from the Google Maps URL for proper geocoding
   * - Handles both HTML-encoded and regular line break formats
   */
  function processLeafletAddresses() {
    var $items = $('.leaflet-popup-content .field--custom-formatter-directions-address .field__item');

    $items.each(function() {
      var $address = $(this);

      // Skip if already processed
      if ($address.data('leaflet-processed')) {
        return;
      }

      var addressText = $address.text().trim();

      // Format for display
      var formattedAddress = addressText
        .replace(/&lt;br&gt;/g, '<br>')
        .replace(/\n/g, '<br>');

      $address.html('<div class="address">' + formattedAddress + '</div>');

      // Clean for URL - remove all line breaks
      var cleanHref = addressText
        .replace(/&lt;br&gt;/g, '')
        .replace(/<br>/g, '')
        .replace(/\n/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      var directionsUrl = 'https://www.google.com/maps/place/' + encodeURIComponent(cleanHref);
      $address.append('<div class="address-directions"><a href="' + directionsUrl + '" target="_blank">Get Directions →</a></div>');

      $address.data('leaflet-processed', true);
    });
  }

})(jQuery, Drupal);
