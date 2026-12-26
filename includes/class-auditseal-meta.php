<?php
/**
 * Sanitization, validation, and aggregation for AuditSeal local scan summaries.
 *
 * @package AuditSeal_Accessibility_Checker
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class AuditSeal_Meta {

	/**
	 * Allowed compliance profiles.
	 *
	 * @var array<int,string>
	 */
	public const ALLOWED_PROFILES = array(
		'wcag22aa_eaa',
		'wcag22aa_strict',
		'wcag21aa_ada',
	);

	/**
	 * Allowed WCAG severity levels.
	 *
	 * @var array<int,string>
	 */
	public const ALLOWED_IMPACTS = array(
		'critical',
		'serious',
		'moderate',
		'minor',
	);

	/**
	 * Allowed grade letters.
	 *
	 * @var array<int,string>
	 */
	public const ALLOWED_GRADES = array( 'A', 'B', 'C', 'D', 'F' );

	/**
	 * Sanitize plugin settings array.
	 *
	 * @param mixed $input Raw option input.
	 * @return array{default_profile:string,pre_publish_notice:bool,post_types:array<int,string>}
	 */
	public static function sanitize_settings( $input ): array {
		$defaults = array(
			'default_profile'    => 'wcag22aa_eaa',
			'pre_publish_notice' => true,
			'post_types'         => array( 'post', 'page', 'product' ),
		);

		if ( ! is_array( $input ) ) {
			return $defaults;
		}

		$profile = isset( $input['default_profile'] ) ? sanitize_key( (string) $input['default_profile'] ) : 'wcag22aa_eaa';
		if ( ! in_array( $profile, self::ALLOWED_PROFILES, true ) ) {
			$profile = 'wcag22aa_eaa';
		}

		$pre_publish = ! empty( $input['pre_publish_notice'] );

		$post_types = array();
		if ( isset( $input['post_types'] ) && is_array( $input['post_types'] ) ) {
			foreach ( $input['post_types'] as $pt ) {
				$clean_pt = sanitize_key( (string) $pt );
				if ( '' !== $clean_pt ) {
					$post_types[] = $clean_pt;
				}
			}
		}
		if ( empty( $post_types ) ) {
			$post_types = $defaults['post_types'];
		}

		return array(
			'default_profile'    => $profile,
			'pre_publish_notice' => $pre_publish,
			'post_types'         => array_values( array_unique( $post_types ) ),
		);
	}

	/**
	 * Sanitize a scan summary payload before persisting in post meta.
	 *
	 * @param array<string,mixed> $raw Raw request payload.
	 * @param int                 $post_id Verified WordPress post ID.
	 * @return array<string,mixed>
	 */
	public static function sanitize_scan_payload( array $raw, int $post_id ): array {
		$score = isset( $raw['score'] ) ? (int) $raw['score'] : 0;
		$score = max( 0, min( 100, $score ) );

		$grade = isset( $raw['grade'] ) ? strtoupper( sanitize_text_field( (string) $raw['grade'] ) ) : self::grade_from_score( $score );
		if ( ! in_array( $grade, self::ALLOWED_GRADES, true ) ) {
			$grade = self::grade_from_score( $score );
		}

		$profile = isset( $raw['profile'] ) ? sanitize_key( (string) $raw['profile'] ) : 'wcag22aa_eaa';
		if ( ! in_array( $profile, self::ALLOWED_PROFILES, true ) ) {
			$profile = 'wcag22aa_eaa';
		}

		$scan_mode = isset( $raw['scan_mode'] ) ? sanitize_key( (string) $raw['scan_mode'] ) : 'rendered_preview';
		if ( ! in_array( $scan_mode, array( 'rendered_preview', 'draft_html', 'sample' ), true ) ) {
			$scan_mode = 'rendered_preview';
		}

		$raw_counts = ( isset( $raw['counts'] ) && is_array( $raw['counts'] ) ) ? $raw['counts'] : array();
		$counts     = array(
			'critical'     => max( 0, absint( $raw_counts['critical'] ?? 0 ) ),
			'serious'      => max( 0, absint( $raw_counts['serious'] ?? 0 ) ),
			'moderate'     => max( 0, absint( $raw_counts['moderate'] ?? 0 ) ),
			'minor'        => max( 0, absint( $raw_counts['minor'] ?? 0 ) ),
			'total_issues' => max( 0, absint( $raw_counts['total_issues'] ?? 0 ) ),
			'total_nodes'  => max( 0, absint( $raw_counts['total_nodes'] ?? 0 ) ),
		);

		$raw_pour = ( isset( $raw['pour'] ) && is_array( $raw['pour'] ) ) ? $raw['pour'] : array();
		$pour     = array(
			'Perceivable'    => max( 0, absint( $raw_pour['Perceivable'] ?? 0 ) ),
			'Operable'       => max( 0, absint( $raw_pour['Operable'] ?? 0 ) ),
			'Understandable' => max( 0, absint( $raw_pour['Understandable'] ?? 0 ) ),
			'Robust'         => max( 0, absint( $raw_pour['Robust'] ?? 0 ) ),
		);

		$top_rules = array();
		if ( isset( $raw['top_rules'] ) && is_array( $raw['top_rules'] ) ) {
			$slice = array_slice( $raw['top_rules'], 0, 25 );
			foreach ( $slice as $rule ) {
				if ( ! is_array( $rule ) ) {
					continue;
				}
				$impact = isset( $rule['impact'] ) ? sanitize_key( (string) $rule['impact'] ) : 'minor';
				if ( ! in_array( $impact, self::ALLOWED_IMPACTS, true ) ) {
					$impact = 'minor';
				}
				$top_rules[] = array(
					'rule_id'         => sanitize_key( (string) ( $rule['rule_id'] ?? 'rule' ) ),
					'impact'          => $impact,
					'help'            => self::truncate_text( sanitize_text_field( (string) ( $rule['help'] ?? '' ) ), 200 ),
					'wcag'            => self::truncate_text( sanitize_text_field( (string) ( $rule['wcag'] ?? '' ) ), 64 ),
					'eaa'             => self::truncate_text( sanitize_text_field( (string) ( $rule['eaa'] ?? '' ) ), 120 ),
					'bfsg'            => self::truncate_text( sanitize_text_field( (string) ( $rule['bfsg'] ?? '' ) ), 64 ),
					'rgaa'            => self::truncate_text( sanitize_text_field( (string) ( $rule['rgaa'] ?? '' ) ), 64 ),
					'node_count'      => max( 1, absint( $rule['node_count'] ?? 1 ) ),
					'sample_selector' => self::truncate_text( sanitize_text_field( (string) ( $rule['sample_selector'] ?? '' ) ), 220 ),
					'sample_html'     => self::truncate_text( self::clean_code_snippet( (string) ( $rule['sample_html'] ?? '' ) ), 320 ),
					'suggested_fix'   => self::truncate_text( self::clean_code_snippet( (string) ( $rule['suggested_fix'] ?? '' ) ), 400 ),
				);
			}
		}

		$post_type  = sanitize_key( (string) ( ! empty( $raw['post_type'] ) ? $raw['post_type'] : ( get_post_type( $post_id ) ?: 'page' ) ) );
		$post_title = self::truncate_text(
			sanitize_text_field( (string) ( $raw['post_title'] ?? get_the_title( $post_id ) ) ),
			200
		);
		$url        = esc_url_raw( (string) ( $raw['url'] ?? get_permalink( $post_id ) ) );
		$audited_at = gmdate( 'c' );
		if ( ! empty( $raw['audited_at'] ) && is_string( $raw['audited_at'] ) ) {
			$ts = strtotime( $raw['audited_at'] );
			if ( false !== $ts ) {
				$audited_at = gmdate( 'c', $ts );
			}
		}

		return array(
			'post_id'        => $post_id,
			'post_type'      => $post_type,
			'post_title'     => $post_title,
			'url'            => $url,
			'score'          => $score,
			'grade'          => $grade,
			'profile'        => $profile,
			'scan_mode'      => $scan_mode,
			'engine_version' => self::truncate_text( sanitize_text_field( (string) ( $raw['engine_version'] ?? 'axe-core' ) ), 64 ),
			'audited_at'     => $audited_at,
			'passes_count'   => max( 0, absint( $raw['passes_count'] ?? 0 ) ),
			'counts'         => $counts,
			'pour'           => $pour,
			'top_rules'      => $top_rules,
		);
	}

	/**
	 * Fetch saved scan summary for a single post if the current user can edit it.
	 *
	 * @param int $post_id WordPress post ID.
	 * @return array<string,mixed>|null
	 */
	public static function get_post_scan( int $post_id ): ?array {
		if ( $post_id <= 0 || ! is_user_logged_in() || ! current_user_can( 'edit_post', $post_id ) ) {
			return null;
		}
		$meta = get_post_meta( $post_id, AUDITSEAL_META_LAST_SCAN, true );
		if ( ! is_array( $meta ) || empty( $meta['audited_at'] ) ) {
			return null;
		}
		return $meta;
	}

	/**
	 * Fetch saved scan summaries strictly for posts the current user can edit.
	 *
	 * @param int $limit Max results to return.
	 * @return array<int,array<string,mixed>>
	 */
	public static function get_all_saved_scans( int $limit = 100 ): array {
		if ( ! is_user_logged_in() ) {
			return array();
		}

		$settings   = auditseal_get_settings();
		$post_types = array_values(
			array_filter(
				$settings['post_types'],
				static function ( string $pt ): bool {
					return post_type_exists( $pt );
				}
			)
		);
		if ( empty( $post_types ) ) {
			$post_types = array( 'post', 'page' );
		}

		$posts = get_posts(
			array(
				'post_type'      => $post_types,
				'post_status'    => array( 'publish', 'draft', 'pending', 'future', 'private' ),
				'posts_per_page' => max( 1, min( 250, $limit ) ),
				'meta_key'       => AUDITSEAL_META_LAST_SCAN, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'orderby'        => 'modified',
				'order'          => 'DESC',
				'no_found_rows'  => true,
			)
		);

		$out = array();
		foreach ( $posts as $post ) {
			$post_id = (int) $post->ID;
			if ( ! current_user_can( 'edit_post', $post_id ) ) {
				continue;
			}
			$scan = self::get_post_scan( $post_id );
			if ( null !== $scan ) {
				$scan['post_title'] = html_entity_decode( wp_strip_all_tags( (string) get_the_title( $post_id ) ), ENT_QUOTES, 'UTF-8' );
				$scan['url']        = (string) get_permalink( $post_id );
				$out[]              = $scan;
			}
		}

		return $out;
	}

	/**
	 * Fetch scannable published posts, pages, and WooCommerce products the current user can edit.
	 *
	 * @param int $limit Maximum items.
	 * @return array<int,array<string,mixed>>
	 */
	public static function get_scannable_targets( int $limit = 100 ): array {
		if ( ! is_user_logged_in() ) {
			return array();
		}

		$settings   = auditseal_get_settings();
		$post_types = array_values(
			array_filter(
				$settings['post_types'],
				static function ( string $pt ): bool {
					return post_type_exists( $pt );
				}
			)
		);
		if ( empty( $post_types ) ) {
			$post_types = array( 'post', 'page' );
		}

		$posts = get_posts(
			array(
				'post_type'      => $post_types,
				'post_status'    => array( 'publish' ),
				'posts_per_page' => max( 1, min( 250, $limit ) ),
				'orderby'        => 'modified',
				'order'          => 'DESC',
				'no_found_rows'  => true,
			)
		);

		$targets = array();
		foreach ( $posts as $post ) {
			$post_id = (int) $post->ID;
			if ( ! current_user_can( 'edit_post', $post_id ) ) {
				continue;
			}
			$permalink = get_permalink( $post_id );
			if ( ! $permalink ) {
				continue;
			}
			$targets[] = array(
				'post_id'      => $post_id,
				'post_type'    => (string) $post->post_type,
				'title'        => html_entity_decode( wp_strip_all_tags( (string) get_the_title( $post_id ) ), ENT_QUOTES, 'UTF-8' ),
				'url'          => esc_url_raw( $permalink ),
				'edit_url'     => esc_url_raw( (string) get_edit_post_link( $post_id, 'raw' ) ),
				'modified_gmt' => (string) $post->post_modified_gmt,
			);
		}

		return $targets;
	}

	/**
	 * Map numeric score to A-F grade.
	 *
	 * @param int $score 0-100 score.
	 * @return string
	 */
	public static function grade_from_score( int $score ): string {
		if ( $score >= 90 ) {
			return 'A';
		}
		if ( $score >= 75 ) {
			return 'B';
		}
		if ( $score >= 55 ) {
			return 'C';
		}
		if ( $score >= 35 ) {
			return 'D';
		}
		return 'F';
	}

	/**
	 * Clean code snippets stored strictly as plain text (never echoed unescaped).
	 *
	 * @param string $raw Raw snippet.
	 * @return string
	 */
	private static function clean_code_snippet( string $raw ): string {
		$no_nulls = str_replace( "\0", '', $raw );
		return trim( preg_replace( '/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $no_nulls ) ?? '' );
	}

	/**
	 * Multibyte-safe string truncation.
	 *
	 * @param string $text Input text.
	 * @param int    $max  Max characters.
	 * @return string
	 */
	private static function truncate_text( string $text, int $max ): string {
		if ( function_exists( 'mb_substr' ) ) {
			return mb_substr( $text, 0, $max, 'UTF-8' );
		}
		return substr( $text, 0, $max );
	}
}
