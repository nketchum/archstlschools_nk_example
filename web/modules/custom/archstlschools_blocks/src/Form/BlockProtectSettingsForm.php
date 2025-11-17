<?php

namespace Drupal\archstlschools_blocks\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Configuration form for block deletion protection.
 *
 * Provides an administrative interface for selecting which content blocks
 * should be protected from deletion by non-administrative users. Protected
 * blocks cannot be deleted by content editors, preventing accidental removal
 * of critical site-wide blocks like headers, footers, or important promotional
 * content.
 *
 * Access control integration:
 * Protection is enforced via archstlschools_blocks_block_content_access(),
 * which checks the list of protected block UUIDs and denies deletion access
 * to users without administrator privileges.
 *
 * Configuration storage:
 * Protected block UUIDs are stored in config at:
 * archstlschools_blocks.settings:protected_blocks
 *
 * Form location:
 * /admin/config/content/archstlschools_blocks
 *
 * Bypass rules:
 * - User 1 (super admin): Can always delete protected blocks
 * - Users with 'administrator' role: Can always delete protected blocks
 * - All other users: Cannot delete protected blocks
 *
 * @see archstlschools_blocks_block_content_access()
 */

class BlockProtectSettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   *
   * Specifies which configuration objects this form can edit.
   *
   * @return array
   *   An array of configuration object names that are editable by this form.
   */
  protected function getEditableConfigNames() {
    return ['archstlschools_blocks.settings'];
  }

  /**
   * {@inheritdoc}
   *
   * Returns a unique string identifying the form.
   *
   * @return string
   *   The unique form identifier.
   */
  public function getFormId() {
    return 'archstlschools_blocks_settings_form';
  }

  /**
   * {@inheritdoc}
   *
   * Builds the block protection configuration form.
   *
   * Loads all content blocks from the system and presents them as checkboxes.
   * Each checkbox is labeled with the block title and type (e.g., "Header (basic)",
   * "Promo Banner (card)") to help administrators identify blocks.
   *
   * Block identification:
   * Uses UUIDs rather than IDs for protection to ensure stability across
   * environments. UUIDs remain consistent when content is synchronized between
   * dev/staging/production sites.
   *
   * @param array $form
   *   An associative array containing the structure of the form.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The current state of the form.
   *
   * @return array
   *   The form structure with block selection checkboxes.
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    $config = $this->config('archstlschools_blocks.settings');

    // Load all block content entities.
    $storage = \Drupal::entityTypeManager()->getStorage('block_content');
    $blocks = $storage->loadMultiple();

    // Build options array: UUID => "Title (bundle)".
    // Using UUID ensures protection persists across config sync between environments.
    $options = [];
    foreach ($blocks as $block) {
      $options[$block->uuid()] = $block->label() . ' (' . $block->bundle() . ')';
    }

    $form['protected_blocks'] = [
      '#type' => 'checkboxes',
      '#title' => $this->t('Protected Blocks'),
      '#description' => $this->t('Select blocks that cannot be deleted.'),
      '#options' => $options,
      '#default_value' => $config->get('protected_blocks') ?: [],
    ];

    return parent::buildForm($form, $form_state);
  }


  /**
   * {@inheritdoc}
   *
   * Handles form submission and saves protected block configuration.
   *
   * Processes the checkboxes form element by:
   * 1. Filtering out unchecked boxes (which have value 0)
   * 2. Re-indexing the array to ensure clean numeric keys
   * 3. Saving only the UUIDs of protected blocks to configuration
   *
   * Cache clearing:
   * Saving configuration automatically invalidates the
   * 'config:archstlschools_blocks.settings' cache tag, ensuring the access
   * control changes take effect immediately.
   *
   * @param array $form
   *   An associative array containing the structure of the form.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The current state of the form.
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    // Filter out unchecked boxes (value 0) and keep only selected UUIDs.
    // array_values() re-indexes the array to remove gaps from filtering.
    $protected = array_filter($form_state->getValue('protected_blocks'));

    $this->config('archstlschools_blocks.settings')
      ->set('protected_blocks', array_values($protected))
      ->save();

    parent::submitForm($form, $form_state);
  }

}
