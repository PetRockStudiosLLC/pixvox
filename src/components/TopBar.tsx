import React, { useState, useRef, useEffect } from "react";
import { PixVoxWordmark } from "./Brand";
import {
  IconSave,
  IconLoad,
  IconExport,
  IconUndo,
  IconRedo,
  IconTrash,
  IconGrid,
  IconCube,
  IconChevronDown
} from "./Icons";

interface TopBarProps {
  onNew: () => void;
  onSave: () => void;
  onSaveProject: () => void;
  onLoadProject: () => void;
  onLoadDemo: () => void;
  onImportModel: () => void;
  onVoxelizeModel: () => void;
  hasImportedModel: boolean;
  onImportAnimation: (format: "json" | "abc") => void;
  onExportGLTF: () => void;
  onExportN64: () => void;
  onExportAnimationJSON: () => void;
  onExportAlembicABC: (compress: "delta" | "snapshot") => void;
  onExportFrameSequence: () => void;
  onExportPNG: () => void;
  onExportSpriteSheet: () => void;
  onExportGIF: () => void;
  onClear: () => void;
  onUndo: () => void;
  onRedo: () => void;
  renderMode: "2d" | "3d";
  onToggleRenderMode: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const TopBar: React.FC<TopBarProps> = ({
  onNew,
  onSave,
  onSaveProject,
  onLoadProject,
  onLoadDemo,
  onImportModel,
  onVoxelizeModel,
  hasImportedModel,
  onImportAnimation,
  onExportGLTF,
  onExportN64,
  onExportAnimationJSON,
  onExportAlembicABC,
  onExportFrameSequence,
  onExportPNG,
  onExportSpriteSheet,
  onExportGIF,
  onClear,
  onUndo,
  onRedo,
  renderMode,
  onToggleRenderMode,
  canUndo,
  canRedo
}) => {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [abcMenuOpen, setAbcMenuOpen] = useState(false);
  const [importMenuOpen, setImportMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setFileMenuOpen(false);
        setExportMenuOpen(false);
        setAbcMenuOpen(false);
        setImportMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div
      ref={menuRef}
      className="h-8 bg-panel-header border-b border-border flex items-center px-2 gap-1 flex-shrink-0 select-none"
      style={{ paddingTop: "var(--status-bar-height, env(safe-area-inset-top))" }}
    >
      <PixVoxWordmark size="sm" className="mr-3" />

      <div className="relative">
        <button
          onClick={() => {
            setFileMenuOpen(!fileMenuOpen);
            setExportMenuOpen(false);
            setAbcMenuOpen(false);
          }}
          className="prs-icon-btn text-xs gap-1 flex items-center px-2"
        >
          File <IconChevronDown size={10} />
        </button>
        {fileMenuOpen && (
          <div className="absolute top-full left-0 mt-0.5 bg-panel border border-border-light rounded-sm shadow-lg py-0.5 z-50 min-w-[160px]">
            <button
              onClick={() => {
                onNew();
                setFileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <span className="w-4">+</span> New
            </button>
            <button
              onClick={() => {
                onSave();
                setFileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconSave size={12} /> Save
            </button>
            <button
              onClick={() => {
                onSaveProject();
                setFileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconSave size={12} /> Save to File
            </button>
            <button
              onClick={() => {
                onLoadProject();
                setFileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconLoad size={12} /> Load Project
            </button>
            <button
              onClick={() => {
                onLoadDemo();
                setFileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconLoad size={12} /> Load Demo (.json)
            </button>
            <div className="my-0.5 h-px bg-border" />
          <button
               onClick={() => {
                 onImportModel();
                 setFileMenuOpen(false);
               }}
               className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
             >
               <IconCube size={12} /> Import 3D Model (.gltf, .glb, .obj)
             </button>
             <button
               onClick={() => {
                 onVoxelizeModel();
                 setFileMenuOpen(false);
               }}
               disabled={!hasImportedModel}
               className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
             >
               <IconCube size={12} /> Voxelize Model
             </button>
             <div className="my-0.5 h-px bg-border" />
            <div className="relative">
              <button
                onClick={() => {
                  setImportMenuOpen(!importMenuOpen);
                  setFileMenuOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
              >
                <IconLoad size={12} /> Import Animation <IconChevronDown size={10} />
              </button>
              {importMenuOpen && (
                <div className="absolute left-full top-0 ml-0.5 bg-panel border border-border-light rounded-sm shadow-lg py-0.5 z-50 min-w-[140px]">
                  <button
                    onClick={() => {
                      onImportAnimation("json");
                      setImportMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
                  >
                    <IconLoad size={12} /> Animation JSON
                  </button>
                  <button
                    onClick={() => {
                      onImportAnimation("abc");
                      setImportMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
                  >
                    <IconLoad size={12} /> Alembic ABC (.abc)
                  </button>
                </div>
              )}
            </div>
            <div className="my-0.5 h-px bg-border" />
            <button
              onClick={() => {
                onClear();
                setFileMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2 text-danger"
            >
              <IconTrash size={12} /> Clear All
            </button>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => {
            setExportMenuOpen(!exportMenuOpen);
            setFileMenuOpen(false);
            setAbcMenuOpen(false);
          }}
          className="prs-icon-btn text-xs gap-1 flex items-center px-2"
        >
          Export <IconChevronDown size={10} />
        </button>
        {exportMenuOpen && (
          <div className="absolute top-full left-0 mt-0.5 bg-panel border border-border-light rounded-sm shadow-lg py-0.5 z-50 min-w-[180px]">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-text-dim">Image</div>
            <button
              onClick={() => {
                onExportPNG();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconExport size={12} /> PNG (Current Frame)
            </button>
            <button
              onClick={() => {
                onExportSpriteSheet();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconExport size={12} /> Sprite Sheet
            </button>
            <button
              onClick={() => {
                onExportGIF();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconExport size={12} /> Animated GIF
            </button>
            <div className="my-0.5 h-px bg-border" />
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-text-dim">3D Model</div>
            <button
              onClick={() => {
                onExportGLTF();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconExport size={12} /> GLTF (Static)
            </button>
            <button
              onClick={() => {
                onExportN64();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
              title="libdragon C header — vertex-coloured, greedy-meshed, centred on the origin"
            >
              <IconExport size={12} /> N64 Header (.h)
            </button>
            <div className="my-0.5 h-px bg-border" />
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-text-dim">Animation</div>
            <button
              onClick={() => {
                onExportAnimationJSON();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconExport size={12} /> Animation JSON
            </button>
            <div className="relative">
              <button
                onClick={() => {
                  setAbcMenuOpen(!abcMenuOpen);
                  setExportMenuOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
              >
                <IconExport size={12} /> Alembic ABC (.abc) <IconChevronDown size={10} />
              </button>
              {abcMenuOpen && (
                <div className="absolute left-full top-0 ml-0.5 bg-panel border border-border-light rounded-sm shadow-lg py-0.5 z-50 min-w-[140px]">
                  <button
                    onClick={() => {
                      onExportAlembicABC("delta");
                      setAbcMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
                  >
                    <IconExport size={12} /> Delta (Compressed)
                  </button>
                  <button
                    onClick={() => {
                      onExportAlembicABC("snapshot");
                      setAbcMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
                  >
                    <IconExport size={12} /> Snapshot (Full)
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                onExportFrameSequence();
                setExportMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 text-left text-xs hover:bg-panel-hover flex items-center gap-2"
            >
              <IconExport size={12} /> Frame Sequence (.zip)
            </button>
          </div>
        )}
      </div>

      <div className="h-4 w-px bg-border-light mx-1" />

      <button onClick={onUndo} disabled={!canUndo} className="prs-icon-btn" title="Undo (Ctrl+Z)">
        <IconUndo size={14} />
      </button>
      <button onClick={onRedo} disabled={!canRedo} className="prs-icon-btn" title="Redo (Ctrl+Y)">
        <IconRedo size={14} />
      </button>

      <div className="h-4 w-px bg-border-light mx-1" />

      <button
        onClick={onToggleRenderMode}
        className={`prs-icon-btn ${renderMode === "2d" ? "prs-icon-btn-active" : ""}`}
        title="2D Canvas (Tab)"
      >
        <IconGrid size={14} />
      </button>
      <button
        onClick={onToggleRenderMode}
        className={`prs-icon-btn ${renderMode === "3d" ? "prs-icon-btn-active" : ""}`}
        title="3D View (Tab)"
      >
        <IconCube size={14} />
      </button>
    </div>
  );
};

export default TopBar;
