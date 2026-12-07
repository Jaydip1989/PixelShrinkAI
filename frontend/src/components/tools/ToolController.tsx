import { useState } from "preact/hooks";
import { ArrowRight } from "lucide-preact";
import ToolLauncher from "./ToolLauncher";
import { TOOL_REGISTRY, type ToolId } from "./ToolRegistry";

export default function ToolController() {
  const [selectedTool, setSelectedTool] = useState<ToolId | null>(null);

  const selectedToolDefinition =
    TOOL_REGISTRY.find((tool) => tool.id === selectedTool) ?? null;

  const canOpenSelectedTool = selectedToolDefinition?.status === "live";

  const handleToolSelect = (tool: ToolId) => {
    setSelectedTool(tool);
  };

  const handleOpenTool = () => {
    if (!selectedTool || !canOpenSelectedTool) return;

    window.dispatchEvent(
      new CustomEvent("pixelshrinkai:tool-activated", {
        detail: { tool: selectedTool },
      }),
    );
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <ToolLauncher
        activeTool={selectedTool}
        onToolChange={handleToolSelect}
      />

      <div className="rounded-2xl border border-slate-200/80 px-3 py-5 text-center sm:px-4 sm:py-6 dark:border-slate-700/80">
        <p className="text-base font-bold text-slate-800 dark:text-white">
          Your image journey starts here
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Choose a tool above to begin working with your images.
        </p>

        <div className="mt-5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1 sm:gap-2">
          <div className="flex min-w-0 flex-col items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 text-[#D9A52E]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H14l6 6v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/>
              <path d="M14 4v6h6M8 14h8M8 17h5"/>
            </svg>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-100">Choose Tool</span>
          </div>

          <ArrowRight aria-hidden="true" size={16} className="text-slate-400 dark:text-slate-500"/>

          <div className="flex min-w-0 flex-col items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 text-[#D9A52E]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2"/>
              <circle cx="8.5" cy="9" r="1.5"/>
              <path d="m21 15-5-5L5 20"/>
              <path d="M12 4v-2m-3 2V2m6 2V2"/>
            </svg>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-100">Upload Image</span>
          </div>

          <ArrowRight aria-hidden="true" size={16} className="text-slate-400 dark:text-slate-500"/>

          <div className="flex min-w-0 flex-col items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 text-[#D9A52E]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m-5-5 5 5 5-5"/>
              <path d="M4 17v3h16v-3"/>
            </svg>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-100">Get Result</span>
          </div>
        </div>
      </div>

      {canOpenSelectedTool && selectedToolDefinition && (
        <button
          type="button"
          onClick={handleOpenTool}
          className="
            group inline-flex min-h-12 w-full items-center justify-center gap-2
            rounded-xl bg-linear-to-r from-blue-600 via-indigo-600 to-pink-500
            px-5 py-3 text-sm font-semibold text-white
            shadow-lg shadow-blue-600/20 transition-all
            hover:-translate-y-0.5 hover:shadow-xl
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-[#E9B84C] focus-visible:ring-offset-2
          "
        >
          <span>Open {selectedToolDefinition.name}</span>
          <ArrowRight
            size={17}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          />
        </button>
      )}
    </div>
  );
}