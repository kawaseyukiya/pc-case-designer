// App.tsx - メインアプリケーション

import React, { useEffect } from 'react';
import { useDesignStore } from './store/designStore';
import ControlPanel from './components/ControlPanel';
import CanvasEditor from './components/CanvasEditor';
import ExportPanel from './components/ExportPanel';
import MaskEditMode from './components/MaskEditMode';

const App: React.FC = () => {
  const { loadFromLocalStorage } = useDesignStore();

  // URLパラメータチェック
  const params = new URLSearchParams(window.location.search);
  const isEditMode = params.get('edit') === '1';

  // 初回読み込み時にlocalStorageから復元
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  // マスク編集モード
  if (isEditMode) {
    return <MaskEditMode />;
  }

  // 通常の編集モード
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* 左: コントロールパネル */}
      <ControlPanel />

      {/* 右: キャンバス */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        background: '#e9ecef',
        paddingBottom: '80px'
      }}>
        <div style={{ 
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          overflowY: 'auto'
        }}>
          <CanvasEditor />
        </div>
      </div>

      {/* 下部: エクスポートパネル */}
      <ExportPanel />
    </div>
  );
};

export default App;
