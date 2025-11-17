/**
 * @file
 * Banner theme behaviors including hero banners and page banners.
 *
 * - Uses Drupal's behaviors system to ensure scripts are applied consistently
 *   on both initial page load and AJAX requests.
 * - Relies on Drupal core utilities (jQuery, once, and behaviors API).
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Dynamically sets minimum height for hero and page banners.
   *
   * Problem being solved:
   * Banners without background images need dynamic height calculation to
   * accommodate their absolutely-positioned content. Fixed heights don't
   * work because content height varies by screen size and content amount.
   *
   * Reason for keeping this in the theme function:
   * There is a custom module: archstlschools_blocks, which provides two
   * content-aware blocks. Both of those blocks use this js, BUT there are
   * content block entities from Drupal core that mimic those two custom
   * blocks, and so to detect all banners, we must use the theme function.
   *
   *
   * Height calculation logic:
   * 1. Background image present: Height auto (image determines height)
   * 2. No background image: Height = content height + 120px padding
   * 3. No content: Height = 300px default
   *
   * Responsive behavior:
   * - Desktop (>990px): Only applies to page banners
   * - Mobile (≤990px): Applies to both page and hero banners
   *
   * Runs on:
   * - Initial page load
   * - Window resize events (adjusts to viewport changes)
   *
   * Target elements:
   * - .page-banner_container (always)
   * - .hero-banner_container (mobile only)
   *
   * Content element: .field--name-field-banner-content
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the banner height calculation behavior and resize listener.
   *
   * @see updateBannerMinHeight()
   */
  Drupal.behaviors.setBannerMinHeight = {
    attach: function (context, settings) {
      // Run on page load
      updateBannerMinHeight();
      // Run on window resize
      window.addEventListener('resize', updateBannerMinHeight);
    }
  };

  /**
   * Calculates and sets banner container heights based on content.
   *
   * Measures the actual rendered height of banner content and sets the
   * container height accordingly, ensuring content is not cut off and
   * has appropriate padding.
   *
   * Reason for keeping this in the theme function:
   * There is a custom module: archstlschools_blocks, which provides two
   * content-aware blocks. Both of those blocks use this js, BUT there are
   * content block entities from Drupal core that mimic those two custom
   * blocks, and so to detect all banners, we must use the theme function.
   *
   * Algorithm:
   * 1. Determine if mobile or desktop view
   * 2. Select appropriate banner containers (page only or page + hero)
   * 3. Find content element within each container
   * 4. If content exists: Set height to content height + 120px
   * 5. If no content: Set height to 300px default
   *
   * Why 120px padding:
   * Provides visual breathing room above/below banner content for better
   * aesthetics and readability. Adjust this value to match design specs.
   *
   * Mobile breakpoint: 990px
   * - Above: Page banners only
   * - Below: Page and hero banners
   *
   * Performance note:
   * Called on every window resize. Consider debouncing if performance
   * issues occur on slower devices.
   *
   * @see Drupal.behaviors.setBannerMinHeight
   */
  function updateBannerMinHeight() {
    // Apply to only page banner with width exceeds 990px.
    const isMobile = window.matchMedia('(max-width: 990px)').matches;
    const containers = isMobile
      ? document.querySelectorAll('.page-banner_container, .hero-banner_container')
      : document.querySelectorAll('.page-banner_container');

    containers.forEach(container => {
      const content = container.querySelector('.field--name-field-banner-content');

      if (content) {
        const contentHeight = content.offsetHeight;
        container.style.height = `${contentHeight + 120}px`;
      } else {
        container.style.height = '300px';
      }
    });
  }

})(Drupal, jQuery, once);
