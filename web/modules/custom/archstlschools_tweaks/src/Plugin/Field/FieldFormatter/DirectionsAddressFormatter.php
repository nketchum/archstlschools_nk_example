<?php

namespace Drupal\archstlschools_tweaks\Plugin\Field\FieldFormatter;

use Drupal\Core\Field\FieldItemListInterface;
use Drupal\Core\Field\FormatterBase;

/**
 * Plugin implementation of the 'Address with directions' formatter.
 *
 * Outputs address fields as plain text, which is then enhanced by JavaScript
 * to become an interactive Google Maps directions link. The JavaScript library
 * (archstlschools_tweaks/address-directions) detects the plain text address
 * and wraps it in a clickable link that opens in Google Maps.
 *
 * Address format:
 * - Line 1: Street address (address_line1, address_line2)
 * - Line 2: City, State ZIP
 *
 * This formatter differs from other address formatters:
 * - Outputs plain text rather than structured markup
 * - Relies on JavaScript progressive enhancement for interactivity
 * - Always includes directions link functionality (no settings needed)
 * - Uses simpler output format optimized for mapping services
 *
 * Useful for:
 * - School and facility location pages
 * - Event locations requiring turn-by-turn directions
 * - Any context where users need quick navigation to physical addresses
 *
 * @FieldFormatter(
 *   id = "directions_address",
 *   label = @Translation("Address with directions"),
 *   field_types = {
 *     "address"
 *   }
 * )
 */
class DirectionsAddressFormatter extends FormatterBase {

  /**
   * {@inheritdoc}
   *
   * Provides a summary of the formatter settings.
   *
   * Displayed in the "Manage display" interface to help administrators
   * understand that this formatter automatically includes directions links.
   *
   * @return array
   *   An array of summary strings describing the formatter behavior.
   */
  public function settingsSummary() {
    $summary = [];
    $summary[] = $this->t('Address with directions link.');
    return $summary;
  }

  /**
   * {@inheritdoc}
   *
   * Builds a renderable array for all items in the field.
   *
   * Formats each address as plain text with street address on one line and
   * city/state/ZIP on the next. Empty address components are automatically
   * filtered out. The plain text output is enhanced by JavaScript (attached
   * via hook_page_attachments) to become a clickable Google Maps link.
   *
   * Address structure:
   * - Street Address Line 1, Street Address Line 2
   * - City, State ZIP
   *
   * @param \Drupal\Core\Field\FieldItemListInterface $items
   *   The field items to be rendered.
   * @param string $langcode
   *   The language code for rendering.
   *
   * @return array
   *   A renderable array keyed by delta, containing plain text address elements
   *   that will be enhanced by JavaScript to include directions functionality.
   */
  public function viewElements(FieldItemListInterface $items, $langcode) {
    $elements = [];

    foreach ($items as $delta => $item) {
      $address_array = $item->getValue();

      // Build address string
      $parts = array_filter([
        $address_array['address_line1'] ?? '',
        $address_array['address_line2'] ?? '',
        '<br>'. $address_array['locality'] ?? '',
        $address_array['administrative_area'] ?? '',
        $address_array['postal_code'] ?? ''
      ]);

      $address_text = implode(', ', $parts);


      // Just output plain text - the module's js will enhance it.
      $elements[$delta] = [
        '#plain_text' => $address_text,
      ];
    }

    return $elements;
  }
}
