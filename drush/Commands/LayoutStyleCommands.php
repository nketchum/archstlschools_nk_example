<?php

namespace Drush\Commands;

use Drush\Commands\DrushCommands;
use Consolidation\AnnotatedCommand\CommandData;

/**
 * Drush commands for Layout Builder Styles.
 *
 * Note: you will want to manually resort numerical percentages
 * as well as some ordinal labels such as "Very large".
 */
class LayoutStyleCommands extends DrushCommands {

  /**
   * Sort layout builder styles alphabetically and set weights.
   *
   * @command layout-styles:sort
   * @aliases lbs-sort
   * @bootstrap full
   */
  public function sortLayoutStyles() {
    $style_storage = \Drupal::service('entity_type.manager')->getStorage('layout_builder_style');
    $styles = $style_storage->loadMultiple();

    if (empty($styles)) {
      $this->logger()->warning('No layout builder styles found.');
      return;
    }

    $styles_to_sort = [];
    foreach ($styles as $style_id => $style) {
      $styles_to_sort[$style_id] = [
        'entity' => $style,
        'machine_name' => $style->id(),
        'label' => $style->label(),
      ];
    }

    uasort($styles_to_sort, function ($a, $b) {
      $machine_name_compare = strcmp($a['machine_name'], $b['machine_name']);
      if ($machine_name_compare !== 0) {
        return $machine_name_compare;
      }
      return strcmp($a['label'], $b['label']);
    });

    $weight = 0;
    foreach ($styles_to_sort as $item) {
      $style = $item['entity'];
      $style->set('weight', $weight);
      $style->save();
      $this->logger()->success("Weight {$weight}: {$item['machine_name']} - {$item['label']}");
      $weight++;
    }

    $this->logger()->success("Done! Updated " . count($styles_to_sort) . " styles.");
  }

}
