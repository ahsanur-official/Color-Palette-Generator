import { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Download,
  Eye,
  Keyboard,
  Layers,
  Lock,
  Palette,
  Pipette,
  Sliders,
} from 'lucide-react';
import { formatColor, getAdaptiveInk } from '../lib/colorEngine';
import type { ColorFormat, WorkspaceTab } from '../types/palette';

type TutorialLang = 'bn' | 'en' | 'both';

interface TutorialViewProps {
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenExport: () => void;
  onCopy: (text: string, label?: string) => void;
}

interface BilingualText {
  bn: string;
  en: string;
}

interface GuideStep {
  title: BilingualText;
  detail: BilingualText;
}

interface GuideChapter {
  id: string;
  number: string;
  title: BilingualText;
  summary: BilingualText;
  steps: GuideStep[];
  tip: BilingualText;
  ctaLabel: BilingualText;
  actionTab?: WorkspaceTab;
  openExport?: boolean;
}

const CHAPTERS: ReadonlyArray<GuideChapter> = [
  {
    id: 'generate',
    number: '01',
    title: {
      bn: 'কালার প্যালেট তৈরি করা (Generate)',
      en: 'Generating Color Palettes',
    },
    summary: {
      bn: 'মাত্র এক ক্লিকে বা Spacebar চেপে ব্যালেন্সড, র‍্যান্ডম বা ডার্ক থিমের কালার প্যালেট তৈরি করুন।',
      en: 'Create harmonious, vibrant RGB, or deep dark palettes instantly with one click or by pressing Spacebar.',
    },
    steps: [
      {
        title: { bn: 'মোড বেছে নিন', en: 'Choose a generation mode' },
        detail: {
          bn: 'উপরের টুলবার থেকে Harmony, Vibrant RGB, Dark Colors, Gradients অথবা Dark Gradients সিলেক্ট করুন। প্রফেশনাল ওয়েবসাইটের জন্য Harmony (Editorial বা Analogous) সবচেয়ে ভালো কাজ করে।',
          en: 'Select Harmony, Vibrant RGB, Dark Colors, Gradients, or Dark Gradients from the toolbar. Harmony (Editorial or Analogous) is ideal for cohesive UI design.',
        },
      },
      {
        title: { bn: 'কালার সংখ্যা (Swatches) সেট করুন', en: 'Set the swatch count (3–12)' },
        detail: {
          bn: 'Swatches অপশনে - বা + বাটন ব্যবহার করে ৩ থেকে ১২টি পর্যন্ত কালার বেছে নিন। মোবাইলে এই কন্ট্রোলগুলো Options বাটনের ভেতরে সাজানো আছে।',
          en: 'Use the Swatches stepper to pick between 3 and 12 colors. On mobile screens, tap the Options button to expand these controls cleanly.',
        },
      },
      {
        title: { bn: 'নতুন প্যালেট জেনারেট করুন', en: 'Generate & step through history' },
        detail: {
          bn: 'Generate বাটনে ক্লিক করুন অথবা ডেস্কটপে কিবোর্ডের Space চাপুন। আগের কোনো প্যালেট পছন্দ হলে Undo (Ctrl+Z) ও Redo (Ctrl+Y) দিয়ে সহজেই ফিরে যান।',
          en: 'Click Generate or press Spacebar on desktop. If you skip past a palette you liked, use Undo (Ctrl+Z) and Redo (Ctrl+Y) to step back through up to 30 states.',
        },
      },
    ],
    tip: {
      bn: 'টিপস: কোনো কালার পছন্দ হয়ে গেলে পরের বার জেনারেট করার আগে সেটি Lock করে দিন—তাহলে শুধু বাকি কালারগুলো পরিবর্তন হবে।',
      en: 'Pro tip: Lock any swatch you love before hitting Generate so the remaining colors refresh around your anchor tone.',
    },
    ctaLabel: { bn: 'Generator চালু করুন', en: 'Open Generator' },
    actionTab: 'generator',
  },
  {
    id: 'copy',
    number: '02',
    title: {
      bn: 'কালার কোড কপি করা ও ফরম্যাট বদলানো',
      en: 'Copying Colors & Switching Formats',
    },
    summary: {
      bn: 'এক ক্লিকেই HEX, RGB, HSL অথবা আধুনিক OKLCH কোড ক্লিপবোর্ডে কপি করুন।',
      en: 'Copy any color in HEX, RGB, HSL, or modern perceptual OKLCH format with instant confirmation.',
    },
    steps: [
      {
        title: { bn: 'ফরম্যাট সিলেক্ট করুন', en: 'Select your preferred output format' },
        detail: {
          bn: 'টুলবারের Format ড্রপডাউন থেকে HEX (#2563EB), RGB, HSL অথবা OKLCH বেছে নিন। সাথে সাথেই প্রতিটি সোয়াচের কোড আপডেট হয়ে যাবে।',
          en: 'Switch the Format dropdown between HEX, RGB, HSL, and OKLCH. Every swatch updates live to display your chosen syntax.',
        },
      },
      {
        title: { bn: 'কোডে ক্লিক করে কপি করুন', en: 'Click any color code to copy' },
        detail: {
          bn: 'যেকোনো কালারের নিচে থাকা কোডটিতে (যেমন #1E3A8A) ক্লিক বা ট্যাপ করলেই সেটি কপি হয়ে যাবে এবং নিচে "Copied" নোটিফিকেশন দেখাবে।',
          en: 'Click or tap directly on the monospace code at the bottom of any swatch. A crisp confirmation toast appears at the bottom of the screen.',
        },
      },
      {
        title: { bn: 'CSS গ্রেডিয়েন্ট কপি করুন', en: 'Copy ready-to-paste CSS gradients' },
        detail: {
          bn: 'Gradients মোডে পুরো কার্ডে ক্লিক করলে গ্রেডিয়েন্ট ভ্যালু কপি হয়, আর নিচের "CSS" বাটনে ক্লিক করলে সম্পূর্ণ background: ...; রুল কপি হয়।',
          en: 'In Gradients mode, click the gradient preview to copy the CSS value, or click the CSS button to copy the complete background: ...; declaration.',
        },
      },
    ],
    tip: {
      bn: 'নিচের লাইভ ডেমো কার্ডে ক্লিক করে এখনই কপি করে পরীক্ষা করে দেখুন।',
      en: 'Try clicking the interactive demo swatch below to test copying across formats right here.',
    },
    ctaLabel: { bn: 'Generator-এ দেখুন', en: 'Try in Generator' },
    actionTab: 'generator',
  },
  {
    id: 'edit',
    number: '03',
    title: {
      bn: 'লক, এডিট, সাজানো ও শেড-টিন্ট (Shades & Tints)',
      en: 'Locking, Fine-Tuning, Reordering & Shades',
    },
    summary: {
      bn: 'প্রতিটি কালার কার্ডের উপরের টুলস দিয়ে প্যালেটকে একদম নিজের মতো পারফেক্ট করে তুলুন।',
      en: 'Use the built-in swatch controls to refine individual hues, adjust order, and pick calibrated shade ramps.',
    },
    steps: [
      {
        title: { bn: 'কালার লক (Lock) করুন', en: 'Lock favorite swatches' },
        detail: {
          bn: 'তালা (Lock) আইকনে ক্লিক করলে ওই কালারটি ফিক্সড হয়ে যাবে। এরপর যতবার Generate করবেন, লক করা কালারটি বদলাবে না।',
          en: 'Click the Lock icon in the top-right corner of a swatch to pin it across future generations.',
        },
      },
      {
        title: { bn: 'নিজের মতো কালার এডিট (Fine-Tune)', en: 'Fine-tune with the color picker' },
        detail: {
          bn: 'ড্রপার (Pipette) আইকনে ক্লিক করে কালার পিকার থেকে যেকোনো নির্দিষ্ট শেড বেছে নিয়ে সাথে সাথে পরিবর্তন করুন।',
          en: 'Click the Pipette icon to open the native color picker and dial in an exact custom tone.',
        },
      },
      {
        title: { bn: '৯ ধাপের শেড ও টিন্ট (50–800)', en: 'Inspect 9-step Shades & Tints' },
        detail: {
          bn: 'লেয়ার্স (Layers) আইকনে ক্লিক করলে ওই কালারের হালকা থেকে গাঢ় ৯টি ধাপ (50 থেকে 800) ওপেন হবে। যেকোনো ধাপে ক্লিক করলেই সেটি সোয়াচে বসে যাবে।',
          en: 'Click the Layers icon to reveal a calibrated 50–800 tint and shade ladder inside that swatch. Click any step to apply it immediately.',
        },
      },
      {
        title: { bn: 'পজিশন পরিবর্তন করুন', en: 'Reorder swatches' },
        detail: {
          bn: 'বাম ও ডান তীর (< >) বাটন দিয়ে কালারগুলোর ক্রম (order) সাজিয়ে নিন যাতে পাশাপাশি কালারগুলোর সামঞ্জস্য স্পষ্ট বোঝা যায়।',
          en: 'Use the Left and Right arrow buttons on each swatch to arrange adjacent colors and evaluate visual harmony.',
        },
      },
    ],
    tip: {
      bn: 'প্রতিটি কালারের নিচে অটোমেটিক Lightness (L%) এবং সাদা/কালো টেক্সটের জন্য WCAG রেটিং (AA/AAA) দেখানো থাকে।',
      en: 'Every swatch automatically computes optimal ink contrast and displays lightness plus its WCAG AA/AAA score right beneath the name.',
    },
    ctaLabel: { bn: 'সোয়াচ এডিট করুন', en: 'Edit Swatches' },
    actionTab: 'generator',
  },
  {
    id: 'gradients',
    number: '04',
    title: {
      bn: 'মাল্টি-স্টপ গ্রেডিয়েন্ট তৈরি (Linear, Radial, Conic)',
      en: 'Building Multi-Stop Gradients',
    },
    summary: {
      bn: '২ থেকে ৬টি কালার স্টপ, অ্যাঙ্গেল কন্ট্রোল ও ডার্ক গ্রেডিয়েন্ট দিয়ে আধুনিক ব্যাকগ্রাউন্ড তৈরি করুন।',
      en: 'Craft rich Linear, Radial, and Conic gradients with 2–6 color stops, live angle adjustment, and stop editing.',
    },
    steps: [
      {
        title: { bn: 'গ্রেডিয়েন্ট টাইপ ও স্টপ সংখ্যা', en: 'Pick gradient type & stop count' },
        detail: {
          bn: 'Gradients বা Dark Gradients মোডে গিয়ে Linear, Radial অথবা Conic সিলেক্ট করুন এবং Stops কন্ট্রোল দিয়ে ২ থেকে ৬টি কালার স্টপ দিন।',
          en: 'Switch to Gradients or Dark Gradients, pick Linear, Radial, or Conic, and set Stops from 2 up to 6 colors.',
        },
      },
      {
        title: { bn: 'অ্যাঙ্গেল ও ডিরেকশন কন্ট্রোল', en: 'Adjust angle & flip direction' },
        detail: {
          bn: 'Angle স্লাইডার (0°–360°) ঘুরিয়ে রিয়েল-টাইমে দিক পরিবর্তন করুন। প্রতিটি কার্ডে +45° রোটেট এবং স্টপ উল্টে দেওয়ার (Reverse) বাটনও রয়েছে।',
          en: 'Drag the Angle slider (0°–360°) for live directional control, or use the per-card +45° rotate and Reverse buttons.',
        },
      },
      {
        title: { bn: 'আলাদা স্টপ এডিট ও কপি', en: 'Edit or copy individual stops' },
        detail: {
          bn: 'গ্রেডিয়েন্ট কার্ডের নিচে প্রতিটি স্টপের ছোট কালার বক্সে ক্লিক করে সেই নির্দিষ্ট রঙ পাল্টানো যায়, আর পাশে থাকা HEX কোডে ক্লিক করে আলাদা কপি করা যায়।',
          en: 'Click any color square beneath a gradient card to tweak that stop individually, or click its HEX label to copy just that stop.',
        },
      },
    ],
    tip: {
      bn: 'ডার্ক মোড হিরো সেকশনের জন্য Dark Gradients + 3 Stops + 135° অ্যাঙ্গেল দুর্দান্ত দেখায়।',
      en: 'For subtle dark-mode hero backgrounds, try Dark Gradients with 3 stops at a 135° linear angle.',
    },
    ctaLabel: { bn: 'গ্রেডিয়েন্ট তৈরি করুন', en: 'Open Gradients' },
    actionTab: 'generator',
  },
  {
    id: 'mixer',
    number: '05',
    title: {
      bn: 'কালার মিক্সার ও ব্লেন্ড ল্যাব (Mix & Blend)',
      en: 'Color Mixer & Gradient Lab',
    },
    summary: {
      bn: 'যেকোনো দুটি রঙ নিখুঁতভাবে মিশিয়ে নতুন রঙ, স্মুথ কালার স্কেল এবং কাস্টম মিক্স গ্রেডিয়েন্ট তৈরি করুন।',
      en: 'Blend any two colors across perceptual OKLCH, HSL, or RGB spaces, extract multi-step scales, and build custom gradients.',
    },
    steps: [
      {
        title: { bn: 'Color 1 ও Color 2 বেছে নিন', en: 'Pick or paste two base colors' },
        detail: {
          bn: 'মেনু থেকে Mix & Blend ট্যাবে যান। কালার পিকার দিয়ে অথবা সরাসরি HEX কোড লিখে দুটি রঙ দিন। চাইলে বর্তমান প্যালেট থেকেও এক ক্লিকে রঙ নিতে পারবেন।',
          en: 'Open Mix & Blend from the menu. Pick colors visually, type HEX codes directly, or tap swatches from your active palette.',
        },
      },
      {
        title: { bn: 'OKLCH, HSL নাকি RGB বেছে নিন', en: 'Choose interpolation color space' },
        detail: {
          bn: 'সাধারণ RGB মিক্সে মাঝখানের রঙ অনেক সময় ধূসর বা মলিন হয়ে যায়। প্রাণবন্ত ও স্মুথ ব্লেন্ডের জন্য OKLCH সিলেক্ট করুন।',
          en: 'Standard RGB blending often produces muddy gray midpoints. Select OKLCH for perceptually uniform, vivid transitions.',
        },
      },
      {
        title: { bn: 'রেশিও স্লাইডার ও মাল্টি-স্টেপ স্কেল', en: 'Slide mix ratio & export the ramp' },
        detail: {
          bn: 'Mix Ratio স্লাইডার সরিয়ে ঠিক কত শতাংশ মেশাবেন তা দেখুন। নিচের Interpolated Scale থেকে ৩–১২ ধাপের রঙ তৈরি করে "Open in Generator" বাটনে চাপলেই তা মূল স্টুডিওতে চলে আসবে।',
          en: 'Use Mix Ratio to sample any blend percentage. Adjust Steps (3–12) in Interpolated Scale and click Open in Generator to load the full ramp into your main studio.',
        },
      },
    ],
    tip: {
      bn: 'Mix Gradient-এ "Smooth OKLCH midpoints" চালু রাখলে নীল থেকে কমলার মতো বিপরীত রঙের গ্রেডিয়েন্টও কখনো ঘোলাটে হবে না।',
      en: 'Keep "Smooth OKLCH midpoints" enabled in Mix Gradient so opposite hues like blue and orange transition cleanly without turning muddy.',
    },
    ctaLabel: { bn: 'Mix & Blend খুলুন', en: 'Open Mix & Blend' },
    actionTab: 'mixer',
  },
  {
    id: 'contrast',
    number: '06',
    title: {
      bn: 'WCAG কনট্রাস্ট চেকার, UI প্রিভিউ ও কালারব্লাইন্ডনেস টেস্ট',
      en: 'WCAG Contrast, UI Preview & Vision Simulation',
    },
    summary: {
      bn: 'আপনার বেছে নেওয়া রঙগুলোতে টেক্সট স্পষ্ট পড়া যাবে কি না তা রিয়েল-টাইমে যাচাই করুন।',
      en: 'Validate text readability against WCAG 2.1 standards, preview live UI components, and simulate color vision deficiencies.',
    },
    steps: [
      {
        title: { bn: 'টেক্সট ও ব্যাকগ্রাউন্ড কনট্রাস্ট চেক', en: 'Test foreground & background pairs' },
        detail: {
          bn: 'Contrast ট্যাবে গিয়ে টেক্সট (Foreground) ও ব্যাকগ্রাউন্ড রঙ সিলেক্ট করুন। প্যালেট সোয়াচে সাধারণ ক্লিক করলে টেক্সট রঙ আর Shift+Click করলে ব্যাকগ্রাউন্ড রঙ সেট হয়।',
          en: 'Open the Contrast tab. Click any active palette swatch to assign text color, or Shift-click (or right-click) to assign background color.',
        },
      },
      {
        title: { bn: 'AA ও AAA স্ট্যান্ডার্ড বুঝুন', en: 'Check AA & AAA pass thresholds' },
        detail: {
          bn: 'সাধারণ বডি টেক্সটের জন্য কমপক্ষে 4.5:1 (AA Normal) এবং বড় হেডিংয়ের জন্য 3.0:1 (AA Large) রেশিও নিশ্চিত করুন। প্রতিটি লেভেলে স্পষ্ট Pass বা Fail দেখাবে।',
          en: 'Aim for at least 4.5:1 (AA Normal) for body copy and 3.0:1 (AA Large) for large headlines. Every standard displays an explicit Pass or Fail status.',
        },
      },
      {
        title: { bn: 'লাইভ UI প্রিভিউ ও কালার ভিশন সিমুলেশন', en: 'Inspect live UI & vision simulation' },
        detail: {
          bn: 'নিচের Live Interface Preview-তে "Cycle Color Roles" চেপে দেখুন আপনার প্যালেট আসল কার্ড ও বাটনে কেমন দেখায়। এছাড়া Generator-এর চোখের আইকন থেকে Protanopia বা Deuteranopia ভিশন টেস্ট করুন।',
          en: 'Click Cycle Color Roles in Live Interface Preview to test your palette on real components, and use the Vision dropdown in Generator to preview Protanopia, Deuteranopia, Tritanopia, or Achromatopsia.',
        },
      },
    ],
    tip: {
      bn: 'অ্যাক্সেসিবল ওয়েবসাইটের জন্য শুধু রঙ সুন্দর হওয়াই যথেষ্ট নয়—কনট্রাস্ট রেশিও 4.5:1 এর উপরে থাকলে সব ইউজার আরামে পড়তে পারেন।',
      en: 'A palette looks sharper when your primary ink and background clear at least 7:1 (AAA) while secondary accents clear 4.5:1 (AA).',
    },
    ctaLabel: { bn: 'Contrast ও Preview দেখুন', en: 'Open Contrast & Preview' },
    actionTab: 'contrast',
  },
  {
    id: 'export',
    number: '07',
    title: {
      bn: 'প্যালেট সেভ করা, প্রিসেট ও প্রোডাকশন এক্সপোর্ট',
      en: 'Saving, Presets & Production Export',
    },
    summary: {
      bn: 'পছন্দের প্যালেট ব্রাউজারে সেভ রাখুন অথবা CSS, Tailwind v4, SCSS, JSON, SVG ও হাই-রেজোলিউশন PNG হিসেবে এক্সপোর্ট করুন।',
      en: 'Store favorite palettes locally, explore curated presets, or export directly to CSS, Tailwind v4, SCSS, JSON, SVG, or PNG.',
    },
    steps: [
      {
        title: { bn: 'লোকাল লাইব্রেরিতে সেভ করুন', en: 'Save to your local library' },
        detail: {
          bn: 'টুলবারের Save বাটনে ক্লিক করলে প্যালেটটি আপনার ব্রাউজারে সংরক্ষিত থাকবে। Saved মেনু থেকে যেকোনো সময় নাম বা HEX কোড দিয়ে সার্চ করে আবার লোড করতে পারবেন।',
          en: 'Click Save in the toolbar to store the current palette in browser storage. Search by name or HEX anytime from the Saved tab and reload with one click.',
        },
      },
      {
        title: { bn: 'কিউরেটেড প্রিসেট ব্যবহার করুন', en: 'Start from curated studio presets' },
        detail: {
          bn: 'Saved পেজের নিচে Nordic Editorial, Kyoto Cedar, Bauhaus Primary-এর মতো রেডিমেড ডিজাইন প্রিসেট দেওয়া আছে—এক ক্লিকেই স্টুডিওতে লোড করা যায়।',
          en: 'Browse Curated Studio Presets inside the Saved tab (Nordic Editorial, Kyoto Cedar, Coastal Mineral, and more) to jumpstart a project.',
        },
      },
      {
        title: { bn: 'কোড বা ইমেজ এক্সপোর্ট করুন', en: 'Export code tokens or PNG cards' },
        detail: {
          bn: 'উপরের ডানদিকের Export বাটনে ক্লিক করে CSS Variables, Tailwind v4 @theme, SCSS, JSON অথবা SVG ফাইল কপি বা ডাউনলোড করুন। ক্লায়েন্টকে দেখানোর জন্য "Download PNG Card" ব্যবহার করুন।',
          en: 'Click Export in the top bar to copy or download CSS Variables, Tailwind v4 @theme tokens, SCSS, JSON, SVG strips, or a crisp high-resolution PNG swatch card.',
        },
      },
    ],
    tip: {
      bn: 'ডিজাইন হ্যান্ডঅফের জন্য Download PNG Card আর কোডিংয়ের জন্য Tailwind v4 বা CSS Variables সবচেয়ে দ্রুত কাজ করে।',
      en: 'Use Download PNG Card for client moodboards and CSS Variables or Tailwind v4 @theme for instant codebase drop-in.',
    },
    ctaLabel: { bn: 'Export মেনু খুলুন', en: 'Open Export Modal' },
    openExport: true,
  },
];

