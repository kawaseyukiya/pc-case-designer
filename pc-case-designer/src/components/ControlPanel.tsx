// ControlPanel.tsx - 左側の操作パネル

import React, { useRef } from 'react';
import { useDesignStore } from '../store/designStore';
import { CASES, getCaseById } from '../config/cases';
import { loadImage, generateUniqueId } from '../utils/imageUtils';
import { ImageLayer } from '../types';

const ControlPanel: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const {
    caseId,
    setCaseId,
    currentPanelId,
    setCurrentPanel,
    panels,
    selectedLayerId,
    addImageLayer,
    updateLayer,
    deleteLayer,
    moveLayerUp,
    moveLayerDown,
    resetPanel,
    resetAll,
  } = useDesignStore();

  const caseConfig = getCaseById(caseId);
  const currentPanel = caseConfig?.panels.find((p) => p.id === currentPanelId);
  const panelState = panels[currentPanelId];
  const selectedLayer = panelState?.layers.find((l) => l.id === selectedLayerId);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    try {
      const file = files[0];
      const img = await loadImage(file);
      
      const newLayer: ImageLayer = {
        id: generateUniqueId(),
        url: img.src,
        x: 100,
        y: 100,
        width: img.width,
        height: img.height,
        rotation: 0,
        scaleX: 0.3,
        scaleY: 0.3,
        opacity: 1,
        zIndex: panelState.layers.length,
      };

      addImageLayer(currentPanelId, newLayer);
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div style={{ 
      width: '320px', 
      padding: '20px', 
      background: '#f8f9fa', 
      borderRight: '1px solid #ddd',
      overflowY: 'auto',
      height: '100vh'
    }}>
      <h2 style={{ marginTop: 0, fontSize: '20px', marginBottom: '20px' }}>
        PCケース デザインツール
      </h2>

      {/* ケース選択 */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>
          ケース選択
        </label>
        <select
          value={caseId}
          onChange={(e) => setCaseId(e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        >
          {CASES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* 面タブ */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>
          編集する面
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {caseConfig?.panels.map((panel) => (
            <button
              key={panel.id}
              onClick={() => setCurrentPanel(panel.id)}
              style={{
                padding: '10px',
                background: currentPanelId === panel.id ? '#007bff' : '#fff',
                color: currentPanelId === panel.id ? '#fff' : '#333',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentPanelId === panel.id ? 'bold' : 'normal',
              }}
            >
              {panel.label}
            </button>
          ))}
        </div>
      </div>

      {/* 画像アップロード */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>
          画像を追加
        </label>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          style={{
            border: '2px dashed #007bff',
            borderRadius: '8px',
            padding: '30px',
            textAlign: 'center',
            background: '#fff',
            cursor: 'pointer',
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <p style={{ margin: 0, color: '#666' }}>
            ドラッグ&ドロップ<br />または<br />クリックして選択
          </p>
          <p style={{ fontSize: '12px', color: '#999', margin: '8px 0 0 0' }}>
            JPEG, PNG, WebP (最大15MB)
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={(e) => handleFileSelect(e.target.files)}
        />
      </div>

      {/* 選択中レイヤーの操作 */}
      {selectedLayer && (
        <div style={{ marginBottom: '20px', padding: '15px', background: '#fff', borderRadius: '8px' }}>
          <h3 style={{ marginTop: 0, fontSize: '16px', marginBottom: '12px' }}>
            選択中の画像
          </h3>

          {/* 回転 */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>
              回転: {Math.round(selectedLayer.rotation)}°
            </label>
            <input
              type="range"
              min="0"
              max="360"
              value={selectedLayer.rotation}
              onChange={(e) =>
                updateLayer(currentPanelId, selectedLayer.id, {
                  rotation: Number(e.target.value),
                })
              }
              style={{ width: '100%' }}
            />
          </div>

          {/* 拡大縮小 */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>
              サイズ: {(selectedLayer.scaleX * 100).toFixed(0)}%
            </label>
            <input
              type="range"
              min="10"
              max="200"
              value={selectedLayer.scaleX * 100}
              onChange={(e) => {
                const scale = Number(e.target.value) / 100;
                updateLayer(currentPanelId, selectedLayer.id, {
                  scaleX: scale,
                  scaleY: scale,
                });
              }}
              style={{ width: '100%' }}
            />
          </div>

          {/* 透明度 */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>
              透明度: {(selectedLayer.opacity * 100).toFixed(0)}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={selectedLayer.opacity * 100}
              onChange={(e) =>
                updateLayer(currentPanelId, selectedLayer.id, {
                  opacity: Number(e.target.value) / 100,
                })
              }
              style={{ width: '100%' }}
            />
          </div>

          {/* レイヤー操作ボタン */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
            <button
              onClick={() => moveLayerUp(currentPanelId, selectedLayer.id)}
              style={{
                flex: 1,
                padding: '8px',
                background: '#28a745',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              前面へ
            </button>
            <button
              onClick={() => moveLayerDown(currentPanelId, selectedLayer.id)}
              style={{
                flex: 1,
                padding: '8px',
                background: '#ffc107',
                color: '#333',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              背面へ
            </button>
          </div>

          <button
            onClick={() => deleteLayer(currentPanelId, selectedLayer.id)}
            style={{
              width: '100%',
              padding: '8px',
              background: '#dc3545',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            削除
          </button>
        </div>
      )}

      {/* リセットボタン */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => {
            if (confirm('この面の画像をすべて削除しますか?')) {
              resetPanel(currentPanelId);
            }
          }}
          style={{
            width: '100%',
            padding: '10px',
            background: '#6c757d',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: '8px',
          }}
        >
          この面をリセット
        </button>
        
        <button
          onClick={() => {
            if (confirm('全ての面の画像を削除しますか?')) {
              resetAll();
            }
          }}
          style={{
            width: '100%',
            padding: '10px',
            background: '#6c757d',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          全てリセット
        </button>
      </div>

      {/* レイヤーリスト */}
      {panelState && panelState.layers.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '10px' }}>
            レイヤー一覧 ({panelState.layers.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[...panelState.layers].reverse().map((layer, idx) => (
              <div
                key={layer.id}
                onClick={() => useDesignStore.getState().setSelectedLayer(layer.id)}
                style={{
                  padding: '8px',
                  background: selectedLayerId === layer.id ? '#e3f2fd' : '#fff',
                  border: selectedLayerId === layer.id ? '2px solid #007bff' : '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                レイヤー {panelState.layers.length - idx}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;
