import React from 'react';
import { useSpaceStore, Room } from '../store/useSpaceStore';
import { cn } from '../lib/utils';

export const FloorPreview = () => {
  const { rooms, availableFloors, currentFloor, setCurrentFloor } = useSpaceStore();

  const renderThumbnail = (floor: number) => {
    const floorRooms = rooms.filter(r => r.floor === floor);
    if (floorRooms.length === 0) {
      return (
        <div className="w-full h-24 bg-slate-100 rounded-xl flex items-center justify-center border border-dashed border-slate-200">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No Data</span>
        </div>
      );
    }

    // Calculate bounds for scaling
    const minX = Math.min(...floorRooms.map(r => r.x));
    const maxX = Math.max(...floorRooms.map(r => r.x + r.width));
    const minY = Math.min(...floorRooms.map(r => r.y));
    const maxY = Math.max(...floorRooms.map(r => r.y + r.height));
    
    const width = maxX - minX;
    const height = maxY - minY;
    const padding = 2;
    
    return (
      <div className="w-full h-24 bg-slate-50 rounded-xl border border-slate-200 overflow-hidden relative group-hover:border-slate-400 transition-colors">
        <svg 
          viewBox={`${minX - padding} ${minY - padding} ${width + padding * 2} ${height + padding * 2}`} 
          className="w-full h-full p-2"
        >
          {floorRooms.map(room => (
            <rect
              key={room.id}
              x={room.x}
              y={room.y}
              width={room.width}
              height={room.height}
              fill={room.color}
              rx={0.5}
              opacity={0.8}
            />
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="w-48 h-full bg-white border-r border-slate-200 flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <span className="technical-label">2D Preview</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {[...availableFloors].reverse().map(floor => (
          <button 
            key={floor}
            onClick={() => setCurrentFloor(floor)}
            className={cn(
              "w-full text-left group transition-all",
              currentFloor === floor ? "scale-[1.02]" : "opacity-60 hover:opacity-100"
            )}
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[10px] font-bold text-slate-500">{floor}F <span className="font-normal text-slate-300">({floor === 1 ? 'Ground' : floor === 2 ? 'Second' : 'Third'})</span></span>
              {currentFloor === floor && <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />}
            </div>
            {renderThumbnail(floor)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default FloorPreview;
