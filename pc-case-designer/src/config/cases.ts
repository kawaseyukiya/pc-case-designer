// cases.ts - ケース定義とガラス面マスク設定

export interface PanelConfig {
  id: string;
  label: string;
  // 正規化座標（0-1の範囲）でポリゴンの頂点を定義
  polygonNormalizedPoints: number[];
  exportSize: {
    width: number;
    height: number;
  };
  safeMargin?: number; // 印刷用の余白（ピクセル）
}

export interface CaseConfig {
  id: string;
  label: string;
  templateImagePath: string;
  panels: PanelConfig[];
}

// HYTE Y70 (Black) のガラス面マスク定義
// 画像を見て概算で定義（後で ?edit=1 モードで調整可能）
const y70BlackPanels: PanelConfig[] = [
  {
    id: 'panel_front',
    label: '前面ガラス',
    // 前面の大きなガラス面（左側）
    polygonNormalizedPoints: [
      0.08, 0.25,  // 左上
      0.42, 0.20,  // 右上
      0.42, 0.85,  // 右下
      0.08, 0.90,  // 左下
    ],
    exportSize: { width: 800, height: 1200 },
    safeMargin: 20,
  },
  {
    id: 'panel_side',
    label: '側面ガラス',
    // 右側のガラス面
    polygonNormalizedPoints: [
      0.55, 0.15,  // 左上
      0.92, 0.22,  // 右上
      0.92, 0.88,  // 右下
      0.55, 0.88,  // 左下
    ],
    exportSize: { width: 700, height: 1200 },
    safeMargin: 20,
  },
  {
    id: 'panel_corner_or_display',
    label: 'コーナー/ディスプレイ面',
    // 中央の縦ストリップ（タッチパネル領域）
    polygonNormalizedPoints: [
      0.44, 0.20,  // 左上
      0.53, 0.16,  // 右上
      0.53, 0.88,  // 右下
      0.44, 0.88,  // 左下
    ],
    exportSize: { width: 200, height: 1200 },
    safeMargin: 10,
  },
];

// HYTE Y70 (White) - 同じ形状なので座標は黒と同じ
const y70WhitePanels: PanelConfig[] = y70BlackPanels;

// DARKFLASH DS900 (White) のガラス面マスク定義
const ds900Panels: PanelConfig[] = [
  {
    id: 'panel_front',
    label: '前面ガラス',
    // 前面の大きなガラス
    polygonNormalizedPoints: [
      0.05, 0.12,  // 左上
      0.48, 0.08,  // 右上
      0.48, 0.92,  // 右下
      0.05, 0.95,  // 左下
    ],
    exportSize: { width: 900, height: 1400 },
    safeMargin: 20,
  },
  {
    id: 'panel_side',
    label: '側面ガラス',
    // 右側のガラス面
    polygonNormalizedPoints: [
      0.52, 0.08,  // 左上
      0.95, 0.15,  // 右上
      0.95, 0.93,  // 右下
      0.52, 0.92,  // 左下
    ],
    exportSize: { width: 800, height: 1400 },
    safeMargin: 20,
  },
];

export const CASES: CaseConfig[] = [
  {
    id: 'y70_black',
    label: 'HYTE Y70 (Black)',
    templateImagePath: '/templates/Y70-Black-1.jpg',
    panels: y70BlackPanels,
  },
  {
    id: 'y70_white',
    label: 'HYTE Y70 (White)',
    templateImagePath: '/templates/Y70-Snow-White-1-700x700.jpg',
    panels: y70WhitePanels,
  },
  {
    id: 'ds900_white',
    label: 'DARKFLASH DS900 (White)',
    templateImagePath: '/templates/K0001680596.jpg',
    panels: ds900Panels,
  },
];

export const getCaseById = (id: string): CaseConfig | undefined => {
  return CASES.find((c) => c.id === id);
};
