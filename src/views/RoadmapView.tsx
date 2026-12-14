import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  useReactFlow,
  BackgroundVariant,
  Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useMCU } from '../context/MCUContext';
import { countsForProgress } from '../data/productions';
import { NavView, MCUItem } from '../types/mcu';
import {
  ROADMAP_NODE_LAYOUTS,
  STATIC_EDGE_SPECS,
  UNIVERSE_CONTAINERS,
  getAllPredecessorIds,
  getAllSuccessorIds,
  PHASE_FILTERS,
  PhaseFilter,
} from '../data/roadmapTreeData';
import { RoadmapNode, RoadmapNodeType } from '../components/roadmap/RoadmapNode';
import { UniverseContainerNode } from '../components/roadmap/UniverseContainerNode';
import { RoadmapEdge, RoadmapEdgeMarkers, RoadmapEdgeType } from '../components/roadmap/RoadmapEdge';
import { LocateFixed } from 'lucide-react';
import { SMOOTH_EASE, fadeDown } from '../utils/motion';

interface RoadmapViewProps {
  onBackToDashboard: () => void;
  onNavigate: (view: NavView) => void;
}

const nodeTypes = {
  roadmapNode: RoadmapNode,
  universeContainer: UniverseContainerNode,
};

const edgeTypes = {
  roadmapEdge: RoadmapEdge,
};

