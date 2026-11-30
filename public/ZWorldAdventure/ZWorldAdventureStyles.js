'use strict';

{
  const GAME_STYLE_COLORS = {
    pink: '#ff75a0',
    yellow: '#fbc531',
    blue: '#00a8ff',
    purple: '#9c88ff',
    green: '#4cd137',
    background: '#171523',
    backgroundStart: '#2f2a4a',
    backgroundEnd: '#110f1a',
    panel: '#1e1c2a',
    card: '#2f2b4a',
    border: '#ff9ff3',
    text: '#f5f6fa',
    dark: '#2d3436',
    white: '#ffffff',
    skin: '#ffdfba',
    mouth: '#d63031',
    orange: '#e17055',
    teal: '#00b894',
    violet: '#6c5ce7',
    lavender: '#a29bfe',
    blonde: '#fdcb6e',
    silver: '#dfe6e9',
    steel: '#b2bec3',
    steelDark: '#636e72',
    ice: '#74b9ff',
    cream: '#ffeaa7',
    slime: '#ff7675',
    buttonBorder: '#fd79a8',
    buttonEnd: '#e84393',
    buttonShadow: '#b22b63',
    purpleShadow: '#4834d4',
    yellowShadow: '#e1b12c',
    panelStart: 'rgba(47, 43, 74, 0.95)',
    panelEnd: 'rgba(30, 28, 42, 0.98)',
    panelShadow: 'rgba(0, 0, 0, 0.6)',
    panelHighlight: 'rgba(255, 255, 255, 0.15)',
    buttonHighlight: 'rgba(255, 255, 255, 0.4)',
    characterShadow: 'rgba(0, 0, 0, 0.3)',
    monsterShadow: 'rgba(0, 0, 0, 0.2)',
    goldenWing: 'rgba(251, 197, 49, 0.8)',
    whiteWing: 'rgba(255, 255, 255, 0.7)',
    blush: 'rgba(255, 117, 160, 0.5)',
    greenGlow: 'rgba(76, 209, 55, 0.8)',
    blueGlow: 'rgba(0, 168, 255, 0.9)',
  };

  // Utility classes in the markup resolve their colors through this palette.
  const GAME_UTILITY_COLORS = {
    black: '#000000',
    white: GAME_STYLE_COLORS.white,
    pink: { 300: '#f9a8d4', 400: '#f472b6', 500: '#ec4899', 600: '#db2777', 950: '#500724' },
    purple: { 200: '#e9d5ff', 300: '#d8b4fe', 400: '#c084fc', 500: '#a855f7', 900: '#581c87', 950: '#3b0764' },
    yellow: { 300: '#fde047', 400: '#facc15' },
    green: { 300: '#86efac', 400: '#4ade80', 950: '#052e16' },
    blue: { 300: '#93c5fd', 400: '#60a5fa' },
    red: { 400: '#f87171' },
    gray: { 300: '#d1d5db', 400: '#9ca3af', 500: '#6b7280', 800: '#1f2937', 900: '#111827' },
    indigo: { 900: '#312e81', 950: '#1e1b4b' },
    slate: { 900: '#0f172a' },
    chibi: {
      pink: GAME_STYLE_COLORS.pink,
      yellow: GAME_STYLE_COLORS.yellow,
      blue: GAME_STYLE_COLORS.blue,
      purple: GAME_STYLE_COLORS.purple,
      green: GAME_STYLE_COLORS.green,
      bg: GAME_STYLE_COLORS.panel,
      card: GAME_STYLE_COLORS.card,
      border: GAME_STYLE_COLORS.border,
    },
  };

  const GAME_STYLE_FONTS = {
    family: ['Roboto', 'sans-serif'],
    body: 'Roboto, sans-serif',
    damage: 'bold 16px Roboto, sans-serif',
    stylesheet: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700;800&display=swap',
  };

  const GAME_STYLE_ASSETS = {
    logo: '../Logo.png',
    icons: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  };

  const GAME_CANVAS_STYLES = {
    tierColors: [GAME_STYLE_COLORS.text, GAME_STYLE_COLORS.green, GAME_STYLE_COLORS.blue, GAME_STYLE_COLORS.purple, GAME_STYLE_COLORS.yellow],
    hairColors: {
      newbie: GAME_STYLE_COLORS.orange,
      warrior: GAME_STYLE_COLORS.orange,
      mage: GAME_STYLE_COLORS.violet,
      archer: GAME_STYLE_COLORS.teal,
      assassin: GAME_STYLE_COLORS.dark,
      priest: GAME_STYLE_COLORS.blonde,
    },
    damageColor: GAME_STYLE_COLORS.pink,
    damageFont: GAME_STYLE_FONTS.damage,
  };

  const GAME_COMPONENT_STYLES = {
    '.chibi-font': { fontFamily: GAME_STYLE_FONTS.body },
    '.chibi-panel': {
      background: `linear-gradient(145deg, ${GAME_STYLE_COLORS.panelStart}, ${GAME_STYLE_COLORS.panelEnd})`,
      border: `3px solid ${GAME_STYLE_COLORS.violet}`,
      boxShadow: `0 8px 20px ${GAME_STYLE_COLORS.panelShadow}, inset 0 2px 0 ${GAME_STYLE_COLORS.panelHighlight}`,
      borderRadius: '20px',
    },
    '.chibi-btn': {
      background: `linear-gradient(180deg, ${GAME_STYLE_COLORS.pink} 0%, ${GAME_STYLE_COLORS.buttonEnd} 100%)`,
      border: `2px solid ${GAME_STYLE_COLORS.buttonBorder}`,
      boxShadow: `0 4px 0 ${GAME_STYLE_COLORS.buttonShadow}, inset 0 2px 0 ${GAME_STYLE_COLORS.buttonHighlight}`,
      borderRadius: '14px',
      transition: 'all 0.1s ease',
    },
    '.chibi-btn:hover:not(:disabled)': {
      transform: 'translateY(-2px)',
      filter: 'brightness(1.1)',
      boxShadow: `0 6px 0 ${GAME_STYLE_COLORS.buttonShadow}, inset 0 2px 0 ${GAME_STYLE_COLORS.buttonHighlight}`,
    },
    '.chibi-btn:active:not(:disabled)': {
      transform: 'translateY(2px)',
      boxShadow: `0 2px 0 ${GAME_STYLE_COLORS.buttonShadow}`,
    },
    '.chibi-btn-purple': {
      background: `linear-gradient(180deg, ${GAME_STYLE_COLORS.lavender} 0%, ${GAME_STYLE_COLORS.violet} 100%)`,
      borderColor: GAME_STYLE_COLORS.lavender,
      boxShadow: `0 4px 0 ${GAME_STYLE_COLORS.purpleShadow}`,
    },
    '.chibi-btn-purple:hover:not(:disabled)': { boxShadow: `0 6px 0 ${GAME_STYLE_COLORS.purpleShadow}` },
    '.chibi-btn-purple:active:not(:disabled)': { boxShadow: `0 2px 0 ${GAME_STYLE_COLORS.purpleShadow}` },
    '.chibi-btn-yellow': {
      background: `linear-gradient(180deg, ${GAME_STYLE_COLORS.cream} 0%, ${GAME_STYLE_COLORS.blonde} 100%)`,
      borderColor: GAME_STYLE_COLORS.cream,
      boxShadow: `0 4px 0 ${GAME_STYLE_COLORS.yellowShadow}`,
      color: GAME_STYLE_COLORS.dark,
    },
    '.chibi-btn-yellow:hover:not(:disabled)': { boxShadow: `0 6px 0 ${GAME_STYLE_COLORS.yellowShadow}` },
    '.chibi-btn-yellow:active:not(:disabled)': { boxShadow: `0 2px 0 ${GAME_STYLE_COLORS.yellowShadow}` },
    '.chibi-btn:disabled': { opacity: '0.5', cursor: 'not-allowed', filter: 'grayscale(0.8)', boxShadow: 'none' },
    '.tier-glow-1': { filter: `drop-shadow(0 0 6px ${GAME_STYLE_COLORS.buttonHighlight})` },
    '.tier-glow-2': { filter: `drop-shadow(0 0 10px ${GAME_STYLE_COLORS.greenGlow})` },
    '.tier-glow-3': { filter: `drop-shadow(0 0 14px ${GAME_STYLE_COLORS.blueGlow})` },
    '.tier-glow-4': { filter: `drop-shadow(0 0 18px ${GAME_STYLE_COLORS.purple})` },
    '.tier-glow-5': { filter: `drop-shadow(0 0 25px ${GAME_STYLE_COLORS.yellow})`, animation: 'pulseGlow 1.5s infinite alternate' },
  };

  const GAME_BASE_STYLES = {
    body: {
      backgroundColor: GAME_STYLE_COLORS.background,
      backgroundImage: `radial-gradient(circle at 50% 30%, ${GAME_STYLE_COLORS.backgroundStart} 0%, ${GAME_STYLE_COLORS.backgroundEnd} 100%)`,
      fontFamily: GAME_STYLE_FONTS.body,
      color: GAME_STYLE_COLORS.text,
      userSelect: 'none',
    },
    '@keyframes pulseGlow': {
      '0%': { filter: `drop-shadow(0 0 15px ${GAME_STYLE_COLORS.goldenWing})` },
      '100%': { filter: `drop-shadow(0 0 35px ${GAME_STYLE_COLORS.pink})` },
    },
    '::-webkit-scrollbar': { width: '8px' },
    '::-webkit-scrollbar-track': { background: GAME_STYLE_COLORS.background },
    '::-webkit-scrollbar-thumb': { background: GAME_STYLE_COLORS.violet, borderRadius: '10px' },
  };

  const GAME_INTERFACE_CLASSES = {
    soundEnabled: 'fa-solid fa-volume-high',
    soundDisabled: 'fa-solid fa-volume-xmark text-red-400',
    tabInactive: 'tab-btn flex-1 min-w-[95px] py-2 px-3 rounded-xl font-bold text-xs md:text-sm chibi-font text-gray-400 hover:text-white transition',
    tabActive:
      'tab-btn flex-1 min-w-[95px] py-2 px-3 rounded-xl font-bold text-xs md:text-sm chibi-font text-yellow-300 bg-pink-600/80 border border-pink-400 transition',
    questCard: 'bg-black/40 p-3 rounded-2xl border border-purple-500/30 space-y-2',
    evolutionCard: 'p-3 rounded-2xl border flex items-center justify-between gap-3',
    evolutionCurrent: 'bg-purple-900/60 border-yellow-400',
    evolutionUnlocked: 'bg-black/40 border-purple-500/20 opacity-70',
    evolutionLocked: 'bg-black/20 border-purple-900/40 opacity-40',
    skillCard: 'p-3 rounded-2xl border flex items-center space-x-3',
    skillUnlocked: 'bg-black/50 border-pink-400/40',
    skillLocked: 'bg-black/20 border-purple-900/30 opacity-40',
    skillBadge: 'text-[10px] px-1.5 py-0.5 rounded',
    skillBadgeUnlocked: 'bg-green-950 text-green-300',
    skillBadgeLocked: 'bg-gray-800 text-gray-400',
    ownedSkillCard: 'p-3 rounded-2xl border border-purple-500/30 bg-black/40 space-y-1',
    emptySkills: 'text-xs text-purple-200 md:col-span-2',
    shopCard: 'bg-black/40 p-3 rounded-2xl border border-purple-500/30 flex flex-col justify-between',
  };

  function registerGameStyles(plugin) {
    plugin.addBase(GAME_BASE_STYLES);
    plugin.addComponents(GAME_COMPONENT_STYLES);
  }

  function loadStyleResources() {
    [GAME_STYLE_FONTS.stylesheet, GAME_STYLE_ASSETS.icons].forEach(function (url) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    });
  }

  function applyGameAssets() {
    document.querySelectorAll('[data-game-image]').forEach(function (image) {
      const source = GAME_STYLE_ASSETS[image.dataset.gameImage];
      if (source) image.src = source;
    });
  }

  function setExperienceProgress(element, percentage) {
    element.style.width = `${percentage}%`;
  }

  window.ZWorldAdventure = window.ZWorldAdventure || {};
  window.ZWorldAdventure.Styles = {
    colors: GAME_STYLE_COLORS,
    utilityColors: GAME_UTILITY_COLORS,
    fonts: GAME_STYLE_FONTS,
    assets: GAME_STYLE_ASSETS,
    canvas: GAME_CANVAS_STYLES,
    components: GAME_COMPONENT_STYLES,
    base: GAME_BASE_STYLES,
    classes: GAME_INTERFACE_CLASSES,
    setExperienceProgress: setExperienceProgress,
  };

  tailwind.config = {
    theme: {
      extend: {
        colors: GAME_UTILITY_COLORS,
        fontFamily: { chibi: GAME_STYLE_FONTS.family, sans: GAME_STYLE_FONTS.family },
      },
    },
    plugins: [tailwind.plugin(registerGameStyles)],
  };

  loadStyleResources();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyGameAssets, { once: true });
  } else {
    applyGameAssets();
  }
}