// =============================================================================
// TAILWIND CONFIG — HM-OS Phase 4
// Extends base Tailwind with:
//   • Financial typography utilities (tabular-nums)
//   • Extended slate/emerald/rose semantic palette
//   • Print-safe utilities
//   • Custom animation keyframes
// =============================================================================

import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  // ── DARK MODE ─────────────────────────────────────────────────
  darkMode: "class",

  theme: {
    extend: {
      // ── FONT FAMILY ─────────────────────────────────────────
      fontFamily: {
        sans:  ["var(--font-geist-sans)", "ui-sans-serif", ...fontFamily.sans],
        mono:  ["var(--font-geist-mono)", "ui-monospace",  ...fontFamily.mono],
      },

      // ── SEMANTIC COLOR TOKENS ────────────────────────────────
      // All map to CSS variables — single source of truth in globals.css
      colors: {
        // Surface
        "surface-page":    "var(--surface-page)",
        "surface-card":    "var(--surface-card)",
        "surface-sidebar": "var(--surface-sidebar)",
        "surface-hover":   "var(--surface-hover)",
        "surface-pressed": "var(--surface-pressed)",

        // Border
        "border-subtle":   "var(--border-subtle)",
        "border-default":  "var(--border-default)",
        "border-strong":   "var(--border-strong)",

        // Text
        "text-primary":    "var(--text-primary)",
        "text-secondary":  "var(--text-secondary)",
        "text-muted":      "var(--text-muted)",
        "text-disabled":   "var(--text-disabled)",

        // Brand / Accent (Emerald-based)
        "brand-DEFAULT":   "var(--brand)",
        "brand-hover":     "var(--brand-hover)",
        "brand-subtle":    "var(--brand-subtle)",
        "brand-text":      "var(--brand-text)",

        // Positive (profit, inflow, success)
        "positive":        "var(--positive)",
        "positive-subtle": "var(--positive-subtle)",
        "positive-text":   "var(--positive-text)",

        // Negative (loss, outflow, danger)
        "negative":        "var(--negative)",
        "negative-subtle": "var(--negative-subtle)",
        "negative-text":   "var(--negative-text)",

        // Warning (aging, approaching overdue)
        "warning":         "var(--warning)",
        "warning-subtle":  "var(--warning-subtle)",
        "warning-text":    "var(--warning-text)",

        // Info
        "info":            "var(--info)",
        "info-subtle":     "var(--info-subtle)",
        "info-text":       "var(--info-text)",
      },

      // ── BORDER RADIUS ────────────────────────────────────────
      borderRadius: {
        DEFAULT: "8px",
        sm:  "4px",
        md:  "8px",
        lg:  "12px",
        xl:  "16px",
        "2xl": "20px",
      },

      // ── SPACING OVERRIDES ────────────────────────────────────
      // Generous spacing for financial readability
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "sidebar": "220px",
        "sidebar-collapsed": "58px",
        "header": "56px",
      },

      // ── TYPOGRAPHY SCALE ─────────────────────────────────────
      fontSize: {
        "2xs": ["10px",  { lineHeight: "14px", letterSpacing: "0.02em" }],
        xs:    ["11px",  { lineHeight: "16px" }],
        sm:    ["13px",  { lineHeight: "20px" }],
        base:  ["14px",  { lineHeight: "22px" }],
        md:    ["15px",  { lineHeight: "24px" }],
        lg:    ["17px",  { lineHeight: "26px" }],
        xl:    ["19px",  { lineHeight: "28px" }],
        "2xl": ["22px",  { lineHeight: "30px" }],
        "3xl": ["26px",  { lineHeight: "34px" }],
        "4xl": ["32px",  { lineHeight: "40px" }],
      },

      // ── SHADOWS ──────────────────────────────────────────────
      boxShadow: {
        "card":   "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card-lg":"0 4px 16px rgba(0,0,0,0.07), 0 2px 6px rgba(0,0,0,0.05)",
        "modal":  "0 16px 48px rgba(0,0,0,0.18), 0 4px 12px rgba(0,0,0,0.10)",
        "toast":  "0 4px 20px rgba(0,0,0,0.12)",
        "none":   "none",
      },

      // ── ANIMATION ────────────────────────────────────────────
      keyframes: {
        "fade-in": {
          "0%":   { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-out": {
          "0%":   { opacity: "1" },
          "100%": { opacity: "0" },
        },
        "slide-in-right": {
          "0%":   { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "slide-in-left": {
          "0%":   { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "scale-in": {
          "0%":   { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "shimmer": {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "spin-slow": {
          "0%":   { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.4" },
        },
      },
      animation: {
        "fade-in":         "fade-in 0.18s ease-out both",
        "fade-out":        "fade-out 0.14s ease-in both",
        "slide-in-right":  "slide-in-right 0.22s cubic-bezier(0.16,1,0.3,1) both",
        "slide-in-left":   "slide-in-left 0.22s cubic-bezier(0.16,1,0.3,1) both",
        "scale-in":        "scale-in 0.18s cubic-bezier(0.16,1,0.3,1) both",
        "shimmer":         "shimmer 1.6s linear infinite",
        "spin-slow":       "spin-slow 0.8s linear infinite",
        "pulse-dot":       "pulse-dot 1.4s ease-in-out infinite",
      },

      // ── SCREEN BREAKPOINTS ───────────────────────────────────
      screens: {
        xs:  "380px",
        sm:  "640px",
        md:  "768px",
        lg:  "1024px",
        xl:  "1280px",
        "2xl": "1536px",
        print: { raw: "print" },
      },
    },
  },

  plugins: [
    // ── TABULAR NUMS UTILITY ────────────────────────────────────
    // Usage: className="tabular"
    ({ addUtilities }: { addUtilities: (u: Record<string, Record<string, string>>) => void }) => {
      addUtilities({
        ".tabular": {
          "font-variant-numeric": "tabular-nums",
          "font-feature-settings": '"tnum"',
          "letter-spacing": "0",
        },
        ".proportional": {
          "font-variant-numeric": "proportional-nums",
        },
        ".lining-nums": {
          "font-variant-numeric": "lining-nums",
        },
        // Hide scrollbar but keep scrollable
        ".scrollbar-hide": {
          "-ms-overflow-style": "none",
          "scrollbar-width": "none",
        },
        // Print-only / screen-only
        ".print-only": {
          display: "none",
        },
        "@media print": {
          ".print-only": {
            display: "block",
          },
          ".no-print": {
            display: "none !important",
          },
        },
      });
    },
  ],
};

export default config;

