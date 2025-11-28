import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, EyeOff } from "lucide-react";
import { WidgetConfig } from "../../../types";
import { WIDGET_REGISTRY } from "./WidgetRegistry";

interface Props {
  config: WidgetConfig;
  isEditing: boolean;
  onToggleVisibility: (id: string) => void;
  children: React.ReactNode;
}

const DraggableWidget: React.FC<Props> = ({
  config,
  isEditing,
  onToggleVisibility,
  children,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: config.id, disabled: !isEditing });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    opacity: isDragging ? 0.5 : 1,
  };

  const definition = WIDGET_REGISTRY[config.id];
  const colSpanClass =
    definition?.colSpan === "full"
      ? "lg:col-span-3"
      : definition?.colSpan === "2"
        ? "lg:col-span-2"
        : "lg:col-span-1";

  if (!config.visible && !isEditing) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${colSpanClass} relative group/widget flex flex-col h-full`}
    >
      {isEditing && (
        <div className="absolute top-2 right-2 z-[60] flex items-center gap-1 bg-slate-900/90 backdrop-blur border border-white/20 rounded-lg p-1 shadow-lg opacity-0 group-hover/widget:opacity-100 transition-opacity">
          <button
            {...attributes}
            {...listeners}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded cursor-grab active:cursor-grabbing"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleVisibility(config.id)}
            className={`p-1.5 rounded transition-colors ${!config.visible ? "text-red-400 bg-red-500/10" : "text-slate-400 hover:text-white hover:bg-white/10"}`}
            title={config.visible ? "Hide Widget" : "Show Widget"}
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Visual dimmer for hidden items in edit mode */}
      <div
        className={`h-full ${!config.visible && isEditing ? "opacity-40 grayscale border-2 border-dashed border-slate-600 rounded-2xl p-4" : ""}`}
      >
        {!config.visible && isEditing && (
          <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-500 pointer-events-none">
            HIDDEN
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export default DraggableWidget;
