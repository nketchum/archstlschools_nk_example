<?php

namespace Drupal\archstlschools_blocks\Plugin\Block;

use Drupal\Core\Block\BlockBase;
use Drupal\Core\Block\BlockPluginInterface;
use Drupal\node\NodeInterface;
use Drupal\block_content\Entity\BlockContent;

/**
 * Provides a context-aware Hero Banner block.
 *
 * Automatically displays the hero banner associated with the current node
 * being viewed. The banner is stored in a field on the node (field_banner)
 * and references a custom block of type 'hero_banner'.
 *
 * This approach provides several advantages:
 * - Content editors can assign different banners to different pages
 * - Banner content is managed through the block system (reusable)
 * - Single block placement handles all pages contextually
 * - Avoids visibility conditions or multiple block instances
 *
 * Workflow:
 * 1. Block checks if viewing a node
 * 2. Looks for field_banner field on that node
 * 3. If banner exists and is correct type, renders it
 * 4. Attaches video autoplay JavaScript for embedded videos
 * 5. Returns empty if no banner or wrong context
 *
 * Field setup required:
 * - field_banner: Entity reference field targeting block_content entities
 * - Bundle filter should limit to 'hero_banner' block type
 *
 * JavaScript integration:
 * Attaches hero-banner-autoplay.js to enable automatic video playback
 * in banner content. Videos are configured to autoplay muted for better
 * UX and browser compatibility.
 *
 * @Block(
 *   id = "hero_banner",
 *   admin_label = @Translation("Hero Banner"),
 *   category = @Translation("Custom")
 * )
 */
class HeroBannerBlock extends BlockBase implements BlockPluginInterface {

  /**
   * {@inheritdoc}
   *
   * Builds the hero banner block for the current node context.
   *
   * The block performs several checks before rendering:
   * 1. Verifies we're viewing a node (not admin pages, user pages, etc.)
   * 2. Checks the node has a field_banner field
   * 3. Ensures field_banner is not empty
   * 4. Validates the referenced block is type 'hero_banner'
   *
   * If all conditions are met, renders the block content entity using the
   * default view mode. Also attaches JavaScript for video autoplay via
   * direct script tag injection (allows for custom path handling).
   *
   * Context sensitivity:
   * This block is context-aware and only displays when appropriate content
   * exists. This means it can be placed in a theme region globally without
   * complex visibility rules - it automatically shows/hides based on content.
   *
   * Caching considerations:
   * The block's output varies by the node being viewed, so proper cache
   * contexts should be set. The parent BlockBase class handles route-based
   * caching, but cache tags for the node and referenced block are handled
   * automatically by the entity view builder.
   *
   * @return array
   *   A render array containing the hero banner block content, or an empty
   *   array if no banner should be displayed in the current context.
   */
  public function build() {
    $route_match = \Drupal::routeMatch();
    $node = $route_match->getParameter('node');

    // Check if we're viewing a node with a banner field.
    if ($node instanceof NodeInterface && $node->hasField('field_banner') && !$node->get('field_banner')->isEmpty()) {
      $block = $node->get('field_banner')->entity;
      $bundle = $block->bundle();

      // Verify this is actually a hero_banner block type.
      // This prevents errors if field configuration allows other block types.
      if ($block instanceof BlockContent && $bundle == 'hero_banner') {
        $view_builder = \Drupal::entityTypeManager()->getViewBuilder('block_content');

        // Get the render array
        $build = $view_builder->view($block, 'default');

        // Attach JavaScript for video autoplay and height functionality.
        $build['#attached']['library'][] = 'archstlschools_blocks/hero_banner_autoplay';

        return $build;
      }
    }

    // No banner to display - return empty array.
    // Block will not render any output in this case.
    return [];
  }

  /**
   * {@inheritdoc}
   *
   * Declares cache contexts for proper block caching.
   *
   * Adds 'route' context to ensure the block is cached separately for each
   * node page, since the banner content varies by which node is being viewed.
   *
   * Without this context, Drupal would cache the block output once and serve
   * it on all pages, causing the wrong banner (or no banner) to appear on
   * different nodes. The 'route' context tells Drupal: "this block's output
   * changes based on the current route/page being viewed."
   *
   * @return string[]
   *   Array of cache context identifiers.
   */
  public function getCacheContexts() {
    return array_merge(parent::getCacheContexts(), ['route']);
  }

  /**
   * {@inheritdoc}
   *
   * Declares cache tags for proper cache invalidation.
   *
   * Adds cache tags for:
   * - The node being viewed (so block updates when node is edited)
   * - The referenced banner block (so block updates when banner is edited)
   *
   * This ensures the banner automatically updates when either the node's
   * banner reference changes or the banner content itself is modified.
   *
   * Without these tags, editing a node or banner wouldn't clear the cached
   * block output, causing stale content to be displayed until the cache
   * expires or is manually cleared.
   *
   * Cache tag invalidation scenarios:
   * - Node edited: Node cache tags invalidated → block cache cleared
   * - Banner block edited: Block content cache tags invalidated → block cache cleared
   * - Banner reference changed: Node cache tags invalidated → block cache cleared
   *
   * @return string[]
   *   Array of cache tag identifiers.
   */
  public function getCacheTags() {
    $tags = parent::getCacheTags();

    $route_match = \Drupal::routeMatch();
    $node = $route_match->getParameter('node');

    if ($node instanceof NodeInterface) {
      // Add node cache tags so block updates when node is edited.
      $tags = array_merge($tags, $node->getCacheTags());

      // Add banner block cache tags if banner field exists and has content.
      if ($node->hasField('field_banner') && !$node->get('field_banner')->isEmpty()) {
        $block = $node->get('field_banner')->entity;
        if ($block instanceof BlockContent) {
          // Add block content cache tags so block updates when banner is edited.
          $tags = array_merge($tags, $block->getCacheTags());
        }
      }
    }

    return $tags;
  }
}
