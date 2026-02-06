// CanvasEditor.tsx - Konvaベースのキャンバス編集コンポーネント

import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Circle } from 'react-konva';
import Konva from 'konva';
import { useDesignStore } from '../store/designStore';
import { getCaseById } from '../config/cases';
import useImage from '../hooks/useImage';

interface CanvasEditorProps {
  editMode?: boolean;
  onMaskPointsChange?: (points: number[]) => void;
}

const CanvasEditor: React.FC<CanvasEditorProps> = ({ editMode = false, onMaskPointsChange }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  
  const {
    caseId,
    panels,
    currentPanelId,
    selectedLayerId,
    setSelectedLayer,
    updateLayer,
  } = useDesignStore();

  const caseConfig = getCaseById(caseId);
  const currentPanel = caseConfig?.panels.find((p) => p.id === currentPanelId);
  const panelState = panels[currentPanelId];

  // テンプレート画像の読み込み
  const [templateImage] = useImage(caseConfig?.templateImagePath || '');

  // マスク編集用の状態
  const [maskPoints, setMaskPoints] = useState<number[]>([]);
  const [draggingPointIndex, setDraggingPointIndex] = useState<number | null>(null);

  // テンプレート画像の読み込み後にサイズを設定
  useEffect(() => {
    if (templateImage) {
      const maxWidth = 800;
      const maxHeight = 600;
      const scale = Math.min(maxWidth / templateImage.width, maxHeight / templateImage.height);
      setDimensions({
        width: templateImage.width * scale,
        height: templateImage.height * scale,
      });

      // マスクポイントを初期化（編集モードの場合）
      if (editMode && currentPanel) {
        const points: number[] = [];
        for (let i = 0; i < currentPanel.polygonNormalizedPoints.length; i += 2) {
          const nx = currentPanel.polygonNormalizedPoints[i];
          const ny = currentPanel.polygonNormalizedPoints[i + 1];
          points.push(nx * dimensions.width, ny * dimensions.height);
        }
        setMaskPoints(points);
      }
    }
  }, [templateImage, editMode, currentPanel, dimensions.width, dimensions.height]);

  // レイヤーの画像を読み込む
  const LayerImage: React.FC<{ layer: any }> = ({ layer }) => {
    const [image] = useImage(layer.url);
    
    if (!image) return null;

    return (
      <KonvaImage
        image={image}
        x={layer.x}
        y={layer.y}
        width={layer.width}
        height={layer.height}
        rotation={layer.rotation}
        scaleX={layer.scaleX}
        scaleY={layer.scaleY}
        opacity={layer.opacity}
        draggable={!editMode && selectedLayerId === layer.id}
        onClick={() => setSelectedLayer(layer.id)}
        onTap={() => setSelectedLayer(layer.id)}
        onDragEnd={(e) => {
          updateLayer(currentPanelId, layer.id, {
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={(e) => {
          const node = e.target;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();

          updateLayer(currentPanelId, layer.id, {
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            scaleX,
            scaleY,
          });
        }}
      />
    );
  };

  // マスクポイントのドラッグハンドラ
  const handlePointDragMove = (index: number, e: Konva.KonvaEventObject<DragEvent>) => {
    const newPoints = [...maskPoints];
    newPoints[index] = e.target.x();
    newPoints[index + 1] = e.target.y();
    setMaskPoints(newPoints);
  };

  const handlePointDragEnd = () => {
    setDraggingPointIndex(null);
    
    // 正規化座標に変換して親に通知
    if (onMaskPointsChange && dimensions.width > 0) {
      const normalized: number[] = [];
      for (let i = 0; i < maskPoints.length; i += 2) {
        normalized.push(maskPoints[i] / dimensions.width);
        normalized.push(maskPoints[i + 1] / dimensions.height);
      }
      onMaskPointsChange(normalized);
    }
  };

  if (!caseConfig || !currentPanel || !panelState) {
    return <div>ケース情報を読み込んでいます...</div>;
  }

  return (
    <div style={{ border: '2px solid #333', borderRadius: '8px', overflow: 'hidden', background: '#f0f0f0' }}>
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        onClick={(e) => {
          // 背景クリックで選択解除
          if (e.target === e.target.getStage()) {
            setSelectedLayer(null);
          }
        }}
      >
        <Layer>
          {/* テンプレート画像 */}
          {templateImage && (
            <KonvaImage
              image={templateImage}
              width={dimensions.width}
              height={dimensions.height}
              listening={false}
            />
          )}

          {/* マスク領域の表示（半透明オーバーレイ） */}
          {!editMode && currentPanel && (
            <Line
              points={currentPanel.polygonNormalizedPoints.map((p, i) => 
                i % 2 === 0 ? p * dimensions.width : p * dimensions.height
              )}
              closed
              stroke="rgba(0, 255, 0, 0.5)"
              strokeWidth={2}
              dash={[10, 5]}
              listening={false}
            />
          )}

          {/* レイヤー画像（マスクでクリップ） */}
          {panelState.layers.map((layer) => (
            <LayerImage key={layer.id} layer={layer} />
          ))}

          {/* マスク編集モード用のポイント表示 */}
          {editMode && maskPoints.length > 0 && (
            <>
              <Line
                points={maskPoints}
                closed
                stroke="red"
                strokeWidth={3}
                listening={false}
              />
              {maskPoints.map((_, i) => {
                if (i % 2 !== 0) return null;
                return (
                  <Circle
                    key={i}
                    x={maskPoints[i]}
                    y={maskPoints[i + 1]}
                    radius={8}
                    fill={draggingPointIndex === i ? 'yellow' : 'red'}
                    stroke="white"
                    strokeWidth={2}
                    draggable
                    onDragStart={() => setDraggingPointIndex(i)}
                    onDragMove={(e) => handlePointDragMove(i, e)}
                    onDragEnd={handlePointDragEnd}
                  />
                );
              })}
            </>
          )}
        </Layer>
      </Stage>
    </div>
  );
};

export default CanvasEditor;
