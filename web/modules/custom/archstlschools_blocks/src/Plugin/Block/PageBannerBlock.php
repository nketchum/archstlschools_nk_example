<?php

namespace Drupal\archstlschools_blocks\Plugin\Block;

use Drupal\Core\Block\BlockBase;
use Drupal\Core\Block\BlockPluginInterface;
use Drupal\node\NodeInterface;
use Drupal\block_content\Entity\BlockContent;

/**
 * Provides a context-aware Page Banner block.
 *
 * Automatically displays the page banner associated with the current node
 * being viewed. The banner is stored in a field on the node (field_banner)
 * and references a custom block of type 'page_banner'.
 *
 * Relationship to Hero Banner:
 * This block works similarly to HeroBannerBlock but targets a different
 * banner type. Use cases for each:
 * - Hero Banner: Full-width, video-enabled, typically for homepage/landing pages
 * - Page Banner: Standard content page headers, simpler styling, no video
 *
 * Both blocks can use the same field_banner field on nodes, differentiated
 * by the block content bundle type they reference.
 *
 * This approach provides several advantages:
 * - Content editors can assign different banners to different pages
 * - Banner content is managed through the block system (reusable)
 * - Single block placement handles all pages contextually
 * - Avoids visibility conditions or multiple block instances
 * - Cleaner markup without video-related JavaScript overhead
 *
 * Workflow:
 * 1. Block checks if viewing a node
 * 2. Looks for field_banner field on that node
 * 3. If banner exists and is 'page_banner' type, renders it
 * 4. Returns empty if no banner or wrong context
 *
 * Field setup required:
 * - field_banner: Entity reference field targeting block_content entities
 * - Bundle filter can include both 'hero_banner' and 'page_banner' types
 *   (content editors choose which to use per node)
 *
 * @Block(
 *   id = "page_banner",
 *   admin_label = @Translation("Page Banner"),
 *   category = @Translation("Custom")
 * )
 */
class PageBannerBlock extends BlockBase implements BlockPluginInterface {

  /**
   * {@inheritdoc}
   *
   * Builds the page banner block for the current node context.
   *
   * The block performs several checks before rendering:
   * 1. Verifies we're viewing a node (not admin pages, user pages, etc.)
   * 2. Checks the node has a field_banner field
   * 3. Ensures field_banner is not empty
   * 4. Validates the referenced block is type 'page_banner' (not 'hero_banner')
   *
   * If all conditions are met, renders the block content entity using the
   * default view mode. Unlike HeroBannerBlock, no JavaScript is attached
   * since page banners typically don't include video content.
   *
   * Bundle type differentiation:
   * The bundle check ('page_banner') ensures this block only renders page
   * banners. If a node has a hero_banner in field_banner, this block returns
   * empty and lets HeroBannerBlock handle it instead. This allows both blocks
   * to be placed on the page simultaneously without conflicts.
   *
   * @return array
   *   A render array containing the page banner block content, or an empty
   *   array if no page banner should be displayed in the current context.
   */
  public function build() {
    $route_match = \Drupal::routeMatch();
    $node = $route_match->getParameter('node');

    // Check if we're viewing a node with a banner field.
    if ($node instanceof NodeInterface && $node->hasField('field_banner') && !$node->get('field_banner')->isEmpty()) {
      $block = $node->get('field_banner')->entity;
      $bundle = $block->bundle();

      // Verify this is a page_banner block type (not hero_banner).
      // This differentiation allows both banner types to coexist using the
      // same field, with appropriate blocks rendering each type.
      if ($block instanceof BlockContent && $bundle == 'page_banner') {
        $view_builder = \Drupal::entityTypeManager()->getViewBuilder('block_content');

        // Return the render array.
        return $view_builder->view($block, 'default');
      }
    }

    // No page banner to display - return empty array.
    // Block will not render any output in this case.
    // This might be because:
    // - Not viewing a node
    // - Node has no banner field
    // - Banner field is empty
    // - Banner is a hero_banner type (handled by different block)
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
