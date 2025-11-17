<?php

namespace Drupal\archstlschools_blocks\Plugin\Block;

use Drupal\Core\Block\BlockBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Provides a configurable dual-logo block with responsive image switching.
 *
 * Displays two logo images within a single link, allowing for CSS-based
 * switching between them. Common use cases include:
 * - Responsive logos: Show simplified logo on mobile, detailed logo on desktop
 * - Theme switching: Light logo for dark backgrounds, dark logo for light backgrounds
 * - Hover states: Default logo switches to alternate on hover
 * - Print optimization: Screen logo vs. print-friendly logo
 *
 * Block configuration:
 * - Link URL: Where clicking the logo takes users (typically homepage)
 * - Default logo: Primary logo image (shown by default via CSS)
 * - Alternate logo: Secondary logo image (controlled by CSS classes)
 *
 * CSS class structure:
 * Both images receive the base "logo" class plus a type-specific class:
 * - .logo.logo__type--default (primary logo)
 * - .logo.logo__type--alt (alternate logo)
 *
 * Theme developers control visibility through CSS, typically:
 * .logo__type--alt { display: none; }
 * @media (max-width: 768px) {
 *   .logo__type--default { display: none; }
 *   .logo__type--alt { display: block; }
 * }
 *
 * SVG support:
 * Automatically detects SVG images and adds the appropriate type attribute
 * for improved browser compatibility and rendering.
 *
 * @Block(
 *   id = "logo",
 *   admin_label = @Translation("Logo"),
 *   category = @Translation("Custom")
 * )
 */
class LogoBlock extends BlockBase {

  /**
   * {@inheritdoc}
   *
   * Provides default configuration values for the block.
   *
   * All fields are initialized as empty strings, requiring configuration
   * before the block will display properly. This ensures intentional setup
   * rather than accidental deployment with missing assets.
   *
   * @return array
   *   An array of default configuration values.
   */
  public function defaultConfiguration() {
    return [
      'link_url' => '',
      'logo_default_path' => '',
      'logo_alt_path' => '',
    ];
  }

  /**
   * {@inheritdoc}
   *
   * Builds the block configuration form.
   *
   * Provides three required text fields for configuring the logo block:
   * 1. Link URL - Destination when logo is clicked (relative or absolute)
   * 2. Default logo path - Path to primary logo image
   * 3. Alternate logo path - Path to secondary logo image
   *
   * All fields accept paths relative to the domain root (e.g., /themes/...).
   * Supports common image formats: PNG, JPG, GIF, SVG.
   *
   * Security note:
   * While the form accepts any URL/path input, output is sanitized during
   * rendering. However, site administrators should still use trusted paths
   * pointing to legitimate theme or module assets.
   *
   * @param array $form
   *   The form array.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The form state.
   *
   * @return array
   *   The form structure with logo configuration fields.
   */
  public function blockForm($form, FormStateInterface $form_state) {
    $form['link_url'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Link URL'),
      '#description' => $this->t('Relative or absolute URL for the anchor tag.'),
      '#default_value' => $this->configuration['link_url'],
      '#required' => TRUE,
    ];

    $form['logo_default_path'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Default logo image path'),
      '#description' => $this->t('Path to the default logo image relative to the top-level domain. Example: /themes/custom/mytheme/images/image1.svg'),
      '#default_value' => $this->configuration['logo_default_path'],
      '#required' => TRUE,
    ];

    $form['logo_alt_path'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Alternate logo image path'),
      '#description' => $this->t('Path to the alternate logo image relative to the top-level domain. Example: /themes/custom/mytheme/images/image2.png'),
      '#default_value' => $this->configuration['logo_alt_path'],
      '#required' => TRUE,
    ];

    return $form;
  }

  /**
   * {@inheritdoc}
   *
   * Processes and stores the block configuration form submission.
   *
   * Saves all three configuration values to the block instance configuration.
   * Values are stored as-is without transformation, allowing for flexibility
   * in path formats and URL structures.
   *
   * @param array $form
   *   The form array.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The form state containing submitted values.
   */
  public function blockSubmit($form, FormStateInterface $form_state) {
    $this->configuration['link_url'] = $form_state->getValue('link_url');
    $this->configuration['logo_default_path'] = $form_state->getValue('logo_default_path');
    $this->configuration['logo_alt_path'] = $form_state->getValue('logo_alt_path');
  }

  /**
   * {@inheritdoc}
   *
   * Builds the logo block render array.
   *
   * Generates HTML markup containing:
   * - A single anchor tag wrapping both logo images
   * - Two img tags with distinct CSS classes for theme-based switching
   * - Automatic SVG type detection and attribute assignment
   * - Fixed alt text for accessibility
   *
   * Markup structure:
   * <a href="[configured URL]">
   *   <img class="logo logo__type--default" src="..." alt="..." />
   *   <img class="logo logo__type--alt" src="..." alt="..." />
   * </a>
   *
   * SVG handling:
   * When an image path ends with .svg (case-insensitive), adds
   * type="image/svg+xml" attribute to the img tag. This improves browser
   * compatibility and ensures proper SVG rendering.
   *
   * Security:
   * Uses #allowed_tags to explicitly permit only <a> and <img> elements,
   * preventing XSS if configuration values were somehow compromised. However,
   * href and src attributes are not sanitized here - configuration should
   * only contain trusted paths managed by site administrators.
   *
   * CSS responsibility:
   * The block outputs both images; theme CSS controls which is visible based
   * on responsive breakpoints, color schemes, or other conditions. Typical
   * approach is to hide one logo by default and show it conditionally.
   *
   * @return array
   *   A render array containing the logo markup.
   */
  public function build() {
    $default_img_path = $this->configuration['logo_default_path'];
    $alt_img_path = $this->configuration['logo_alt_path'];

    // Detect SVG format and add type attribute for better browser compatibility.
    // SVG images benefit from explicit type declaration, especially in older browsers.
    $default_img_type = (strtolower(pathinfo($default_img_path, PATHINFO_EXTENSION)) === 'svg') ? ' type="image/svg+xml"' : '';
    $alt_img_type = (strtolower(pathinfo($alt_img_path, PATHINFO_EXTENSION)) === 'svg') ? ' type="image/svg+xml"' : '';

    // Build markup with both logo images wrapped in a single link.
    // Theme CSS controls visibility via .logo__type--default and .logo__type--alt classes.
    $output = '
      <a href="' . $this->configuration['link_url'] . '">
        <img class="logo logo__type--default" src="' . $default_img_path . '"' . $default_img_type . ' alt="Archdiocese of St. Louis Schools Logo" />
        <img class="logo logo__type--alt" src="' . $alt_img_path . '"' . $alt_img_type . ' alt="Archdiocese of St. Louis Schools Logo" />
      </a>
    ';

    return [
      '#markup' => $output,
      // Explicitly allow only anchor and img tags for security.
      // Prevents XSS if configuration values were ever compromised.
      '#allowed_tags' => ['a', 'img'],
    ];
  }

}
