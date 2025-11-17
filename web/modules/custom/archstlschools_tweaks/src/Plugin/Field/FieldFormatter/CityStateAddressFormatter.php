<?php

namespace Drupal\archstlschools_tweaks\Plugin\Field\FieldFormatter;

use Drupal\address\AddressInterface;
use Drupal\address\Plugin\Field\FieldFormatter\AddressDefaultFormatter;
use Drupal\Core\Field\FieldItemListInterface;

/**
 * Plugin implementation of the 'City, State' address formatter.
 *
 * Displays only the city (locality) and state (administrative area) from
 * address fields, formatted as "City, State" using the abbreviated state name.
 * All other address components (street, postal code, country, etc.) are omitted.
 *
 * This formatter is useful for:
 * - Location lists where full addresses would be too verbose
 * - Directory or finder interfaces showing general locations
 * - Teaser or card displays needing compact address representation
 *
 * Example output: "St. Louis, MO" or "Chicago, IL"
 *
 * @FieldFormatter(
 *   id = "city_state_address",
 *   label = @Translation("City, State"),
 *   field_types = {
 *     "address"
 *   }
 * )
 */
class CityStateAddressFormatter extends AddressDefaultFormatter {

  /**
   * {@inheritdoc}
   *
   * Provides a summary of the formatter settings.
   *
   * Displayed in the "Manage display" interface to help administrators
   * understand what this formatter does.
   *
   * @return array
   *   An array of summary strings describing the formatter behavior.
   */
  public function settingsSummary() {
    $summary = [];
    $summary[] = $this->t('Show the city and state.');
    return $summary;
  }

  /**
   * {@inheritdoc}
   *
   * Builds a renderable array for all items in the field.
   *
   * Iterates through each address item and formats it using viewElement().
   *
   * @param \Drupal\Core\Field\FieldItemListInterface $items
   *   The field items to be rendered.
   * @param string $langcode
   *   The language code for rendering.
   *
   * @return array
   *   A renderable array keyed by delta, containing formatted address elements.
   */
  public function viewElements(FieldItemListInterface $items, $langcode) {
    $elements = [];
    foreach ($items as $delta => $item) {
      $elements[$delta] = $this->viewElement($item, $langcode);
    }

    return $elements;
  }

  /**
   * Builds a renderable array for a single address item.
   *
   * Extracts the locality (city) and administrative area (state) from the
   * address and formats them as "City, State" using the abbreviated state
   * name according to the country's address format.
   *
   * @param \Drupal\address\AddressInterface $address
   *   The address item to format.
   * @param string $langcode
   *   The language code that should be used to render the field.
   *
   * @return array
   *   A renderable array containing the formatted "City, State" markup.
   */
  protected function viewElement(AddressInterface $address, $langcode) {
    $country_code = $address->getCountryCode();
    $address_format = $this->addressFormatRepository->get($country_code);
    $values = $this->getValues($address, $address_format);

    // Build string with City, State (abbr)
    $markup = [];
    $markup[] = $values['locality'] . ", " . $values['administrativeArea'];

    $element = [
      '#markup' => implode(", ", $markup),
    ];

    return $element;
  }
}
