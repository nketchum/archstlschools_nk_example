/**
 * @file
 * Daterange field theme behaviors to enhance html structure.
 *
 * Parses Smart Date field output and wraps date components (month, day,
 * year, time) in individual div elements for granular CSS styling control.
 * Also formats the separator between date ranges.
 */

import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  /* Formats date range output into structured HTML divs.
   *
   * Input format (from Smart Date module):
   * "Jan 15 2024 9:00 AM–Jan 16 2024 5:00 PM"
   *
   * Output structure:
   * <div class="date">
   *   <div class="month">Jan</div>
   *   <div class="day">15</div>
   *   <div class="year">2024</div>
   *   <div class="time">9:00 AM</div>
   * </div>
   * <div class="sep">—through—</div>
   * <div class="date">
   *   <div class="month">Jan</div>
   *   <div class="day">16</div>
   *   <div class="year">2024</div>
   *   <div class="time">5:00 PM</div>
   * </div>
   *
   * This structured markup enables:
   * - Large decorative month/day displays
   * - Small year/time displays
   * - Vertical or horizontal date layouts
   * - Calendar-style date boxes
   *
   * Target fields: .field--name-field-daterange
   *
   * Regex pattern matches: Month(3 letters) Day(1-2 digits) Year(4 digits) Time
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the date formatting behavior to date range fields.
   */
  Drupal.behaviors.dateFormatter = {
    attach: function (context) {
      const datePattern = /([A-Z][a-z]{2})\s(\d{1,2})\s(\d{4})\s(.+?)(?=–[A-Z][a-z]{2}|$)/g;
      const elements = document.querySelectorAll('.field--name-field-daterange');

      elements.forEach(element => {
        // Replace all date patterns
        element.innerHTML = element.innerHTML.replace(datePattern, (match, month, day, year, time) => {
          time = time.trim();
          return `<div class="date"><div class="month">${month}</div><div class="day">${day}</div><div class="year">${year}</div><div class="time">${time}</div></div>`;
        });

        // Separators between complete dates
        element.innerHTML = element.innerHTML.replace(/(<\/div><\/div>)–(<div class="date">)/g, '$1<div class="sep">—through—</div>$2');
      });
    }
  };

})(Drupal, jQuery, once);
