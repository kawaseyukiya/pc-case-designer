// exportUtils.ts - PNG書き出しとWix連携

import Konva from 'konva';
import { ExportData } from '../types';
import { CaseConfig, PanelConfig } from '../config/cases';

// Canvas要素から高品質PNG DataURLを生成
export const canvasToDataUrl = (canvas: HTMLCanvasElement, quality = 1.0): string => {
  return canvas.toDataURL('image/png', quality);
};

// Konva Stageから指定領域のPNGを書き出し
export const exportStageRegion = (
  stage: Konva.Stage,
  x: number,
  y: number,
  width: number,
  height: number,
  pixelRatio = 2
): string => {
  const dataUrl = stage.toDataURL({
    x,
    y,
    width,
    height,
    pixelRatio,
  });
  return dataUrl;
};

// ポリゴンマスク内のレイヤーのみを透明背景PNGとして書き出し
export const exportPanelWithMask = (
  layers: any[],
  panelConfig: PanelConfig,
  templateWidth: number,
  templateHeight: number
): string => {
  // 一時的なステージを作成
  const tempStage = new Konva.Stage({
    container: document.createElement('div'),
    width: panelConfig.exportSize.width,
    height: panelConfig.exportSize.height,
  });

  const layer = new Konva.Layer();
  tempStage.add(layer);

  // マスク用のポリゴンを作成（実座標に変換）
  const points: number[] = [];
  for (let i = 0; i < panelConfig.polygonNormalizedPoints.length; i += 2) {
    const nx = panelConfig.polygonNormalizedPoints[i];
    const ny = panelConfig.polygonNormalizedPoints[i + 1];
    points.push(nx * templateWidth, ny * templateHeight);
  }

  // ポリゴンの境界ボックスを計算
  const xs = points.filter((_, i) => i % 2 === 0);
  const ys = points.filter((_, i) => i % 2 === 1);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const boundWidth = maxX - minX;
  const boundHeight = maxY - minY;

  // スケール計算（exportSizeに合わせる）
  const scaleX = panelConfig.exportSize.width / boundWidth;
  const scaleY = panelConfig.exportSize.height / boundHeight;
  const scale = Math.min(scaleX, scaleY);

  // レイヤー内の画像を描画（マスク領域内のみ）
  layers.forEach((imgLayer) => {
    const img = new Konva.Image({
      image: imgLayer.image,
      x: (imgLayer.x - minX) * scale,
      y: (imgLayer.y - minY) * scale,
      width: imgLayer.width * scale,
      height: imgLayer.height * scale,
      rotation: imgLayer.rotation,
      scaleX: imgLayer.scaleX,
      scaleY: imgLayer.scaleY,
      opacity: imgLayer.opacity,
    });
    layer.add(img);
  });

  layer.draw();
  const dataUrl = tempStage.toDataURL({ pixelRatio: 2 });
  
  tempStage.destroy();
  return dataUrl;
};

// Wixへのエクスポートデータ送信
export const sendToWix = (exportData: ExportData, targetOrigin = '*') => {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(exportData, targetOrigin);
    console.log('📤 Data sent to Wix (parent window):', exportData);
  } else {
    console.warn('⚠️ Not in iframe - data not sent to parent');
    console.log('Export data:', exportData);
  }
};

// JSONファイルとしてダウンロード
export const downloadJson = (data: any, filename: string) => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// DataURLからダウンロード
export const downloadDataUrl = (dataUrl: string, filename: string) => {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
};
