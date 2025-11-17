/**
 * @file
 * Handles video autoplay with graceful fallback to image for hero banners.
 *
 * Modern browsers often block video autoplay to save bandwidth and improve
 * user experience. This behavior detects when autoplay is blocked and
 * gracefully falls back to displaying a static image instead of a broken
 * or paused video player.
 *
 * Detection strategy:
 * 1. Initially shows video, hides fallback image
 * 2. Listens for video 'play' and 'pause' events
 * 3. If video never starts (currentTime = 0), switches to image
 * 4. Includes 2-second timeout fallback for reliability
 * 5. Allows user click to retry video playback
 *
 * Browser autoplay policies:
 * - Chrome/Edge: Block autoplay unless muted
 * - Safari: Block autoplay unless muted or user has interacted with site
 * - Firefox: Block autoplay in certain contexts
 * - Mobile browsers: Often block all autoplay to save data
 *
 * Required markup structure:
 * The hero banner block content must contain:
 * - .hero-banner_container wrapper
 * - .field--name-field-video with <video> element
 * - .field--name-field-image with fallback image
 *
 * Integration:
 * Attached by HeroBannerBlock plugin when rendering hero_banner block type.
 *
 * @see \Drupal\archstlschools_blocks\Plugin\Block\HeroBannerBlock
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * Detects video autoplay capability and provides image fallback.
   *
   * Monitors hero banner videos to determine if autoplay is successful.
   * When browsers block autoplay (common on mobile, in low-power mode, or
   * per user settings), automatically switches to displaying the fallback
   * image instead of showing a paused video frame.
   *
   * Features:
   * - Event-based detection (play/pause listeners)
   * - Timeout-based fallback (2 second safety net)
   * - User interaction retry (click to attempt playback)
   * - Console logging for debugging autoplay issues
   *
   * User experience flow:
   * Success: Video plays automatically, image stays hidden
   * Blocked: After detection, video hides, image displays
   * Retry: User can click banner to attempt video playback
   *
   * Uses Drupal's `once` utility to ensure the behavior only initializes
   * one time per hero banner container, preventing duplicate event handlers.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Attaches the video autoplay detection behavior to hero banner containers.
   */
  Drupal.behaviors.heroBannerAutoplay = {
    attach: function (context, settings) {
      // Use `once` to process each hero banner container only one time.
      // Prevents duplicate event listeners when behaviors re-run.
      once('hero-banner-autoplay', '.hero-banner_container', context).forEach(function(element) {
        const $container = $(element);
        const $video = $container.find('video');
        const $imageField = $container.find('.field--name-field-image');
        const $videoField = $container.find('.field--name-field-video');

        // Only proceed if both video and image fields exist.
        // If either is missing, there's nothing to switch between.
        if ($video.length && $imageField.length) {
          const video = $video[0];

          // Initially hide image (video should be visible by default).
          // Optimistic approach: assume autoplay will work, fail gracefully if not.
          $imageField.hide();

          // Listen for successful video playback.
          // When video starts playing, ensure video is visible and image is hidden.
          // This handles cases where video might have been hidden by other logic.
          video.addEventListener('play', function() {
            console.log('Video autoplay successful');
            $videoField.show();
            $imageField.hide();
          });

          // Listen for video pause events.
          // If video is paused but never started playing (currentTime = 0),
          // this indicates autoplay was blocked by the browser.
          // Switch to displaying the fallback image instead.
          video.addEventListener('pause', function() {
            // Only switch if video never started (currentTime = 0).
            // Avoids switching if user manually pauses mid-playback.
            if (video.currentTime === 0) {
              console.log('Video autoplay blocked - switching to image');
              $videoField.hide();
              $imageField.css('display', 'flex');
            }
          });

          // Timeout fallback - if video hasn't started after 2 seconds,
          // assume autoplay is blocked and switch to image.
          // This catches edge cases where play/pause events don't fire reliably,
          // particularly in older browsers or unusual blocking scenarios.
          setTimeout(() => {
            if (video.paused && video.currentTime === 0) {
              console.log('Video autoplay timeout - switching to image');
              $videoField.hide();
              $imageField.css('display', 'flex');
            }
          }, 2000);

          // Allow user click to retry video playback.
          // If user clicks the banner while image is showing, attempt to
          // play the video. User interaction often bypasses autoplay restrictions.
          // This provides a recovery path when autoplay is initially blocked.
          $container.on('click', function() {
            if (video.paused && $imageField.is(':visible')) {
              video.play().then(() => {
                console.log('Video playing after user interaction');
                $videoField.show();
                $imageField.hide();
              }).catch((error) => {
                console.log('Video still blocked after user interaction');
              });
            }
          });
        }
      });
    }
  };

})(jQuery, Drupal, once);
