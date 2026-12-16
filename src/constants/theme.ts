export const Colors = {
  // Backgrounds - near-black with blue tint (classic SNES RPG)
  bg: '#080810',
  bgSecondary: '#0f0f20',
  bgCard: '#101028',

  // Borders - blue accent
  border: '#3a6bb8',
  borderDim: '#1e3355',
  borderHighlight: '#5588cc',

  // Pixel shadow
  shadowDark: '#000000',

  // Gold
  gold: '#c8a030',
  goldDim: '#7a6018',

  // Text
  text: '#ffffff',
  textDim: '#8888aa',
  textDark: '#000000',
  white: '#ffffff',

  // Status colors - muted, reduced palette
  green: '#44aa55',
  red: '#cc3344',
  blue: '#4477cc',
  purple: '#7755aa',
  orange: '#b87830',

  // Rarity colors - same 4 semantic colors
  rarityCommon: '#888888',
  rarityRare: '#4477cc',
  rarityEpic: '#7755aa',
  rarityLegendary: '#c8a030',

  // Difficulty colors - natural gradient F(gray)→S(gold)
  diffF: '#555566',
  diffE: '#44aa55',
  diffD: '#4477cc',
  diffC: '#b87830',
  diffB: '#cc3344',
  diffA: '#7755aa',
  diffS: '#c8a030',
};

// ギルドホール調（新デザイン）の配色。ドット枠・ボタン・演出で使う
export const Guild = {
  outline: '#170f26',

  // ウィンドウ
  window: '#1b1740',
  windowInner: '#2b2460',
  windowText: '#f6f5ff',
  windowDim: '#c3bbe6',
  ring: '#5a4f9a',
  backdrop: '#1f184d',
  scrim: 'rgba(13,10,30,0.82)',

  // 会話ウィンドウ
  talk: '#f6f5ff',
  talkText: '#1b1740',
  talkRing: '#24479f',

  // 金・報酬
  gold: '#f1c232',
  goldLight: '#fff0a0',
  goldDark: '#b4831f',
  goldText: '#2a1608',
  statUp: '#7fe08c',
  barEmpty: '#3a3168',

  // サブボタン
  indigo: '#4a3f8c',
  indigoLight: '#7d70cc',
  indigoDark: '#2f2763',

  // 依頼書
  paper: '#f0e6c0',
  paperEdge: '#cdbd8a',
  paperText: '#2a1b12',
  paperDim: '#5c4326',
  stamp: '#c22633',
};

export const Fonts = {
  mono: 'BestTen-DOT',
  monoBold: 'BestTen-DOT_Bold',
  size: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 24,
    title: 28,
  },
  // BestTen-DOTは10ドット格子のフォント。格子に合う大きさだけを使うとにじみにくい
  pixel: {
    sm: 15,
    md: 20,
    lg: 30,
    xl: 40,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};
