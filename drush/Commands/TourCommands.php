<?php

namespace Drush\Commands;

use Drush\Commands\DrushCommands;

/**
 * Drush commands for Tours.
 */
class TourCommands extends DrushCommands {

  /**
   * Reset tour completion status.
   *
   * @command tour:reset
   * @aliases tour-reset
   * @bootstrap full
   * @option uid User ID to reset tours for. Defaults to 1.
   * @option tour Specific tour ID to reset. If omitted, resets all tours.
   */
  public function resetTour($options = ['uid' => 1, 'tour' => NULL]) {
    $user_data = \Drupal::service('user.data');
    $uid = $options['uid'];
    $tour_id = $options['tour'];

    // Get current tour data
    $tour_data_raw = $user_data->get('tourauto', $uid, 'tourauto_state');

    if (empty($tour_data_raw)) {
      $this->logger()->warning("No tour data found for user {$uid}");
      return;
    }

    // Decode JSON if it's a string
    $tour_data = is_string($tour_data_raw) ? json_decode($tour_data_raw, TRUE) : $tour_data_raw;

    if (!isset($tour_data['seen'])) {
      $this->logger()->warning("Invalid tour data structure for user {$uid}");
      return;
    }

    if ($tour_id) {
      // Remove specific tour
      if (isset($tour_data['seen'][$tour_id])) {
        unset($tour_data['seen'][$tour_id]);
        $user_data->set('tourauto', $uid, 'tourauto_state', json_encode($tour_data));
        $this->logger()->success("Reset tour: {$tour_id} for user {$uid}");
      } else {
        $this->logger()->warning("Tour {$tour_id} not found for user {$uid}");
      }
    } else {
      // Clear all tours
      $tour_data['seen'] = [];
      $user_data->set('tourauto', $uid, 'tourauto_state', json_encode($tour_data));
      $this->logger()->success("Reset all tours for user {$uid}");
    }
  }

  /**
   * List completed tours for a user.
   *
   * @command tour:list
   * @aliases tour-list
   * @bootstrap full
   * @option uid User ID to check. Defaults to 1.
   */
  public function listTours($options = ['uid' => 1]) {
    $user_data = \Drupal::service('user.data');
    $uid = $options['uid'];

    $tour_data_raw = $user_data->get('tourauto', $uid, 'tourauto_state');

    if (empty($tour_data_raw)) {
      $this->logger()->info("No completed tours for user {$uid}");
      return;
    }

    // Decode JSON if it's a string
    $tour_data = is_string($tour_data_raw) ? json_decode($tour_data_raw, TRUE) : $tour_data_raw;

    if (!isset($tour_data['seen']) || empty($tour_data['seen'])) {
      $this->logger()->info("No completed tours for user {$uid}");
      return;
    }

    $this->logger()->success("Completed tours for user {$uid}:");
    foreach ($tour_data['seen'] as $tour_id => $status) {
      $this->output()->writeln("  - {$tour_id}");
    }
  }

}
