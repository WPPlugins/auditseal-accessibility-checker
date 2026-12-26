<?php
/**
 * Authenticated WordPress REST API endpoints for AuditSeal local scans.
 *
 * @package AuditSeal_Accessibility_Checker
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class AuditSeal_Rest {

	/**
	 * Register REST API initialization hook.
	 */
	public static function register(): void {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Register auditseal/v1 REST routes.
	 */
	public static function register_routes(): void {
		register_rest_route(
			'auditseal/v1',
			'/scans',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( __CLASS__, 'handle_save_scan' ),
				'permission_callback' => array( __CLASS__, 'can_save_scan' ),
				'args'                => array(
					'post_id' => array(
						'required'          => true,
						'sanitize_callback' => 'absint',
						'validate_callback' => static function ( $val ): bool {
							return is_numeric( $val ) && (int) $val > 0;
						},
					),
				),
			)
		);

		register_rest_route(
			'auditseal/v1',
			'/summary',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'handle_get_summary' ),
				'permission_callback' => array( __CLASS__, 'can_read_summary' ),
			)
		);

		/**
		 * Allow official extensions (such as AuditSeal Pro Agency Add-on) to register routes.
		 */
		do_action( 'auditseal_rest_register_routes' );
	}

	/**
	 * Permission check for reading site-wide accessibility scan summaries.
	 *
	 * @return bool|WP_Error
	 */
	public static function can_read_summary() {
		if ( ! is_user_logged_in() ) {
			return new WP_Error(
				'auditseal_unauthorized',
				__( 'Authentication is required to view accessibility scan summaries.', 'auditseal-accessibility-checker' ),
				array( 'status' => 401 )
			);
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			return new WP_Error(
				'auditseal_forbidden',
				__( 'Administrator permissions are required to view site-wide accessibility scan summaries.', 'auditseal-accessibility-checker' ),
				array( 'status' => 403 )
			);
		}

		return true;
	}

	/**
	 * Permission check for saving a post scan summary.
	 *
	 * @param WP_REST_Request $request REST request.
	 * @return bool|WP_Error
	 */
	public static function can_save_scan( WP_REST_Request $request ) {
		if ( ! is_user_logged_in() ) {
			return new WP_Error(
				'auditseal_unauthorized',
				__( 'Authentication is required to save accessibility scan results.', 'auditseal-accessibility-checker' ),
				array( 'status' => 401 )
			);
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			return new WP_Error(
				'auditseal_forbidden',
				__( 'You do not have permission to save accessibility scan results.', 'auditseal-accessibility-checker' ),
				array( 'status' => 403 )
			);
		}

		$post_id = absint( $request->get_param( 'post_id' ) );
		if ( $post_id <= 0 || ! get_post( $post_id ) ) {
			return new WP_Error(
				'auditseal_invalid_post',
				__( 'Target WordPress post could not be found.', 'auditseal-accessibility-checker' ),
				array( 'status' => 404 )
			);
		}

		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return new WP_Error(
				'auditseal_forbidden',
				__( 'You do not have permission to save scan results for this post.', 'auditseal-accessibility-checker' ),
				array( 'status' => 403 )
			);
		}

		return true;
	}

	/**
	 * Save sanitized scan summary to post meta.
	 *
	 * @param WP_REST_Request $request REST request.
	 * @return WP_REST_Response
	 */
	public static function handle_save_scan( WP_REST_Request $request ): WP_REST_Response {
		$post_id = absint( $request->get_param( 'post_id' ) );
		$body    = $request->get_json_params();
		if ( ! is_array( $body ) ) {
			$body = $request->get_params();
		}

		$clean = AuditSeal_Meta::sanitize_scan_payload( $body, $post_id );
		update_post_meta( $post_id, AUDITSEAL_META_LAST_SCAN, $clean );

		/**
		 * Fires immediately after AuditSeal saves a sanitized local scan summary.
		 *
		 * @param int                 $post_id Post ID.
		 * @param array<string,mixed> $clean   Sanitized scan summary.
		 */
		do_action( 'auditseal_after_scan_saved', $post_id, $clean );

		return new WP_REST_Response(
			array(
				'ok'   => true,
				'scan' => $clean,
			),
			200
		);
	}

	/**
	 * Return saved scans and scannable targets for WP Admin Dashboard.
	 *
	 * @return WP_REST_Response
	 */
	public static function handle_get_summary(): WP_REST_Response {
		return new WP_REST_Response(
			array(
				'ok'      => true,
				'scans'   => AuditSeal_Meta::get_all_saved_scans( 100 ),
				'targets' => AuditSeal_Meta::get_scannable_targets( 100 ),
			),
			200
		);
	}
}
