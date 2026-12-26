<?php
/**
 * WordPress Admin Dashboard, Settings page, and Posts/Pages/Products status columns.
 * Strictly zero cross-admin nag banners and zero frontend footprint.
 *
 * @package AuditSeal_Accessibility_Checker
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class AuditSeal_Admin {

	/**
	 * Register WP Admin hooks.
	 */
	public static function register(): void {
		add_action( 'admin_menu', array( __CLASS__, 'register_menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_settings' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_admin_assets' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_list_columns' ) );
	}

	/**
	 * Add top-level AuditSeal admin menu.
	 */
	public static function register_menu(): void {
		add_menu_page(
			__( 'AuditSeal Accessibility Checker', 'auditseal-accessibility-checker' ),
			__( 'AuditSeal', 'auditseal-accessibility-checker' ),
			'edit_posts',
			'auditseal-accessibility',
			array( __CLASS__, 'render_admin_page' ),
			'dashicons-shield',
			81
		);
	}

	/**
	 * Register plugin settings using WordPress Settings API.
	 */
	public static function register_settings(): void {
		register_setting(
			'auditseal_settings_group',
			AUDITSEAL_OPTION_SETTINGS,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( 'AuditSeal_Meta', 'sanitize_settings' ),
				'default'           => array(
					'default_profile'    => 'wcag22aa_eaa',
					'pre_publish_notice' => true,
					'post_types'         => array( 'post', 'page', 'product' ),
				),
			)
		);
	}

	/**
	 * Register Accessibility Score status column on configured post types.
	 */
	public static function register_list_columns(): void {
		$settings = auditseal_get_settings();
		foreach ( $settings['post_types'] as $post_type ) {
			if ( ! post_type_exists( $post_type ) ) {
				continue;
			}
			add_filter( "manage_{$post_type}_posts_columns", array( __CLASS__, 'add_score_column' ) );
			add_action( "manage_{$post_type}_posts_custom_column", array( __CLASS__, 'render_score_column' ), 10, 2 );
		}
	}

	/**
	 * Append Accessibility column to post list table.
	 *
	 * @param array<string,string> $columns Existing columns.
	 * @return array<string,string>
	 */
	public static function add_score_column( array $columns ): array {
		$columns['auditseal_score'] = __( 'WCAG Score', 'auditseal-accessibility-checker' );
		return $columns;
	}

	/**
	 * Render Accessibility score cell for each post row.
	 *
	 * @param string $column  Column key.
	 * @param int    $post_id Post ID.
	 */
	public static function render_score_column( string $column, int $post_id ): void {
		if ( 'auditseal_score' !== $column ) {
			return;
		}
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$scan = AuditSeal_Meta::get_post_scan( $post_id );
		if ( null === $scan ) {
			echo '<span class="aswp-col-unscanned">' . esc_html__( 'Not scanned', 'auditseal-accessibility-checker' ) . '</span>';
			return;
		}
		$score    = (int) ( $scan['score'] ?? 0 );
		$grade    = (string) ( $scan['grade'] ?? 'C' );
		$blockers = (int) ( $scan['counts']['critical'] ?? 0 ) + (int) ( $scan['counts']['serious'] ?? 0 );
		$tone     = $score >= 90 ? 'pass' : ( $score >= 75 ? 'good' : ( $score >= 55 ? 'warn' : 'fail' ) );

		echo '<span class="aswp-score-badge ' . esc_attr( $tone ) . '">';
		echo esc_html( sprintf( '%d/100 (%s)', $score, $grade ) );
		echo '</span>';
		if ( $blockers > 0 ) {
			echo '<div class="aswp-col-sub">' . esc_html(
				sprintf(
					/* translators: %d: number of critical and serious accessibility blockers */
					_n( '%d blocker', '%d blockers', $blockers, 'auditseal-accessibility-checker' ),
					$blockers
				)
			) . '</div>';
		}
	}

	/**
	 * Enqueue dashboard CSS & JS only on AuditSeal screens and list tables.
	 *
	 * @param string $hook_suffix Current admin hook.
	 */
	public static function enqueue_admin_assets( string $hook_suffix ): void {
		if ( 'edit.php' === $hook_suffix ) {
			wp_enqueue_style(
				'auditseal-admin-css',
				AUDITSEAL_PLUGIN_URL . 'assets/css/auditseal-admin.css',
				array(),
				AUDITSEAL_VERSION
			);
			return;
		}

		if ( 'toplevel_page_auditseal-accessibility' !== $hook_suffix ) {
			return;
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			return;
		}

		wp_enqueue_style(
			'auditseal-admin-css',
			AUDITSEAL_PLUGIN_URL . 'assets/css/auditseal-admin.css',
			array(),
			AUDITSEAL_VERSION
		);

		$active_tab = self::get_active_tab();
		if ( 'overview' !== $active_tab ) {
			return;
		}

		$settings = auditseal_get_settings();

		wp_enqueue_script(
			'auditseal-dashboard-js',
			AUDITSEAL_PLUGIN_URL . 'assets/js/auditseal-dashboard.js',
			array(),
			AUDITSEAL_VERSION,
			true
		);

		wp_localize_script(
			'auditseal-dashboard-js',
			'AuditSealDashboardConfig',
			array(
				'axeUrl'         => esc_url_raw( AUDITSEAL_PLUGIN_URL . 'assets/vendor/axe.min.js' ),
				'restBase'       => esc_url_raw( rest_url( 'auditseal/v1' ) ),
				'restNonce'      => wp_create_nonce( 'wp_rest' ),
				'defaultProfile' => $settings['default_profile'],
				'siteName'       => html_entity_decode( wp_strip_all_tags( (string) get_bloginfo( 'name' ) ), ENT_QUOTES, 'UTF-8' ),
				'siteUrl'        => esc_url_raw( home_url( '/' ) ),
				'targets'        => AuditSeal_Meta::get_scannable_targets( 100 ),
				'scans'          => AuditSeal_Meta::get_all_saved_scans( 100 ),
			)
		);
	}

	/**
	 * Resolve currently selected admin tab safely.
	 *
	 * @return string
	 */
	public static function get_active_tab(): string {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only view tab switcher.
		$raw = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( (string) $_GET['tab'] ) ) : 'overview';
		return '' !== $raw ? $raw : 'overview';
	}

	/**
	 * Render top-level AuditSeal WP Admin screen.
	 */
	public static function render_admin_page(): void {
		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_die( esc_html__( 'You do not have permission to access AuditSeal.', 'auditseal-accessibility-checker' ) );
		}

		$active_tab = self::get_active_tab();
		$tabs       = array(
			'overview' => __( 'Site Overview', 'auditseal-accessibility-checker' ),
			'settings' => __( 'Settings', 'auditseal-accessibility-checker' ),
		);

		/**
		 * Filter AuditSeal admin navigation tabs (used by AuditSeal Pro Agency Add-on).
		 *
		 * @param array<string,string> $tabs Tab slug => label map.
		 */
		$tabs = apply_filters( 'auditseal_admin_tabs', $tabs );
		if ( ! array_key_exists( $active_tab, $tabs ) ) {
			$active_tab = 'overview';
		}

		?>
		<div class="wrap aswp-wrap">
			<header class="aswp-admin-header">
				<div>
					<h1 class="aswp-admin-title"><?php esc_html_e( 'AuditSeal Accessibility Checker', 'auditseal-accessibility-checker' ); ?></h1>
					<p class="aswp-admin-sub">
						<?php esc_html_e( 'Zero-overlay, 100% local WCAG 2.2 AA & EU EAA / BFSG / RGAA scanner for WordPress and WooCommerce.', 'auditseal-accessibility-checker' ); ?>
					</p>
				</div>
				<div class="aswp-header-pills">
					<span class="aswp-badge-local"><?php esc_html_e( '0 KB Frontend JS', 'auditseal-accessibility-checker' ); ?></span>
					<span class="aswp-badge-local"><?php esc_html_e( '100% Local axe-core', 'auditseal-accessibility-checker' ); ?></span>
				</div>
			</header>

			<nav class="nav-tab-wrapper aswp-tabs" aria-label="<?php esc_attr_e( 'AuditSeal sections', 'auditseal-accessibility-checker' ); ?>">
				<?php foreach ( $tabs as $slug => $label ) : ?>
					<?php
					$tab_url = add_query_arg(
						array(
							'page' => 'auditseal-accessibility',
							'tab'  => $slug,
						),
						admin_url( 'admin.php' )
					);
					?>
					<a href="<?php echo esc_url( $tab_url ); ?>"
						class="nav-tab <?php echo $active_tab === $slug ? 'nav-tab-active' : ''; ?>">
						<?php echo esc_html( $label ); ?>
					</a>
				<?php endforeach; ?>
			</nav>

			<main id="auditseal-main-region" class="aswp-main">
				<?php
				if ( 'overview' === $active_tab ) {
					echo '<div id="auditseal-dashboard-app"><p>' . esc_html__( 'Loading local accessibility dashboard...', 'auditseal-accessibility-checker' ) . '</p></div>';
				} elseif ( 'settings' === $active_tab ) {
					self::render_settings_tab();
				} else {
					/**
					 * Render custom tab registered by an add-on plugin (e.g. Pro Agency).
					 *
					 * @param string $active_tab Selected tab key.
					 */
					do_action( 'auditseal_render_admin_tab', $active_tab );
				}
				?>
			</main>
		</div>
		<?php
	}

	/**
	 * Render AuditSeal Settings tab.
	 */
	private static function render_settings_tab(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			echo '<div class="aswp-card"><p>' . esc_html__( 'Administrator permissions are required to change AuditSeal settings.', 'auditseal-accessibility-checker' ) . '</p></div>';
			return;
		}

		$settings         = auditseal_get_settings();
		$public_post_type = get_post_types( array( 'public' => true ), 'objects' );
		?>
		<section class="aswp-card">
			<h2 class="aswp-card-title"><?php esc_html_e( 'Scanner Preferences', 'auditseal-accessibility-checker' ); ?></h2>
			<form method="post" action="options.php">
				<?php settings_fields( 'auditseal_settings_group' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row">
							<label for="auditseal-default-profile"><?php esc_html_e( 'Default Compliance Profile', 'auditseal-accessibility-checker' ); ?></label>
						</th>
						<td>
							<select id="auditseal-default-profile" name="<?php echo esc_attr( AUDITSEAL_OPTION_SETTINGS ); ?>[default_profile]" class="aswp-select">
								<option value="wcag22aa_eaa" <?php selected( $settings['default_profile'], 'wcag22aa_eaa' ); ?>>
									<?php esc_html_e( 'WCAG 2.2 AA & EU EAA / BFSG / RGAA (Recommended)', 'auditseal-accessibility-checker' ); ?>
								</option>
								<option value="wcag22aa_strict" <?php selected( $settings['default_profile'], 'wcag22aa_strict' ); ?>>
									<?php esc_html_e( 'WCAG 2.2 Level A & AA (Strict)', 'auditseal-accessibility-checker' ); ?>
								</option>
								<option value="wcag21aa_ada" <?php selected( $settings['default_profile'], 'wcag21aa_ada' ); ?>>
									<?php esc_html_e( 'WCAG 2.1 AA (ADA Title III Baseline)', 'auditseal-accessibility-checker' ); ?>
								</option>
							</select>
						</td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Pre-Publish Panel Reminder', 'auditseal-accessibility-checker' ); ?></th>
						<td>
							<label>
								<input type="checkbox"
									name="<?php echo esc_attr( AUDITSEAL_OPTION_SETTINGS ); ?>[pre_publish_notice]"
									value="1"
									<?php checked( $settings['pre_publish_notice'] ); ?> />
								<?php esc_html_e( 'Show non-blocking accessibility status in the Block Editor pre-publish checklist', 'auditseal-accessibility-checker' ); ?>
							</label>
						</td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Enabled Post Types', 'auditseal-accessibility-checker' ); ?></th>
						<td>
							<fieldset>
								<?php foreach ( $public_post_type as $pt_slug => $pt_obj ) : ?>
									<?php
									if ( 'attachment' === $pt_slug ) {
										continue;
									}
									?>
									<label class="aswp-checkbox-row">
										<input type="checkbox"
											name="<?php echo esc_attr( AUDITSEAL_OPTION_SETTINGS ); ?>[post_types][]"
											value="<?php echo esc_attr( $pt_slug ); ?>"
											<?php checked( in_array( $pt_slug, $settings['post_types'], true ) ); ?> />
										<?php echo esc_html( $pt_obj->labels->name . ' (' . $pt_slug . ')' ); ?>
									</label><br />
								<?php endforeach; ?>
							</fieldset>
						</td>
					</tr>
				</table>
				<?php submit_button( __( 'Save Scanner Settings', 'auditseal-accessibility-checker' ) ); ?>
			</form>
		</section>

		<section class="aswp-card">
			<h2 class="aswp-card-title"><?php esc_html_e( 'Privacy & Zero-Overlay Guarantee', 'auditseal-accessibility-checker' ); ?></h2>
			<p class="aswp-muted">
				<?php esc_html_e( 'AuditSeal Accessibility Checker runs 100% locally in your browser using locally bundled axe-core. It never transmits page HTML, customer data, or site URLs to external servers, never requires an external account, and never injects JavaScript overlays onto your public storefront.', 'auditseal-accessibility-checker' ); ?>
			</p>
			<?php if ( ! defined( 'AUDITSEAL_PRO_VERSION' ) ) : ?>
				<p class="aswp-muted">
					<?php esc_html_e( 'Need whole-site batch scanning, custom-branded client PDF reports, or Jira delivery ZIP packs for agency clients?', 'auditseal-accessibility-checker' ); ?>
					<a href="https://auditseal.newideas.cc/wordpress/" target="_blank" rel="noopener noreferrer">
						<?php esc_html_e( 'Learn about AuditSeal Pro Agency Add-on', 'auditseal-accessibility-checker' ); ?>
					</a>
				</p>
			<?php endif; ?>
		</section>
		<?php
	}
}