const RoadmapCanvasContent: React.FC<RoadmapViewProps> = () => {
  const { items, availableItems, watchedIds, toggleWatched } = useMCU();
  const { setCenter, fitView } = useReactFlow();
  const activeChipRef = useRef<HTMLButtonElement>(null);
  const [flowReady, setFlowReady] = useState(false);
  const didInitialFocus = useRef(false);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activePhase, setActivePhase] = useState<PhaseFilter>('all');

  // Mapeo rápido de ID a item completo
  const itemsMap = useMemo(() => {
    const map = new Map<string, MCUItem>();
    items.forEach((item) => map.set(item.id, item));
    return map;
  }, [items]);

  const allPredecessorsSet = useMemo(() => {
    if (!selectedNodeId) return new Set<string>();
    return getAllPredecessorIds(selectedNodeId);
  }, [selectedNodeId]);

  const allSuccessorsSet = useMemo(() => {
    if (!selectedNodeId) return new Set<string>();
    return getAllSuccessorIds(selectedNodeId);
  }, [selectedNodeId]);

  // Viewport inicial calculado dinámicamente según el ancho de pantalla para centrar el origen
  const defaultViewport = useMemo(() => {
    if (typeof window === 'undefined') {
      return { x: 100, y: 80, zoom: 0.75 };
    }
    const isMobile = window.innerWidth < 640;
    const zoom = isMobile ? 0.65 : 0.85;
    // Centrar horizontalmente el nodo inicial (Iron Man 1 en x: 0, ancho: 180 => centro x: 90)
    const screenWidth = window.innerWidth;
    const x = screenWidth / 2 - 90 * zoom;
    const y = isMobile ? 120 : 100;
    return { x, y, zoom };
  }, []);


  // "Siguiente": primera pendiente (con nodo en el mapa) en orden recomendado
  const nextId = useMemo(() => {
    const inMap = new Set(ROADMAP_NODE_LAYOUTS.map((l) => l.id));
    return availableItems
      .filter((i) => inMap.has(i.id) && countsForProgress(i) && !watchedIds.has(i.id))
      .sort((a, b) => (a.ordenRecomendado ?? a.ordenCronologico) - (b.ordenRecomendado ?? b.ordenCronologico))[0]?.id;
  }, [availableItems, watchedIds]);

  const nextLayout = useMemo(() => ROADMAP_NODE_LAYOUTS.find((l) => l.id === nextId), [nextId]);

  // Lleva la cámara al póster "Siguiente" (centro del nodo de 180x270)
  const focusNext = useCallback(
    (duration: number) => {
      if (!nextLayout) return false;
      const zoom = window.innerWidth < 768 ? 0.5 : 0.62;
      setCenter(nextLayout.x + 90, nextLayout.y + 135, { zoom, duration });
      return true;
    },
    [nextLayout, setCenter]
  );

  // Mantener visible el chip activo en celular
  useEffect(() => {
    activeChipRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [activePhase]);

  // Manejador de selección de nodo
  const handleSelectNode = useCallback((id: string) => {
    setSelectedNodeId((prev) => (prev === id ? null : id));
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  // Manejador del filtro de Fases con vuelo de cámara suave y soporte mobile
  const handleSelectPhase = useCallback(
    (phase: PhaseFilter) => {
      setActivePhase(phase);
      setSelectedNodeId(null);

      const meta = PHASE_FILTERS.find((p) => p.id === phase);
      if (!meta) return;

      const isMobile = window.innerWidth < 640;

      if (phase === 'all') {
        if (isMobile) {
          setCenter(90, 320, { duration: 650, zoom: 0.65 });
        } else {
          fitView({ padding: 0.15, duration: 650 });
        }
      } else {
        const targetZoom = isMobile ? Math.min(meta.zoom, 0.55) : meta.zoom;
        setCenter(meta.centerX, meta.centerY, { duration: 650, zoom: targetZoom });
      }
    },
    [fitView, setCenter]
  );

  // Al abrir: ir al póster "Siguiente"; si ya viste todo, al inicio de la saga
  useEffect(() => {
    // Esperar a que el lienzo esté medido y los datos cargados
    if (!flowReady || didInitialFocus.current || availableItems.length === 0) return;
    const timer = setTimeout(() => {
      didInitialFocus.current = true;
      // Sin animación: el mapa abre directamente en el "Siguiente"
      if (!focusNext(0)) {
        const isMobile = window.innerWidth < 640;
        setCenter(90, isMobile ? 320 : 380, { zoom: isMobile ? 0.65 : 0.85, duration: 0 });
      }
    }, 60);
    return () => clearTimeout(timer);
    // Solo la primera vez que el lienzo está listo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowReady, availableItems.length]);

  // Botón localizar: va al "Siguiente" (o centra la fase si no hay pendientes)
  const handleLocate = useCallback(() => {
    if (focusNext(600)) return;
    const isMobile = window.innerWidth < 640;
    if (activePhase === 'all') {
      if (isMobile) {
        setCenter(90, 320, { duration: 600, zoom: 0.65 });
      } else {
        fitView({ padding: 0.15, duration: 600 });
      }
    } else {
      const meta = PHASE_FILTERS.find((p) => p.id === activePhase);
      if (meta) {
        const targetZoom = isMobile ? Math.min(meta.zoom, 0.55) : meta.zoom;
        setCenter(meta.centerX, meta.centerY, { duration: 600, zoom: targetZoom });
      }
    }
  }, [activePhase, fitView, setCenter, focusNext]);

  // 1. Contenedores de Otros Universos (fondo visual estático memoizado independientemente)
  const containerNodes = useMemo<Node[]>(() => {
    const eraKey = activePhase !== 'all' ? activePhase.toLowerCase().replace(' ', '-') : null;
    const hasSelection = Boolean(selectedNodeId);

    return UNIVERSE_CONTAINERS.map((container) => {
      let isDimmed = false;
      if (hasSelection) {
        const isPredecessor = allPredecessorsSet.has(container.id);
        const isUnlock = allSuccessorsSet.has(container.id);
        isDimmed = !isPredecessor && !isUnlock;
      } else if (eraKey) {
        isDimmed = container.era !== eraKey;
      }

      return {
        id: container.id,
        type: 'universeContainer',
        position: { x: container.x, y: container.y },
        draggable: false,
        selectable: false,
        zIndex: -1,
        data: {
          title: container.title,
          badgeColor: container.badgeColor,
          borderColor: container.borderColor,
          glowColor: container.glowColor,
          width: container.width,
          height: container.height,
          isDimmed,
        },
      };
    });
  }, [activePhase, selectedNodeId, allPredecessorsSet, allSuccessorsSet]);

  // 2. Nodos de producciones interactivas memoizados
  const movieNodes = useMemo<Node[]>(() => {
    const hasSelection = Boolean(selectedNodeId);
    const eraKey = activePhase !== 'all' ? activePhase.toLowerCase().replace(' ', '-') : null;

    return ROADMAP_NODE_LAYOUTS.map((layout) => {
      const item = itemsMap.get(layout.id);
      if (!item) return null;

      const isWatched = watchedIds.has(item.id);
      const isSelected = selectedNodeId === item.id;
      const isPrerequisite = hasSelection ? allPredecessorsSet.has(item.id) : false;
      const isUnlock = hasSelection ? allSuccessorsSet.has(item.id) : false;

      // Atenuación inteligente según fase activa y selección
      let isDimmed = false;
      if (hasSelection) {
        isDimmed = !isSelected && !isPrerequisite && !isUnlock;
      } else if (eraKey) {
        isDimmed = layout.era !== eraKey;
      }

      return {
        id: item.id,
        type: 'roadmapNode' as const,
        position: { x: layout.x, y: layout.y },
        data: {
          item,
          isWatched,
          isNexus: layout.isNexus,
          isSpecial: layout.isSpecial,
          era: layout.era,
          lane: layout.lane,
          isSelected,
          isPrerequisite,
          isUnlock,
          isDimmed,
          isNext: item.id === nextId,
          onToggleWatched: toggleWatched,
          onSelectNode: handleSelectNode,
        },
      };
    }).filter(Boolean) as Node[];
  }, [
    itemsMap,
    watchedIds,
    selectedNodeId,
    allPredecessorsSet,
    allSuccessorsSet,
    activePhase,
    nextId,
    toggleWatched,
    handleSelectNode,
  ]);

  const nodes = useMemo<Node[]>(() => {
    return [...containerNodes, ...movieNodes];
  }, [containerNodes, movieNodes]);

  // Construcción instantánea O(1) de Aristas (Edges) con especificaciones precalculadas
  const edges = useMemo<RoadmapEdgeType[]>(() => {
    const hasSelection = Boolean(selectedNodeId);
    const eraKey = activePhase !== 'all' ? activePhase.toLowerCase().replace(' ', '-') : null;

    return STATIC_EDGE_SPECS.map((spec) => {
      let isPrerequisitePath = false;
      let isUnlockPath = false;
      let isDimmed = false;

      if (hasSelection) {
        isPrerequisitePath =
          spec.target === selectedNodeId ||
          (allPredecessorsSet.has(spec.target) && allPredecessorsSet.has(spec.source));

        isUnlockPath =
          spec.source === selectedNodeId ||
          (allSuccessorsSet.has(spec.source) && allSuccessorsSet.has(spec.target));

        isDimmed = !isPrerequisitePath && !isUnlockPath;
      } else if (eraKey) {
        const sourceMatch = spec.sourceEra === eraKey;
        const targetMatch = spec.targetEra === eraKey;
        isDimmed = !sourceMatch && !targetMatch;
      }

      return {
        id: spec.id,
        source: spec.source,
        target: spec.target,
        sourceHandle: spec.sourceHandle,
        targetHandle: spec.targetHandle,
        type: 'roadmapEdge' as const,
        data: {
          arc: spec.arc,
          priority: spec.priority,
          isEssential: spec.isEssential,
          label: spec.label,
          isHighlighted: isPrerequisitePath || isUnlockPath,
          isPrerequisitePath,
          isUnlockPath,
          isDimmed,
          isPostEndgame: spec.isPostEndgame,
          isMergedTarget: spec.isMergedTarget,
          isPrimaryIncoming: spec.isPrimaryIncoming,
          targetJunctionOffset: spec.targetJunctionOffset,
          isEndgameBranch: spec.isEndgameBranch,
        },
      };
    });
  }, [selectedNodeId, allPredecessorsSet, allSuccessorsSet, activePhase]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.15, ease: SMOOTH_EASE }}
      className="fixed inset-0 z-0 md:relative md:inset-auto md:z-auto w-full md:h-[calc(100vh-140px)] md:min-h-[620px] md:rounded-[28px] overflow-hidden md:border md:border-white/10 md:shadow-[0_24px_60px_rgba(0,0,0,0.85)] bg-[#040714] flex flex-col"
    >
      {/* Cabecera flotante: título glass + localizar, y chips de fase (Figma · "Mapa del UCM") */}
      <div className="absolute top-0 inset-x-0 z-40 pointer-events-none px-4 md:px-5 pt-[calc(72px+env(safe-area-inset-top))] md:pt-5 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-5">
        <motion.div
          {...fadeDown(0.16, { y: -18, duration: 1.05 })}
          className="pointer-events-auto glass-panel rounded-[26px] h-[60px] pl-5 pr-2 flex items-center justify-between gap-4 shadow-[0_12px_32px_rgba(0,0,0,0.5)] lg:w-auto shrink-0"
        >
          <h1 className="font-display font-bold text-[18px] sm:text-[20px] text-white whitespace-nowrap truncate">
            Sagrada línea del tiempo
          </h1>
          <button
            type="button"
            onClick={handleLocate}
            aria-label={nextId ? 'Ir a la siguiente producción' : 'Centrar el mapa'}
            title={nextId ? 'Ir a la siguiente producción' : 'Centrar el mapa'}
            className="glass-btn w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
          >
            <LocateFixed className="w-5 h-5" />
          </button>
        </motion.div>

        <div className="pointer-events-auto flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 lg:flex-1 lg:justify-center 2xl:flex-none 2xl:absolute 2xl:left-1/2 2xl:-translate-x-1/2 2xl:top-5 2xl:h-[60px] 2xl:items-center">
          {PHASE_FILTERS.map((phase, idx) => {
            const isActive = activePhase === phase.id;
            return (
              <motion.button
                key={phase.id}
                {...fadeDown(0.28 + idx * 0.075, { y: -14, duration: 0.95 })}
                type="button"
                ref={isActive ? activeChipRef : undefined}
                onClick={() => handleSelectPhase(phase.id)}
                aria-pressed={isActive}
                title={phase.saga}
                className={`h-[34px] px-3.5 rounded-full shrink-0 flex items-center gap-2 font-display text-[13px] cursor-pointer transition-colors ${
                  isActive ? 'glass-chip-active font-bold' : 'glass-panel text-white/80 font-semibold hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: phase.id === 'all' ? (isActive ? '#12131A' : '#FFFFFF') : phase.color }}
                />
                {phase.id === 'all' ? 'Todas' : phase.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Lienzo del mapa */}
      <div className="flex-1 w-full h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onPaneClick={handlePaneClick}
          onInit={() => setFlowReady(true)}
          defaultViewport={defaultViewport}
          minZoom={0.08}
          maxZoom={1.75}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          elevateNodesOnSelect={false}
          elevateEdgesOnSelect={false}
          onlyRenderVisibleElements={true}
          proOptions={{ hideAttribution: true }}
          fitViewOptions={{ padding: 0.2 }}
        >
          <RoadmapEdgeMarkers />
          <Background color="#1F2338" gap={44} size={1.6} variant={BackgroundVariant.Dots} className="opacity-70" />
        </ReactFlow>
      </div>
    </motion.div>
  );
};

export const RoadmapView: React.FC<RoadmapViewProps> = (props) => {
  return (
    <ReactFlowProvider>
      <RoadmapCanvasContent {...props} />
    </ReactFlowProvider>
  );
};
