<?php

namespace Drupal\archstlschools_blocks\Plugin\Condition;

use Drupal\Core\Condition\ConditionPluginBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Cache\Cache;

/**
 * Provides a condition to restrict blocks to main user profile pages only.
 *
 * This condition allows blocks to appear on /user/[uid] pages while excluding
 * user sub-pages like /user/[uid]/edit, /user/[uid]/cancel, etc. Useful for
 * displaying profile-specific content or tools that should not appear on
 * administrative sub-pages.
 *
 * Example use cases:
 * - User profile widgets or contact forms
 * - Profile completion progress indicators
 * - Social sharing buttons for profiles
 *
 * @Condition(
 *   id = "user_profile_page_only",
 *   label = @Translation("User profile page only"),
 *   context_definitions = {
 *     "user" = @ContextDefinition("entity:user", label = @Translation("User"), required = FALSE)
 *   }
 * )
 */
class UserProfilePageCondition extends ConditionPluginBase {

  /**
   * {@inheritdoc}
   *
   * Builds the configuration form for the condition plugin.
   *
   * @param array $form
   *   The form array.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The form state object.
   *
   * @return array
   *   The form array with condition configuration elements.
   */
  public function buildConfigurationForm(array $form, FormStateInterface $form_state) {
    $form['enable'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Restrict to user profile page only'),
      '#default_value' => $this->configuration['enable'] ?? FALSE,
      '#description' => $this->t('Show block only on /user/[uid] pages, not sub-pages like /user/[uid]/edit'),
    ];
    return parent::buildConfigurationForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   *
   * Processes the submitted configuration form.
   *
   * @param array $form
   *   The form array, passed by reference.
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The form state object.
   */
  public function submitConfigurationForm(array &$form, FormStateInterface $form_state) {
    $this->configuration['enable'] = $form_state->getValue('enable');
    parent::submitConfigurationForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   *
   * Evaluates the condition to determine block visibility.
   *
   * When enabled, returns TRUE only when viewing the main user profile page
   * (entity.user.canonical route). Returns FALSE for user sub-pages like
   * edit, cancel, or custom tabs.
   *
   * When disabled, always returns TRUE (no restriction).
   *
   * @return bool
   *   TRUE if block should be visible, FALSE otherwise.
   */
  public function evaluate() {
    if (empty($this->configuration['enable'])) {
      return TRUE;
    }

    $route_name = \Drupal::routeMatch()->getRouteName();
    return $route_name === 'entity.user.canonical';
  }

  /**
   * {@inheritdoc}
   *
   * Provides default configuration values for the condition.
   *
   * @return array
   *   Default configuration with 'enable' set to FALSE.
   */
  public function defaultConfiguration() {
    return ['enable' => FALSE] + parent::defaultConfiguration();
  }

  /**
   * {@inheritdoc}
   *
   * Provides a human-readable summary of the condition configuration.
   *
   * Displayed in the block configuration UI to help administrators
   * understand the active visibility restrictions.
   *
   * @return string
   *   A translated summary string.
   */
  public function summary() {
    if (!empty($this->configuration['enable'])) {
      return $this->t('Show only on user profile pages (not sub-pages)');
    }
    return $this->t('No restriction');
  }

  /**
   * {@inheritdoc}
   *
   * Declares cache contexts for proper block caching.
   *
   * Adds 'route.name' context to ensure blocks are cached separately
   * for different user-related routes, preventing incorrect display
   * of profile-only blocks on edit pages.
   *
   * @return string[]
   *   Array of cache context identifiers.
   */
  public function getCacheContexts() {
    return Cache::mergeContexts(parent::getCacheContexts(), ['route.name']);
  }

}
