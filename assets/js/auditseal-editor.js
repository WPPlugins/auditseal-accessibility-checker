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
  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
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
  var TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
  var FORBIDDEN_DRAFT_TAGS = /* @__PURE__ */ new Set([
    "script",
    "noscript",
    "object",
    "embed",
    "applet",
    "base",
    "meta",
    "link",
    "template",
    "foreignobject",
    "math"
  ]);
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
  function isDangerousUrl(raw) {
    const cleaned = (raw || "").replace(/[\u0000-\u0020]+/g, "").toLowerCase();
    return cleaned.startsWith("javascript:") || cleaned.startsWith("vbscript:") || cleaned.startsWith("data:text/html") || cleaned.startsWith("data:application/xhtml");
  }
  function isExternalUrl(raw) {
    const cleaned = (raw || "").trim();
    return /^(?:https?:)?\/\//i.test(cleaned);
  }
  function stripCssExternalUrls(css) {
    return (css || "").replace(/@import\b[^;]*;?/gi, "").replace(/url\s*\(\s*[^)]*\)/gi, "none").replace(/expression\s*\([^)]*\)/gi, "none");
  }
  function sanitizeNodeTree(root) {
    const children = Array.from(root.children);
    for (const child of children) {
      const tag = child.tagName.toLowerCase();
      if (FORBIDDEN_DRAFT_TAGS.has(tag)) {
        child.remove();
        continue;
      }
      if (tag === "style") {
        child.textContent = stripCssExternalUrls(child.textContent || "");
      }
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        const val = attr.value || "";
        if (name.startsWith("on") || name === "srcdoc" || name === "srcset" || name === "ping" || name === "formaction" || name === "xlink:href" || name === "href" && (tag === "use" || tag === "image" || tag === "feimage")) {
          child.removeAttribute(attr.name);
          continue;
        }
        if (name === "style") {
          child.setAttribute("style", stripCssExternalUrls(val));
          continue;
        }
        if (isDangerousUrl(val)) {
          child.removeAttribute(attr.name);
          continue;
        }
        if (name === "src" || name === "poster" || name === "data") {
          if (tag === "iframe" || tag === "frame") {
            child.setAttribute(attr.name, "about:blank");
            continue;
          }
          if (tag === "img" || tag === "input") {
            if (!/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(val.trim())) {
              child.setAttribute(attr.name, TRANSPARENT_PIXEL);
            }
            continue;
          }
          if (isExternalUrl(val)) {
            child.removeAttribute(attr.name);
            continue;
          }
        }
      }
      if (tag !== "style") {
        sanitizeNodeTree(child);
      }
    }
  }
  function sanitizeDraftHtmlForLocalScan(rawHtml) {
    const source = rawHtml || "";
    if (typeof DOMParser !== "undefined") {
      try {
        const parsed = new DOMParser().parseFromString(source, "text/html");
        if (parsed.body) {
          sanitizeNodeTree(parsed.body);
          return parsed.body.innerHTML;
        }
      } catch {
      }
    }
    let cur = source;
    for (let pass = 0; pass < 6; pass += 1) {
      const prev = cur;
      cur = cur.replace(/<(script|noscript|object|embed|applet|base|meta|link|template|foreignobject|math)\b[\s\S]*?<\/\1\s*>/gi, "").replace(/<\/?(?:script|noscript|object|embed|applet|base|meta|link|template|foreignobject|math)\b[^>]*>/gi, "").replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_m, css) => `<style>${stripCssExternalUrls(css)}</style>`).replace(/([\s/])(?:on[a-z0-9_-]+|srcdoc|srcset|ping|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "$1").replace(/([\s/])(?:href|src|action|data|poster)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*'|(?:javascript|vbscript|data:text\/html)[^\s>]*)/gi, "$1").replace(/(<img\b[^>]*?[\s/])src\s*=\s*(?:"(?:https?:)?\/\/[^"]*"|'(?:https?:)?\/\/[^']*'|(?:https?:)?\/\/[^\s>]+)/gi, `$1src="${TRANSPARENT_PIXEL}"`).replace(/(<(?:iframe|frame)\b[^>]*?[\s/])src\s*=\s*(?:"(?:https?:)?\/\/[^"]*"|'(?:https?:)?\/\/[^']*'|(?:https?:)?\/\/[^\s>]+)/gi, '$1src="about:blank"').replace(/(<(?:video|audio|source)\b[^>]*?[\s/])(?:src|poster)\s*=\s*(?:"(?:https?:)?\/\/[^"]*"|'(?:https?:)?\/\/[^']*'|(?:https?:)?\/\/[^\s>]+)/gi, "$1").replace(/([\s/])style\s*=\s*"([^"]*)"/gi, (_m, sp, css) => `${sp}style="${stripCssExternalUrls(css)}"`).replace(/([\s/])style\s*=\s*'([^']*)'/gi, (_m, sp, css) => `${sp}style='${stripCssExternalUrls(css)}'`);
      if (cur === prev) break;
    }
    return cur;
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
  async function scanWordPressDraftHtmlLocally(params) {
    const { html, title, url, axeUrl, profile, lang = "en", postId, postType } = params;
    const safeHtml = sanitizeDraftHtmlForLocalScan(html);
    const safeLang = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(lang) ? lang : "en";
    const escapedTitle = (title || "Draft Content").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const resolvedAxe = new URL(axeUrl, window.location.origin);
    if (resolvedAxe.origin !== window.location.origin || resolvedAxe.protocol !== "http:" && resolvedAxe.protocol !== "https:") {
      throw new Error("AuditSeal axe-core bundle must be served from the local WordPress origin.");
    }
    const safeAxeScriptSrc = `${resolvedAxe.origin}${resolvedAxe.pathname}`;
    const docHtml = [
      "<!doctype html>",
      `<html lang="${safeLang}">`,
      "<head>",
      '<meta charset="utf-8" />',
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${safeAxeScriptSrc}; style-src 'unsafe-inline'; img-src data:; frame-src 'none';" />`,
      '<meta name="viewport" content="width=device-width, initial-scale=1" />',
      `<title>${escapedTitle}</title>`,
      "<style>body{margin:0;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.6;color:#0f172a;background:#ffffff;}main{max-width:860px;margin:0 auto;}img{max-width:100%;height:auto;}</style>",
      "</head>",
      "<body>",
      `<main id="main-content"><h1>${escapedTitle}</h1><article class="entry-content">${safeHtml}</article></main>`,
      "</body>",
      "</html>"
    ].join("");
    const iframe = createHiddenAuditIframe();
    try {
      await new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error("Draft scanner frame timed out.")), 1e4);
        iframe.onload = () => {
          window.clearTimeout(timer);
          resolve();
        };
        iframe.srcdoc = docHtml;
      });
      const iframeWin = iframe.contentWindow;
      if (!iframeWin) {
        throw new Error("Draft scanner frame window is unavailable.");
      }
      await new Promise((r) => window.setTimeout(r, 60));
      return await runAxeInsideIframeWindow({
        iframeWin,
        axeUrl,
        profile,
        url,
        title: title || "Draft Content",
        postId,
        postType,
        scanMode: "draft_html"
      });
    } finally {
      iframe.remove();
    }
  }

  // src/core/editor-app.ts
  function getLiveEditorDraftData(cfg) {
    let html = "";
    let title = cfg.postTitle || "Untitled";
    let url = cfg.previewUrl || cfg.permalink || window.location.href;
    try {
      const editorStore = window.wp?.data?.select?.("core/editor");
      if (editorStore) {
        const editedContent = typeof editorStore.getEditedPostContent === "function" ? String(editorStore.getEditedPostContent() || "") : "";
        const editedTitle = typeof editorStore.getEditedPostAttribute === "function" ? String(editorStore.getEditedPostAttribute("title") || "") : "";
        const previewLink = typeof editorStore.getEditedPostPreviewLink === "function" ? String(editorStore.getEditedPostPreviewLink() || "") : "";
        const permalink = typeof editorStore.getPermalink === "function" ? String(editorStore.getPermalink() || "") : "";
        if (editedContent) html = editedContent;
        if (editedTitle) title = editedTitle;
        if (previewLink) url = previewLink;
        else if (permalink) url = permalink;
      }
    } catch {
    }
    if (!html) {
      const tiny = window.tinymce?.get?.("content");
      if (tiny && typeof tiny.getContent === "function") {
        html = tiny.getContent() || "";
      } else {
        const textarea = document.getElementById("content");
        if (textarea) html = textarea.value || "";
      }
    }
    const titleInput = document.getElementById("title");
    if (titleInput && titleInput.value.trim()) {
      title = titleInput.value.trim();
    }
    return { html, title, url };
  }
  async function persistScanToWordPress(cfg, result) {
    if (!cfg.postId || cfg.postId <= 0) return null;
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
    if (!res.ok) {
      throw new Error(`Could not save scan summary (HTTP ${res.status}).`);
    }
    const data = await res.json();
    return data.scan || payload;
  }
  function scoreToneClass(score) {
    if (score >= 90) return "aswp-tone-pass";
    if (score >= 70) return "aswp-tone-warn";
    return "aswp-tone-fail";
  }
  function renderScannerPanel(container, cfg) {
    let activeProfile = cfg.defaultProfile || "wcag22aa_eaa";
    let lastResult = null;
    let savedSummary = cfg.lastScan || null;
    let statusText = "Ready. Scans run 100% locally in your browser with zero frontend overlay.";
    let isScanning = false;
    const root = el("div", { class: "aswp-panel", "data-auditseal-panel": "editor" });
    clearEl(container);
    container.appendChild(root);
    const rerender = () => {
      clearEl(root);
      root.appendChild(
        el("div", { class: "aswp-panel-head" }, [
          el("div", { class: "aswp-panel-brand" }, [
            el("strong", {}, ["AuditSeal"]),
            el("span", { class: "aswp-badge-local" }, ["0 Overlay"])
          ]),
          el("a", { href: cfg.dashboardUrl, class: "aswp-link-quiet" }, ["Dashboard"])
        ])
      );
      const profileSelect = el(
        "select",
        {
          id: "aswp-profile-select",
          class: "aswp-select",
          "aria-label": "Compliance profile"
        },
        [
          el("option", { value: "wcag22aa_eaa" }, ["WCAG 2.2 AA & EU EAA / BFSG"]),
          el("option", { value: "wcag22aa_strict" }, ["WCAG 2.2 Level A & AA (Strict)"]),
          el("option", { value: "wcag21aa_ada" }, ["WCAG 2.1 AA (ADA Baseline)"])
        ]
      );
      profileSelect.value = activeProfile;
      profileSelect.addEventListener("change", () => {
        activeProfile = profileSelect.value;
      });
      root.appendChild(
        el("div", { class: "aswp-field" }, [
          el("label", { for: "aswp-profile-select", class: "aswp-label" }, ["Standard Profile"]),
          profileSelect
        ])
      );
      const scanPreviewBtn = el(
        "button",
        {
          type: "button",
          class: "button button-primary aswp-btn-primary",
          "data-aswp-action": "scan-preview",
          disabled: isScanning ? "disabled" : null
        },
        [isScanning ? "Scanning locally..." : "Scan Rendered Preview"]
      );
      const scanDraftBtn = el(
        "button",
        {
          type: "button",
          class: "button aswp-btn-secondary",
          "data-aswp-action": "scan-draft",
          disabled: isScanning ? "disabled" : null
        },
        ["Scan Draft Content"]
      );
      scanPreviewBtn.addEventListener("click", async () => {
        isScanning = true;
        statusText = "Loading rendered preview in isolated local frame and running axe-core...";
        rerender();
        try {
          const draft = getLiveEditorDraftData(cfg);
          const targetUrl = cfg.permalink || cfg.previewUrl || draft.url;
          const result = await scanWordPressUrlLocally({
            url: targetUrl,
            axeUrl: cfg.axeUrl,
            profile: activeProfile,
            title: draft.title,
            postId: cfg.postId,
            postType: cfg.postType
          });
          lastResult = result;
          savedSummary = await persistScanToWordPress(cfg, result);
          statusText = `Local preview scan complete (${result.engineVersion}): ${result.countsBySeverity.totalIssues} rule(s), ${result.countsBySeverity.totalNodes} element(s).`;
          window.dispatchEvent(new CustomEvent("auditseal:scan-updated", { detail: { summary: savedSummary } }));
        } catch (err) {
          statusText = err instanceof Error ? `Preview scan note: ${err.message} Try "Scan Draft Content" for unsaved drafts.` : "Could not scan rendered preview.";
        } finally {
          isScanning = false;
          rerender();
        }
      });
      scanDraftBtn.addEventListener("click", async () => {
        isScanning = true;
        statusText = "Running local axe-core check on editor draft content...";
        rerender();
        try {
          const draft = getLiveEditorDraftData(cfg);
          const result = await scanWordPressDraftHtmlLocally({
            html: draft.html || "<p>Empty draft</p>",
            title: draft.title,
            url: cfg.permalink || draft.url,
            axeUrl: cfg.axeUrl,
            profile: activeProfile,
            lang: cfg.siteLang,
            postId: cfg.postId,
            postType: cfg.postType
          });
          lastResult = result;
          savedSummary = await persistScanToWordPress(cfg, result);
          statusText = `Local draft scan complete (${result.engineVersion}): ${result.countsBySeverity.totalIssues} rule(s), ${result.countsBySeverity.totalNodes} element(s).`;
          window.dispatchEvent(new CustomEvent("auditseal:scan-updated", { detail: { summary: savedSummary } }));
        } catch (err) {
          statusText = err instanceof Error ? err.message : "Draft scan failed.";
        } finally {
          isScanning = false;
          rerender();
        }
      });
      root.appendChild(el("div", { class: "aswp-actions" }, [scanPreviewBtn, scanDraftBtn]));
      root.appendChild(el("p", { class: "aswp-status", role: "status", "aria-live": "polite" }, [statusText]));
      const displayScore = lastResult ? lastResult.score : savedSummary?.score ?? null;
      const displayGrade = lastResult ? lastResult.grade : savedSummary?.grade ?? null;
      const counts = lastResult ? lastResult.countsBySeverity : savedSummary ? {
        critical: savedSummary.counts.critical,
        serious: savedSummary.counts.serious,
        moderate: savedSummary.counts.moderate,
        minor: savedSummary.counts.minor,
        totalIssues: savedSummary.counts.total_issues,
        totalNodes: savedSummary.counts.total_nodes
      } : null;
      if (displayScore !== null && displayGrade && counts) {
        root.appendChild(
          el("div", { class: `aswp-score-card ${scoreToneClass(displayScore)}` }, [
            el("div", { class: "aswp-score-main" }, [
              el("span", { class: "aswp-score-num", "data-aswp-score": String(displayScore) }, [`${displayScore}`]),
              el("span", { class: "aswp-score-denom" }, ["/ 100"]),
              el("span", { class: "aswp-grade-pill" }, [`Grade ${displayGrade}`])
            ]),
            el("div", { class: "aswp-sev-row" }, [
              el("span", { class: "aswp-sev aswp-sev-critical" }, [`Crit ${counts.critical}`]),
              el("span", { class: "aswp-sev aswp-sev-serious" }, [`Ser ${counts.serious}`]),
              el("span", { class: "aswp-sev aswp-sev-moderate" }, [`Mod ${counts.moderate}`]),
              el("span", { class: "aswp-sev aswp-sev-minor" }, [`Min ${counts.minor}`])
            ]),
            el("div", { class: "aswp-score-meta" }, [
              `Last checked: ${formatLocalDateTime(lastResult?.auditedAtUtc || savedSummary?.audited_at)}`
            ])
          ])
        );
      }
      if (lastResult) {
        if (lastResult.violations.length === 0) {
          root.appendChild(
            el("div", { class: "aswp-empty-pass" }, [
              el("strong", {}, ["0 Automated Blockers Found"]),
              el("p", {}, [
                "Passed all automated WCAG 2.2 AA & EU EAA checks. Pair with manual keyboard Tab-order and screen-reader testing before final sign-off."
              ])
            ])
          );
        } else {
          const list = el("div", { class: "aswp-findings-list" });
          for (const v of lastResult.violations) {
            const repNode = v.nodes[0];
            const copyBtn = el("button", { type: "button", class: "button button-small aswp-copy-btn" }, [
              "Copy Code Fix"
            ]);
            copyBtn.addEventListener("click", async () => {
              const ok = await copyToClipboard(repNode?.suggestedFix || "");
              copyBtn.textContent = ok ? "Copied Fix" : "Copy Failed";
              window.setTimeout(() => {
                copyBtn.textContent = "Copy Code Fix";
              }, 1600);
            });
            list.appendChild(
              el("article", { class: `aswp-finding aswp-impact-${v.impact}`, "data-rule-id": v.ruleId }, [
                el("div", { class: "aswp-finding-head" }, [
                  el("span", { class: `aswp-pill aswp-pill-${v.impact}` }, [v.impact.toUpperCase()]),
                  el("strong", { class: "aswp-finding-title" }, [v.help]),
                  el("span", { class: "aswp-node-count" }, [`${v.nodes.length} el`])
                ]),
                el("div", { class: "aswp-finding-clauses" }, [
                  `WCAG ${v.wcagCriterion} (${v.wcagLevel}) \xB7 ${v.eaaClause} \xB7 ${v.bfsgRef} \xB7 ${v.rgaaRef}`
                ]),
                el("p", { class: "aswp-finding-impact" }, [v.plainEnglishImpact]),
                el("p", { class: "aswp-finding-wphint" }, [`WordPress tip: ${v.wpHint}`]),
                repNode ? el("div", { class: "aswp-code-block" }, [
                  el("div", { class: "aswp-code-label" }, [`Selector: ${repNode.targetSelector}`]),
                  el("pre", { class: "aswp-pre" }, [repNode.suggestedFix]),
                  copyBtn
                ]) : null
              ])
            );
          }
          root.appendChild(list);
        }
      } else if (savedSummary && savedSummary.top_rules.length > 0) {
        const list = el("div", { class: "aswp-findings-list" });
        for (const r of savedSummary.top_rules) {
          const copyBtn = el("button", { type: "button", class: "button button-small aswp-copy-btn" }, [
            "Copy Code Fix"
          ]);
          copyBtn.addEventListener("click", async () => {
            const ok = await copyToClipboard(r.suggested_fix || "");
            copyBtn.textContent = ok ? "Copied Fix" : "Copy Failed";
            window.setTimeout(() => {
              copyBtn.textContent = "Copy Code Fix";
            }, 1600);
          });
          list.appendChild(
            el("article", { class: `aswp-finding aswp-impact-${r.impact}`, "data-rule-id": r.rule_id }, [
              el("div", { class: "aswp-finding-head" }, [
                el("span", { class: `aswp-pill aswp-pill-${r.impact}` }, [r.impact.toUpperCase()]),
                el("strong", { class: "aswp-finding-title" }, [r.help]),
                el("span", { class: "aswp-node-count" }, [`${r.node_count} el`])
              ]),
              el("div", { class: "aswp-finding-clauses" }, [
                `WCAG ${r.wcag} \xB7 ${r.eaa} \xB7 ${r.bfsg} \xB7 ${r.rgaa}`
              ]),
              r.suggested_fix ? el("div", { class: "aswp-code-block" }, [
                el("pre", { class: "aswp-pre" }, [r.suggested_fix]),
                copyBtn
              ]) : null
            ])
          );
        }
        root.appendChild(list);
      }
    };
    rerender();
  }
  function registerGutenbergSidebar(cfg) {
    const wp = window.wp;
    if (!wp?.plugins?.registerPlugin || !wp?.element?.createElement) return;
    const PluginSidebar = wp.editor?.PluginSidebar || wp.editPost?.PluginSidebar;
    const PluginSidebarMoreMenuItem = wp.editor?.PluginSidebarMoreMenuItem || wp.editPost?.PluginSidebarMoreMenuItem;
    const PluginPrePublishPanel = wp.editor?.PluginPrePublishPanel || wp.editPost?.PluginPrePublishPanel;
    if (!PluginSidebar) return;
    const { createElement, useEffect, useRef, useState } = wp.element;
    const AuditSealSidebarContent = () => {
      const mountRef = useRef(null);
      useEffect(() => {
        if (mountRef.current) {
          renderScannerPanel(mountRef.current, cfg);
        }
      }, []);
      return createElement("div", { ref: mountRef, className: "aswp-gutenberg-mount" });
    };
    const AuditSealPrePublishReminder = () => {
      const [summary, setSummary] = useState(cfg.lastScan || null);
      useEffect(() => {
        const handler = (ev) => {
          const custom = ev;
          if (custom.detail?.summary) setSummary(custom.detail.summary);
        };
        window.addEventListener("auditseal:scan-updated", handler);
        return () => window.removeEventListener("auditseal:scan-updated", handler);
      }, []);
      if (!cfg.prePublishNotice || !PluginPrePublishPanel) return null;
      const blockers = summary ? summary.counts.critical + summary.counts.serious : 0;
      const text = summary ? blockers > 0 ? `AuditSeal detected ${blockers} Critical/Serious WCAG 2.2 AA blocker(s) (Score ${summary.score}/100). Open the AuditSeal sidebar for copy-paste fixes.` : `AuditSeal last local check passed with 0 Critical/Serious blockers (Score ${summary.score}/100).` : "No local WCAG 2.2 AA scan recorded yet. Open the AuditSeal sidebar to run a 1-click local check before publishing.";
      return createElement(
        PluginPrePublishPanel,
        { title: "AuditSeal Accessibility Check", initialOpen: blockers > 0 },
        createElement("p", { style: { margin: 0, fontSize: "13px", lineHeight: "1.5" } }, text)
      );
    };
    wp.plugins.registerPlugin("auditseal-accessibility-checker", {
      icon: "shield",
      render: () => createElement(
        "div",
        null,
        PluginSidebarMoreMenuItem ? createElement(
          PluginSidebarMoreMenuItem,
          { target: "auditseal-sidebar" },
          "AuditSeal WCAG Checker"
        ) : null,
        createElement(
          PluginSidebar,
          {
            name: "auditseal-sidebar",
            title: "AuditSeal WCAG 2.2 & EAA"
          },
          createElement(AuditSealSidebarContent)
        ),
        createElement(AuditSealPrePublishReminder)
      )
    });
  }
  function bootstrapEditor() {
    const cfg = window.AuditSealEditorConfig;
    if (!cfg) return;
    const metabox = document.getElementById("auditseal-metabox-root");
    if (metabox) {
      renderScannerPanel(metabox, cfg);
    }
    registerGutenbergSidebar(cfg);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapEditor);
  } else {
    bootstrapEditor();
  }
})();
