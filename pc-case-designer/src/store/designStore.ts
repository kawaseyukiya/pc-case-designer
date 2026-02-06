// store.ts - Zustand状態管理

import { create } from 'zustand';
import { DesignState, ImageLayer, PanelState } from '../types';
import { CASES } from '../config/cases';

interface DesignStore extends DesignState {
  // Actions
  setCaseId: (caseId: string) => void;
  setCurrentPanel: (panelId: string) => void;
  addImageLayer: (panelId: string, layer: ImageLayer) => void;
  updateLayer: (panelId: string, layerId: string, updates: Partial<ImageLayer>) => void;
  deleteLayer: (panelId: string, layerId: string) => void;
  setSelectedLayer: (layerId: string | null) => void;
  moveLayerUp: (panelId: string, layerId: string) => void;
  moveLayerDown: (panelId: string, layerId: string) => void;
  resetPanel: (panelId: string) => void;
  resetAll: () => void;
  loadFromJson: (state: DesignState) => void;
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => void;
}

const STORAGE_KEY = 'ocs_gear_case_designer_state';

const getInitialPanels = (caseId: string): Record<string, PanelState> => {
  const caseConfig = CASES.find((c) => c.id === caseId);
  if (!caseConfig) return {};
  
  const panels: Record<string, PanelState> = {};
  caseConfig.panels.forEach((panel) => {
    panels[panel.id] = {
      panelId: panel.id,
      layers: [],
    };
  });
  return panels;
};

const initialCaseId = CASES[0]?.id || 'y70_black';

export const useDesignStore = create<DesignStore>((set, get) => ({
  caseId: initialCaseId,
  panels: getInitialPanels(initialCaseId),
  currentPanelId: CASES[0]?.panels[0]?.id || 'panel_front',
  selectedLayerId: null,

  setCaseId: (caseId: string) => {
    set({
      caseId,
      panels: getInitialPanels(caseId),
      currentPanelId: CASES.find((c) => c.id === caseId)?.panels[0]?.id || 'panel_front',
      selectedLayerId: null,
    });
    get().saveToLocalStorage();
  },

  setCurrentPanel: (panelId: string) => {
    set({ currentPanelId: panelId, selectedLayerId: null });
  },

  addImageLayer: (panelId: string, layer: ImageLayer) => {
    const { panels } = get();
    const panel = panels[panelId];
    if (!panel) return;

    const updatedPanel = {
      ...panel,
      layers: [...panel.layers, layer],
    };

    set({
      panels: { ...panels, [panelId]: updatedPanel },
      selectedLayerId: layer.id,
    });
    get().saveToLocalStorage();
  },

  updateLayer: (panelId: string, layerId: string, updates: Partial<ImageLayer>) => {
    const { panels } = get();
    const panel = panels[panelId];
    if (!panel) return;

    const updatedLayers = panel.layers.map((layer) =>
      layer.id === layerId ? { ...layer, ...updates } : layer
    );

    set({
      panels: { ...panels, [panelId]: { ...panel, layers: updatedLayers } },
    });
    get().saveToLocalStorage();
  },

  deleteLayer: (panelId: string, layerId: string) => {
    const { panels, selectedLayerId } = get();
    const panel = panels[panelId];
    if (!panel) return;

    const updatedLayers = panel.layers.filter((layer) => layer.id !== layerId);

    set({
      panels: { ...panels, [panelId]: { ...panel, layers: updatedLayers } },
      selectedLayerId: selectedLayerId === layerId ? null : selectedLayerId,
    });
    get().saveToLocalStorage();
  },

  setSelectedLayer: (layerId: string | null) => {
    set({ selectedLayerId: layerId });
  },

  moveLayerUp: (panelId: string, layerId: string) => {
    const { panels } = get();
    const panel = panels[panelId];
    if (!panel) return;

    const layers = [...panel.layers];
    const index = layers.findIndex((l) => l.id === layerId);
    if (index === -1 || index === layers.length - 1) return;

    [layers[index], layers[index + 1]] = [layers[index + 1], layers[index]];

    set({
      panels: { ...panels, [panelId]: { ...panel, layers } },
    });
    get().saveToLocalStorage();
  },

  moveLayerDown: (panelId: string, layerId: string) => {
    const { panels } = get();
    const panel = panels[panelId];
    if (!panel) return;

    const layers = [...panel.layers];
    const index = layers.findIndex((l) => l.id === layerId);
    if (index <= 0) return;

    [layers[index], layers[index - 1]] = [layers[index - 1], layers[index]];

    set({
      panels: { ...panels, [panelId]: { ...panel, layers } },
    });
    get().saveToLocalStorage();
  },

  resetPanel: (panelId: string) => {
    const { panels } = get();
    const panel = panels[panelId];
    if (!panel) return;

    set({
      panels: { ...panels, [panelId]: { ...panel, layers: [] } },
      selectedLayerId: null,
    });
    get().saveToLocalStorage();
  },

  resetAll: () => {
    const { caseId } = get();
    set({
      panels: getInitialPanels(caseId),
      selectedLayerId: null,
    });
    get().saveToLocalStorage();
  },

  loadFromJson: (state: DesignState) => {
    set({
      caseId: state.caseId,
      panels: state.panels,
      currentPanelId: state.currentPanelId,
      selectedLayerId: null,
    });
    get().saveToLocalStorage();
  },

  saveToLocalStorage: () => {
    const { caseId, panels, currentPanelId } = get();
    const state: DesignState = {
      caseId,
      panels,
      currentPanelId,
      selectedLayerId: null,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  loadFromLocalStorage: () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const state: DesignState = JSON.parse(saved);
        set({
          caseId: state.caseId,
          panels: state.panels,
          currentPanelId: state.currentPanelId,
          selectedLayerId: null,
        });
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
    }
  },
}));
