<?php
/**
 * WordPress Block Editor (Gutenberg), Classic Editor, and WooCommerce Product
 * pre-publish local accessibility scanner integration.
 *
 * @package AuditSeal_Accessibility_Checker
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class AuditSeal_Editor {

	/**
	 * Register admin-only editor hooks (never loads on frontend).
	 */
	public static function register(): void {
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'enqueue_block_editor_assets' ) );
		add_action( 'add_meta_boxes', array( __CLASS__, 'register_meta_boxes' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_classic_editor_assets' ) );
	}

	/**
	 * Build localized editor configuration array for the current post.
	 *
	 * @param WP_Post|null $post Current post object.
	 * @return array<string,mixed>
	 */
	private static function build_editor_config( ?WP_Post $post ): array {
		$settings = auditseal_get_settings();
		$post_id  = $post instanceof WP_Post ? (int) $post->ID : 0;
		$can_edit = $post_id > 0 && current_user_can( 'edit_post', $post_id );

		$permalink   = $post_id > 0 ? (string) get_permalink( $post_id ) : home_url( '/' );
		$preview_url = $post_id > 0 ? (string) get_preview_post_link( $post_id ) : $permalink;
		if ( '' === $preview_url ) {
			$preview_url = $permalink;
		}

		return array(
			'postId'           => $post_id,
			'postType'         => $post instanceof WP_Post ? (string) $post->post_type : 'post',
			'postTitle'        => $post instanceof WP_Post ? html_entity_decode( wp_strip_all_tags( (string) $post->post_title ), ENT_QUOTES, 'UTF-8' ) : '',
			'permalink'        => esc_url_raw( $permalink ),
			'previewUrl'       => esc_url_raw( $preview_url ),
			'siteLang'         => str_replace( '_', '-', get_bloginfo( 'language' ) ?: 'en' ),
			'axeUrl'           => esc_url_raw( AUDITSEAL_PLUGIN_URL . 'assets/vendor/axe.min.js' ),
			'restBase'         => esc_url_raw( rest_url( 'auditseal/v1' ) ),
			'restNonce'        => wp_create_nonce( 'wp_rest' ),
			'defaultProfile'   => $settings['default_profile'],
			'prePublishNotice' => (bool) $settings['pre_publish_notice'],
			'lastScan'         => $can_edit ? AuditSeal_Meta::get_post_scan( $post_id ) : null,
			'dashboardUrl'     => esc_url_raw( admin_url( 'admin.php?page=auditseal-accessibility' ) ),
		);
	}

	/**
	 * Enqueue Block Editor (Gutenberg) sidebar & pre-publish panel scripts.
	 */
	public static function enqueue_block_editor_assets(): void {
		$screen = get_current_screen();
		if ( ! $screen || empty( $screen->post_type ) ) {
			return;
		}

		$settings = auditseal_get_settings();
		if ( ! in_array( $screen->post_type, $settings['post_types'], true ) ) {
			return;
		}

		global $post;
		$current_post = ( $post instanceof WP_Post ) ? $post : null;
		if ( $current_post instanceof WP_Post && ! current_user_can( 'edit_post', (int) $current_post->ID ) ) {
			return;
		}

		wp_enqueue_style(
			'auditseal-admin-css',
			AUDITSEAL_PLUGIN_URL . 'assets/css/auditseal-admin.css',
			array(),
			AUDITSEAL_VERSION
		);

		wp_enqueue_script(
			'auditseal-editor-js',
			AUDITSEAL_PLUGIN_URL . 'assets/js/auditseal-editor.js',
			array( 'wp-plugins', 'wp-element', 'wp-data', 'wp-editor' ),
			AUDITSEAL_VERSION,
			true
		);

		wp_localize_script(
			'auditseal-editor-js',
			'AuditSealEditorConfig',
			self::build_editor_config( $current_post )
		);
	}

	/**
	 * Register Classic Editor & WooCommerce Product metabox.
	 */
	public static function register_meta_boxes(): void {
		$settings = auditseal_get_settings();
		foreach ( $settings['post_types'] as $post_type ) {
			if ( ! post_type_exists( $post_type ) ) {
				continue;
			}
			add_meta_box(
				'auditseal-wcag-metabox',
				__( 'AuditSeal WCAG 2.2 & EU EAA Checker (Local)', 'auditseal-accessibility-checker' ),
				array( __CLASS__, 'render_meta_box' ),
				$post_type,
				'side',
				'high'
			);
		}
	}

	/**
	 * Enqueue scripts on Classic Editor & WooCommerce Product screens.
	 *
	 * @param string $hook_suffix Current WP Admin page hook.
	 */
	public static function enqueue_classic_editor_assets( string $hook_suffix ): void {
		if ( ! in_array( $hook_suffix, array( 'post.php', 'post-new.php' ), true ) ) {
			return;
		}

		$screen = get_current_screen();
		if ( ! $screen || empty( $screen->post_type ) ) {
			return;
		}

		// Block editor already loads via enqueue_block_editor_assets.
		if ( method_exists( $screen, 'is_block_editor' ) && $screen->is_block_editor() ) {
			return;
		}

		$settings = auditseal_get_settings();
		if ( ! in_array( $screen->post_type, $settings['post_types'], true ) ) {
			return;
		}

		global $post;
		$current_post = ( $post instanceof WP_Post ) ? $post : null;
		if ( $current_post instanceof WP_Post && ! current_user_can( 'edit_post', (int) $current_post->ID ) ) {
			return;
		}

		wp_enqueue_style(
			'auditseal-admin-css',
			AUDITSEAL_PLUGIN_URL . 'assets/css/auditseal-admin.css',
			array(),
			AUDITSEAL_VERSION
		);

		wp_enqueue_script(
			'auditseal-editor-js',
			AUDITSEAL_PLUGIN_URL . 'assets/js/auditseal-editor.js',
			array(),
			AUDITSEAL_VERSION,
			true
		);

		wp_localize_script(
			'auditseal-editor-js',
			'AuditSealEditorConfig',
			self::build_editor_config( $current_post )
		);
	}

	/**
	 * Render Classic Editor / WooCommerce metabox mount root.
	 *
	 * @param WP_Post $post Current post.
	 */
	public static function render_meta_box( WP_Post $post ): void {
		if ( ! current_user_can( 'edit_post', (int) $post->ID ) ) {
			return;
		}
		echo '<div id="auditseal-metabox-root" data-post-id="' . esc_attr( (string) $post->ID ) . '">';
		echo '<p>' . esc_html__( 'Loading AuditSeal local WCAG 2.2 AA scanner...', 'auditseal-accessibility-checker' ) . '</p>';
		echo '</div>';
	}
}
