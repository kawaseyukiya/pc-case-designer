// ExportPanel.tsx - 書き出しとWix連携

import React, { useRef, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Line } from 'react-konva';
import Konva from 'konva';
import { useDesignStore } from '../store/designStore';
import { getCaseById } from '../config/cases';
import { sendToWix, downloadDataUrl, downloadJson } from '../utils/exportUtils';
import { ExportData } from '../types';
import useImage from '../hooks/useImage';

const ExportPanel: React.FC = () => {
  const stageRef = useRef<Konva.Stage>(null);
  const [exporting, setExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  const { caseId, panels } = useDesignStore();
  const caseConfig = getCaseById(caseId);

  const [templateImage] = useImage(caseConfig?.templateImagePath || '');

  const handleExport = async () => {
    if (!caseConfig || !templateImage) {
      alert('テンプレート画像が読み込まれていません');
      return;
    }

    setExporting(true);
    setExportComplete(false);

    try {
      const templateWidth = templateImage.width;
      const templateHeight = templateImage.height;

      // モックアップPNG生成（全面合成）
      const mockupCanvas = document.createElement('canvas');
      mockupCanvas.width = templateWidth;
      mockupCanvas.height = templateHeight;
      const ctx = mockupCanvas.getContext('2d')!;
      
      // テンプレート画像を描画
      ctx.drawImage(templateImage, 0, 0);

      // 各面のレイヤーを描画
      for (const panelConfig of caseConfig.panels) {
        const panelState = panels[panelConfig.id];
        if (!panelState || panelState.layers.length === 0) continue;

        for (const layer of panelState.layers) {
          const img = await loadImageFromUrl(layer.url);
          
          ctx.save();
          ctx.globalAlpha = layer.opacity;
          ctx.translate(layer.x, layer.y);
          ctx.rotate((layer.rotation * Math.PI) / 180);
          ctx.scale(layer.scaleX, layer.scaleY);
          ctx.drawImage(img, 0, 0, layer.width, layer.height);
          ctx.restore();
        }
      }

      const mockupDataUrl = mockupCanvas.toDataURL('image/png');

      // 各面のPNG生成（透明背景、マスク内のみ）
      const panelPngs: Record<string, { dataUrl: string; width: number; height: number }> = {};

      for (const panelConfig of caseConfig.panels) {
        const panelState = panels[panelConfig.id];
        if (!panelState || panelState.layers.length === 0) continue;

        // 面ごとのPNG生成
        const panelCanvas = document.createElement('canvas');
        panelCanvas.width = panelConfig.exportSize.width;
        panelCanvas.height = panelConfig.exportSize.height;
        const panelCtx = panelCanvas.getContext('2d')!;

        // マスク領域の境界ボックスを計算
        const points: number[] = [];
        for (let i = 0; i < panelConfig.polygonNormalizedPoints.length; i += 2) {
          const nx = panelConfig.polygonNormalizedPoints[i];
          const ny = panelConfig.polygonNormalizedPoints[i + 1];
          points.push(nx * templateWidth, ny * templateHeight);
        }

        const xs = points.filter((_, i) => i % 2 === 0);
        const ys = points.filter((_, i) => i % 2 === 1);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);
        const boundWidth = maxX - minX;
        const boundHeight = maxY - minY;

        const scale = Math.min(
          panelConfig.exportSize.width / boundWidth,
          panelConfig.exportSize.height / boundHeight
        );

        // レイヤーを描画
        for (const layer of panelState.layers) {
          const img = await loadImageFromUrl(layer.url);
          
          panelCtx.save();
          panelCtx.globalAlpha = layer.opacity;
          panelCtx.translate((layer.x - minX) * scale, (layer.y - minY) * scale);
          panelCtx.rotate((layer.rotation * Math.PI) / 180);
          panelCtx.scale(layer.scaleX * scale, layer.scaleY * scale);
          panelCtx.drawImage(img, 0, 0, layer.width, layer.height);
          panelCtx.restore();
        }

        panelPngs[panelConfig.id] = {
          dataUrl: panelCanvas.toDataURL('image/png'),
          width: panelConfig.exportSize.width,
          height: panelConfig.exportSize.height,
        };
      }

      // Wixへのエクスポートデータ作成
      const exportData: ExportData = {
        type: 'OCS_GEAR_CASE_DESIGN_EXPORT',
        payload: {
          caseId,
          timestamp: new Date().toISOString(),
          mockup: {
            dataUrl: mockupDataUrl,
            width: templateWidth,
            height: templateHeight,
          },
          panels: panelPngs,
          editState: {
            caseId,
            panels,
            currentPanelId: useDesignStore.getState().currentPanelId,
            selectedLayerId: null,
          },
        },
      };

      // Wixに送信
      sendToWix(exportData);

      setExportComplete(true);
      
      // モックアップをダウンロード
      downloadDataUrl(mockupDataUrl, `${caseId}_mockup.png`);

    } catch (error) {
      console.error('Export error:', error);
      alert('書き出しに失敗しました: ' + (error as Error).message);
    } finally {
      setExporting(false);
    }
  };

  const loadImageFromUrl = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  };

  const handleExportJson = () => {
    const state = {
      caseId,
      panels,
      currentPanelId: useDesignStore.getState().currentPanelId,
      selectedLayerId: null,
    };
    downloadJson(state, `${caseId}_design.json`);
  };

  const handleImportJson = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const state = JSON.parse(event.target?.result as string);
          useDesignStore.getState().loadFromJson(state);
          alert('デザインを読み込みました');
        } catch (error) {
          alert('JSONの読み込みに失敗しました');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 320,
      right: 0,
      background: '#fff',
      borderTop: '2px solid #ddd',
      padding: '15px 20px',
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
    }}>
      <button
        onClick={handleExport}
        disabled={exporting}
        style={{
          padding: '12px 24px',
          background: exporting ? '#ccc' : '#28a745',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: exporting ? 'not-allowed' : 'pointer',
        }}
      >
        {exporting ? '書き出し中...' : '📤 PNG書き出し & Wixへ送信'}
      </button>

      {exportComplete && (
        <span style={{ color: '#28a745', fontWeight: 'bold' }}>
          ✓ 書き出し完了！
        </span>
      )}

      <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
        <button
          onClick={handleExportJson}
          style={{
            padding: '10px 16px',
            background: '#17a2b8',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          JSONエクスポート
        </button>

        <button
          onClick={handleImportJson}
          style={{
            padding: '10px 16px',
            background: '#6c757d',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          JSONインポート
        </button>
      </div>
    </div>
  );
};

export default ExportPanel;
