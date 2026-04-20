import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, MapControls, PerspectiveCamera, Center, Environment, ContactShadows, Html, Float, Edges, RoundedBox } from '@react-three/drei';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Lock } from 'lucide-react';
import { cn } from '../lib/utils';
import { useSpaceStore, Room, Furniture } from '../store/useSpaceStore';

// Custom Plus Grid Component
const PlusGrid = ({ size = 50, divisions = 50 }) => {
  const points = useMemo(() => {
    const p = [];
    const step = size / divisions;
    const halfSize = size / 2;
    for (let i = 0; i <= divisions; i++) {
      for (let j = 0; j <= divisions; j++) {
        const x = i * step - halfSize;
        const z = j * step - halfSize;
        p.push(new THREE.Vector3(x, 0, z));
      }
    }
    return p;
  }, [size, divisions]);

  return (
    <group>
      {points.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh rotation={[0, 0, 0]}>
            <boxGeometry args={[0.05, 0.001, 0.005]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.5} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.05, 0.001, 0.005]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const getFurnitureHeight = (type: string) => {
  const heights: Record<string, number> = {
    bed: 0.5,
    sofa: 0.6,
    table: 0.75,
    dining_table: 0.75,
    desk: 0.75,
    chair: 0.45,
    cabinet: 1.8,
    fridge: 1.8,
    toilet: 0.4,
    sink: 0.8,
    tv_stand: 0.4
  };
  return heights[type] || 0.5;
};

const DetailedMesh = ({ 
  args, 
  color, 
  isSelected, 
  position = [0, 0, 0], 
  rotation = [0, 0, 0],
  radius = 0.02,
  smoothness = 4
}: { 
  args: [number, number, number], 
  color: string, 
  isSelected: boolean, 
  position?: [number, number, number], 
  rotation?: [number, number, number],
  radius?: number,
  smoothness?: number
}) => (
  <RoundedBox position={position} rotation={rotation} args={args} radius={radius} smoothness={smoothness}>
    <meshStandardMaterial color={isSelected ? '#3b82f6' : color} />
    <Edges color={isSelected ? '#2563eb' : "#000"} threshold={15} transparent opacity={isSelected ? 0.5 : 0.1} />
  </RoundedBox>
);

const DetailedFurniture = ({ type, width, height, fHeight, color, isSelected }: { type: string, width: number, height: number, fHeight: number, color: string, isSelected: boolean }) => {
  const materialColor = isSelected ? '#3b82f6' : color;

  if (type === 'bed') {
    return (
      <group>
        {/* Headboard */}
        <DetailedMesh 
          args={[width, 0.8, 0.1]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, 0.4 - fHeight / 2, -height / 2 + 0.05]}
          radius={0.05}
        />
        {/* Frame */}
        <DetailedMesh 
          args={[width, 0.3, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, -fHeight / 2 + 0.15, 0]}
          radius={0.02}
        />
        {/* Mattress */}
        <DetailedMesh 
          args={[width * 0.95, 0.25, height * 0.9]} 
          color="#f8fafc" 
          isSelected={isSelected} 
          position={[0, -fHeight / 2 + 0.35, 0.05]}
          radius={0.05}
        />
        {/* Pillows */}
        <DetailedMesh 
          args={[width * 0.35, 0.12, 0.45]} 
          color="#e2e8f0" 
          isSelected={isSelected} 
          position={[-width * 0.22, -fHeight / 2 + 0.5, -height / 2 + 0.4]}
          radius={0.06}
        />
        <DetailedMesh 
          args={[width * 0.35, 0.12, 0.45]} 
          color="#e2e8f0" 
          isSelected={isSelected} 
          position={[width * 0.22, -fHeight / 2 + 0.5, -height / 2 + 0.4]}
          radius={0.06}
        />
        {/* Blanket/Duvet */}
        <DetailedMesh 
          args={[width * 0.96, 0.05, height * 0.6]} 
          color="#cbd5e1" 
          isSelected={isSelected} 
          position={[0, -fHeight / 2 + 0.48, height * 0.15]}
          radius={0.02}
        />
      </group>
    );
  }

  if (type === 'cabinet') {
    return (
      <group>
        {/* Main Body */}
        <DetailedMesh 
          args={[width, fHeight, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          radius={0.01}
        />
        {/* Doors/Drawers separation lines */}
        <DetailedMesh 
          args={[0.01, fHeight * 0.95, 0.01]} 
          color="#1e293b" 
          isSelected={isSelected} 
          position={[0, 0, height / 2 + 0.01]}
        />
        {/* Handles */}
        <DetailedMesh 
          args={[0.02, 0.15, 0.04]} 
          color="#94a3b8" 
          isSelected={isSelected} 
          position={[-0.1, 0, height / 2 + 0.03]}
          radius={0.01}
        />
        <DetailedMesh 
          args={[0.02, 0.15, 0.04]} 
          color="#94a3b8" 
          isSelected={isSelected} 
          position={[0.1, 0, height / 2 + 0.03]}
          radius={0.01}
        />
        {/* Base/Kickplate */}
        <DetailedMesh 
          args={[width * 0.98, 0.1, height * 0.95]} 
          color="#0f172a" 
          isSelected={isSelected} 
          position={[0, -fHeight / 2 + 0.05, 0]}
        />
      </group>
    );
  }

  if (type === 'tv_stand') {
    return (
      <group>
        {/* Base */}
        <DetailedMesh 
          args={[width, fHeight, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          radius={0.02}
        />
        {/* Shelf/Opening */}
        <DetailedMesh 
          args={[width * 0.9, fHeight * 0.4, height * 0.9]} 
          color="#0f172a" 
          isSelected={isSelected} 
          position={[0, 0.1, 0.02]}
        />
        {/* TV (Simplified but better) */}
        <group position={[0, fHeight / 2 + 0.4, 0]}>
          <DetailedMesh 
            args={[width * 0.8, 0.8, 0.05]} 
            color="#000" 
            isSelected={isSelected} 
            radius={0.02}
          />
          <DetailedMesh 
            args={[0.2, 0.1, 0.2]} 
            color="#1e293b" 
            isSelected={isSelected} 
            position={[0, -0.45, 0]}
          />
        </group>
      </group>
    );
  }

  if (type === 'sofa') {
    return (
      <group>
        {/* Base/Seat */}
        <DetailedMesh 
          args={[width, 0.45, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, -0.1, 0]}
          radius={0.1}
        />
        {/* Backrest */}
        <DetailedMesh 
          args={[width, 0.8, 0.25]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, 0.2, -height / 2 + 0.125]}
          radius={0.1}
        />
        {/* Armrests */}
        <DetailedMesh 
          args={[0.25, 0.65, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[-width / 2 + 0.125, 0.1, 0]}
          radius={0.1}
        />
        <DetailedMesh 
          args={[0.25, 0.65, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[width / 2 - 0.125, 0.1, 0]}
          radius={0.1}
        />
        {/* Cushions */}
        <DetailedMesh 
          args={[width * 0.35, 0.1, height * 0.8]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[-width * 0.2, 0.15, 0]}
          radius={0.05}
        />
        <DetailedMesh 
          args={[width * 0.35, 0.1, height * 0.8]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[width * 0.2, 0.15, 0]}
          radius={0.05}
        />
      </group>
    );
  }

  if (type === 'table' || type === 'dining_table' || type === 'desk') {
    return (
      <group>
        {/* Top */}
        <DetailedMesh 
          args={[width, 0.06, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, fHeight / 2 - 0.03, 0]}
          radius={0.01}
        />
        {/* Legs */}
        {[-1, 1].map(xDir => [-1, 1].map(zDir => (
          <DetailedMesh 
            key={`${xDir}-${zDir}`}
            args={[0.08, fHeight - 0.06, 0.08]} 
            color={materialColor} 
            isSelected={isSelected} 
            position={[xDir * (width / 2 - 0.1), -0.03, zDir * (height / 2 - 0.1)]}
            radius={0.01}
          />
        )))}
        {/* Desk specific: Drawer */}
        {type === 'desk' && (
          <DetailedMesh 
            args={[width * 0.4, 0.12, height * 0.8]} 
            color={materialColor} 
            isSelected={isSelected} 
            position={[width / 4, fHeight / 2 - 0.15, 0]}
            radius={0.01}
          />
        )}
      </group>
    );
  }

  if (type === 'chair') {
    return (
      <group>
        {/* Seat */}
        <DetailedMesh 
          args={[width, 0.08, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, 0, 0]}
          radius={0.04}
        />
        {/* Backrest */}
        <DetailedMesh 
          args={[width, 0.55, 0.06]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, 0.3, -height / 2 + 0.03]}
          radius={0.03}
        />
        {/* Legs */}
        {[-1, 1].map(xDir => [-1, 1].map(zDir => (
          <DetailedMesh 
            key={`${xDir}-${zDir}`}
            args={[0.04, 0.45, 0.04]} 
            color={materialColor} 
            isSelected={isSelected} 
            position={[xDir * (width / 2 - 0.05), -0.225, zDir * (height / 2 - 0.05)]}
            radius={0.01}
          />
        )))}
      </group>
    );
  }

  if (type === 'toilet') {
    return (
      <group>
        {/* Base */}
        <DetailedMesh 
          args={[width * 0.8, 0.4, height * 0.7]} 
          color="#f8fafc" 
          isSelected={isSelected} 
          position={[0, -0.1, 0.05]}
          radius={0.15}
        />
        {/* Tank */}
        <DetailedMesh 
          args={[width, 0.55, 0.25]} 
          color="#f8fafc" 
          isSelected={isSelected} 
          position={[0, 0.2, -height / 2 + 0.125]}
          radius={0.05}
        />
        {/* Seat/Lid */}
        <DetailedMesh 
          args={[width * 0.75, 0.05, height * 0.65]} 
          color="#f1f5f9" 
          isSelected={isSelected} 
          position={[0, 0.12, 0.08]}
          radius={0.1}
        />
      </group>
    );
  }

  if (type === 'sink') {
    return (
      <group>
        {/* Cabinet */}
        <DetailedMesh 
          args={[width, 0.75, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          position={[0, -0.025, 0]}
          radius={0.02}
        />
        {/* Countertop */}
        <DetailedMesh 
          args={[width * 1.05, 0.05, height * 1.05]} 
          color="#f8fafc" 
          isSelected={isSelected} 
          position={[0, 0.375, 0]}
          radius={0.01}
        />
        {/* Basin (Hollow effect) */}
        <DetailedMesh 
          args={[width * 0.7, 0.15, height * 0.6]} 
          color="#e2e8f0" 
          isSelected={isSelected} 
          position={[0, 0.35, 0]}
          radius={0.1}
        />
        {/* Faucet */}
        <group position={[0, 0.45, -height / 2 + 0.1]}>
          <DetailedMesh 
            args={[0.04, 0.15, 0.04]} 
            color="#94a3b8" 
            isSelected={isSelected} 
            radius={0.01}
          />
          <DetailedMesh 
            args={[0.04, 0.04, 0.12]} 
            color="#94a3b8" 
            isSelected={isSelected} 
            position={[0, 0.075, 0.04]}
            radius={0.01}
          />
        </group>
      </group>
    );
  }

  if (type === 'fridge') {
    return (
      <group>
        {/* Main Body */}
        <DetailedMesh 
          args={[width, fHeight, height]} 
          color={materialColor} 
          isSelected={isSelected} 
          radius={0.03}
        />
        {/* Door separation line */}
        <DetailedMesh 
          args={[width * 0.98, 0.01, 0.01]} 
          color="#1e293b" 
          isSelected={isSelected} 
          position={[0, 0.3, height / 2 + 0.01]}
        />
        {/* Handles */}
        <DetailedMesh 
          args={[0.04, 0.5, 0.04]} 
          color="#94a3b8" 
          isSelected={isSelected} 
          position={[width / 2 - 0.1, 0.6, height / 2 + 0.03]}
          radius={0.01}
        />
        <DetailedMesh 
          args={[0.04, 0.3, 0.04]} 
          color="#94a3b8" 
          isSelected={isSelected} 
          position={[width / 2 - 0.1, -0.2, height / 2 + 0.03]}
          radius={0.01}
        />
      </group>
    );
  }

  return (
    <DetailedMesh 
      args={[width, fHeight, height]} 
      color={materialColor} 
      isSelected={isSelected} 
    />
  );
};

const FurnitureMesh = ({ furniture, roomId, roomHeight, viewMode }: { furniture: Furniture; roomId: string; roomHeight: number; viewMode: '2D' | '3D' }) => {
  const { type, width, height, x, y, rotation, id } = furniture;
  const { updateFurniture, setActiveFurniture, activeFurnitureId, setDragging } = useSpaceStore();
  const [localDragging, setLocalDragging] = React.useState(false);
  const [isRotating, setIsRotating] = React.useState(false);
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  
  const isSelected = activeFurnitureId === id;
  const fHeight = getFurnitureHeight(type);

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (viewMode !== '2D') return;
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setLocalDragging(true);
    setDragging(true);
    setActiveFurniture(id);
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (viewMode !== '2D') return;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setLocalDragging(false);
    setIsRotating(false);
    setDragging(false);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (viewMode !== '2D' || !localDragging) return;
    
    const point = new THREE.Vector3();
    e.ray.intersectPlane(dragPlane, point);
    
    const room = useSpaceStore.getState().rooms.find(r => r.id === roomId);
    if (!room) return;

    const relX = point.x - (room.x + room.width / 2);
    const relY = point.z - (room.y + room.height / 2);

    if (isRotating) {
      const angle = Math.atan2(relY - y, relX - x);
      updateFurniture(roomId, id, { rotation: angle });
    } else {
      updateFurniture(roomId, id, { x: relX, y: relY });
    }
  };

  const color = useMemo(() => {
    const colors: Record<string, string> = {
      bed: '#94a3b8',
      sofa: '#64748b',
      table: '#475569',
      dining_table: '#334155',
      desk: '#475569',
      chair: '#334155',
      cabinet: '#1e293b',
      fridge: '#cbd5e1',
      toilet: '#f8fafc',
      sink: '#e2e8f0',
      tv_stand: '#0f172a'
    };
    return colors[type] || '#94a3b8';
  }, [type]);

  // Position furniture so its bottom is at the room floor level
  // Room floor is at -roomHeight / 2 in local space
  const yPos = -roomHeight / 2 + fHeight / 2;

  return (
    <group 
      position={[x, yPos, y]} 
      rotation={[0, rotation, 0]}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerMove={onPointerMove}
    >
      <DetailedFurniture 
        type={type} 
        width={width} 
        height={height} 
        fHeight={fHeight} 
        color={color} 
        isSelected={isSelected} 
      />

      {/* Rotation Handle */}
      {isSelected && viewMode === '2D' && (
        <>
          <mesh 
            position={[0, fHeight / 2 + 0.2, height / 2 + 0.3]} 
            onPointerDown={(e) => {
              e.stopPropagation();
              setIsRotating(true);
            }}
          >
            <sphereGeometry args={[0.1]} />
            <meshBasicMaterial color="#3b82f6" />
          </mesh>
          
          {/* Furniture Dimensions */}
          <DimensionLine 
            start={[-width / 2, fHeight / 2, -height / 2 - 0.2]} 
            end={[width / 2, fHeight / 2, -height / 2 - 0.2]} 
            label={`${width.toFixed(2)}m`} 
          />
          <DimensionLine 
            start={[-width / 2 - 0.2, fHeight / 2, -height / 2]} 
            end={[-width / 2 - 0.2, fHeight / 2, height / 2]} 
            label={`${height.toFixed(2)}m`} 
          />
        </>
      )}
    </group>
  );
};

const DimensionLine = ({ start, end, label }: { start: [number, number, number], end: [number, number, number], label: string }) => {
  const points = useMemo(() => [new THREE.Vector3(...start), new THREE.Vector3(...end)], [start, end]);
  const center = useMemo(() => new THREE.Vector3().addVectors(points[0], points[1]).multiplyScalar(0.5), [points]);
  
  return (
    <group>
      <line>
        <bufferGeometry attach="geometry" setFromPoints={points} />
        <lineBasicMaterial attach="material" color="#94a3b8" transparent opacity={0.5} />
      </line>
      <Html position={[center.x, center.y + 0.1, center.z]} center>
        <div className="bg-white/80 backdrop-blur-sm px-1 rounded text-[8px] font-mono text-slate-400 border border-slate-200">
          {label}
        </div>
      </Html>
    </group>
  );
};

const Wall = ({ position, args, color }: { position: [number, number, number], args: [number, number, number], color: string }) => {
  const wallColor = useMemo(() => new THREE.Color(color || '#cbd5e1').clone().multiplyScalar(1.1), [color]);
  
  return (
    <mesh position={position}>
      <boxGeometry args={args} />
      <meshLambertMaterial color={wallColor} transparent opacity={0.95} />
      <Edges color="#334155" threshold={15} transparent opacity={0.3} />
    </mesh>
  );
};

const RoomMesh = ({ room, viewMode, transparency, isVoxel, isCave }: { 
  room: Room; 
  viewMode: '2D' | '3D'; 
  transparency: number;
  isVoxel: boolean;
  isCave: boolean;
}) => {
  const { updateRoom, setActiveRoom, setDragging, activeTool, splitRoom } = useSpaceStore();
  const [localDragging, setLocalDragging] = React.useState(false);
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  
  // Height of the room in 3D
  const height = viewMode === '3D' ? 3 : 0.1;
  const yPos = viewMode === '3D' ? (room.floor - 1) * 3.5 + height / 2 : 0.05;

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (viewMode !== '2D') return;
    e.stopPropagation();

    if (activeTool === 'split') {
      // Split logic: split based on where the user clicked relative to the room center
      const point = new THREE.Vector3();
      e.ray.intersectPlane(dragPlane, point);
      
      const relX = (point.x - room.x) / room.width;
      const relY = (point.z - room.y) / room.height;

      // Split vertically if the room is wider than tall, or based on click position
      const isVertical = room.width > room.height;
      const ratio = isVertical ? relX : relY;
      
      // Clamp ratio to avoid tiny rooms
      const clampedRatio = Math.max(0.2, Math.min(0.8, ratio));
      splitRoom(room.id, clampedRatio, isVertical);
      return;
    }

    if (room.isLocked) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setLocalDragging(true);
    setDragging(true);
    setActiveRoom(room.id);
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (viewMode !== '2D' || room.isLocked) return;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setLocalDragging(false);
    setDragging(false);
    setActiveRoom(null);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!localDragging || viewMode !== '2D' || room.isLocked) return;
    
    const point = new THREE.Vector3();
    e.ray.intersectPlane(dragPlane, point);
    
    // Update room position (centered)
    updateRoom(room.id, { 
      x: point.x - room.width / 2, 
      y: point.z - room.height / 2 
    });
  };

  // Create a rounded rectangle shape for the room
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const radius = 0.2; // Reduced corner radius to match 0.2m gap better
    const w = room.width;
    const h = room.height;
    const x = -w / 2;
    const y = -h / 2;

    s.moveTo(x, y + radius);
    s.lineTo(x, y + h - radius);
    s.quadraticCurveTo(x, y + h, x + radius, y + h);
    s.lineTo(x + w - radius, y + h);
    s.quadraticCurveTo(x + w, y + h, x + w, y + h - radius);
    s.lineTo(x + w, y + radius);
    s.quadraticCurveTo(x + w, y, x + w - radius, y);
    s.lineTo(x + radius, y);
    s.quadraticCurveTo(x, y, x, y + radius);
    return s;
  }, [room.width, room.height]);

  const extrudeSettings = useMemo(() => ({
    steps: 1,
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelOffset: 0,
    bevelSegments: 5
  }), [height]);

  return (
    <group 
      position={[room.x + room.width / 2, yPos, room.y + room.height / 2]}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerMove={onPointerMove}
    >
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -height / 2 + 0.01, 0]}>
        <planeGeometry args={[room.width, room.height]} />
        <meshLambertMaterial 
          color={room.color || '#cbd5e1'} 
          transparent 
          opacity={localDragging ? 0.5 : 1.0} 
        />
        <Edges color="#334155" threshold={15} transparent opacity={0.3} />
      </mesh>

      {/* Walls */}
      {viewMode === '3D' && (
        <>
          {/* North Wall */}
          <Wall position={[0, 0, -room.height / 2 + 0.05]} args={[room.width, height, 0.1]} color={room.color} />
          {/* South Wall */}
          <Wall position={[0, 0, room.height / 2 - 0.05]} args={[room.width, height, 0.1]} color={room.color} />
          {/* West Wall */}
          <Wall position={[-room.width / 2 + 0.05, 0, 0]} args={[0.1, height, room.height]} color={room.color} />
          {/* East Wall */}
          <Wall position={[room.width / 2 - 0.05, 0, 0]} args={[0.1, height, room.height]} color={room.color} />
        </>
      )}

      {/* Furniture Rendering */}
      {room.furniture?.map(f => (
        <FurnitureMesh key={f.id} furniture={f} roomId={room.id} roomHeight={height} viewMode={viewMode} />
      ))}

      {/* Dimensions in 2D */}
      {viewMode === '2D' && (
        <>
          <DimensionLine 
            start={[-room.width / 2, height / 2, -room.height / 2 - 0.5]} 
            end={[room.width / 2, height / 2, -room.height / 2 - 0.5]} 
            label={`${room.width.toFixed(2)}m`} 
          />
          <DimensionLine 
            start={[-room.width / 2 - 0.5, height / 2, -room.height / 2]} 
            end={[-room.width / 2 - 0.5, height / 2, room.height / 2]} 
            label={`${room.height.toFixed(2)}m`} 
          />
        </>
      )}

      {/* Room Base Plate (matches room size exactly) */}
      <mesh position={[0, -height / 2 - 0.02, 0]}>
        <boxGeometry args={[room.width, 0.05, room.height]} />
        <meshBasicMaterial color="#334155" transparent opacity={0.15} />
      </mesh>
      
      {/* Room Label */}
      <Html 
        position={[0, height / 2 + 0.5, 0]} 
        center 
        distanceFactor={15}
        className="pointer-events-none"
      >
        <div className={cn(
          "bg-white/90 backdrop-blur px-2 py-1 rounded border border-slate-200 shadow-sm whitespace-nowrap transition-all",
          room.isLocked && "opacity-50"
        )}>
          <p className="text-[10px] font-bold text-slate-800 uppercase tracking-tight flex items-center gap-1">
            {room.isLocked && <Lock size={8} />}
            {room.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-[7px] text-slate-400 font-mono uppercase tracking-tighter">
              {room.width.toFixed(1)} x {room.height.toFixed(1)}
            </p>
            <p className="text-[8px] text-blue-600 font-bold font-mono">{(room.width * room.height).toFixed(1)}m²</p>
          </div>
        </div>
      </Html>
    </group>
  );
};


const BoundaryWall = ({ position, args, axis, sign }: { position: [number, number, number], args: [number, number, number], axis: 'x' | 'z', sign: 1 | -1 }) => {
  const { boundary, setBoundary, activeTool } = useSpaceStore();
  const [isDragging, setIsDragging] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (activeTool !== 'boundary') return;
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setIsDragging(false);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragging) return;
    const point = new THREE.Vector3();
    e.ray.intersectPlane(dragPlane, point);
    
    if (axis === 'x') {
      const newWidth = Math.max(5, Math.abs(point.x) * 2);
      setBoundary(newWidth, boundary.height);
    } else {
      const newHeight = Math.max(5, Math.abs(point.z) * 2);
      setBoundary(boundary.width, newHeight);
    }
  };

  const isBoundaryTool = activeTool === 'boundary';

  return (
    <mesh 
      position={position} 
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerMove={onPointerMove}
      onPointerOver={() => isBoundaryTool && setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={args} />
      <meshStandardMaterial 
        color={isBoundaryTool ? (isDragging || hovered ? "#3b82f6" : "#60a5fa") : "#cbd5e1"} 
        transparent 
        opacity={isBoundaryTool ? 0.8 : 0.3} 
        emissive={isBoundaryTool && (isDragging || hovered) ? "#3b82f6" : "#000000"}
        emissiveIntensity={0.5}
      />
      {isBoundaryTool && <Edges color={isDragging || hovered ? "#1d4ed8" : "#2563eb"} />}
    </mesh>
  );
};

