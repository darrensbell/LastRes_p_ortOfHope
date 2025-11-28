
import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors, 
  DragEndEvent 
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  rectSortingStrategy 
} from '@dnd-kit/sortable';
import { Save, RotateCcw, LayoutTemplate } from 'lucide-react';

import { DashboardData, WidgetConfig } from '../../../types';
import { WIDGET_REGISTRY } from './WidgetRegistry';
import { DEFAULT_LAYOUT } from './defaultLayout';
import { getDashboardLayout, saveDashboardLayout } from '../../../services/preferences/layoutService';
import DraggableWidget from './DraggableWidget';
import Skeleton from '../../../components/UI/Skeleton';
import WidgetErrorBoundary from '../../../components/Layout/WidgetErrorBoundary';

interface Props {
  data: DashboardData | null;
  aiInsight: string | null;
  loadingAi: boolean;
  showSkeletons: boolean;
  isEditingLayout: boolean;
  onExitEditMode: () => void;
}

const DashboardGridLayout: React.FC<Props> = ({ 
  data, 
  aiInsight, 
  loadingAi, 
  showSkeletons, 
  isEditingLayout, 
  onExitEditMode 
}) => {
  const [layout, setLayout] = useState<WidgetConfig[]>(DEFAULT_LAYOUT);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Load Layout
  useEffect(() => {
    const load = async () => {
      const saved = await getDashboardLayout();
      if (saved) {
        // Merge with default to ensure new widgets appear if schema changes
        const savedIds = new Set(saved.map(w => w.id));
        const newWidgets = DEFAULT_LAYOUT.filter(w => !savedIds.has(w.id));
        setLayout([...saved, ...newWidgets]);
      }
    };
    load();
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setHasChanges(true);
      setLayout((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over?.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleToggleVisibility = (id: string) => {
    setHasChanges(true);
    setLayout(prev => prev.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveDashboardLayout(layout);
      setHasChanges(false);
      onExitEditMode();
    } catch (e) {
      console.error(e);
      alert("Failed to save layout.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (confirm("Reset dashboard to default layout?")) {
      setLayout(DEFAULT_LAYOUT);
      setHasChanges(true);
    }
  };

  return (
    <>
      {/* Edit Mode Toolbar */}
      {isEditingLayout && (
        <div className="sticky top-20 z-[40] mb-6 mx-6 p-4 bg-indigo-900/90 backdrop-blur-md border border-indigo-500/30 rounded-xl flex justify-between items-center shadow-2xl animate-in slide-in-from-top-2">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-300">
                 <LayoutTemplate className="w-5 h-5" />
              </div>
              <div>
                 <h3 className="font-bold text-white">Edit Dashboard Layout</h3>
                 <p className="text-xs text-indigo-200">Drag tiles to reorder. Click eye icon to hide/show.</p>
              </div>
           </div>
           <div className="flex gap-3">
              <button 
                 onClick={handleReset}
                 className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              >
                 <RotateCcw className="w-3 h-3" /> Reset Default
              </button>
              <button 
                 onClick={handleSave}
                 disabled={isSaving}
                 className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg shadow-indigo-900/20 transition-all disabled:opacity-50"
              >
                 <Save className="w-4 h-4" />
                 {isSaving ? 'Saving...' : 'Save Layout'}
              </button>
           </div>
        </div>
      )}

      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCenter} 
        onDragEnd={handleDragEnd}
      >
        <SortableContext 
          items={layout.map(w => w.id)} 
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 pb-24">
            {layout.map((widget) => {
              const def = WIDGET_REGISTRY[widget.id];
              if (!def) return null; // skip unknown widgets

              // Determine if we render skeleton or real widget
              const isLoading = showSkeletons && widget.id !== 'smart_insight'; // Smart insight has internal loading state
              
              return (
                <DraggableWidget 
                   key={widget.id} 
                   config={widget} 
                   isEditing={isEditingLayout}
                   onToggleVisibility={handleToggleVisibility}
                >
                   <WidgetErrorBoundary widgetName={def.name}>
                      {isLoading ? (
                         <Skeleton className="h-full min-h-[300px]" />
                      ) : (
                         <def.component 
                            data={data} 
                            meta={{ aiInsight, loadingAi }} 
                         />
                      )}
                   </WidgetErrorBoundary>
                </DraggableWidget>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </>
  );
};

export default DashboardGridLayout;
