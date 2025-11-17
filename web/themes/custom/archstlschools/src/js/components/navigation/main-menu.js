/**
 * @file
 * Main menu theme behaviors including desktop and mobile.
 *
 * - Uses Drupal's behaviors system to ensure scripts are applied consistently
 *   on both initial page load and AJAX requests.
 * - Relies on Drupal core utilities (jQuery, once, and behaviors API).
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /**
   * Toggles mobile navigation menu visibility.
   *
   * Provides a hamburger-style menu toggle for mobile devices. Clicking the
   * toggle button shows/hides the main navigation menu by toggling the
   * 'mobile-hidden' class on the menu dropdown container.
   *
   * Uses Drupal's `once` utility to ensure the click handler is only attached
   * one time per button, preventing duplicate handlers on AJAX operations.
   *
   * Target elements:
   * - .menu-toggle-button: The hamburger/menu button
   * - .menu-dropdown: The navigation menu container
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the mobile menu toggle behavior to menu buttons.
   */
  Drupal.behaviors.archstlschoolsMenuToggle = {
    attach: function (context, settings) {
      $(once("menu-toggle", ".menu-toggle-button", context)).click(function (e) {
        e.preventDefault();
        $(".menu-dropdown").toggleClass('mobile-hidden');
      });
    },
  };

  /**
   * Handles expandable dropdown navigation on mobile devices.
   *
   * On mobile (viewport < 991px), converts hover-based dropdown menus into
   * click-to-expand menus. Implements accordion-style behavior where:
   * - Clicking a menu item opens its dropdown
   * - Clicking another menu item closes the previous dropdown
   * - Clicking outside any menu closes all dropdowns
   * - Clicking an already-open menu item closes it
   *
   * Mobile breakpoint: 991px (below this, menus are click-based)
   *
   * Target elements:
   * - .toggle-dropdown > a/span: Menu items with dropdowns
   * - .megamenu-dropdown: The dropdown content
   *
   * Classes used:
   * - is-visible: Added to show dropdown, removed to hide
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the mobile dropdown toggle behavior to navigation menus.
   */
  Drupal.behaviors.archstlschoolsDropdownToggle = {
    attach: function (context, settings) {
      if ($(window).width() < 991) { // 991 is minimal width for desktop.
        $(".toggle-dropdown > a, .toggle-dropdown > span").on("click", function (e) {
          e.preventDefault();

          // Find dropdowns.
          const $dropdown = $(this).siblings(".megamenu-dropdown");
          const isAlreadyVisible = $dropdown.hasClass("is-visible");

          // Close all.
          $(".megamenu-dropdown").removeClass("is-visible");

          // Reopen if not already open.
          if (!isAlreadyVisible) {
            $dropdown.addClass("is-visible");
          }
        });

        // Close all if clicked outside.
        $(document).on("click", function (e) {
          if (!$(e.target).closest(".toggle-dropdown, .megamenu-dropdown").length) {
            $(".megamenu-dropdown").removeClass("is-visible");
          }
        });
      }
    },
  };

 /**
   * Enables hover-based mega menu dropdowns on desktop.
   *
   * On desktop devices, mega menus expand on mouse hover and collapse on
   * mouse leave. Provides smooth transitions between menu states via CSS
   * class toggling.
   *
   * Desktop behavior (vs mobile click behavior):
   * - Hover to open (no click required)
   * - Mouse leave to close (automatic)
   * - Supports multiple menu items being hovered in succession
   *
   * Target elements:
   * - .megamenu-toggle: Menu items with mega menu dropdowns
   * - .megamenu-dropdown: The mega menu content (child of toggle)
   *
   * Classes used:
   * - is-visible: Added on hover, removed on mouse leave
   *
   * Uses Drupal's `once` utility to ensure event handlers are only attached
   * one time per menu item.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the desktop mega menu behavior to navigation menus.
   */
  Drupal.behaviors.archstlschoolsMegaMenu = {
    attach: function (context, settings) {
      $(once("megamenuFade", ".megamenu-toggle", context)).each(function () {
        var $toggle = $(this);
        var $dropdown = $toggle.find(".megamenu-dropdown");

        $toggle.on("mouseenter", function () {
          $dropdown.addClass("is-visible");
        });

        $toggle.on("mouseleave", function () {
          $dropdown.removeClass("is-visible");
        });
      });
    }
  };

})(Drupal, jQuery, once);