const BoundaryMesh = () => {
  const { boundary, activeTool, snapToGrid } = useSpaceStore();
  const halfW = boundary.width / 2;
  const halfH = boundary.height / 2;
  const wallHeight = activeTool === 'boundary' ? 1 : 0.5;
  const wallThickness = 0.1;

  return (
    <group>
      {/* Floor */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[boundary.width, boundary.height]} />
        <meshBasicMaterial color="#f1f5f9" transparent opacity={0.5} />
        <Edges color="#cbd5e1" threshold={15} />
      </mesh>

      {/* Grid Helper for Snapping */}
      {snapToGrid && (
        <gridHelper 
          args={[boundary.width, boundary.width, '#cbd5e1', '#e2e8f0']} 
          position={[0, 0.01, 0]} 
          rotation={[0, 0, 0]} 
        />
      )}

      {/* Boundary Walls */}
      <BoundaryWall 
        position={[0, wallHeight / 2, halfH + wallThickness / 2]} 
        args={[boundary.width, wallHeight, wallThickness]} 
        axis="z" 
        sign={1} 
      />
      <BoundaryWall 
        position={[0, wallHeight / 2, -halfH - wallThickness / 2]} 
        args={[boundary.width, wallHeight, wallThickness]} 
        axis="z" 
        sign={-1} 
      />
      <BoundaryWall 
        position={[halfW + wallThickness / 2, wallHeight / 2, 0]} 
        args={[wallThickness, wallHeight, boundary.height]} 
        axis="x" 
        sign={1} 
      />
      <BoundaryWall 
        position={[-halfW - wallThickness / 2, wallHeight / 2, 0]} 
        args={[wallThickness, wallHeight, boundary.height]} 
        axis="x" 
        sign={-1} 
      />
    </group>
  );
};

