// types.ts - アプリケーション全体の型定義

export interface ImageLayer {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  zIndex: number;
}

export interface PanelState {
  panelId: string;
  layers: ImageLayer[];
}

export interface DesignState {
  caseId: string;
  panels: Record<string, PanelState>;
  currentPanelId: string;
  selectedLayerId: string | null;
}

export interface ExportData {
  type: 'OCS_GEAR_CASE_DESIGN_EXPORT';
  payload: {
    caseId: string;
    timestamp: string;
    mockup: {
      dataUrl: string;
      width: number;
      height: number;
    };
    panels: Record<string, {
      dataUrl: string;
      width: number;
      height: number;
    }>;
    editState: DesignState;
  };
}
