/**
 * @file
 * Fast Fact Counter behavior.
 *
 * Provides an animated "count up / count down" effect for Fast Fact blocks.
 *
 * - Finds `.fast-fact` blocks containing both a primary and secondary metric.
 * - If both metrics are present and not equal:
 *   - Chooses the secondary metric element for animation.
 *   - Animates the number to count up or down until it reaches the primary value.
 * - Uses IntersectionObserver to trigger the animation only when the block
 *   enters the viewport (50% visible).
 * - Ensures each block is animated only once via Drupal's `once()` utility.
 *
 * Usage:
 *   - Add the classes `.fast-fact__metric-number__primary` and
 *     `.fast-fact__metric-number__secondary` inside a `.fast-fact` container.
 *   - Attach this script through the theme or module library definition.
 *
 * Dependencies:
 *   - Drupal behaviors system
 *   - core/jquery
 *   - core/once
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Animates Fast Fact metric numbers when they enter the viewport.
   *
   * Creates a counting animation effect for statistical displays by animating
   * from a secondary (starting) value to a primary (ending) value. The animation
   * only triggers when the element becomes visible in the viewport, creating
   * an engaging reveal effect as users scroll.
   *
   * Animation characteristics:
   * - Duration: 2 seconds (2000ms)
   * - Direction: Automatically determined (count up or down)
   * - Speed: Evenly distributed based on difference between values
   * - Trigger: When element is fully visible (threshold: 1.0)
   * - Frequency: Once per page load per element
   *
   * Required markup structure:
   * <div class="fast-fact">
   *   <span class="fast-fact__metric-number__primary">150</span>
   *   <span class="fast-fact__metric-number__secondary">100</span>
   * </div>
   *
   * How it works:
   * 1. Scans for .fast-fact containers
   * 2. Extracts primary (target) and secondary (start) values
   * 3. Validates both values exist and are different
   * 4. Sets up Intersection Observer to watch secondary element
   * 5. When element enters viewport, animates from secondary to primary
   * 6. Disconnects observer after animation (runs once only)
   *
   * Validation checks:
   * - Both primary and secondary elements must exist
   * - Both values must be valid integers
   * - Values must be different (no animation if equal)
   *
   * Performance considerations:
   * - Uses Intersection Observer for efficient scroll detection
   * - Automatically cleans up observer after animation
   * - Uses Drupal's `once` to prevent duplicate animations on AJAX
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the fast fact counter animation behavior to fast fact blocks.
   *
   * @see runAnimation()
   */
  Drupal.behaviors.fastFactCounter = {
    attach: function (context) {
      once("fast-fact-counter", ".fast-fact", context).forEach(block => {
        const primaryEl = block.querySelector(".fast-fact__metric-number__primary");
        const secondaryEl = block.querySelector(".fast-fact__metric-number__secondary");

        // Skip if either element is missing.
        if (!primaryEl || !secondaryEl) return;

        // Parse integer values from text content.
        const primary = parseInt(primaryEl.textContent.trim(), 10);
        const secondary = parseInt(secondaryEl.textContent.trim(), 10);

        // Skip if values are invalid or identical.
        // No need to animate if starting and ending values are the same.
        if (isNaN(primary) || isNaN(secondary) || primary === secondary) return;

        const duration = 2000; // ms
        const steps = Math.abs(primary - secondary) || 1; // guard against /0
        const interval = duration / steps;

        /**
         * Animates a number element from start value to end value.
         *
         * Creates a smooth counting animation by incrementing or decrementing
         * the displayed number at regular intervals until reaching the target.
         * The animation automatically determines whether to count up or down
         * based on start and end values.
         *
         * Algorithm:
         * 1. Set initial value
         * 2. Create interval timer
         * 3. Each tick: increment/decrement by 1
         * 4. Update element text content
         * 5. When target reached: stop interval
         *
         * Direction logic:
         * - If end > start: Count up (direction = 1)
         * - If end < start: Count down (direction = -1)
         *
         * Example:
         * - runAnimation(element, 0, 100) → counts from 0 to 100
         * - runAnimation(element, 100, 0) → counts from 100 to 0
         *
         * @param {HTMLElement} el
         *   The DOM element whose text content will be animated.
         * @param {number} start
         *   The starting value for the animation.
         * @param {number} end
         *   The ending/target value for the animation.
         */
        function runAnimation(el, start, end) {
          let current = start;
          const direction = end > start ? 1 : -1; // Determine count up (1) or count down (-1).
          el.textContent = current;

          const timer = setInterval(() => {
            current += direction;

            // Set initial display value.
            el.textContent = current;

            if (current === end) {
              clearInterval(timer);
            }
          }, interval);
        }

        // Set up Intersection Observer to trigger animation when block enters viewport.
        // Threshold: 1.0 means element must be fully visible before animation starts.
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              // Element is now visible - start the animation.
              runAnimation(secondaryEl, secondary, primary);

              // Stop observing this element after animation starts.
              // Ensures animation only runs once per page load.
              observer.disconnect();
            }
          });
        }, { threshold: 1 });  // Trigger when 100% of element is visible.

        // Begin observing the secondary metric element.
        observer.observe(secondaryEl);
      });
    }
  };

})(Drupal, jQuery, once);
