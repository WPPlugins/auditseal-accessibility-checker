<?php
/**
 * Plugin Name:       AuditSeal Accessibility Checker
 * Plugin URI:        https://auditseal.newideas.cc/wordpress/
 * Description:       Zero-overlay, 100% local WCAG 2.2 AA & EU EAA / BFSG / RGAA pre-publish accessibility scanner for WordPress and WooCommerce powered by locally bundled axe-core.
 * Version:           0.1.0
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Author:            NewIdeas Studio
 * Author URI:        https://auditseal.newideas.cc/
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       auditseal-accessibility-checker
 * Domain Path:       /languages
 *
 * @package AuditSeal_Accessibility_Checker
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'AUDITSEAL_VERSION', '0.1.0' );
define( 'AUDITSEAL_PLUGIN_FILE', __FILE__ );
define( 'AUDITSEAL_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'AUDITSEAL_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'AUDITSEAL_OPTION_SETTINGS', 'auditseal_settings' );
define( 'AUDITSEAL_META_LAST_SCAN', '_auditseal_last_scan' );

require_once AUDITSEAL_PLUGIN_DIR . 'includes/class-auditseal-meta.php';
require_once AUDITSEAL_PLUGIN_DIR . 'includes/class-auditseal-rest.php';
require_once AUDITSEAL_PLUGIN_DIR . 'includes/class-auditseal-editor.php';
require_once AUDITSEAL_PLUGIN_DIR . 'includes/class-auditseal-admin.php';

/**
 * Return sanitized plugin settings with safe defaults.
 *
 * @return array{default_profile:string,pre_publish_notice:bool,post_types:array<int,string>}
 */
function auditseal_get_settings(): array {
	$defaults = array(
		'default_profile'    => 'wcag22aa_eaa',
		'pre_publish_notice' => true,
		'post_types'         => array( 'post', 'page', 'product' ),
	);

	$raw = get_option( AUDITSEAL_OPTION_SETTINGS, array() );
	if ( ! is_array( $raw ) ) {
		return $defaults;
	}

	return AuditSeal_Meta::sanitize_settings( $raw );
}

/**
 * Declare WooCommerce High-Performance Order Storage (HPOS) compatibility cleanly.
 */
add_action(
	'before_woocommerce_init',
	static function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility(
				'custom_order_tables',
				AUDITSEAL_PLUGIN_FILE,
				true
			);
		}
	}
);

/**
 * Bootstrap AuditSeal Free Core.
 * Notice: ZERO frontend hooks (wp_enqueue_scripts / wp_head / wp_footer) are registered,
 * guaranteeing 0 KB visitor footprint and zero frontend overlays.
 */
function auditseal_init_plugin(): void {
	AuditSeal_Rest::register();

	if ( is_admin() ) {
		AuditSeal_Admin::register();
		AuditSeal_Editor::register();
	}
}
add_action( 'plugins_loaded', 'auditseal_init_plugin' );
