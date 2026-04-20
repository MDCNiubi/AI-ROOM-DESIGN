import { create } from 'zustand';
import * as d3 from 'd3-force';

export interface Furniture {
  id: string;
  name: string;
  type: 'bed' | 'sofa' | 'table' | 'chair' | 'cabinet' | 'toilet' | 'sink' | 'tv_stand' | 'dining_table' | 'desk' | 'fridge';
  x: number; // Relative to room center
  y: number; // Relative to room center
  width: number;
  height: number;
  rotation: number;
}

export interface Room extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  floor: number;
  weight: number; // Importance/Weight for area calculation
  isLocked: boolean;
  furniture: Furniture[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface SpaceState {
  rooms: Room[];
  viewMode: '2D' | '3D';
  transparency: number;
  isVoxel: boolean;
  isCave: boolean;
  snapToGrid: boolean;
  currentFloor: number;
  chatHistory: ChatMessage[];
  isGenerating: boolean;
  availableFloors: number[];
  activeTool: 'select' | 'boundary' | 'split' | 'add';
  activeRoomId: string | null;
  activeFurnitureId: string | null;
  isDragging: boolean;
  boundary: { width: number; height: number };
  fillRatio: number;
  history: Room[][];
  future: Room[][];

  // Actions
  undo: () => void;
  redo: () => void;
  saveHistory: () => void;
  setTool: (tool: 'select' | 'boundary' | 'split' | 'add') => void;
  setFillRatio: (ratio: number) => void;
  setSnapToGrid: (val: boolean) => void;
  addRoom: (room: Room) => void;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  addFurniture: (roomId: string, furniture: Furniture) => void;
  updateFurniture: (roomId: string, furnitureId: string, updates: Partial<Furniture>) => void;
  removeFurniture: (roomId: string, furnitureId: string) => void;
  setActiveRoom: (id: string | null) => void;
  setActiveFurniture: (id: string | null) => void;
  setDragging: (val: boolean) => void;
  removeRoom: (id: string) => void;
  setRooms: (rooms: Room[]) => void;
  setViewMode: (mode: '2D' | '3D') => void;
  setTransparency: (val: number) => void;
  setVoxel: (val: boolean) => void;
  setCave: (val: boolean) => void;
  setCurrentFloor: (floor: number) => void;
  addChatMessage: (msg: ChatMessage) => void;
  setGenerating: (val: boolean) => void;
  clearRooms: () => void;
  runLayoutSimulation: () => void;
  setBoundary: (width: number, height: number) => void;
  autoPartition: (excludeId?: string) => void;
  splitRoom: (id: string, ratio: number, vertical: boolean) => void;
}

export const useSpaceStore = create<SpaceState>((set, get) => ({
  rooms: [
    { 
      id: '1', name: 'Master Bedroom', x: -4, y: -4, width: 6, height: 8, color: '#22d3ee', floor: 1, weight: 1.5, isLocked: false, 
      furniture: [
        { id: 'f1', name: 'King Bed', type: 'bed', x: 0, y: -2, width: 2, height: 2.2, rotation: 0 },
        { id: 'f2', name: 'Wardrobe', type: 'cabinet', x: -2, y: 2, width: 1.5, height: 0.6, rotation: 0 }
      ] 
    },
    { 
      id: '2', name: 'Kitchen', x: 4, y: -4, width: 4, height: 4, color: '#f472b6', floor: 1, weight: 1.0, isLocked: false, 
      furniture: [
        { id: 'f3', name: 'Fridge', type: 'fridge', x: -1.5, y: -1.5, width: 0.7, height: 0.7, rotation: 0 },
        { id: 'f4', name: 'Sink', type: 'sink', x: 1, y: 1.5, width: 0.8, height: 0.6, rotation: 0 }
      ] 
    },
    { 
      id: '3', name: 'Living Room', x: 4, y: 2, width: 6, height: 6, color: '#bef264', floor: 1, weight: 2.0, isLocked: false, 
      furniture: [
        { id: 'f5', name: 'Large Sofa', type: 'sofa', x: 0, y: 2, width: 3, height: 1, rotation: 0 },
        { id: 'f6', name: 'TV Stand', type: 'tv_stand', x: 0, y: -2.5, width: 2, height: 0.4, rotation: 0 }
      ] 
    },
    { 
      id: '4', name: 'Study', x: -4, y: 6, width: 4, height: 4, color: '#facc15', floor: 1, weight: 0.8, isLocked: false, 
      furniture: [
        { id: 'f7', name: 'Work Desk', type: 'desk', x: 0, y: 0, width: 1.6, height: 0.8, rotation: 0 },
        { id: 'f8', name: 'Office Chair', type: 'chair', x: 0, y: 1, width: 0.6, height: 0.6, rotation: 0 }
      ] 
    },
  ],
  viewMode: '2D',
  transparency: 0.8,
  isVoxel: false,
  isCave: false,
  snapToGrid: true,
  currentFloor: 1,
  availableFloors: [1, 2, 3],
  chatHistory: [
    { role: 'assistant', content: 'Hello! I am your AI Space Designer. Tell me your requirements (e.g., "3 people, 120 sqm, include a study") and I will generate a layout for you.' }
  ],
  isGenerating: false,
  activeTool: 'select',
  activeRoomId: null,
  activeFurnitureId: null,
  isDragging: false,
  boundary: { width: 20, height: 20 },
  fillRatio: 1.0,
  history: [],
  future: [],

  saveHistory: () => {
    const { rooms, history } = get();
    // Only save if different from last history entry
    const lastHistory = history[history.length - 1];
    if (JSON.stringify(lastHistory) === JSON.stringify(rooms)) return;
    
    set({ 
      history: [...history.slice(-20), JSON.parse(JSON.stringify(rooms))],
      future: [] 
    });
  },

  undo: () => {
    const { history, future, rooms } = get();
    if (history.length === 0) return;
    
    const previous = history[history.length - 1];
    const newHistory = history.slice(0, -1);
    
    set({
      rooms: previous,
      history: newHistory,
      future: [JSON.parse(JSON.stringify(rooms)), ...future]
    });
  },

  redo: () => {
    const { history, future, rooms } = get();
    if (future.length === 0) return;
    
    const next = future[0];
    const newFuture = future.slice(1);
    
    set({
      rooms: next,
      history: [...history, JSON.parse(JSON.stringify(rooms))],
      future: newFuture
    });
  },

  addRoom: (room) => {
    get().saveHistory();
    set((state) => ({ rooms: [...state.rooms, { ...room, furniture: room.furniture || [] }] }));
    get().runLayoutSimulation();
  },
  setActiveRoom: (id) => set({ activeRoomId: id }),
  setActiveFurniture: (id) => set({ activeFurnitureId: id }),
  setDragging: (val) => set({ isDragging: val }),
  setSnapToGrid: (val) => set({ snapToGrid: val }),
  
  addFurniture: (roomId, furniture) => {
    get().saveHistory();
    set((state) => ({
      rooms: state.rooms.map(r => r.id === roomId ? { ...r, furniture: [...r.furniture, furniture] } : r)
    }));
  },

  updateFurniture: (roomId, furnitureId, updates) => set((state) => {
    const snapToGridVal = (val: number) => Math.round(val * 2) / 2; // 0.5m grid snap
    
    const room = state.rooms.find(r => r.id === roomId);
    if (!room) return state;

    const updatedRooms = state.rooms.map(r => {
      if (r.id === roomId) {
        const updatedFurniture = r.furniture.map(f => {
          if (f.id === furnitureId) {
            const newFurniture = { ...f, ...updates };
            
            if (state.snapToGrid) {
              if (updates.x !== undefined) newFurniture.x = snapToGridVal(updates.x);
              if (updates.y !== undefined) newFurniture.y = snapToGridVal(updates.y);
            }

            // Boundary Check (Relative to room center)
            const halfW = r.width / 2;
            const halfH = r.height / 2;
            
            // Account for rotation in boundary check
            const cos = Math.abs(Math.cos(newFurniture.rotation));
            const sin = Math.abs(Math.sin(newFurniture.rotation));
            
            // Rotated AABB dimensions
            const rotatedW = newFurniture.width * cos + newFurniture.height * sin;
            const rotatedH = newFurniture.width * sin + newFurniture.height * cos;
            
            const fHalfW = rotatedW / 2;
            const fHalfH = rotatedH / 2;

            // Clamp position to stay within room walls (0.1m wall thickness)
            const wallMargin = 0.1;
            newFurniture.x = Math.max(-halfW + fHalfW + wallMargin, Math.min(halfW - fHalfW - wallMargin, newFurniture.x));
            newFurniture.y = Math.max(-halfH + fHalfH + wallMargin, Math.min(halfH - fHalfH - wallMargin, newFurniture.y));

            // Collision Check with other furniture in the same room
            const otherFurniture = r.furniture.filter(other => other.id !== furnitureId);
            let collision = false;
            
            for (const other of otherFurniture) {
              // Simple AABB collision
              const dx = Math.abs(newFurniture.x - other.x);
              const dy = Math.abs(newFurniture.y - other.y);
              const combinedHalfW = (newFurniture.width + other.width) / 2;
              const combinedHalfH = (newFurniture.height + other.height) / 2;

              if (dx < combinedHalfW && dy < combinedHalfH) {
                collision = true;
                break;
              }
            }

            // If collision occurs, we could either prevent the move or just allow it but highlight it.
            // For now, let's just allow it but prioritize boundary enforcement.
            // To "solve" it, we could implement a push-back logic similar to rooms, 
            // but for furniture, strict placement is often preferred.
            
            return newFurniture;
          }
          return f;
        });
        return { ...r, furniture: updatedFurniture };
      }
      return r;
    });

    return { rooms: updatedRooms };
  }),

  removeFurniture: (roomId, furnitureId) => {
    get().saveHistory();
    set((state) => ({
      rooms: state.rooms.map(r => r.id === roomId ? {
        ...r,
        furniture: r.furniture.filter(f => f.id !== furnitureId)
      } : r)
    }));
  },

  updateRoom: (id, updates) => {
    const roundToStep = (val: number) => Math.round(val * 20) / 20;
    const snapToGridVal = (val: number) => Math.round(val * 2) / 2; // 0.5m grid snap

    set((state) => {
      const updatedRooms = state.rooms.map((r) => {
        if (r.id === id) {
          const newRoom = { ...r, ...updates };
          if (updates.width !== undefined) newRoom.width = roundToStep(updates.width);
          if (updates.height !== undefined) newRoom.height = roundToStep(updates.height);
          
          if (state.snapToGrid) {
            if (updates.x !== undefined) newRoom.x = snapToGridVal(updates.x);
            if (updates.y !== undefined) newRoom.y = snapToGridVal(updates.y);
          }
          
          return newRoom;
        }
        return r;
      });
      return { rooms: updatedRooms };
    });
    
    // Auto-run simulation when weight, size or position changes
    if (updates.weight !== undefined) {
      get().autoPartition();
    } else if (updates.width !== undefined || updates.height !== undefined) {
      get().autoPartition(id);
    } else if (updates.x !== undefined || updates.y !== undefined) {
      get().runLayoutSimulation();
    }
  },
  removeRoom: (id) => {
    get().saveHistory();
    set((state) => ({
      rooms: state.rooms.filter((r) => r.id !== id)
    }));
  },
  setRooms: (rooms) => {
    get().saveHistory();
    set({ rooms });
  },
  setViewMode: (mode) => set({ viewMode: mode }),
  setTransparency: (val) => set({ transparency: val }),
  setVoxel: (val) => set({ isVoxel: val }),
  setCave: (val) => set({ isCave: val }),
  setCurrentFloor: (floor) => set({ currentFloor: floor }),
  addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
  setGenerating: (val) => set({ isGenerating: val }),
  clearRooms: () => {
    get().saveHistory();
    set({ rooms: [] });
  },
  setBoundary: (width, height) => {
    get().saveHistory();
    set({ boundary: { width, height } });
    get().runLayoutSimulation();
  },
  setTool: (tool) => set({ activeTool: tool }),
  setFillRatio: (ratio) => {
    get().saveHistory();
    set({ fillRatio: ratio });
    get().autoPartition();
  },
  
  splitRoom: (id, ratio, vertical) => {
    get().saveHistory();
    const roundToStep = (val: number) => Math.round(val * 20) / 20;
    set((state) => {
      const room = state.rooms.find(r => r.id === id);
      if (!room || room.isLocked) return state;

      const id1 = Math.random().toString(36).substr(2, 9);
      const id2 = Math.random().toString(36).substr(2, 9);

      const room1: Room = { ...room, id: id1 };
      const room2: Room = { ...room, id: id2, name: `${room.name} (Split)` };

      if (vertical) {
        room1.width = roundToStep(room.width * ratio);
        room2.width = roundToStep(room.width * (1 - ratio));
        room2.x = room.x + room1.width;
      } else {
        room1.height = roundToStep(room.height * ratio);
        room2.height = roundToStep(room.height * (1 - ratio));
        room2.y = room.y + room1.height;
      }

      // Adjust weights proportionally
      room1.weight = (room.weight || 1) * ratio;
      room2.weight = (room.weight || 1) * (1 - ratio);

      return {
        rooms: [...state.rooms.filter(r => r.id !== id), room1, room2]
      };
    });
    get().runLayoutSimulation();
  },
  
  autoPartition: (excludeId?: string) => {
    const { rooms, boundary, currentFloor, fillRatio } = get();
    const floorRooms = rooms.filter(r => r.floor === currentFloor);
    if (floorRooms.length === 0) return;

    const roundToStep = (val: number) => Math.round(val * 20) / 20;

    // More conservative area calculation (25% margin for gaps and walls)
    const totalArea = (boundary.width * boundary.height) * fillRatio * 0.75;
    
    // Rooms that won't be resized (locked or explicitly excluded)
    const fixedRooms = floorRooms.filter(r => r.isLocked || r.id === excludeId);
    // Rooms that WILL be resized
    const dynamicRooms = floorRooms.filter(r => !r.isLocked && r.id !== excludeId);

    if (dynamicRooms.length === 0 && !excludeId) return;

    const fixedArea = fixedRooms.reduce((sum, r) => sum + (r.width * r.height), 0);
    const remainingArea = Math.max(0, totalArea - fixedArea);
    const totalDynamicWeight = dynamicRooms.reduce((sum, r) => sum + (r.weight || 1), 0);

    const MIN_DIM = 0.8;

    const updatedRooms = rooms.map((r) => {
      if (r.floor !== currentFloor || r.isLocked || r.id === excludeId) return r;
      
      const weightRatio = (r.weight || 1) / (totalDynamicWeight || 1);
      const targetArea = weightRatio * remainingArea;
      
      let side = roundToStep(Math.sqrt(targetArea));
      const maxW = boundary.width - 1;
      const maxH = boundary.height - 1;
      
      if (side < MIN_DIM) side = MIN_DIM;
      if (side > maxW) side = maxW;
      if (side > maxH) side = maxH;
      
      return {
        ...r,
        width: side,
        height: side,
        // We no longer reset x and y here to allow for fluid simulation
      };
    });

    set({ rooms: updatedRooms });
    get().runLayoutSimulation();
  },

  runLayoutSimulation: () => {
    const { rooms, activeRoomId, boundary } = get();
    const GAP = 0; // Rooms can touch perfectly
    const BOUNDARY_MARGIN = 0.1; 
    
    const floors = Array.from(new Set(rooms.map(r => r.floor)));
    let allUpdatedRooms: Room[] = [];

    floors.forEach(floor => {
      const floorRooms = rooms.filter(r => r.floor === floor).map(r => ({ ...r }));
      if (floorRooms.length === 0) return;

      const halfBW = boundary.width / 2;
      const halfBH = boundary.height / 2;

      // 1. Initial Force-Directed Pass (Soft)
      const iterations = 100; 
      for (let i = 0; i < iterations; i++) {
        // Centripetal Force
        floorRooms.forEach(r => {
          if (r.isLocked || r.id === activeRoomId) return;
          const strength = 0.002; // Reduced strength to avoid excessive jitter
          r.x -= r.x * strength;
          r.y -= r.y * strength;
        });

        // Collision Resolution (Soft)
        for (let j = 0; j < floorRooms.length; j++) {
          for (let k = j + 1; k < floorRooms.length; k++) {
            const r1 = floorRooms[j];
            const r2 = floorRooms[k];
            
            const r1L = r1.x; const r1R = r1.x + r1.width;
            const r1T = r1.y; const r1B = r1.y + r1.height;
            const r2L = r2.x; const r2R = r2.x + r2.width;
            const r2T = r2.y; const r2B = r2.y + r2.height;

            const overlapX = Math.min(r1R, r2R) - Math.max(r1L, r2L);
            const overlapY = Math.min(r1B, r2B) - Math.max(r1T, r2T);

            if (overlapX > 0.001 && overlapY > 0.001) {
              if (overlapX < overlapY) {
                const dir = r1.x + r1.width / 2 < r2.x + r2.width / 2 ? -1 : 1;
                const move = overlapX / 2;
                if (!r1.isLocked && r1.id !== activeRoomId) r1.x += dir * move;
                if (!r2.isLocked && r2.id !== activeRoomId) r2.x -= dir * move;
              } else {
                const dir = r1.y + r1.height / 2 < r2.y + r2.height / 2 ? -1 : 1;
                const move = overlapY / 2;
                if (!r1.isLocked && r1.id !== activeRoomId) r1.y += dir * move;
                if (!r2.isLocked && r2.id !== activeRoomId) r2.y -= dir * move;
              }
            }
          }
        }

        // Boundary Constraint
        floorRooms.forEach(r => {
          if (r.isLocked || r.id === activeRoomId) return;
          r.x = Math.max(-halfBW + BOUNDARY_MARGIN, Math.min(halfBW - BOUNDARY_MARGIN - r.width, r.x));
          r.y = Math.max(-halfBH + BOUNDARY_MARGIN, Math.min(halfBH - BOUNDARY_MARGIN - r.height, r.y));
        });
      }

      // 2. Wall Snapping & Alignment (Before Hard Pass)
      const SNAP_DIST = 0.15;
      floorRooms.forEach(r1 => {
        if (r1.isLocked || r1.id === activeRoomId) return;
        floorRooms.forEach(r2 => {
          if (r1.id === r2.id) return;
          
          // Snap edges to touch
          if (Math.abs(r1.x - (r2.x + r2.width)) < SNAP_DIST) r1.x = r2.x + r2.width;
          if (Math.abs((r1.x + r1.width) - r2.x) < SNAP_DIST) r1.x = r2.x - r1.width;
          if (Math.abs(r1.y - (r2.y + r2.height)) < SNAP_DIST) r1.y = r2.y + r2.height;
          if (Math.abs((r1.y + r1.height) - r2.y) < SNAP_DIST) r1.y = r2.y - r1.height;
          
          // Align edges
          if (Math.abs(r1.x - r2.x) < SNAP_DIST) r1.x = r2.x;
          if (Math.abs((r1.x + r1.width) - (r2.x + r2.width)) < SNAP_DIST) r1.x = r2.x + r2.width - r1.width;
          if (Math.abs(r1.y - r2.y) < SNAP_DIST) r1.y = r2.y;
          if (Math.abs((r1.y + r1.height) - (r2.y + r2.height)) < SNAP_DIST) r1.y = r2.y + r2.height - r1.height;
        });
      });

      // 3. Final Hard Pass: Strict Non-Overlap
      for (let i = 0; i < 100; i++) {
        let changed = false;
        for (let j = 0; j < floorRooms.length; j++) {
          const r1 = floorRooms[j];
          for (let k = 0; k < floorRooms.length; k++) {
            if (j === k) continue;
            const r2 = floorRooms[k];
            
            const r1L = r1.x; const r1R = r1.x + r1.width;
            const r1T = r1.y; const r1B = r1.y + r1.height;
            const r2L = r2.x; const r2R = r2.x + r2.width;
            const r2T = r2.y; const r2B = r2.y + r2.height;

            const EPS = 0.001;
            if (r1R > r2L + EPS && r1L < r2R - EPS && r1B > r2T + EPS && r1T < r2B - EPS) {
              const overlapX = Math.min(r1R, r2R) - Math.max(r1L, r2L);
              const overlapY = Math.min(r1B, r2B) - Math.max(r1T, r2T);

              if (overlapX < overlapY) {
                const dir = r1.x + r1.width / 2 < r2.x + r2.width / 2 ? -1 : 1;
                if (!r1.isLocked && r1.id !== activeRoomId) {
                  r1.x += dir * overlapX;
                  changed = true;
                } else if (!r2.isLocked && r2.id !== activeRoomId) {
                  r2.x -= dir * overlapX;
                  changed = true;
                }
              } else {
                const dir = r1.y + r1.height / 2 < r2.y + r2.height / 2 ? -1 : 1;
                if (!r1.isLocked && r1.id !== activeRoomId) {
                  r1.y += dir * overlapY;
                  changed = true;
                } else if (!r2.isLocked && r2.id !== activeRoomId) {
                  r2.y -= dir * overlapY;
                  changed = true;
                }
              }
            }
          }
        }
        
        // Boundary Enforcement during hard pass
        floorRooms.forEach(r => {
          if (r.isLocked || r.id === activeRoomId) return;
          const oldX = r.x;
          const oldY = r.y;
          r.x = Math.max(-halfBW + BOUNDARY_MARGIN, Math.min(halfBW - BOUNDARY_MARGIN - r.width, r.x));
          r.y = Math.max(-halfBH + BOUNDARY_MARGIN, Math.min(halfBH - BOUNDARY_MARGIN - r.height, r.y));
          if (r.x !== oldX || r.y !== oldY) changed = true;
        });

        if (!changed) break;
      }

      allUpdatedRooms = [...allUpdatedRooms, ...floorRooms];
    });

    set({ rooms: allUpdatedRooms });
  }
}));

