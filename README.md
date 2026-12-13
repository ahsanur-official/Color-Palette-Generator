<div align="center">
  <img src="./public/color.png" alt="Chroma Studio Logo" width="72" height="72" />
  <h1>Chroma Studio</h1>
  <p>
    <strong>A modern Color Palette, Multi-Stop Gradient, and Perceptual Color-Mixing Studio</strong><br />
    Craft balanced harmonies, verify WCAG accessibility, preview live UI themes, and export production-ready design tokens.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  </p>
</div>

---

## Overview

**Chroma Studio** is a fast, responsive web application built for UI/UX designers and frontend developers to generate, refine, inspect, and export color systems effortlessly. Built on a live palette-reactive **Midnight Ocean Dark** and **Crisp Pearl Light** dual-theme canvas, your generated colors always stay the focal point.

---

## Key Features

### Palette Generator
- **5 Studio Modes**: `Harmony`, `Vibrant RGB`, `Dark Colors`, `Gradients`, and `Dark Gradients`.
- **8 Harmony Rules**: `Editorial`, `Analogous`, `Complementary`, `Triadic`, `Split-Complementary`, `Tetradic`, `Monochrome`, and `Pastel`.
- **Flexible Swatch Count**: Generate between **3 and 12 swatches** with responsive full-height columns on desktop and clean stacked cards on mobile.
- **Per-Swatch Controls**:
  - **Lock / Unlock** favorite colors while regenerating the rest.
  - **Fine-Tune** any swatch with an inline color picker.
  - **50–800 Shades & Tints** calibrated ladder built directly into every swatch.
  - **Reorder** swatches left or right to evaluate adjacent contrast.
  - **Adaptive WCAG Ink**: Text and icons automatically switch to high-contrast dark or white ink with live lightness and AA/AAA readability metrics.
- **Undo / Redo History**: Step smoothly through up to 30 recent palette states.

### Multi-Stop Gradients
- Supports **Linear**, **Radial**, and **Conic** gradients.
- Configurable **2 to 6 color stops** per gradient.
- Real-time **Angle slider (`0°–360°`)**, `+45°` quick rotate, reverse stops, per-stop color tweaking, and one-click CSS copy.

### Color Mixer & Gradient Lab (`Mix & Blend`)
- Blend any two colors across **OKLCH** (perceptually uniform, no muddy midpoints), **HSL**, or **RGB**.
- Live **Mix Ratio slider (`0%–100%`)** with instant formatted copy.
- **Interpolated Color Scale (`3–12` steps)** that can be sent directly into the main Generator with one click.
- Dedicated **Mix Gradient** builder with optional smooth OKLCH intermediate stops.

### Accessibility & Live UI Preview
- **WCAG 2.1 Contrast Checker**: Real-time contrast ratio with explicit `Pass` / `Fail` ratings for **AA Normal (`4.5:1`)**, **AA Large (`3.0:1`)**, **AAA Normal (`7.0:1`)**, and **AAA Large (`4.5:1`)**.
- **Color Vision Simulator**: Preview palettes in `Normal Vision`, `Protanopia`, `Deuteranopia`, `Tritanopia`, and `Achromatopsia`.
- **Live Interface Preview**: Test your active palette immediately across a hero card, buttons, and data visualization bars with one-click role cycling.

### Export & Local Library
- **Multi-Format Copy**: Switch live between `HEX`, `RGB`, `HSL`, and `OKLCH`.
- **Production Export Modal**: Copy or download **CSS Variables**, **Tailwind CSS v4 `@theme`**, **SCSS**, **JSON**, **SVG Strip**, or a high-resolution **PNG Swatch Card**.
- **Saved Library & Curated Presets**: Save palettes locally in `localStorage`, search by name or hex code, or start from 6 curated designer presets.

### Built-In Bilingual Tutorial (`বাংলা` & `English`)
- Complete 7-chapter in-app guide with instant **`বাংলা + EN`**, **`বাংলা`**, and **`English`** switching, an interactive copy practice widget, and quick-launch links to every studio tool.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Space` | Generate a new palette (preserves locked swatches) |
| `Ctrl / ⌘ + Z` | Undo previous palette state |
| `Ctrl / ⌘ + Y` or `Shift + Z` | Redo palette state |
| `Shift + Click` | Assign a palette swatch as background in the Contrast checker |
| `Esc` | Close the Export modal or Mobile Menu modal |

---

## Project Structure

```text
.
├── public/
│   └── color.png                 # Studio icon / favicon
├── src/
│   ├── components/
│   │   ├── TopBar.tsx            # Desktop navigation + centered Mobile Menu modal
│   │   ├── GeneratorToolbar.tsx  # Modes, controls, format, vision simulator & actions
│   │   ├── PaletteStage.tsx      # Interactive swatch columns, shades & gradient cards
│   │   ├── MixBlendStudio.tsx    # Perceptual OKLCH/HSL/RGB color mixer & gradient lab
│   │   ├── ContrastPreviewStudio.tsx # WCAG contrast checker & live UI preview
│   │   ├── SavedPalettesView.tsx # Local saved library & curated studio presets
│   │   ├── TutorialView.tsx      # Bilingual Bangla & English interactive studio guide
│   │   └── ExportModal.tsx       # CSS, Tailwind v4, SCSS, JSON, SVG & PNG exporter
│   ├── lib/
│   │   └── colorEngine.ts        # Color math, OKLCH, WCAG, harmonies & export engine
│   ├── types/
│   │   └── palette.ts            # TypeScript interfaces & studio types
│   ├── App.tsx                   # Main studio layout, shortcuts & state management
│   ├── index.css                 # Tailwind CSS v4 theme, typography & motion tokens
│   └── main.tsx                  # React entry point
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+` and **npm** (or **Bun**)

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (runs on http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Type-checks with TypeScript and builds the production bundle |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run preview` | Previews the production build locally |

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide React
- **Typography**: Bricolage Grotesque, Plus Jakarta Sans, Hind Siliguri (Bangla), JetBrains Mono

---

## Author

Crafted with care by **[Md. Ahsanur Rahaman](https://md-ahsanur-rahaman.vercel.app)**