const SHORTCUTS: ReadonlyArray<{
  keys: string;
  bn: string;
  en: string;
}> = [
  { keys: 'Space', bn: 'নতুন কালার প্যালেট জেনারেট (লক করা কালার ছাড়া)', en: 'Generate new palette (keeps locked swatches)' },
  { keys: 'Ctrl / ⌘ + Z', bn: 'আগের প্যালেটে ফিরে যাওয়া (Undo)', en: 'Undo previous palette state' },
  { keys: 'Ctrl / ⌘ + Y', bn: 'পরের প্যালেটে যাওয়া (Redo)', en: 'Redo palette state' },
  { keys: 'Shift + Click', bn: 'Contrast পেজে সোয়াচকে ব্যাকগ্রাউন্ড হিসেবে সেট করা', en: 'Assign swatch as background in Contrast checker' },
  { keys: 'Esc', bn: 'Export মডাল বা মোবাইল মেনু বন্ধ করা', en: 'Close export modal or mobile drawer' },
];

const DEMO_SWATCHES = ['#162F56', '#C85A3A', '#1E8262', '#E6A817'];

export function TutorialView({ onNavigate, onOpenExport, onCopy }: TutorialViewProps) {
  const [lang, setLang] = useState<TutorialLang>('both');
  const [demoFormat, setDemoFormat] = useState<ColorFormat>('hex');
  const [demoCopied, setDemoCopied] = useState<string | null>(null);

  const showBn = lang === 'bn' || lang === 'both';
  const showEn = lang === 'en' || lang === 'both';

  const handleDemoCopy = (hex: string) => {
    const formatted = formatColor(hex, demoFormat);
    onCopy(formatted);
    setDemoCopied(hex);
    window.setTimeout(() => setDemoCopied(null), 1500);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Hero & Language Switcher */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200/80 pb-8 lg:flex-row lg:items-end dark:border-slate-800/80">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
            <span className="font-bn">সম্পূর্ণ গাইড</span>
            <span aria-hidden="true"> · </span>
            <span>Complete Studio Manual</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">7 Chapters</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            {lang === 'bn' ? (
              <span className="font-bn">কীভাবে প্রফেশনাল কালার প্যালেট তৈরি ও ব্যবহার করবেন</span>
            ) : lang === 'en' ? (
              'How to craft, copy, and ship production color palettes'
            ) : (
              <>
                How to use Chroma Studio
                <span className="mt-1.5 block font-bn text-xl font-medium text-sky-700 sm:text-2xl dark:text-sky-300">
                  কালার তৈরি, কপি, মিক্স ও এক্সপোর্টের সম্পূর্ণ বাংলা ও ইংরেজি গাইড
                </span>
              </>
            )}
          </h1>
          <div className="prose-justify mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {showEn && (
              <p>
                Everything you need to generate balanced harmonies, copy HEX/OKLCH codes, blend custom gradients, verify WCAG contrast, and export clean design tokens.
              </p>
            )}
            {showBn && (
              <p className={`font-bn ${showEn ? 'mt-1.5 text-slate-500 dark:text-slate-400' : ''}`}>
                প্যালেট জেনারেট করা থেকে শুরু করে কালার কোড কপি, লক, শেড-টিন্ট, মাল্টি-স্টপ গ্রেডিয়েন্ট, কনট্রাস্ট চেক এবং কোড/PNG এক্সপোর্ট—সব ধাপ সহজ ভাষায় সাজানো আছে।
              </p>
            )}
          </div>
        </div>

        {/* Crisp Segmented Language Switcher */}
        <div className="shrink-0">
          <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Language / ভাষা
          </span>
          <div
            role="tablist"
            aria-label="Tutorial language"
            className="inline-flex w-full items-center gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto dark:bg-[#0E1729] dark:ring-1 dark:ring-slate-800"
          >
            {(
              [
                { id: 'both', label: 'বাংলা + EN' },
                { id: 'bn', label: 'বাংলা' },
                { id: 'en', label: 'English' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                role="tab"
                aria-selected={lang === option.id}
                type="button"
                onClick={() => setLang(option.id)}
                className={`font-bn min-h-[36px] flex-1 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 sm:flex-none ${
                  lang === option.id
                    ? 'bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Documentation Architecture */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Sticky Table of Contents (Desktop) + Horizontal Chapter Jump (Mobile) */}
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-20">
            <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              {lang === 'bn' ? 'অধ্যায়সমূহ' : lang === 'en' ? 'Contents' : 'Contents · অধ্যায়সমূহ'}
            </p>
            <nav
              aria-label="Tutorial chapters"
              className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0"
            >
              {CHAPTERS.map((ch) => (
                <a
                  key={ch.id}
                  href={`#guide-${ch.id}`}
                  className="group flex shrink-0 items-baseline gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 lg:border-0 lg:bg-transparent lg:px-2.5 lg:py-2 lg:hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#13161B] dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white lg:dark:bg-transparent lg:dark:hover:bg-neutral-900"
                >
                  <span className="font-mono text-[11px] tabular-nums text-neutral-400">
                    {ch.number}
                  </span>
                  <span className={lang === 'bn' ? 'font-bn' : ''}>
                    {lang === 'bn' ? ch.title.bn : ch.title.en}
                  </span>
                </a>
              ))}
              <a
                href="#guide-shortcuts"
                className="flex shrink-0 items-baseline gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 lg:border-0 lg:bg-transparent lg:px-2.5 lg:py-2 lg:hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#13161B] dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white lg:dark:bg-transparent lg:dark:hover:bg-neutral-900"
              >
                <span className="font-mono text-[11px] tabular-nums text-neutral-400">08</span>
                <span className={lang === 'bn' ? 'font-bn' : ''}>
                  {lang === 'bn' ? 'কিবোর্ড শর্টকাট' : 'Keyboard Shortcuts'}
                </span>
              </a>
            </nav>

            {/* Quick Feature Legend (Desktop only) */}
            <div className="mt-8 hidden border-t border-neutral-200 pt-6 lg:block dark:border-neutral-800">
              <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                {lang === 'bn' ? 'আইকন পরিচিতি' : 'Icon Reference'}
              </p>
              <ul className="mt-3 space-y-2.5 text-xs text-neutral-600 dark:text-neutral-400">
                <li className="flex items-center gap-2.5">
                  <Lock className="h-3.5 w-3.5 text-neutral-900 dark:text-neutral-100" />
                  <span className="font-bn">
                    {lang === 'bn' ? 'কালার লক / আনলক' : 'Lock / Unlock swatch'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Pipette className="h-3.5 w-3.5 text-neutral-900 dark:text-neutral-100" />
                  <span className="font-bn">
                    {lang === 'bn' ? 'কাস্টম কালার পিকার' : 'Fine-tune color picker'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Layers className="h-3.5 w-3.5 text-neutral-900 dark:text-neutral-100" />
                  <span className="font-bn">
                    {lang === 'bn' ? '৫০–৮০০ শেড ও টিন্ট' : '50–800 shades & tints'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Eye className="h-3.5 w-3.5 text-neutral-900 dark:text-neutral-100" />
                  <span className="font-bn">
                    {lang === 'bn' ? 'কালার ভিশন সিমুলেটর' : 'Colorblindness simulator'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Bookmark className="h-3.5 w-3.5 text-neutral-900 dark:text-neutral-100" />
                  <span className="font-bn">
                    {lang === 'bn' ? 'প্যালেট সেভ করুন' : 'Save to local library'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Download className="h-3.5 w-3.5 text-neutral-900 dark:text-neutral-100" />
                  <span className="font-bn">
                    {lang === 'bn' ? 'কোড ও PNG এক্সপোর্ট' : 'Export code & PNG'}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Right: Detailed Editorial Chapters */}
        <div key={lang} className="animate-view-enter space-y-10 lg:col-span-9">
          {CHAPTERS.map((chapter, chIdx) => (
            <article
              key={chapter.id}
              id={`guide-${chapter.id}`}
              style={{ animationDelay: `${chIdx * 30}ms` }}
              className="animate-swatch-enter scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-6 transition-colors duration-200 hover:border-sky-300/80 sm:p-8 dark:border-slate-800 dark:bg-[#0E1729] dark:hover:border-sky-800"
            >
              {/* Chapter Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800/80">
                <div className="max-w-2xl">
                  <span className="font-mono text-xs font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                    {chapter.number}.
                  </span>
                  {showEn && (
                    <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl dark:text-white">
                      {chapter.title.en}
                    </h2>
                  )}
                  {showBn && (
                    <h2
                      className={`font-bn font-semibold tracking-tight ${
                        showEn
                          ? 'mt-1 text-lg text-sky-700 dark:text-sky-300'
                          : 'mt-1 text-xl text-slate-950 sm:text-2xl dark:text-white'
                      }`}
                    >
                      {chapter.title.bn}
                    </h2>
                  )}

                  <div className="prose-justify mt-2.5 space-y-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {showEn && <p>{chapter.summary.en}</p>}
                    {showBn && <p className="font-bn">{chapter.summary.bn}</p>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (chapter.openExport) {
                      onOpenExport();
                    } else if (chapter.actionTab) {
                      onNavigate(chapter.actionTab);
                    }
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 text-xs font-semibold text-sky-700 whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-sky-100 hover:text-sky-900 active:scale-[0.97] dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-900/60 dark:hover:text-white"
                >
                  <span className={lang === 'bn' ? 'font-bn' : ''}>
                    {lang === 'bn' ? chapter.ctaLabel.bn : chapter.ctaLabel.en}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Numbered Steps */}
              <ol className="mt-6 divide-y divide-slate-100 dark:divide-slate-800/80">
                {chapter.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="grid grid-cols-1 gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="sm:col-span-4">
                      <span className="font-mono text-[11px] font-medium tabular-nums text-teal-600 dark:text-teal-400">
                        Step {idx + 1}
                      </span>
                      {showEn && (
                        <h3 className="mt-0.5 text-sm font-semibold text-slate-950 dark:text-white">
                          {step.title.en}
                        </h3>
                      )}
                      {showBn && (
                        <p
                          className={`font-bn font-semibold ${
                            showEn
                              ? 'mt-0.5 text-xs text-slate-600 dark:text-slate-400'
                              : 'mt-0.5 text-sm text-slate-950 dark:text-white'
                          }`}
                        >
                          {step.title.bn}
                        </p>
                      )}
                    </div>
                    <div className="prose-justify space-y-1.5 text-sm leading-relaxed text-slate-600 sm:col-span-8 dark:text-slate-300">
                      {showEn && <p>{step.detail.en}</p>}
                      {showBn && (
                        <p
                          className={`font-bn ${
                            showEn ? 'text-[13.5px] text-slate-500 dark:text-slate-400' : ''
                          }`}
                        >
                          {step.detail.bn}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>

              {/* Interactive Live Copy Practice Widget inside Chapter 02 */}
              {chapter.id === 'copy' && (
                <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                        {lang === 'bn' ? (
                          <span className="font-bn">লাইভ কপি প্র্যাকটিস — নিচের যেকোনো কালারে ক্লিক করুন</span>
                        ) : (
                          'Interactive Copy Practice — Click any swatch below'
                        )}
                      </p>
                      {lang === 'both' && (
                        <p className="font-bn mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                          ফরম্যাট বদলে যেকোনো কালারে ক্লিক করে কপি করার অভিজ্ঞতা দেখুন
                        </p>
                      )}
                    </div>

                    <div className="inline-flex items-center gap-1 rounded-lg bg-white p-1 border border-neutral-200 dark:border-neutral-800 dark:bg-neutral-950">
                      {(['hex', 'rgb', 'hsl', 'oklch'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setDemoFormat(fmt)}
                          className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium uppercase transition-colors ${
                            demoFormat === fmt
                              ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {DEMO_SWATCHES.map((hex) => {
                      const ink = getAdaptiveInk(hex);
                      const isJustCopied = demoCopied === hex;
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => handleDemoCopy(hex)}
                          style={{ backgroundColor: hex, color: ink }}
                          className="flex min-h-[74px] flex-col justify-between rounded-xl p-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase opacity-75">
                              {demoFormat}
                            </span>
                            {isJustCopied ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5 opacity-75" />
                            )}
                          </div>
                          <span className="truncate font-mono text-xs font-semibold tabular-nums">
                            {isJustCopied ? 'Copied!' : formatColor(hex, demoFormat)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Subtle Editorial Callout Note (no thick left border!) */}
              <div className="prose-justify mt-6 rounded-xl border border-sky-200/60 bg-sky-50/55 px-4 py-3.5 text-xs leading-relaxed text-slate-700 dark:border-sky-900/50 dark:bg-sky-950/25 dark:text-slate-300">
                {showEn && <p>{chapter.tip.en}</p>}
                {showBn && (
                  <p className={`font-bn ${showEn ? 'mt-1 text-slate-600 dark:text-slate-400' : ''}`}>
                    {chapter.tip.bn}
                  </p>
                )}
              </div>
            </article>
          ))}

          {/* Chapter 08: Keyboard Shortcuts & Quick Workflow Table */}
          <section
            id="guide-shortcuts"
            className="scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0E1729]"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800/80">
              <Keyboard className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {lang === 'bn' ? (
                    <span className="font-bn">০৮. কিবোর্ড শর্টকাট ও দ্রুত কমান্ড</span>
                  ) : lang === 'en' ? (
                    '08. Keyboard Shortcuts'
                  ) : (
                    '08. Keyboard Shortcuts · কিবোর্ড শর্টকাট'
                  )}
                </h2>
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
              {SHORTCUTS.map((sc) => (
                <div
                  key={sc.keys}
                  className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center sm:gap-6"
                >
                  <kbd className="inline-flex w-fit shrink-0 items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-sky-300">
                    {sc.keys}
                  </kbd>
                  <div className="flex-1 text-sm text-slate-600 sm:text-right dark:text-slate-300">
                    {showEn && <p>{sc.en}</p>}
                    {showBn && (
                      <p className={`font-bn ${showEn ? 'text-xs text-slate-500 dark:text-slate-400' : ''}`}>
                        {sc.bn}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Launch Row */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6 dark:border-slate-800/80">
              <button
                type="button"
                onClick={() => onNavigate('generator')}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-4 text-xs font-semibold text-white shadow-sm shadow-black/25 transition-all duration-200 hover:bg-neutral-800 active:scale-[0.97] dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black dark:hover:border-slate-500"
              >
                <Palette className="h-4 w-4" />
                <span className={lang === 'bn' ? 'font-bn' : ''}>
                  {lang === 'bn' ? 'প্যালেট তৈরি শুরু করুন' : 'Start Creating Palettes'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mixer')}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-sky-200 bg-sky-50/70 px-4 text-xs font-semibold text-sky-800 transition-all duration-200 hover:bg-sky-100 active:scale-[0.97] dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-900/60"
              >
                <Sliders className="h-4 w-4" />
                <span className={lang === 'bn' ? 'font-bn' : ''}>
                  {lang === 'bn' ? 'কালার মিক্সার দেখুন' : 'Try Color Mixer'}
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
