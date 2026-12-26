/* AuditSeal for WordPress & WooCommerce v0.1.0 | GPLv2+ | Built from human-readable TypeScript sources in src/ via `npm run build` */
"use strict";
(() => {
  // src/shared/wcag-eaa-map.ts
  function getAxeTagsForProfile(profile) {
    if (profile === "wcag22aa_strict") {
      return ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    }
    if (profile === "wcag21aa_ada") {
      return ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
    }
    return ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
  }
  function parseCssColor(raw) {
    if (!raw) return null;
    const s = raw.trim().toLowerCase();
    const hexShort = /^#([0-9a-f]{3})$/i.exec(s);
    if (hexShort) {
      const h = hexShort[1];
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16)
      };
    }
    const hexFull = /^#([0-9a-f]{6})$/i.exec(s);
    if (hexFull) {
      const h = hexFull[1];
      return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16)
      };
    }
    const rgbMatch = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/.exec(s);
    if (rgbMatch) {
      return {
        r: Math.min(255, Number(rgbMatch[1])),
        g: Math.min(255, Number(rgbMatch[2])),
        b: Math.min(255, Number(rgbMatch[3]))
      };
    }
    return null;
  }
  function rgbToHex(c) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return "#" + [clamp(c.r), clamp(c.g), clamp(c.b)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  function relativeLuminance(c) {
    const toLin = (channel) => {
      const s = channel / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(c.r) + 0.7152 * toLin(c.g) + 0.0722 * toLin(c.b);
  }
  function contrastRatio(a, b) {
    const l1 = relativeLuminance(a);
    const l2 = relativeLuminance(b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }
  function findPassingContrastColor(fgRaw, bgRaw, targetRatio = 4.5) {
    const fg = parseCssColor(fgRaw);
    const bg = parseCssColor(bgRaw);
    if (!fg || !bg) return null;
    const current = contrastRatio(fg, bg);
    if (current >= targetRatio) {
      return { hex: rgbToHex(fg), ratio: Number(current.toFixed(2)) };
    }
    const bgLum = relativeLuminance(bg);
    const mixToward = (target, t) => ({
      r: Math.round(fg.r + (target.r - fg.r) * t),
      g: Math.round(fg.g + (target.g - fg.g) * t),
      b: Math.round(fg.b + (target.b - fg.b) * t)
    });
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 255, g: 255, b: 255 };
    const directions = bgLum >= 0.45 ? [black, white] : [white, black];
    for (const endpoint of directions) {
      if (contrastRatio(endpoint, bg) < targetRatio) continue;
      let lo = 0;
      let hi = 1;
      let best = endpoint;
      for (let i = 0; i < 18; i += 1) {
        const mid = (lo + hi) / 2;
        const cand = mixToward(endpoint, mid);
        if (contrastRatio(cand, bg) >= targetRatio) {
          best = cand;
          hi = mid;
        } else {
          lo = mid;
        }
      }
      return {
        hex: rgbToHex(best),
        ratio: Number(contrastRatio(best, bg).toFixed(2))
      };
    }
    return null;
  }
  var CURATED_RULE_MAP = {
    "color-contrast": {
      wcagCriterion: "1.4.3",
      wcagTitle: "Contrast (Minimum)",
      wcagLevel: "AA",
      eaaClause: "EN 301 549 \xA79.1.4.3 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA73.2",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Text blends into its background, making WooCommerce prices, sale badges, labels, or CTAs hard to read for low-vision visitors or mobile shoppers.",
      clientRecommendation: "Adjust text or button foreground contrast to at least 4.5:1 for normal text (3.0:1 for bold 18.5px+ or regular 24px+ text).",
      wpHint: "Update the block color in the Gutenberg Styles panel, theme.json palette, or WooCommerce button CSS token."
    },
    "image-alt": {
      wcagCriterion: "1.1.1",
      wcagTitle: "Non-text Content",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.1.1.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA71.1",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Screen readers announce raw attachment filenames or skip images entirely, leaving blind visitors without product or editorial context.",
      clientRecommendation: 'Add concise alt text describing informative photos or product shots, or leave alt="" on purely decorative graphics.',
      wpHint: "Edit the Image Block sidebar or WordPress Media Library -> Alternative Text field for this attachment."
    },
    "input-image-alt": {
      wcagCriterion: "1.1.1",
      wcagTitle: "Non-text Content",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.1.1.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA71.1",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Graphical submit inputs lack alternative text, so assistive technology cannot describe what submitting the button does.",
      clientRecommendation: 'Provide a descriptive alt attribute (e.g. alt="Search products") on every <input type="image">.',
      wpHint: "Update the form template or shortcode output to set an explicit alt attribute."
    },
    "svg-img-alt": {
      wcagCriterion: "1.1.1",
      wcagTitle: "Non-text Content",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.1.1.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA71.1",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "high",
      plainEnglishImpact: 'SVG icons or diagrams with role="img" have no accessible name and remain silent to screen-reader visitors.',
      clientRecommendation: 'Add aria-label or an embedded <title>, or mark purely decorative icons aria-hidden="true".',
      wpHint: 'In page-builder icon widgets (Elementor/Block icons), mark decorative SVGs aria-hidden="true".'
    },
    "button-name": {
      wcagCriterion: "4.1.2",
      wcagTitle: "Name, Role, Value",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.4.1.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA711.9",
      pourPrinciple: "Robust",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Icon-only buttons (mini-cart, quantity +/-, search toggle, modal close) announce only 'button', blocking keyboard and screen-reader checkout.",
      clientRecommendation: 'Add visible button text, aria-label, or visually hidden <span class="screen-reader-text"> naming the action.',
      wpHint: "WordPress themes support built-in .screen-reader-text spans or aria-label inside header/WooCommerce button templates."
    },
    "link-name": {
      wcagCriterion: "2.4.4",
      wcagTitle: "Link Purpose (In Context)",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.2.4.4 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA76.2",
      pourPrinciple: "Operable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Empty or icon-only links (social icons, linked product thumbnails without alt) give assistive-tech users no destination label.",
      clientRecommendation: "Ensure every <a> element has discernible link text, image alt text, or an explicit aria-label.",
      wpHint: "Check Social Icons blocks, linked product cards, and header logo links in your active WordPress theme."
    },
    label: {
      wcagCriterion: "3.3.2",
      wcagTitle: "Labels or Instructions",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.3.3.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA711.1",
      pourPrinciple: "Understandable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Form inputs (WooCommerce coupon, newsletter, checkout, product search) rely only on placeholders, breaking screen readers and voice dictation.",
      clientRecommendation: 'Associate a persistent <label for="field-id"> with every input, or add aria-label when a visual label is omitted.',
      wpHint: "Enable visible field labels in your form plugin (WPForms, Contact Form 7, WooCommerce Checkout) rather than placeholder-only styling."
    },
    "select-name": {
      wcagCriterion: "4.1.2",
      wcagTitle: "Name, Role, Value",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.4.1.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA711.1",
      pourPrinciple: "Robust",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Dropdown menus (WooCommerce size/color variations, catalog sort, shipping country) lack a programmatic label.",
      clientRecommendation: 'Bind every <select> to a <label for="..."> or assign a clear aria-label.',
      wpHint: "Verify WooCommerce product attribute variation templates and archive sorting dropdowns include <label>."
    },
    "html-has-lang": {
      wcagCriterion: "3.1.1",
      wcagTitle: "Language of Page",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.3.1.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA78.3",
      pourPrinciple: "Understandable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Without a valid lang attribute on <html>, screen readers mispronounce German, French, or English store content.",
      clientRecommendation: 'Set a valid BCP-47 language attribute on <html> (e.g. lang="en-US" or lang="de-DE").',
      wpHint: "Ensure your theme header.php calls <?php language_attributes(); ?> on the <html> tag."
    },
    "html-lang-valid": {
      wcagCriterion: "3.1.1",
      wcagTitle: "Language of Page",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.3.1.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA78.4",
      pourPrinciple: "Understandable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "A malformed language code prevents screen readers and translation tools from selecting the right voice profile.",
      clientRecommendation: 'Use a standard BCP-47 tag such as "en", "de", or "fr".',
      wpHint: "Verify Settings -> General -> Site Language and multilingual plugin (WPML/Polylang) locale codes."
    },
    "document-title": {
      wcagCriterion: "2.4.2",
      wcagTitle: "Page Titled",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.2.4.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA78.5",
      pourPrinciple: "Operable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Missing or empty <title> prevents screen-reader visitors from knowing which page or product tab they opened.",
      clientRecommendation: "Provide a unique, descriptive <title> inside <head>.",
      wpHint: "Ensure your theme supports add_theme_support( 'title-tag' ) and set a clear post/product title."
    },
    "heading-order": {
      wcagCriterion: "1.3.1",
      wcagTitle: "Info and Relationships",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.1.3.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA79.1",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Skipped heading levels (e.g. H1 jumping directly to H4) break screen-reader outline navigation.",
      clientRecommendation: "Use sequential heading levels (H1 -> H2 -> H3) for document structure and adjust visual font size via CSS or block typography.",
      wpHint: "In the Gutenberg List View (Document Overview -> Outline), fix skipped Heading Block levels."
    },
    "page-has-heading-one": {
      wcagCriterion: "1.3.1",
      wcagTitle: "Info and Relationships",
      wcagLevel: "Best Practice",
      eaaClause: "EN 301 549 \xA79.1.3.1 (Best Practice)",
      bfsgRef: "BITV 2.0 Best Practice",
      rgaaRef: "RGAA 4.1 \xA79.1",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "standard",
      plainEnglishImpact: "Pages without a primary <h1> make jumping directly to the main headline harder for blind visitors.",
      clientRecommendation: "Include one clear <h1> marking the main post, page, or product title.",
      wpHint: "Avoid hiding the Post Title block without adding an explicit H1 inside your page template."
    },
    "landmark-one-main": {
      wcagCriterion: "1.3.1",
      wcagTitle: "Info and Relationships",
      wcagLevel: "Best Practice",
      eaaClause: "EN 301 549 \xA79.1.3.1 (Landmark Structure)",
      bfsgRef: "BITV 2.0 Best Practice",
      rgaaRef: "RGAA 4.1 \xA712.6",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "standard",
      plainEnglishImpact: "Missing a <main> landmark prevents assistive-tech users from jumping directly past header navigation.",
      clientRecommendation: 'Wrap primary page content inside a single <main id="main-content"> element.',
      wpHint: "Check your WordPress block theme template or page builder canvas wrapper to ensure a <main> tag is present."
    },
    region: {
      wcagCriterion: "1.3.1",
      wcagTitle: "Info and Relationships",
      wcagLevel: "Best Practice",
      eaaClause: "EN 301 549 \xA79.1.3.1 (Landmark Structure)",
      bfsgRef: "BITV 2.0 Best Practice",
      rgaaRef: "RGAA 4.1 \xA712.6",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "standard",
      plainEnglishImpact: "Visible sections sit outside semantic landmarks (<header>, <nav>, <main>, <footer>).",
      clientRecommendation: "Place all visible content inside appropriate semantic HTML5 landmark containers.",
      wpHint: "Assign semantic HTML tags (Header, Main, Footer) in block Group settings or theme templates."
    },
    bypass: {
      wcagCriterion: "2.4.1",
      wcagTitle: "Bypass Blocks",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.2.4.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA712.7",
      pourPrinciple: "Operable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Keyboard-only visitors must tab through every navigation item before reaching the product or article content.",
      clientRecommendation: `Add a 'Skip to main content' link targeting <main id="main-content">.`,
      wpHint: "WordPress core block themes inject a skip link automatically when a <main> landmark exists; verify custom headers keep it."
    },
    "target-size": {
      wcagCriterion: "2.5.8",
      wcagTitle: "Target Size (Minimum) \u2014 WCAG 2.2",
      wcagLevel: "AA",
      eaaClause: "EN 301 549 v4 / WCAG 2.2 AA \xA72.5.8",
      bfsgRef: "BFSG \xA73 \xB7 WCAG 2.2 AA",
      rgaaRef: "WCAG 2.2 \xA72.5.8",
      pourPrinciple: "Operable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Small swatch dots, close icons, or pagination links under 24x24 CSS px cause mis-taps on touch devices and for users with motor tremors.",
      clientRecommendation: "Expand interactive controls to at least 24x24 CSS px (44x44px recommended on mobile) or increase spacing.",
      wpHint: "Increase button/swatch padding in WooCommerce variation swatches and pagination block CSS."
    },
    "meta-viewport": {
      wcagCriterion: "1.4.4",
      wcagTitle: "Resize Text",
      wcagLevel: "AA",
      eaaClause: "EN 301 549 \xA79.1.4.4 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA710.4",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "high",
      plainEnglishImpact: "Blocking pinch-to-zoom (user-scalable=no or maximum-scale=1) locks low-vision mobile visitors out of zooming text.",
      clientRecommendation: 'Remove user-scalable=no and set <meta name="viewport" content="width=device-width, initial-scale=1">.',
      wpHint: "Check your theme header.php for custom viewport tags restricting maximum-scale."
    },
    "frame-title": {
      wcagCriterion: "4.1.2",
      wcagTitle: "Name, Role, Value",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.4.1.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA72.1",
      pourPrinciple: "Robust",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Embedded iframes (maps, booking widgets, payment fields, videos) lack a title attribute.",
      clientRecommendation: "Add a clear title attribute to every <iframe>.",
      wpHint: 'Add title="..." to Custom HTML embed blocks or shortcode iframe templates.'
    },
    "nested-interactive": {
      wcagCriterion: "4.1.2",
      wcagTitle: "Name, Role, Value",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.4.1.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA77.1",
      pourPrinciple: "Robust",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Nesting a button inside a link (common in clickable product cards) breaks keyboard activation.",
      clientRecommendation: "Place product links and Add-to-Cart buttons as sibling elements rather than nested tags.",
      wpHint: "Refactor stretched-link product card templates so the Add-to-Cart button sits outside the <a> wrapper."
    },
    "aria-hidden-focus": {
      wcagCriterion: "4.1.2",
      wcagTitle: "Name, Role, Value",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.4.1.2 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA77.1",
      pourPrinciple: "Robust",
      adaLitigationRisk: "high",
      plainEnglishImpact: 'Keyboard focus enters an aria-hidden="true" slider or collapsed drawer, trapping blind users on silent controls.',
      clientRecommendation: 'Remove aria-hidden="true" from interactive elements or apply inert / tabindex="-1" on inactive slides.',
      wpHint: "Check carousel/mega-menu plugins (Swiper/Elementor sliders) for focusable links inside hidden slides."
    },
    "link-in-text-block": {
      wcagCriterion: "1.4.1",
      wcagTitle: "Use of Color",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.1.4.1 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA710.6",
      pourPrinciple: "Perceivable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Inline body links rely solely on subtle color differences without underlines, hiding them from color-blind readers.",
      clientRecommendation: "Keep text-decoration: underline on body links, or maintain >= 3:1 contrast against surrounding text.",
      wpHint: "Enable underline styling on body links in Appearance -> Customize or Global Styles."
    },
    tabindex: {
      wcagCriterion: "2.4.3",
      wcagTitle: "Focus Order",
      wcagLevel: "A",
      eaaClause: "EN 301 549 \xA79.2.4.3 \xB7 EAA Annex I \xA7III(c)",
      bfsgRef: "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: "RGAA 4.1 \xA712.8",
      pourPrinciple: "Operable",
      adaLitigationRisk: "medium",
      plainEnglishImpact: "Positive tabindex values (>0) hijack natural keyboard focus order across forms and menus.",
      clientRecommendation: 'Remove positive tabindex values and rely on natural DOM order with tabindex="0" or "-1".',
      wpHint: 'Remove hardcoded tabindex="1" attributes in Custom HTML blocks or legacy contact forms.'
    }
  };
  function inferMetadataFromTags(ruleId, tags, description) {
    const wcagTag = tags.find((t) => /^wcag\d{3,4}$/i.test(t));
    let wcagCriterion = "Best Practice";
    let pourPrinciple = "Robust";
    let eaaClause = "EN 301 549 Advisory";
    if (wcagTag) {
      const digits = wcagTag.slice(4);
      const p = digits[0];
      const g = digits[1];
      const sc = digits.slice(2);
      wcagCriterion = `${p}.${g}.${sc}`;
      eaaClause = `EN 301 549 \xA79.${wcagCriterion} \xB7 EAA Annex I \xA7III(c)`;
      if (p === "1") pourPrinciple = "Perceivable";
      else if (p === "2") pourPrinciple = "Operable";
      else if (p === "3") pourPrinciple = "Understandable";
      else pourPrinciple = "Robust";
    }
    let wcagLevel = "Best Practice";
    if (tags.some((t) => /wcag2(1|2)?a$/i.test(t))) {
      wcagLevel = "A";
    } else if (tags.some((t) => /wcag2(1|2)?aa$/i.test(t))) {
      wcagLevel = "AA";
    }
    return {
      wcagCriterion,
      wcagTitle: ruleId.split("-").map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(" "),
      wcagLevel,
      eaaClause,
      bfsgRef: wcagLevel === "Best Practice" ? "BITV 2.0 Advisory" : "BFSG \xA73 \xB7 BITV 2.0",
      rgaaRef: wcagLevel === "Best Practice" ? "RGAA 4.1 Advisory" : "RGAA 4.1",
      pourPrinciple,
      adaLitigationRisk: wcagLevel === "A" ? "medium" : "standard",
      plainEnglishImpact: description || "This accessibility barrier impedes assistive technologies or keyboard-only WordPress visitors.",
      clientRecommendation: "Remediate the affected element in your block, template, or theme CSS to satisfy WCAG 2.2 AA and EU EAA (EN 301 549).",
      wpHint: "Inspect this block or active theme template in WordPress and apply the recommended markup fix."
    };
  }
  function resolveWcagEaaMetadata(ruleId, tags, description) {
    const exact = CURATED_RULE_MAP[ruleId];
    if (exact) return exact;
    return inferMetadataFromTags(ruleId, tags, description);
  }
  function extractFirstTagName(html) {
    const m = /^<\s*([a-zA-Z0-9-]+)/.exec(html.trim());
    return m ? m[1].toLowerCase() : "element";
  }
  function extractAttr(html, attr) {
    const re = new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, "i");
    const m = re.exec(html);
    return m ? m[1] : null;
  }
  function generateFixSnippet(ruleId, nodeHtml, failureSummary, contrastData) {
    const cleanHtml = (nodeHtml || "").trim().slice(0, 260);
    const tag = extractFirstTagName(cleanHtml);
    if (ruleId === "color-contrast" || ruleId === "color-contrast-enhanced") {
      const targetRatio = contrastData?.expectedContrastRatio && contrastData.expectedContrastRatio.includes("3") ? 3 : ruleId === "color-contrast-enhanced" ? 7 : 4.5;
      if (contrastData?.fgColor && contrastData?.bgColor) {
        const suggestion = findPassingContrastColor(
          contrastData.fgColor,
          contrastData.bgColor,
          targetRatio
        );
        if (suggestion) {
          return [
            `/* Current: ${contrastData.fgColor} on ${contrastData.bgColor} (${contrastData.contrastRatio?.toFixed(2) ?? "?"}:1, needs >= ${targetRatio}:1) */`,
            `color: ${suggestion.hex}; /* Passing WCAG AA contrast: ${suggestion.ratio}:1 against ${contrastData.bgColor} */`
          ].join("\n");
        }
      }
      return `/* Increase text contrast to >= ${targetRatio}:1 against background */
color: #1e293b; /* or #ffffff on dark surfaces */`;
    }
    if (ruleId === "image-alt" || ruleId === "input-image-alt") {
      if (cleanHtml.startsWith("<img") || cleanHtml.startsWith("<input")) {
        if (/\salt=/i.test(cleanHtml)) {
          return cleanHtml.replace(/\salt=["'][^"']*["']/i, ' alt="[Describe image purpose]"');
        }
        return cleanHtml.replace(/\/?>$/, ' alt="[Describe image purpose]" />');
      }
      return `<img src="..." alt="[Describe image purpose, or alt='' if decorative]" />`;
    }
    if (ruleId === "svg-img-alt") {
      return `<svg role="img" aria-label="[Describe icon or chart]">...</svg>
<!-- Or decorative: <svg aria-hidden="true" focusable="false">...</svg> -->`;
    }
    if (ruleId === "button-name") {
      if (cleanHtml.startsWith("<button")) {
        return cleanHtml.replace(/^<button\b/i, '<button aria-label="[Describe button action]"');
      }
      return `<button type="button" aria-label="[Describe button action]"><span class="screen-reader-text">Action</span></button>`;
    }
    if (ruleId === "link-name") {
      const href = extractAttr(cleanHtml, "href") || "/destination";
      return `<a href="${href}" aria-label="[Describe link destination]">[Visible link text]</a>`;
    }
    if (ruleId === "label" || ruleId === "select-name") {
      const existingId = extractAttr(cleanHtml, "id") || `${tag}-field`;
      const placeholder = extractAttr(cleanHtml, "placeholder") || "Field label";
      const patchedEl = extractAttr(cleanHtml, "id") ? cleanHtml : cleanHtml.replace(new RegExp(`^<${tag}\\b`, "i"), `<${tag} id="${existingId}"`);
      return `<label for="${existingId}">${placeholder}</label>
${patchedEl}`;
    }
    if (ruleId === "html-has-lang" || ruleId === "html-lang-valid") {
      return `<html <?php language_attributes(); ?>> <!-- Outputs valid BCP-47 lang attribute -->`;
    }
    if (ruleId === "document-title") {
      return `<title>Page or Product Name \u2014 Site Name</title>`;
    }
    if (ruleId === "heading-order") {
      const cls = extractAttr(cleanHtml, "class");
      const innerMatch = /^<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(cleanHtml);
      const innerText = innerMatch?.[1]?.replace(/<[^>]+>/g, "").trim() || "Section Title";
      const classAttr = cls ? ` class="${cls}"` : ' class="wp-block-heading"';
      return `<!-- Keep headings sequential (h1 -> h2 -> h3) and style typography with CSS -->
<h2${classAttr}>${innerText}</h2>`;
    }
    if (ruleId === "target-size") {
      return `/* WCAG 2.2 AA 2.5.8 minimum 24x24 CSS px target size */
min-width: 24px;
min-height: 24px;
padding: 6px 10px;`;
    }
    if (ruleId === "meta-viewport") {
      return `<meta name="viewport" content="width=device-width, initial-scale=1" />`;
    }
    if (ruleId === "frame-title") {
      if (cleanHtml.startsWith("<iframe")) {
        return cleanHtml.replace(/^<iframe\b/i, '<iframe title="[Describe embedded content]"');
      }
      return `<iframe src="..." title="[Describe embedded content]"></iframe>`;
    }
    if (ruleId === "bypass") {
      return `<a href="#main-content" class="skip-link screen-reader-text">Skip to content</a>
<main id="main-content" tabindex="-1">...</main>`;
    }
    if (ruleId === "landmark-one-main" || ruleId === "region") {
      return `<main id="main-content">
  <!-- Primary WordPress content -->
</main>`;
    }
    if (ruleId === "link-in-text-block") {
      return `/* Ensure inline links are visually distinct without relying solely on color */
.entry-content a { text-decoration: underline; text-underline-offset: 2px; }`;
    }
    if (ruleId === "aria-hidden-focus") {
      return `<div aria-hidden="true" inert>...</div> <!-- Prevents keyboard trap inside hidden slides -->`;
    }
    if (ruleId === "tabindex") {
      return cleanHtml.replace(/tabindex=["']\d+["']/i, 'tabindex="0"');
    }
    const conciseSummary = (failureSummary || "").replace(/^Fix (any|all) of the following:\s*/i, "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 2).join(" | ");
    return conciseSummary ? `<!-- Remediation: ${conciseSummary} -->
${cleanHtml}` : `<!-- Inspect and remediate per WCAG 2.2 AA -->
${cleanHtml}`;
  }

  // src/shared/scoring.ts
  var SEVERITY_ORDER = {
    critical: 0,
    serious: 1,
    moderate: 2,
    minor: 3
  };
  var SEVERITY_PENALTY = {
    critical: { base: 14, perExtraNode: 2.5, maxPerRule: 26 },
    serious: { base: 8, perExtraNode: 1.5, maxPerRule: 16 },
    moderate: { base: 4, perExtraNode: 0.75, maxPerRule: 9 },
    minor: { base: 1.5, perExtraNode: 0.35, maxPerRule: 4 }
  };
  function normalizeSeverity(raw) {
    const s = (raw || "").toLowerCase();
    if (s === "critical") return "critical";
    if (s === "serious") return "serious";
    if (s === "moderate") return "moderate";
    return "minor";
  }
  function gradeFromScore(score) {
    if (score >= 90) return { grade: "A", riskLabel: "Low Automated Risk" };
    if (score >= 75) return { grade: "B", riskLabel: "Moderate Remediation Needed" };
    if (score >= 55) return { grade: "C", riskLabel: "Elevated EAA / BFSG Exposure" };
    if (score >= 35) return { grade: "D", riskLabel: "High Compliance Exposure" };
    return { grade: "F", riskLabel: "Critical Compliance Risk" };
  }
  function estimateEffortLabel(counts) {
    const weightedUnits = counts.critical * 3 + counts.serious * 2 + counts.moderate * 1 + Math.ceil(counts.totalNodes / 8);
    if (counts.totalIssues === 0) return "No automated fixes required (manual QA still recommended)";
    if (weightedUnits <= 4) return "Quick Fix (1-3 dev hours)";
    if (weightedUnits <= 12) return "Sprint Remediation (0.5-1.5 dev days)";
    if (weightedUnits <= 26) return "Structured Remediation (2-4 dev days)";
    return "Full Accessibility Sprint (5+ dev days)";
  }
  function computeAccessibilityScore(violations, passesCount) {
    const countsBySeverity = {
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0,
      totalIssues: violations.length,
      totalNodes: 0
    };
    const countsByPour = {
      Perceivable: 0,
      Operable: 0,
      Understandable: 0,
      Robust: 0
    };
    let penalty = 0;
    let highLitigationNodeCount = 0;
    for (const v of violations) {
      const nodeCount = Math.max(1, v.nodes.length);
      countsBySeverity[v.impact] += 1;
      countsBySeverity.totalNodes += nodeCount;
      countsByPour[v.pourPrinciple] += nodeCount;
      if (v.adaLitigationRisk === "high") {
        highLitigationNodeCount += nodeCount;
      }
      const pCfg = SEVERITY_PENALTY[v.impact];
      const rulePenalty = Math.min(
        pCfg.maxPerRule,
        pCfg.base + Math.max(0, nodeCount - 1) * pCfg.perExtraNode
      );
      penalty += rulePenalty;
    }
    const passStabilityBonus = violations.length > 0 && passesCount >= 25 ? Math.min(4, Math.floor(passesCount / 15)) : 0;
    let rawScore = violations.length === 0 ? 100 : Math.max(5, Math.min(98, Math.round(100 - penalty + passStabilityBonus)));
    if (countsBySeverity.critical > 0) {
      rawScore = Math.min(rawScore, 69);
    } else if (countsBySeverity.serious > 0) {
      rawScore = Math.min(rawScore, 84);
    }
    const { grade, riskLabel } = gradeFromScore(rawScore);
    return {
      score: rawScore,
      grade,
      riskLabel,
      countsBySeverity,
      countsByPour,
      highLitigationNodeCount,
      estimatedEffortLabel: estimateEffortLabel(countsBySeverity)
    };
  }
  function makePageId(url, postId) {
    if (postId && postId > 0) {
      return `wp-post-${postId}`;
    }
    try {
      const u = new URL(url);
      return `${u.origin}${u.pathname}`.replace(/\/+$/, "") || u.origin;
    } catch {
      return url.trim() || `page-${Date.now()}`;
    }
  }
  function normalizeRawAxeResult(raw, profile, source = "live") {
    const violations = (raw.violations || []).map((v) => {
      const impact = normalizeSeverity(v.impact);
      const meta = resolveWcagEaaMetadata(v.id, v.tags || [], v.description || v.help);
      const nodes = (v.nodes || []).map((n, idx) => {
        const selector = (n.target || []).map((t) => Array.isArray(t) ? t.map(String).join(" >>> ") : String(t)).join(" ").trim() || "(root)";
        return {
          id: `${v.id}::${idx}`,
          targetSelector: selector,
          html: (n.html || "").slice(0, 420),
          failureSummary: (n.failureSummary || "").trim(),
          rect: n.rect ?? null,
          screenshotDataUrl: null,
          contrastData: n.contrastData ?? null,
          suggestedFix: generateFixSnippet(
            v.id,
            n.html || "",
            n.failureSummary || "",
            n.contrastData ?? null
          )
        };
      });
      return {
        ruleId: v.id,
        impact,
        help: v.help,
        description: v.description,
        helpUrl: v.helpUrl,
        tags: v.tags || [],
        wcagCriterion: meta.wcagCriterion,
        wcagTitle: meta.wcagTitle,
        wcagLevel: meta.wcagLevel,
        eaaClause: meta.eaaClause,
        bfsgRef: meta.bfsgRef,
        rgaaRef: meta.rgaaRef,
        pourPrinciple: meta.pourPrinciple,
        adaLitigationRisk: meta.adaLitigationRisk,
        plainEnglishImpact: meta.plainEnglishImpact,
        clientRecommendation: meta.clientRecommendation,
        wpHint: meta.wpHint,
        nodes
      };
    }).sort((a, b) => {
      const sevDiff = SEVERITY_ORDER[a.impact] - SEVERITY_ORDER[b.impact];
      if (sevDiff !== 0) return sevDiff;
      return b.nodes.length - a.nodes.length;
    });
    const scored = computeAccessibilityScore(violations, raw.passesCount || 0);
    return {
      id: makePageId(raw.url, raw.postId),
      postId: raw.postId,
      postType: raw.postType,
      url: raw.url,
      title: raw.title || raw.url,
      auditedAtUtc: raw.auditedAtUtc || (/* @__PURE__ */ new Date()).toISOString(),
      profile,
      engineVersion: raw.engineVersion || "axe-core",
      scanMode: raw.scanMode || (source === "sample" ? "sample" : "rendered_preview"),
      score: scored.score,
      grade: scored.grade,
      riskLabel: scored.riskLabel,
      estimatedEffortLabel: scored.estimatedEffortLabel,
      passesCount: raw.passesCount || 0,
      incompleteCount: raw.incompleteCount || 0,
      inapplicableCount: raw.inapplicableCount || 0,
      violations,
      countsBySeverity: scored.countsBySeverity,
      countsByPour: scored.countsByPour,
      highLitigationNodeCount: scored.highLitigationNodeCount,
      source
    };
  }
  function toWpSavedScanSummary(page) {
    return {
      post_id: page.postId || 0,
      post_type: page.postType || "page",
      post_title: page.title.slice(0, 200),
      url: page.url.slice(0, 500),
      score: page.score,
      grade: page.grade,
      profile: page.profile,
      scan_mode: page.scanMode || "rendered_preview",
      engine_version: page.engineVersion.slice(0, 64),
      audited_at: page.auditedAtUtc,
      passes_count: page.passesCount,
      counts: {
        critical: page.countsBySeverity.critical,
        serious: page.countsBySeverity.serious,
        moderate: page.countsBySeverity.moderate,
        minor: page.countsBySeverity.minor,
        total_issues: page.countsBySeverity.totalIssues,
        total_nodes: page.countsBySeverity.totalNodes
      },
      pour: { ...page.countsByPour },
      top_rules: page.violations.slice(0, 25).map((v) => ({
        rule_id: v.ruleId,
        impact: v.impact,
        help: v.help.slice(0, 200),
        wcag: `${v.wcagCriterion} (${v.wcagLevel})`,
        eaa: v.eaaClause,
        bfsg: v.bfsgRef,
        rgaa: v.rgaaRef,
        node_count: v.nodes.length,
        sample_selector: (v.nodes[0]?.targetSelector || "").slice(0, 220),
        sample_html: (v.nodes[0]?.html || "").slice(0, 320),
        suggested_fix: (v.nodes[0]?.suggestedFix || "").slice(0, 400)
      }))
    };
  }

  // src/shared/exporters.ts
  var UTF8_BOM = "\uFEFF";
  function sanitizeCsvCell(raw) {
    const str = raw === null || raw === void 0 ? "" : String(raw);
    const safe = /^[\s\t\r\n]*[=+\-@]|^[\t\r\n]/.test(str) ? `'${str}` : str;
    if (/[",\r\n]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  }
  function toCsvLines(headers, rows) {
    const lines = [
      headers.map(sanitizeCsvCell).join(","),
      ...rows.map((r) => r.map(sanitizeCsvCell).join(","))
    ];
    return UTF8_BOM + lines.join("\r\n") + "\r\n";
  }
  function exportRemediationCsv(pages) {
    const headers = [
      "Post ID",
      "Post Type",
      "Page URL",
      "Page Score",
      "Severity",
      "Rule ID",
      "Issue Title",
      "WCAG 2.2 Criterion",
      "WCAG Level",
      "EU EAA / EN 301 549 Clause",
      "German BFSG / French RGAA",
      "POUR Principle",
      "Plain-English Impact",
      "WordPress / WooCommerce Tip",
      "CSS Selector",
      "Failing HTML",
      "Recommended Code Fix",
      "W3C / Deque Reference"
    ];
    const rows = [];
    for (const page of pages) {
      for (const v of page.violations) {
        for (const n of v.nodes) {
          rows.push([
            page.postId ?? "",
            page.postType ?? "page",
            page.url,
            page.score,
            v.impact.toUpperCase(),
            v.ruleId,
            v.help,
            `${v.wcagCriterion} ${v.wcagTitle}`,
            v.wcagLevel,
            v.eaaClause,
            `${v.bfsgRef} | ${v.rgaaRef}`,
            v.pourPrinciple,
            v.plainEnglishImpact,
            v.wpHint,
            n.targetSelector,
            n.html,
            n.suggestedFix,
            v.helpUrl
          ]);
        }
      }
    }
    return toCsvLines(headers, rows);
  }

  // src/core/dom-utils.ts
  function clearEl(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === void 0 || v === false) continue;
        if (v === true) {
          node.setAttribute(k, "");
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (children) {
      for (const child of children) {
        if (child === null || child === void 0) continue;
        if (typeof child === "string" || typeof child === "number") {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1500);
  }
  function downloadTextFile(content, filename, mime = "text/csv;charset=utf-8") {
    downloadBlob(new Blob([content], { type: mime }), filename);
  }
  function formatLocalDateTime(iso) {
    if (!iso) return "Never";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      const docLang = typeof document !== "undefined" && document.documentElement?.lang ? document.documentElement.lang : "en-US";
      return d.toLocaleString(docLang, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return iso;
    }
  }

  // src/core/scanner-engine.ts
  function extractContrastData(node) {
    const checks = [...node.any || [], ...node.all || []];
    for (const chk of checks) {
      const d = chk?.data;
      if (d && (typeof d.fgColor === "string" || typeof d.bgColor === "string")) {
        return {
          fgColor: typeof d.fgColor === "string" ? d.fgColor : void 0,
          bgColor: typeof d.bgColor === "string" ? d.bgColor : void 0,
          contrastRatio: typeof d.contrastRatio === "number" ? d.contrastRatio : void 0,
          expectedContrastRatio: typeof d.expectedContrastRatio === "string" ? d.expectedContrastRatio : void 0,
          fontSize: typeof d.fontSize === "string" ? d.fontSize : void 0,
          fontWeight: typeof d.fontWeight === "string" ? d.fontWeight : void 0
        };
      }
    }
    return null;
  }
  function loadAxeIntoIframe(iframeWin, axeUrl) {
    return new Promise((resolve, reject) => {
      if (iframeWin.axe && typeof iframeWin.axe.run === "function") {
        resolve();
        return;
      }
      const doc = iframeWin.document;
      const script = doc.createElement("script");
      script.src = axeUrl;
      script.async = false;
      script.onload = () => {
        if (iframeWin.axe && typeof iframeWin.axe.run === "function") {
          resolve();
        } else {
          reject(new Error("Local axe-core script loaded without exposing axe.run."));
        }
      };
      script.onerror = () => reject(new Error("Could not load local bundled axe-core script."));
      (doc.head || doc.documentElement).appendChild(script);
    });
  }
  async function runAxeInsideIframeWindow(params) {
    const { iframeWin, axeUrl, profile, url, title, postId, postType, scanMode } = params;
    await loadAxeIntoIframe(iframeWin, axeUrl);
    const axe = iframeWin.axe;
    const tags = getAxeTagsForProfile(profile);
    const axeRes = await axe.run(
      { exclude: [["#wpadminbar"], ["#auditseal-overlay-root"]] },
      {
        runOnly: { type: "tag", values: tags },
        resultTypes: ["violations", "passes", "incomplete", "inapplicable"]
      }
    );
    const doc = iframeWin.document;
    const raw = {
      postId,
      postType,
      url,
      title: title || doc.title || url,
      auditedAtUtc: (/* @__PURE__ */ new Date()).toISOString(),
      engineVersion: `axe-core ${axe.version || "4.14.1"}`,
      scanMode,
      passesCount: axeRes.passes?.length || 0,
      incompleteCount: axeRes.incomplete?.length || 0,
      inapplicableCount: axeRes.inapplicable?.length || 0,
      violations: (axeRes.violations || []).map((v) => ({
        id: v.id,
        impact: v.impact || "minor",
        help: v.help,
        description: v.description,
        helpUrl: v.helpUrl,
        tags: v.tags || [],
        nodes: (v.nodes || []).map((n) => {
          let rect = null;
          try {
            const firstTarget = Array.isArray(n.target?.[0]) ? n.target?.[0]?.[0] : n.target?.[0];
            if (typeof firstTarget === "string" && firstTarget) {
              const matched = doc.querySelector(firstTarget);
              if (matched) {
                const r = matched.getBoundingClientRect();
                if (r.width > 0 && r.height > 0) {
                  rect = {
                    x: Math.round(r.left),
                    y: Math.round(r.top),
                    width: Math.round(r.width),
                    height: Math.round(r.height)
                  };
                }
              }
            }
          } catch {
            rect = null;
          }
          return {
            target: n.target || [],
            html: n.html || "",
            failureSummary: n.failureSummary || "",
            rect,
            contrastData: extractContrastData(n)
          };
        })
      }))
    };
    return normalizeRawAxeResult(raw, profile, "live");
  }
  function createHiddenAuditIframe() {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    iframe.style.position = "fixed";
    iframe.style.left = "-12000px";
    iframe.style.top = "0";
    iframe.style.width = "1280px";
    iframe.style.height = "900px";
    iframe.style.border = "0";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
    document.body.appendChild(iframe);
    return iframe;
  }
  async function scanWordPressUrlLocally(params) {
    const { url, axeUrl, profile, title, postId, postType, timeoutMs = 2e4 } = params;
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin !== window.location.origin || parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("AuditSeal only scans same-origin WordPress HTTP(S) pages locally.");
    }
    const iframe = createHiddenAuditIframe();
    try {
      await new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => {
          reject(new Error(`Timed out loading preview page after ${Math.round(timeoutMs / 1e3)}s.`));
        }, timeoutMs);
        iframe.onload = () => {
          window.clearTimeout(timer);
          resolve();
        };
        iframe.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error("Could not load WordPress page preview inside local scanner frame."));
        };
        iframe.src = parsed.toString();
      });
      const iframeWin = iframe.contentWindow;
      if (!iframeWin) {
        throw new Error("Scanner frame window is unavailable.");
      }
      try {
        void iframeWin.document.documentElement;
      } catch {
        throw new Error("Preview frame blocked by X-Frame-Options or cross-origin policy.");
      }
      await new Promise((r) => window.setTimeout(r, 120));
      return await runAxeInsideIframeWindow({
        iframeWin,
        axeUrl,
        profile,
        url: parsed.toString(),
        title: title || iframeWin.document.title || parsed.pathname,
        postId,
        postType,
        scanMode: "rendered_preview"
      });
    } finally {
      iframe.remove();
    }
  }

  // src/core/dashboard-app.ts
  function summaryToMinimalPageResult(s) {
    return {
      id: `wp-post-${s.post_id}`,
      postId: s.post_id,
      postType: s.post_type,
      url: s.url,
      title: s.post_title,
      auditedAtUtc: s.audited_at,
      profile: s.profile,
      engineVersion: s.engine_version,
      score: s.score,
      grade: s.grade,
      riskLabel: s.score >= 90 ? "Low Automated Risk" : "Remediation Needed",
      estimatedEffortLabel: "",
      passesCount: s.passes_count,
      incompleteCount: 0,
      inapplicableCount: 0,
      violations: (s.top_rules || []).map((r) => ({
        ruleId: r.rule_id,
        impact: r.impact,
        help: r.help,
        description: r.help,
        helpUrl: `https://dequeuniversity.com/rules/axe/4.14/${r.rule_id}`,
        tags: [],
        wcagCriterion: r.wcag.split(" ")[0] || "1.1.1",
        wcagTitle: r.help,
        wcagLevel: r.wcag.includes("(AA)") ? "AA" : r.wcag.includes("(A)") ? "A" : "Best Practice",
        eaaClause: r.eaa,
        bfsgRef: r.bfsg,
        rgaaRef: r.rgaa,
        pourPrinciple: "Perceivable",
        adaLitigationRisk: r.impact === "critical" || r.impact === "serious" ? "high" : "standard",
        plainEnglishImpact: r.help,
        clientRecommendation: r.suggested_fix || "Remediate element markup.",
        wpHint: "Inspect this post or template in WordPress.",
        nodes: [
          {
            id: `${r.rule_id}::0`,
            targetSelector: r.sample_selector || "(root)",
            html: r.sample_html || "",
            failureSummary: r.help,
            rect: null,
            screenshotDataUrl: null,
            contrastData: null,
            suggestedFix: r.suggested_fix || ""
          }
        ]
      })),
      countsBySeverity: {
        critical: s.counts.critical,
        serious: s.counts.serious,
        moderate: s.counts.moderate,
        minor: s.counts.minor,
        totalIssues: s.counts.total_issues,
        totalNodes: s.counts.total_nodes
      },
      countsByPour: s.pour || { Perceivable: 0, Operable: 0, Understandable: 0, Robust: 0 },
      highLitigationNodeCount: s.counts.critical + s.counts.serious,
      source: "live"
    };
  }
  function bootstrapDashboard() {
    const cfg = window.AuditSealDashboardConfig;
    const mount = document.getElementById("auditseal-dashboard-app");
    if (!cfg || !mount) return;
    let scans = Array.isArray(cfg.scans) ? [...cfg.scans] : [];
    const liveDetailsByPostId = /* @__PURE__ */ new Map();
    let selectedProfile = cfg.defaultProfile || "wcag22aa_eaa";
    let selectedPostId = cfg.targets[0]?.post_id || 0;
    let statusMsg = "Select any page, post, or WooCommerce product to run a 100% local WCAG 2.2 AA & EU EAA check.";
    let isScanning = false;
    const persistScan = async (result) => {
      const payload = toWpSavedScanSummary(result);
      const res = await fetch(`${cfg.restBase.replace(/\/$/, "")}/scans`, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-WP-Nonce": cfg.restNonce
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`REST save failed (HTTP ${res.status})`);
      const data = await res.json();
      return data.scan || payload;
    };
    const runSingleTargetScan = async (target) => {
      isScanning = true;
      statusMsg = `Scanning "${target.title}" locally in hidden browser frame...`;
      render();
      try {
        const result = await scanWordPressUrlLocally({
          url: target.url,
          axeUrl: cfg.axeUrl,
          profile: selectedProfile,
          title: target.title,
          postId: target.post_id,
          postType: target.post_type
        });
        liveDetailsByPostId.set(target.post_id, result);
        const saved = await persistScan(result);
        scans = [saved, ...scans.filter((s) => s.post_id !== saved.post_id)];
        statusMsg = `Completed local scan of "${target.title}" \u2014 Score ${result.score}/100 (Grade ${result.grade}), ${result.countsBySeverity.totalIssues} rule(s).`;
      } catch (err) {
        statusMsg = err instanceof Error ? `Scan error: ${err.message}` : "Scan failed.";
      } finally {
        isScanning = false;
        render();
      }
    };
    const render = () => {
      clearEl(mount);
      const avgScore = scans.length > 0 ? Math.round(scans.reduce((acc, s) => acc + s.score, 0) / scans.length) : null;
      const totalCrit = scans.reduce((acc, s) => acc + s.counts.critical, 0);
      const totalSer = scans.reduce((acc, s) => acc + s.counts.serious, 0);
      const totalNodes = scans.reduce((acc, s) => acc + s.counts.total_nodes, 0);
      const kpiGrid = el("div", { class: "aswp-kpi-grid" }, [
        el("div", { class: "aswp-kpi-card" }, [
          el("span", { class: "aswp-kpi-label" }, ["Average Site Score"]),
          el("strong", { class: "aswp-kpi-value", "data-aswp-kpi": "avg-score" }, [
            avgScore === null ? "\u2014" : `${avgScore} / 100`
          ]),
          el("span", { class: "aswp-kpi-sub" }, [`${scans.length} page(s) scanned locally`])
        ]),
        el("div", { class: "aswp-kpi-card" }, [
          el("span", { class: "aswp-kpi-label" }, ["Critical Rules"]),
          el("strong", { class: "aswp-kpi-value aswp-val-crit" }, [String(totalCrit)]),
          el("span", { class: "aswp-kpi-sub" }, ["Highest EAA / BFSG priority"])
        ]),
        el("div", { class: "aswp-kpi-card" }, [
          el("span", { class: "aswp-kpi-label" }, ["Serious Rules"]),
          el("strong", { class: "aswp-kpi-value aswp-val-ser" }, [String(totalSer)]),
          el("span", { class: "aswp-kpi-sub" }, [`${totalNodes} total affected elements`])
        ]),
        el("div", { class: "aswp-kpi-card" }, [
          el("span", { class: "aswp-kpi-label" }, ["Frontend Visitor Footprint"]),
          el("strong", { class: "aswp-kpi-value aswp-val-ok" }, ["0 KB"]),
          el("span", { class: "aswp-kpi-sub" }, ["Zero overlay JS \xB7 Zero cloud calls"])
        ])
      ]);
      mount.appendChild(kpiGrid);
      const targetSelect = el(
        "select",
        { id: "aswp-dash-target", class: "aswp-select", "aria-label": "WordPress content to scan" },
        cfg.targets.map(
          (t) => el("option", { value: String(t.post_id) }, [`[${t.post_type}] ${t.title}`])
        )
      );
      targetSelect.value = String(selectedPostId);
      targetSelect.addEventListener("change", () => {
        selectedPostId = Number(targetSelect.value);
      });
      const profileSelect = el(
        "select",
        { id: "aswp-dash-profile", class: "aswp-select", "aria-label": "Compliance standard" },
        [
          el("option", { value: "wcag22aa_eaa" }, ["WCAG 2.2 AA + EU EAA / BFSG"]),
          el("option", { value: "wcag22aa_strict" }, ["WCAG 2.2 AA Strict"]),
          el("option", { value: "wcag21aa_ada" }, ["WCAG 2.1 AA (ADA Baseline)"])
        ]
      );
      profileSelect.value = selectedProfile;
      profileSelect.addEventListener("change", () => {
        selectedProfile = profileSelect.value;
      });
      const scanBtn = el(
        "button",
        {
          type: "button",
          class: "button button-primary aswp-btn-primary",
          id: "aswp-dash-scan-btn",
          disabled: isScanning || cfg.targets.length === 0 ? "disabled" : null
        },
        [isScanning ? "Scanning..." : "Scan Selected Page Locally"]
      );
      scanBtn.addEventListener("click", () => {
        const target = cfg.targets.find((t) => t.post_id === selectedPostId);
        if (target) void runSingleTargetScan(target);
      });
      const csvBtn = el(
        "button",
        {
          type: "button",
          class: "button aswp-btn-secondary",
          id: "aswp-dash-csv-btn",
          disabled: scans.length === 0 ? "disabled" : null
        },
        ["Export Free Issues CSV"]
      );
      csvBtn.addEventListener("click", () => {
        const pages = scans.map((s) => liveDetailsByPostId.get(s.post_id) || summaryToMinimalPageResult(s));
        const csv = exportRemediationCsv(pages);
        downloadTextFile(csv, "auditseal-wp-remediation-issues.csv");
        statusMsg = `Exported ${scans.length} scanned page(s) to auditseal-wp-remediation-issues.csv.`;
        render();
      });
      mount.appendChild(
        el("section", { class: "aswp-card" }, [
          el("h2", { class: "aswp-card-title" }, ["Quick Local Accessibility Scan"]),
          el("div", { class: "aswp-toolbar" }, [
            el("div", { class: "aswp-toolbar-field" }, [
              el("label", { for: "aswp-dash-target", class: "aswp-label" }, ["Page / Post / Product"]),
              targetSelect
            ]),
            el("div", { class: "aswp-toolbar-field" }, [
              el("label", { for: "aswp-dash-profile", class: "aswp-label" }, ["Compliance Standard"]),
              profileSelect
            ]),
            el("div", { class: "aswp-toolbar-btns" }, [scanBtn, csvBtn])
          ]),
          el("p", { class: "aswp-status", role: "status", "aria-live": "polite" }, [statusMsg])
        ])
      );
      const tableBody = el("tbody");
      if (scans.length === 0) {
        tableBody.appendChild(
          el("tr", {}, [
            el("td", { colspan: "7", class: "aswp-table-empty" }, [
              "No WordPress pages or WooCommerce products scanned yet. Select an item above and click Scan Selected Page Locally."
            ])
          ])
        );
      } else {
        for (const s of scans) {
          const matchedTarget = cfg.targets.find((t) => t.post_id === s.post_id);
          const rescanBtn = el(
            "button",
            {
              type: "button",
              class: "button button-small",
              disabled: isScanning ? "disabled" : null
            },
            ["Re-scan"]
          );
          rescanBtn.addEventListener("click", () => {
            void runSingleTargetScan(
              matchedTarget || {
                post_id: s.post_id,
                post_type: s.post_type,
                title: s.post_title,
                url: s.url,
                edit_url: ""
              }
            );
          });
          tableBody.appendChild(
            el("tr", { "data-post-id": String(s.post_id) }, [
              el("td", {}, [
                el("strong", {}, [s.post_title || `#${s.post_id}`]),
                el("div", { class: "aswp-row-url" }, [s.url])
              ]),
              el("td", {}, [el("span", { class: "aswp-type-tag" }, [s.post_type])]),
              el("td", {}, [
                el(
                  "span",
                  {
                    class: `aswp-score-badge ${s.score >= 90 ? "pass" : s.score >= 75 ? "good" : s.score >= 55 ? "warn" : "fail"}`
                  },
                  [`${s.score}/100 (${s.grade})`]
                )
              ]),
              el("td", {}, [String(s.counts.critical)]),
              el("td", {}, [String(s.counts.serious)]),
              el("td", {}, [formatLocalDateTime(s.audited_at)]),
              el("td", { class: "aswp-row-actions" }, [
                rescanBtn,
                matchedTarget?.edit_url ? el("a", { href: matchedTarget.edit_url, class: "button button-small" }, ["Edit"]) : null
              ])
            ])
          );
        }
      }
      mount.appendChild(
        el("section", { class: "aswp-card" }, [
          el("h2", { class: "aswp-card-title" }, ["Scanned WordPress Pages & WooCommerce Products"]),
          el("div", { class: "aswp-table-wrap" }, [
            el("table", { class: "widefat striped aswp-table" }, [
              el("thead", {}, [
                el("tr", {}, [
                  el("th", { scope: "col" }, ["Content"]),
                  el("th", { scope: "col" }, ["Type"]),
                  el("th", { scope: "col" }, ["Score"]),
                  el("th", { scope: "col" }, ["Critical"]),
                  el("th", { scope: "col" }, ["Serious"]),
                  el("th", { scope: "col" }, ["Last Scanned"]),
                  el("th", { scope: "col" }, ["Actions"])
                ])
              ]),
              tableBody
            ])
          ])
        ])
      );
    };
    render();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapDashboard);
  } else {
    bootstrapDashboard();
  }
})();
