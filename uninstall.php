<?php
/**
 * Uninstall handler for AuditSeal Accessibility Checker.
 * Removes all plugin options and _auditseal_* post meta cleanly.
 *
 * @package AuditSeal_Accessibility_Checker
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'auditseal_settings' );
delete_metadata( 'post', 0, '_auditseal_last_scan', '', true );
