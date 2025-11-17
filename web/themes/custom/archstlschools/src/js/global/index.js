/**
 * @file
 * Global theme behaviors and UI enhancements.
 *
 * - Defines global Drupal behaviors for interactive elements and UI effects.
 * - Uses Drupal's behaviors system to ensure scripts are applied consistently
 *   on both initial page load and AJAX requests.
 * - Relies on Drupal core utilities (jQuery, once, and behaviors API).
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Animates UI elements into view using Intersection Observer.
   *
   * Implements scroll-based fade-in animations for content sections. As users
   * scroll down the page, elements fade in when they reach the viewport,
   * creating a progressive disclosure effect that improves visual interest.
   *
   * Supported animation classes:
   * - .fade-in: Standard fade-in animation
   * - .block__field--fade-in: Field-level fade-in
   * - .section__block--fade-in: Block-level fade-in
   * - .block__field--fade-in-narrow: Narrow timing fade-in
   * - .section__block--fade-in-narrow: Narrow timing fade-in
   *
   * Performance note:
   * Uses modern Intersection Observer API for efficient scroll detection
   * instead of scroll event listeners. Automatically unobserves elements
   * after animation to reduce overhead.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the fade-in animation observer to elements.
   */
  Drupal.behaviors.uiEffects = {
    attach: function (context) {
      const sections = context.querySelectorAll(
        '.fade-in, .block__field--fade-in, .section__block--fade-in, .block__field--fade-in-narrow, .section__block--fade-in-narrow'
      );

      const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible'); // always same class
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      sections.forEach(section => observer.observe(section));
    }
  };

  /**
   * Opens external links in new tabs.
   *
   * Finds all links with data-entity-type="external" attribute and adds
   * target="_blank" to open them in a new tab/window.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches target="_blank" to external links.
   */
  Drupal.behaviors.externalLinks = {
    attach: function (context) {
      once('external-links', 'a[data-entity-type="external"]', context).forEach(function(link) {
        link.setAttribute('target', '_blank');
      });
    }
  };

})(Drupal, jQuery, once);
