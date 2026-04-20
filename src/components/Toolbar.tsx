import React from 'react';
import { 
  MousePointer2, 
  Square, 
  Scissors, 
  Plus, 
  RotateCcw, 
  LayoutGrid,
  Check,
  Undo2,
  Redo2,
  Layers,
  Loader2
} from 'lucide-react';
import { useSpaceStore } from '../store/useSpaceStore';
import { cn } from '../lib/utils';

interface ToolbarProps {
  onGenerate?: () => void;
  isGenerating?: boolean;
}

export const Toolbar = ({ onGenerate, isGenerating }: ToolbarProps) => {
  const { 
    activeTool, 
    setTool, 
    autoPartition, 
    clearRooms, 
    currentFloor, 
    setCurrentFloor,
    availableFloors,
    undo,
    redo,
    history,
    future
  } = useSpaceStore();

  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select' },
    { id: 'boundary', icon: Square, label: 'Boundary' },
    { id: 'split', icon: Scissors, label: 'One-Cut' },
    { id: 'add', icon: Plus, label: 'Add Room' },
  ];

  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-white/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] z-50">
      <div className="flex items-center gap-1 px-1 border-r border-slate-200">
        <button 
          onClick={undo}
          disabled={history.length === 0}
          className="p-2.5 text-slate-400 hover:text-slate-600 disabled:opacity-30 transition-colors"
        >
          <Undo2 size={18} />
        </button>
        <button 
          onClick={redo}
          disabled={future.length === 0}
          className="p-2.5 text-slate-400 hover:text-slate-600 disabled:opacity-30 transition-colors"
        >
          <Redo2 size={18} />
        </button>
      </div>

      <div className="flex items-center gap-1 px-1 border-r border-slate-200">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => setTool(tool.id as any)}
            className={cn(
              "p-3 rounded-xl transition-all flex flex-col items-center gap-1 group relative",
              activeTool === tool.id 
                ? "bg-slate-900 text-white shadow-lg" 
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            )}
            title={tool.label}
          >
            <tool.icon size={20} />
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {tool.label}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 px-1 border-r border-slate-200">
        {availableFloors.map(floor => (
          <button
            key={floor}
            onClick={() => setCurrentFloor(floor)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all",
              currentFloor === floor 
                ? "bg-blue-600 text-white shadow-sm" 
                : "text-slate-400 hover:bg-slate-100"
            )}
          >
            {floor}F
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 px-1">
        <button
          onClick={() => autoPartition()}
          className="p-3 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all flex flex-col items-center gap-1 group relative"
          title="Area Partition (面积划分)"
        >
          <LayoutGrid size={20} />
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Area Partition
          </span>
        </button>
        
        <button
          onClick={clearRooms}
          className="p-3 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all flex flex-col items-center gap-1 group relative"
          title="Reset"
        >
          <RotateCcw size={20} />
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Reset
          </span>
        </button>

        <div className="w-px h-8 bg-slate-200 mx-1" />

        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
        >
          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          {isGenerating ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
