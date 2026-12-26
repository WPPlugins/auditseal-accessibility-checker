=== AuditSeal Accessibility Checker ===
Contributors: newideasstudio
Tags: accessibility, wcag, eaa, bfsg, woocommerce
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 8.0
Stable tag: 0.1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Zero-overlay, 100% local WCAG 2.2 AA & EU EAA (EN 301 549 / BFSG / RGAA) pre-publish accessibility scanner for WordPress and WooCommerce.

== Description ==

**AuditSeal Accessibility Checker** helps WordPress agencies, store owners, and editors catch real WCAG 2.2 Level A/AA, EU European Accessibility Act (EN 301 549), German BFSG / BITV 2.0, French RGAA 4.1, and ADA Title III source-code issues before publishing — **100% locally inside WordPress Admin**.

Unlike accessibility overlay widgets or cloud SaaS scanners:

* **0 KB Frontend Visitor Footprint** — Never injects floating widgets, accessibility toolbars, external scripts, or cookies onto your public website or WooCommerce storefront.
* **Zero External Account Required** — Install, activate, and scan immediately. No forced signup, no API key, no usage throttling on single-page scans.
* **100% Local Privacy** — Powered by locally bundled `axe-core` (v4.14.1, MPL-2.0). Your page HTML, WooCommerce catalog, and staging URLs never leave your browser or server.
* **Real Computed CSS & WCAG 2.2 Checks** — Scans the real rendered preview in an isolated same-origin admin frame (excluding `#wpadminbar`), catching true CSS color contrast ratios, WooCommerce product image alt gaps, icon-only cart/quantity buttons, unlabeled checkout inputs, heading order skips, and WCAG 2.2 Target Size (`2.5.8`).
* **Unsaved Draft Support** — Scan Gutenberg or Classic Editor draft content directly before saving or publishing.
* **Exact Passing Contrast Hex & Copy-Paste Fixes** — Deterministic W3C relative luminance contrast solver computes the closest passing WCAG AA hex color alongside copy-paste WordPress/WooCommerce markup fixes.
* **Site Overview Dashboard & List Table Scores** — Track WCAG health scores across Posts, Pages, and WooCommerce Products with a free formula-safe Remediation CSV export.
* **WooCommerce, Multilingual & Page Builder Friendly** — Compatible with WooCommerce HPOS, WPML/Polylang, Astra, Storefront, Elementor, Bricks, and standard block themes.

= Honest Compliance Positioning =

Automated rules identify deterministic DOM, ARIA, color contrast, and semantic failures with near-zero false positives (typically 40-57% of total WCAG issues). AuditSeal never claims automated scanning alone guarantees legal EAA, BFSG, RGAA, or ADA compliance — always pair source-level fixes with manual keyboard-only and screen-reader (NVDA / VoiceOver) testing.

= Optional Pro Agency Add-on =

This WordPress.org plugin is 100% GPLv2+ with no artificially locked code inside. Agencies managing client retainers can optionally install the separate **AuditSeal Pro Agency Add-on** (available at https://auditseal.newideas.cc/wordpress/) for whole-site batch scanning, custom white-label agency PDF client reports, Jira bulk import CSVs, and Client Delivery ZIP packs.

= Source Code & Build Instructions =

All JavaScript bundles in `assets/js/` are compiled from human-readable TypeScript sources (`src/core/` and `src/shared/`) using `esbuild` (`minify: false` for Free Core). The unmodified upstream `axe-core` v4.14.1 library is bundled locally at `assets/vendor/axe.min.js` (MPL-2.0, see `THIRD-PARTY-LICENSES.txt`). Reproducible build instructions (`npm install && npm run build`) and source references are documented at https://auditseal.newideas.cc/wordpress/#source-code and https://github.com/ijuaner/wcag-eaa-accessibility-audit-kit.

== Installation ==

1. Upload the `auditseal-accessibility-checker` folder to `/wp-content/plugins/` or install directly through the WordPress Plugins screen.
2. Activate the plugin through the **Plugins** screen in WordPress.
3. Open any Post, Page, or WooCommerce Product and click **AuditSeal WCAG 2.2 & EAA** in the Block Editor sidebar (or the **AuditSeal** metabox in the Classic / WooCommerce Editor).
4. Click **Scan Rendered Preview** or **Scan Draft Content** to inspect prioritized WCAG 2.2 AA & EU EAA / BFSG / RGAA findings and copy-paste fixes.
5. Visit **AuditSeal** in the left WordPress Admin menu to review scanned pages and export your free Remediation CSV.

== Frequently Asked Questions ==

= Does AuditSeal add any widget, badge, or JavaScript to my public website? =

No. AuditSeal registers zero frontend hooks (`wp_enqueue_scripts`, `wp_head`, or `wp_footer`). Public visitors receive 0 bytes from this plugin.

= Does AuditSeal send my website HTML or WooCommerce data to an external cloud server? =

No. All WCAG 2.2 AA checks run 100% locally in the logged-in WordPress editor's browser using locally bundled `axe-core`. Summary scores are stored strictly in your own WordPress database (`_auditseal_last_scan` post meta).

= Does it require creating an account or connecting to a third-party service? =

No. Zero external registration, zero API tokens, and zero telemetry.

= Does it work with WooCommerce, Gutenberg, Classic Editor, Astra, Storefront, and Elementor? =

Yes. Because AuditSeal scans the real rendered preview in a local same-origin browser frame, it audits the exact final HTML and CSS produced by your active theme, WooCommerce templates, and page builders.

= What happens when I uninstall the plugin? =

Deleting AuditSeal from WordPress triggers `uninstall.php`, which cleanly removes the `auditseal_settings` option and all `_auditseal_last_scan` post meta rows from your database.

== Screenshots ==

1. Pre-publish WooCommerce product accessibility scan inside the WordPress Editor with WCAG 2.2 AA, EN 301 549, BFSG, and RGAA clauses.
2. Exact passing WCAG AA contrast hex solver (#94a3b8 to #6d7787 at 4.53:1) and copy-paste remediation code inside the Block Editor sidebar.
3. WordPress Admin Accessibility Overview dashboard with site score, blocker counts, scanned pages table, and free Remediation CSV export.
4. Posts, Pages, and WooCommerce Products list table WCAG Score badges highlighting passing pages vs. pages needing remediation.
5. Optional Pro Agency Add-on whole-site batch scanner, white-label client PDF export controls, and agency-branded compliance report (Pages 1-2 preview).

== Changelog ==

= 0.1.0 =
* Initial release of AuditSeal Accessibility Checker for WordPress & WooCommerce.
* Added Block Editor (Gutenberg) sidebar panel, non-blocking pre-publish accessibility reminder, and Classic Editor / WooCommerce Product metabox.
* Added locally bundled axe-core v4.14.1 scanner with real rendered preview mode (excluding #wpadminbar) and unsaved draft HTML mode.
* Added WCAG 2.2 AA, EU EAA (EN 301 549), German BFSG / BITV 2.0, and French RGAA 4.1 clause mapping with deterministic W3C contrast solver and copy-paste fixes.
* Added WordPress Admin Site Overview dashboard, Posts/Pages/Products WCAG Score column, and formula-safe Remediation CSV export.
* Added WooCommerce HPOS compatibility declaration and complete uninstall cleanup.

== Upgrade Notice ==

= 0.1.0 =
Initial release of AuditSeal Accessibility Checker (100% local, zero frontend overlay).