const Scene = () => {
  const { rooms, viewMode, transparency, isVoxel, isCave, currentFloor, isDragging } = useSpaceStore();

  const visibleRooms = useMemo(() => {
    if (viewMode === '2D') {
      return rooms.filter(r => r.floor === currentFloor);
    }
    return rooms;
  }, [rooms, viewMode, currentFloor]);

  return (
    <>
      <ambientLight intensity={1.5} />
      <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={3} castShadow />
      <directionalLight position={[-10, 10, -10]} intensity={1} />
      
      <PlusGrid size={100} divisions={50} />
      <BoundaryMesh />

      <Center top>
        {visibleRooms.map((room) => (
          <RoomMesh 
            key={room.id} 
            room={room} 
            viewMode={viewMode} 
            transparency={transparency}
            isVoxel={isVoxel}
            isCave={isCave}
          />
        ))}
      </Center>

      {viewMode === '3D' ? (
        <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2.1} dampingFactor={0.05} enabled={!isDragging} />
      ) : (
        <MapControls makeDefault enableRotate={false} dampingFactor={0.05} enabled={!isDragging} />
      )}
      
      <ContactShadows position={[0, -0.01, 0]} opacity={0.2} scale={40} blur={2.5} far={10} />
    </>
  );
};

export const Viewport = () => {
  const { viewMode } = useSpaceStore();

  return (
    <div className="w-full h-full bg-[#f1f5f9] relative">
      <Canvas shadows gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={viewMode === '3D' ? [20, 20, 20] : [0, 30, 0]} fov={45} />
        <Scene />
      </Canvas>
      
      {/* Compass/Orientation Widget */}
      <div className="absolute top-6 left-6 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-red-500 rounded-full" />
          <span className="technical-label">North</span>
        </div>
        <div className="bg-white/40 backdrop-blur-sm px-2 py-1 rounded border border-white/20 text-[9px] font-mono text-slate-400">
          GRID: 1.0M x 1.0M
        </div>
      </div>
    </div>
  );
};

export default Viewport;
