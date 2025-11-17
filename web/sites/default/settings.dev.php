<?php declare(strict_types=1);

/**
 * @file
 * This contains local development settings that belong in source control.
 */

/**
 * Private file path:
 *
 * A local file system path where private files will be stored. This directory
 * must be absolute, outside of the Drupal installation directory and not
 * accessible over the web.
 *
 * Note: Caches need to be cleared when this value is changed to make the
 * private:// stream wrapper available to the system.
 *
 * See https://www.drupal.org/documentation/modules/file for more information
 * about securing private files.
 */
$settings['file_private_path'] = '../private';

// Enable stage proxy config split
$config['stage_file_proxy.settings']['origin'] = 'https://archstlcatholicschools.org.newsite-bhkqwyi-5r7b3lylohcgi.us.platformsh.site';

// Services
$settings['container_yamls'][] = DRUPAL_ROOT . '/sites/default/services.local.yml';

// Preprocessing
$config['system.performance']['css']['preprocess'] = FALSE;
$config['system.performance']['js']['preprocess'] = FALSE;

// Enable config split for dev envs.
$config['config_split.config_split.development']['status'] = TRUE;
