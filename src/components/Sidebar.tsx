import React from 'react';
import { useSpaceStore, Room, Furniture } from '../store/useSpaceStore';
import { Layers, Box, Eye, Scissors, Trash2, Plus, ChevronUp, ChevronDown, Lock, Unlock, Scale, Maximize, LayoutTemplate } from 'lucide-react';
import { cn } from '../lib/utils';
import { FloorPreview } from './FloorPreview';

export const Sidebar = () => {
  const { 
    rooms, 
    viewMode, 
    transparency, 
    isVoxel, 
    isCave, 
    currentFloor,
    availableFloors,
    setTransparency,
    setVoxel,
    setCave,
    setCurrentFloor,
    removeRoom,
    updateRoom,
    addRoom,
    boundary,
    setBoundary,
    autoPartition,
    fillRatio,
    setFillRatio,
    snapToGrid,
    setSnapToGrid,
    addFurniture,
    removeFurniture,
    activeRoomId,
    setActiveRoom
  } = useSpaceStore();

  const templates = [
    { 
      name: 'Master Bed', w: 5, h: 6, color: '#22d3ee', weight: 1.5,
      furniture: [
        { name: 'King Bed', type: 'bed', width: 2, height: 2.2, x: 0, y: -1.5, rotation: 0 },
        { name: 'Wardrobe', type: 'cabinet', width: 1.5, height: 0.6, x: -1.5, y: 2, rotation: 0 }
      ]
    },
    { 
      name: 'Living Room', w: 6, h: 6, color: '#bef264', weight: 2.0,
      furniture: [
        { name: 'Sofa', type: 'sofa', width: 2.5, height: 1, x: 0, y: 2, rotation: 0 },
        { name: 'TV Stand', type: 'tv_stand', width: 1.8, height: 0.4, x: 0, y: -2.5, rotation: 0 }
      ]
    },
    { 
      name: 'Kitchen', w: 4, h: 4, color: '#f472b6', weight: 1.0,
      furniture: [
        { name: 'Fridge', type: 'fridge', width: 0.7, height: 0.7, x: -1.5, y: -1.5, rotation: 0 },
        { name: 'Sink', type: 'sink', width: 0.8, height: 0.6, x: 1, y: 1.5, rotation: 0 }
      ]
    },
    { 
      name: 'Bathroom', w: 2.5, h: 3, color: '#94a3b8', weight: 0.8,
      furniture: [
        { name: 'Toilet', type: 'toilet', width: 0.5, height: 0.7, x: -0.8, y: 0, rotation: 0 },
        { name: 'Sink', type: 'sink', width: 0.8, height: 0.6, x: 0.8, y: 0, rotation: 0 }
      ]
    },
    { 
      name: 'Study', w: 3.5, h: 4, color: '#facc15', weight: 1.2,
      furniture: [
        { name: 'Desk', type: 'desk', width: 1.6, height: 0.8, x: 0, y: 0, rotation: 0 },
        { name: 'Chair', type: 'chair', width: 0.6, height: 0.6, x: 0, y: 1, rotation: 0 }
      ]
    },
  ];

  const furnitureTypes = [
    { type: 'bed', name: 'Bed', w: 1.8, h: 2.0 },
    { type: 'sofa', name: 'Sofa', w: 2.2, h: 0.9 },
    { type: 'table', name: 'Table', w: 1.6, h: 0.8 },
    { type: 'chair', name: 'Chair', w: 0.5, h: 0.5 },
    { type: 'cabinet', name: 'Cabinet', w: 1.2, h: 0.4 },
    { type: 'toilet', name: 'Toilet', w: 0.5, h: 0.7 },
    { type: 'sink', name: 'Sink', w: 0.8, h: 0.6 },
    { type: 'tv_stand', name: 'TV Stand', w: 1.8, h: 0.4 },
    { type: 'dining_table', name: 'Dining Table', w: 1.8, h: 1.0 },
    { type: 'desk', name: 'Desk', w: 1.4, h: 0.7 },
    { type: 'fridge', name: 'Fridge', w: 0.7, h: 0.7 },
  ];

  const roomFurnitureMap: Record<string, string[]> = {
    'Bedroom': ['bed', 'cabinet', 'chair', 'desk'],
    'Master Bedroom': ['bed', 'cabinet', 'chair', 'desk'],
    'Living Room': ['sofa', 'tv_stand', 'table', 'chair', 'cabinet'],
    'Kitchen': ['fridge', 'sink', 'cabinet', 'table'],
    'Bathroom': ['toilet', 'sink', 'cabinet'],
    'Study': ['desk', 'chair', 'cabinet'],
    'Dining Room': ['dining_table', 'chair', 'cabinet'],
  };

  const [showGlobal, setShowGlobal] = React.useState(true);
  const [showTemplates, setShowTemplates] = React.useState(true);
  const [showRooms, setShowRooms] = React.useState(true);

  const handleAddTemplate = (t: typeof templates[0]) => {
    const id = Math.random().toString(36).substr(2, 9);
    addRoom({
      id,
      name: t.name,
      width: t.w,
      height: t.h,
      x: 0,
      y: 0,
      color: t.color,
      floor: currentFloor,
      weight: t.weight,
      isLocked: false,
      furniture: t.furniture.map(f => ({
        ...f,
        id: Math.random().toString(36).substr(2, 9),
        type: f.type as any,
        rotation: 0
      }))
    });
  };

  const handleAddFurniture = (roomId: string, type: string) => {
    const f = furnitureTypes.find(ft => ft.type === type);
    if (!f) return;
    
    addFurniture(roomId, {
      id: Math.random().toString(36).substr(2, 9),
      name: f.name,
      type: type as any,
      x: 0,
      y: 0,
      width: f.w,
      height: f.h,
      rotation: 0
    });
  };

  const handleAddRoom = () => {
    const newRoom: Room = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Room',
      x: 0,
      y: 0,
      width: 4,
      height: 4,
      color: '#' + Math.floor(Math.random()*16777215).toString(16),
      floor: currentFloor,
      weight: 1,
      isLocked: false,
      furniture: []
    };
    addRoom(newRoom);
  };

  return (
    <div className="w-full h-full bg-white flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <div className="flex flex-col">
            <span className="technical-label mb-1">Project Explorer</span>
            <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
              <Layers size={16} className="text-slate-400" /> Space Layout
            </h2>
          </div>
          <div className="flex items-center gap-1">
            {availableFloors.map(floor => (
              <button
                key={floor}
                onClick={() => setCurrentFloor(floor)}
                className={cn(
                  "w-8 h-8 rounded-lg text-[10px] font-bold transition-all border",
                  currentFloor === floor 
                    ? "bg-slate-900 border-slate-900 text-white shadow-sm" 
                    : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
                )}
              >
                {floor}F
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {/* View Controls */}
          <div className="p-6 space-y-6 border-b border-slate-100">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowGlobal(!showGlobal)}>
              <h3 className="technical-label flex items-center gap-2">
                {showGlobal ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                Global Settings
              </h3>
            </div>

            {showGlobal && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between">
                  <span className="technical-label flex items-center gap-2">
                    <Maximize size={12} /> Boundary (Meters)
                  </span>
                  <button 
                    onClick={() => setSnapToGrid(!snapToGrid)}
                    className={cn(
                      "px-2 py-1 rounded text-[9px] font-bold uppercase transition-all",
                      snapToGrid ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400"
                    )}
                  >
                    Grid Snap: {snapToGrid ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <input 
                      type="number" 
                      value={boundary.width} 
                      onChange={(e) => setBoundary(parseFloat(e.target.value), boundary.height)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono focus:ring-1 focus:ring-slate-900 outline-none"
                      placeholder="Width"
                    />
                  </div>
                  <div className="space-y-2">
                    <input 
                      type="number" 
                      value={boundary.height} 
                      onChange={(e) => setBoundary(boundary.width, parseFloat(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono focus:ring-1 focus:ring-slate-900 outline-none"
                      placeholder="Height"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="technical-label flex items-center gap-2">
                      <Scale size={12} /> Fill Ratio / Total Area
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{(fillRatio * 100).toFixed(0)}%</span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <input 
                        type="range" min="0.1" max="1.0" step="0.01" value={fillRatio} 
                        onChange={(e) => setFillRatio(parseFloat(e.target.value))}
                        className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
                      />
                    </div>
                    <div className="w-24 flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                      <input 
                        type="number" 
                        value={(fillRatio * boundary.width * boundary.height).toFixed(1)} 
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          const totalBoundaryArea = boundary.width * boundary.height;
                          if (totalBoundaryArea > 0) {
                            const newRatio = Math.max(0.01, Math.min(1.0, val / totalBoundaryArea));
                            setFillRatio(newRatio);
                          }
                        }}
                        className="w-full bg-transparent border-none p-0 text-[10px] font-bold font-mono focus:ring-0 outline-none text-right"
                      />
                      <span className="text-[8px] font-bold text-slate-400 uppercase">M²</span>
                    </div>
                  </div>
                  
                  <p className="text-[9px] text-slate-400 italic">
                    Boundary Area: {(boundary.width * boundary.height).toFixed(1)} m²
                  </p>
                </div>

                <button 
                  onClick={() => autoPartition()}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-slate-200"
                >
                  <LayoutTemplate size={14} /> Organic Partition
                </button>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <label className="technical-label">3D Transparency</label>
                    <span className="text-[10px] font-mono text-slate-500">{(transparency * 100).toFixed(0)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.1" 
                    max="1" 
                    step="0.1" 
                    value={transparency} 
                    onChange={(e) => setTransparency(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
                  />
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setVoxel(!isVoxel)}
                    className={cn(
                      "flex-1 flex flex-col items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
                      isVoxel 
                        ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                        : "bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600"
                    )}
                  >
                    <Box size={16} /> Voxel
                  </button>
                  <button 
                    onClick={() => setCave(!isCave)}
                    className={cn(
                      "flex-1 flex flex-col items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
                      isCave 
                        ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                        : "bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600"
                    )}
                  >
                    <Scissors size={16} /> Cave
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Templates Section */}
          <div className="p-6 space-y-4 border-b border-slate-100">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowTemplates(!showTemplates)}>
              <h3 className="technical-label flex items-center gap-2">
                {showTemplates ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                Room Templates
              </h3>
            </div>

            {showTemplates && (
              <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                {templates.map(t => (
                  <button
                    key={t.name}
                    onClick={() => handleAddTemplate(t)}
                    className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl text-[9px] font-bold text-slate-600 transition-all text-left flex flex-col gap-1"
                  >
                    <div className="w-full h-1 rounded-full" style={{ backgroundColor: t.color }} />
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Room List */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between mb-2 cursor-pointer" onClick={() => setShowRooms(!showRooms)}>
              <span className="technical-label flex items-center gap-2">
                {showRooms ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                Rooms on {currentFloor}F
              </span>
              <span className="text-[10px] font-mono text-slate-400">{rooms.filter(r => r.floor === currentFloor).length} Total</span>
            </div>
            
            {showRooms && rooms.filter(r => r.floor === currentFloor).map((room) => (
            <div key={room.id} className="group relative">
              <div 
                onClick={() => setActiveRoom(room.id)}
                className={cn(
                  "p-4 bg-white border rounded-2xl shadow-sm transition-all cursor-pointer",
                  activeRoomId === room.id ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200 hover:shadow-md hover:border-slate-300",
                  room.isLocked && "opacity-80"
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2 h-2 rounded-full shadow-sm" 
                      style={{ backgroundColor: room.color }}
                    />
                    <input 
                      type="text" 
                      value={room.name} 
                      onChange={(e) => updateRoom(room.id, { name: e.target.value })}
                      className="font-bold text-slate-800 bg-transparent border-none p-0 focus:ring-0 text-xs uppercase tracking-tight w-32"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => updateRoom(room.id, { isLocked: !room.isLocked })}
                      className={cn(
                        "p-1.5 rounded-md transition-colors",
                        room.isLocked ? "text-slate-900 bg-slate-100" : "text-slate-300 hover:text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {room.isLocked ? <Lock size={12} /> : <Unlock size={12} />}
                    </button>
                    <button 
                      onClick={() => removeRoom(room.id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                
                  <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                        <span>WIDTH</span>
                        <div className="flex items-center gap-1">
                          <input 
                            type="number" 
                            step="0.05"
                            value={room.width.toFixed(2)}
                            onChange={(e) => updateRoom(room.id, { width: parseFloat(e.target.value) })}
                            className="w-12 bg-transparent border-none p-0 text-right focus:ring-0 font-bold text-slate-900"
                          />
                          <span>m</span>
                        </div>
                      </div>
                      <input 
                        type="range" min="0.8" max="20" step="0.05" value={room.width} 
                        disabled={room.isLocked}
                        onChange={(e) => updateRoom(room.id, { width: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-400 disabled:opacity-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                        <span>HEIGHT</span>
                        <div className="flex items-center gap-1">
                          <input 
                            type="number" 
                            step="0.05"
                            value={room.height.toFixed(2)}
                            onChange={(e) => updateRoom(room.id, { height: parseFloat(e.target.value) })}
                            className="w-12 bg-transparent border-none p-0 text-right focus:ring-0 font-bold text-slate-900"
                          />
                          <span>m</span>
                        </div>
                      </div>
                      <input 
                        type="range" min="0.8" max="20" step="0.05" value={room.height} 
                        disabled={room.isLocked}
                        onChange={(e) => updateRoom(room.id, { height: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-400 disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-400 uppercase tracking-tighter">
                      <div className="flex items-center gap-1">
                        <Scale size={10} />
                        <span>Area / Weight</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <input 
                          type="number" 
                          step="0.1"
                          value={(room.width * room.height).toFixed(2)}
                          onChange={(e) => {
                            const newArea = parseFloat(e.target.value);
                            const currentArea = room.width * room.height;
                            if (newArea > 0 && currentArea > 0) {
                              const scale = Math.sqrt(newArea / currentArea);
                              updateRoom(room.id, { 
                                width: room.width * scale,
                                height: room.height * scale
                              });
                            }
                          }}
                          className="w-12 bg-transparent border-none p-0 text-right focus:ring-0 font-bold text-slate-900"
                        />
                        <span>M²</span>
                      </div>
                    </div>
                    <input 
                      type="range" min="0.5" max="5" step="0.1" value={room.weight || 1} 
                      disabled={room.isLocked}
                      onChange={(e) => updateRoom(room.id, { weight: parseFloat(e.target.value) })}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900 disabled:opacity-50"
                    />
                  </div>

                  {/* Furniture Section */}
                  <div className="pt-4 border-t border-slate-50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Furniture</span>
                      <div className="flex gap-1">
                        {furnitureTypes
                          .filter(ft => {
                            const allowed = roomFurnitureMap[room.name];
                            return !allowed || allowed.includes(ft.type);
                          })
                          .slice(0, 4)
                          .map(ft => (
                            <button
                              key={ft.type}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddFurniture(room.id, ft.type);
                              }}
                              className="px-1.5 py-0.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded text-[8px] font-bold text-slate-500"
                            >
                              + {ft.name}
                            </button>
                          ))}
                      </div>
                    </div>
                    
                    {room.furniture && room.furniture.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {room.furniture.map(f => (
                          <div key={f.id} className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-50 rounded border border-slate-100">
                            <span className="text-[8px] font-medium text-slate-500">{f.name}</span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFurniture(room.id, f.id);
                              }}
                              className="text-slate-300 hover:text-red-500"
                            >
                              <Trash2 size={8} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-300 uppercase">{room.color}</span>
                  <div className="px-2 py-1 bg-slate-50 rounded-md">
                    <span className="text-[10px] font-bold text-slate-600">Weight: {room.weight?.toFixed(1) || '1.0'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
