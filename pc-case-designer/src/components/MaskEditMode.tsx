// MaskEditMode.tsx - マスク座標編集モード (?edit=1)

import React, { useState } from 'react';
import { useDesignStore } from '../store/designStore';
import { getCaseById } from '../config/cases';
import CanvasEditor from './CanvasEditor';

const MaskEditMode: React.FC = () => {
  const { caseId, currentPanelId, setCurrentPanel } = useDesignStore();
  const caseConfig = getCaseById(caseId);
  const currentPanel = caseConfig?.panels.find((p) => p.id === currentPanelId);
  
  const [normalizedPoints, setNormalizedPoints] = useState<number[]>(
    currentPanel?.polygonNormalizedPoints || []
  );

  const handleMaskPointsChange = (points: number[]) => {
    setNormalizedPoints(points);
  };

  const copyToClipboard = () => {
    const code = `polygonNormalizedPoints: [
${normalizedPoints.map((p, i) => 
  i % 2 === 0 
    ? `  ${p.toFixed(4)}, ${normalizedPoints[i + 1].toFixed(4)},  // 点${i / 2 + 1}`
    : ''
).filter(Boolean).join('\n')}
],`;
    navigator.clipboard.writeText(code);
    alert('座標をコピーしました！cases.ts に貼り付けてください。');
  };

  if (!caseConfig || !currentPanel) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* 左: コントロール */}
      <div style={{ 
        width: '300px', 
        padding: '20px', 
        background: '#fff3cd',
        borderRight: '2px solid #ffc107',
        overflowY: 'auto'
      }}>
        <h2 style={{ marginTop: 0, color: '#856404' }}>
          🛠️ マスク編集モード
        </h2>
        
        <div style={{ 
          background: '#fff', 
          padding: '15px', 
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #ffc107'
        }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>
            <strong>使い方:</strong>
          </p>
          <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
            <li>赤い点をドラッグして調整</li>
            <li>調整後、下のボタンで座標をコピー</li>
            <li>cases.ts に貼り付け</li>
          </ol>
        </div>

        {/* 面タブ */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>
            編集する面
          </label>
          {caseConfig.panels.map((panel) => (
            <button
              key={panel.id}
              onClick={() => setCurrentPanel(panel.id)}
              style={{
                display: 'block',
                width: '100%',
                padding: '10px',
                marginBottom: '6px',
                background: currentPanelId === panel.id ? '#007bff' : '#fff',
                color: currentPanelId === panel.id ? '#fff' : '#333',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {panel.label}
            </button>
          ))}
        </div>

        {/* 座標表示 */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>
            正規化座標
          </label>
          <pre style={{
            background: '#f8f9fa',
            padding: '10px',
            borderRadius: '4px',
            fontSize: '11px',
            overflow: 'auto',
            maxHeight: '200px',
            border: '1px solid #ddd',
          }}>
{`polygonNormalizedPoints: [
${normalizedPoints.map((p, i) => 
  i % 2 === 0 
    ? `  ${p.toFixed(4)}, ${normalizedPoints[i + 1].toFixed(4)},`
    : ''
).filter(Boolean).join('\n')}
]`}
          </pre>
        </div>

        <button
          onClick={copyToClipboard}
          style={{
            width: '100%',
            padding: '12px',
            background: '#28a745',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          📋 座標をコピー
        </button>
      </div>

      {/* 右: キャンバス */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#f0f0f0',
        padding: '20px'
      }}>
        <CanvasEditor 
          editMode={true}
          onMaskPointsChange={handleMaskPointsChange}
        />
      </div>
    </div>
  );
};

export default MaskEditMode;
