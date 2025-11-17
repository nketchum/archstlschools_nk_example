<?php

namespace Drupal\archstlschools\EventSubscriber;

use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * Removes stale geofield proximity parameters from query strings.
 *
 * This event subscriber addresses a UX issue where proximity search parameters
 * can persist in URLs when users navigate between different types of school
 * searches. By cleaning these parameters early in the request cycle, it ensures
 * users get expected results when switching between:
 * - ZIP code proximity searches (sorted by distance)
 * - Text-based searches (sorted alphabetically by name)
 * - Unfiltered browsing (default alphabetical listing)
 *
 * Technical approach:
 * The subscriber runs at priority 100 (early in the request) to strip out
 * field_geofield_proximity parameters before Views processes them. This
 * prevents stale coordinates from affecting search results.
 *
 * Integration with school search system:
 * Works in conjunction with archstlschools_forms_views_pre_build(), which
 * handles the intelligent detection and processing of ZIP codes. When a
 * valid 5-digit ZIP is entered, that hook geocodes it and creates fresh
 * proximity parameters with a clean redirect. This subscriber ensures old
 * parameters don't interfere with that process.
 *
 * Why this is needed:
 * Without this cleanup, users might see confusing behavior like:
 * - Searching by school name but getting distance-based results
 * - Proximity filters persisting after switching from map to list view
 * - Stale coordinates affecting new searches
 *
 * @see archstlschools_forms_views_pre_build()
 * @see \Drupal\archstlschools_forms\Plugin\views\filter\ProximityFilter
 */
class ClearProximitySubscriber implements EventSubscriberInterface {

  /**
   * {@inheritdoc}
   *
   * Registers this subscriber to handle kernel request events.
   *
   * Priority 100 ensures this runs early in the request cycle, before Views
   * parses query parameters and builds the search results. This timing is
   * critical - if Views processes the stale proximity parameters before we
   * remove them, the search results will be incorrect.
   *
   * @return array
   *   An array of event names to listen to, keyed by event name with values
   *   containing the method name and priority.
   */
  public static function getSubscribedEvents() {
    // Run early in the request before Views parses query params.
    return [KernelEvents::REQUEST => ['onRequest', 100]];
  }

  /**
   * {@inheritdoc}
   *
   * Registers this subscriber to handle kernel request events.
   *
   * Priority 100 ensures this runs early in the request cycle, before Views
   * parses query parameters and builds the search results. This timing is
   * critical - if Views processes the stale proximity parameters before we
   * remove them, the search results will be incorrect.
   *
   * @return array
   *   An array of event names to listen to, keyed by event name with values
   *   containing the method name and priority.
   */
  public function onRequest(RequestEvent $event) {
    $request = $event->getRequest();
    $query = $request->query;

    if ($query->has('field_geofield_proximity')) {
      $query->remove('field_geofield_proximity');
      unset($_GET['field_geofield_proximity']); // keep PHP superglobal in sync
    }
  }

}
