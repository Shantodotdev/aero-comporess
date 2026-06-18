import {
  Settings,
  Sliders,
  HardDrive,
  Maximize2,
  FileType,
  RefreshCw,
} from "lucide-react";

export interface CompressionSettings {
  // Quality or Target File Size mode selection
  mode: "quality" | "targetSize";
  // Value from 1 to 100 representing compression quality
  quality: number;
  // Specific target size limit in KB
  targetSizeKb: number;
  // Flag indicating if resolution resizing is enabled
  resizeEnabled: boolean;
  // Choice between scaling by percentage or constraint boundaries
  resizeMode: "percentage" | "dimensions";
  // Percentage scaling factor from 10 to 100
  scalePercentage: number;
  // Maximum pixel width boundary
  maxWidth: number;
  // Maximum pixel height boundary
  maxHeight: number;
  // Output conversion format selection
  outputFormat: "original" | "image/jpeg" | "image/png" | "image/webp";
}

interface ControlPanelProps {
  // Current compression configuration state
  settings: CompressionSettings;
  // State modifier callback to update parent state settings
  onChange: (settings: CompressionSettings) => void;
  // Callback trigger to initiate batch compression pipeline
  onApplyAll: () => void;
  // State indicating if compression pipeline is executing
  isProcessing: boolean;
  // State indicating if there are files loaded in the queue
  hasFiles: boolean;
}

/**
 * Handles the configuration settings sidebar including compression modes, format conversions, and dimensions.
 */
export default function ControlPanel({
  settings,
  onChange,
  onApplyAll,
  isProcessing,
  hasFiles,
}: ControlPanelProps) {
  // Update a single key-value field inside the settings object
  const updateSetting = <TKey extends keyof CompressionSettings>(
    key: TKey,
    value: CompressionSettings[TKey],
  ) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

  // Restore compression properties back to their standard system defaults
  const handleReset = () => {
    onChange({
      mode: "quality",
      quality: 80,
      targetSizeKb: 200,
      resizeEnabled: false,
      resizeMode: "percentage",
      scalePercentage: 100,
      maxWidth: 1920,
      maxHeight: 1080,
      outputFormat: "original",
    });
  };

  return (
    <div className="w-full flex flex-col gap-5 p-5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 h-fit">
      {/* Settings Panel Header Controls */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-zinc-200">
            Compression Settings
          </h2>
        </div>
        <button
          onClick={handleReset}
          disabled={isProcessing}
          className="text-xs text-zinc-500 hover:text-blue-400 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Mode Selector Option: Balanced Quality vs Target Size */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-blue-500" /> Compression mode
        </label>
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-lg border border-zinc-800/50">
          <button
            type="button"
            onClick={() => updateSetting("mode", "quality")}
            disabled={isProcessing}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 cursor-pointer ${
              settings.mode === "quality"
                ? "bg-blue-600/10 border border-blue-500/35 text-blue-400"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            Balanced quality
          </button>
          <button
            type="button"
            onClick={() => updateSetting("mode", "targetSize")}
            disabled={isProcessing}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 cursor-pointer ${
              settings.mode === "targetSize"
                ? "bg-blue-600/10 border border-blue-500/35 text-blue-400"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            Target file size
          </button>
        </div>
      </div>

      {/* Mode Settings Options: Quality Slider or target KB Input */}
      {settings.mode === "quality" ? (
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-medium text-zinc-400">
              Quality:{" "}
              <span className="text-blue-400 font-semibold">
                {settings.quality}%
              </span>
            </label>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/60 text-zinc-500">
              {settings.quality >= 85
                ? "Best"
                : settings.quality >= 60
                  ? "Recommended"
                  : "High Save"}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={settings.quality}
            onChange={(e) => updateSetting("quality", parseInt(e.target.value))}
            disabled={isProcessing}
            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-blue-500" /> Target file size
          </label>
          <div className="relative flex items-center">
            <input
              type="number"
              min="10"
              max="50000"
              value={settings.targetSizeKb || ""}
              onChange={(e) =>
                updateSetting(
                  "targetSizeKb",
                  Math.max(10, parseInt(e.target.value) || 10),
                )
              }
              disabled={isProcessing}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500/50 transition pr-12 text-xs font-medium"
              placeholder="e.g. 200"
            />
            <span className="absolute right-3 text-xs font-medium text-zinc-500">
              KB
            </span>
          </div>
          <p className="text-[10px] text-zinc-500 leading-normal">
            The engine automatically adjusts quality to approach this size.
          </p>
        </div>
      )}

      {/* Format Conversion Select Box */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
          <FileType className="w-3.5 h-3.5 text-blue-500" /> Convert format
        </label>
        <select
          value={settings.outputFormat}
          onChange={(e) => updateSetting("outputFormat", e.target.value as any)}
          disabled={isProcessing}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500/50 transition cursor-pointer text-xs font-medium"
        >
          <option value="original">Keep original</option>
          <option value="image/webp">WebP (Highly Optimized)</option>
          <option value="image/jpeg">JPEG (Standard)</option>
          <option value="image/png">PNG (Lossless)</option>
        </select>
        {settings.outputFormat === "image/png" && (
          <p className="text-[10px] text-amber-500/80 leading-normal">
            Note: PNG is lossless. WebP is recommended for small transparent
            images.
          </p>
        )}
      </div>

      {/* Image Resizing Controls Toggle */}
      <div className="flex flex-col gap-3 border-t border-zinc-800/80 pt-3.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5 cursor-pointer">
            <Maximize2 className="w-3.5 h-3.5 text-blue-500" /> Resize images
          </label>
          <button
            type="button"
            role="switch"
            aria-checked={settings.resizeEnabled}
            onClick={() =>
              updateSetting("resizeEnabled", !settings.resizeEnabled)
            }
            disabled={isProcessing}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              settings.resizeEnabled ? "bg-blue-600" : "bg-zinc-800"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                settings.resizeEnabled ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Resizing Properties Details Drawer */}
        {settings.resizeEnabled && (
          <div className="flex flex-col gap-3 bg-zinc-950/60 p-3 rounded-lg border border-zinc-805/50 animate-fadeIn">
            {/* Resize Mode Selector */}
            <div className="grid grid-cols-2 gap-1 bg-zinc-950 p-0.5 rounded-md border border-zinc-900">
              <button
                type="button"
                onClick={() => updateSetting("resizeMode", "percentage")}
                disabled={isProcessing}
                className={`px-2 py-1 text-[10px] font-medium rounded-md transition ${
                  settings.resizeMode === "percentage"
                    ? "bg-zinc-800 text-zinc-200"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                By Percentage
              </button>
              <button
                type="button"
                onClick={() => updateSetting("resizeMode", "dimensions")}
                disabled={isProcessing}
                className={`px-2 py-1 text-[10px] font-medium rounded-md transition ${
                  settings.resizeMode === "dimensions"
                    ? "bg-zinc-800 text-zinc-200"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Max Dimensions
              </button>
            </div>

            {/* Scale Percent Slider or Width/Height Boundaries Inputs */}
            {settings.resizeMode === "percentage" ? (
              <div className="flex flex-col gap-2">
                <div className="flex justify-between">
                  <span className="text-[10px] text-zinc-500">
                    Scale Ratio:
                  </span>
                  <span className="text-[10px] text-zinc-200 font-semibold">
                    {settings.scalePercentage}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={settings.scalePercentage}
                  onChange={(e) =>
                    updateSetting("scalePercentage", parseInt(e.target.value))
                  }
                  disabled={isProcessing}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] text-zinc-500 font-medium">
                    Max Width (px)
                  </span>
                  <input
                    type="number"
                    min="100"
                    max="10000"
                    value={settings.maxWidth || ""}
                    onChange={(e) =>
                      updateSetting(
                        "maxWidth",
                        Math.max(100, parseInt(e.target.value) || 100),
                      )
                    }
                    disabled={isProcessing}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-blue-500/50 transition text-[11px] font-medium"
                    placeholder="Width"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] text-zinc-500 font-medium">
                    Max Height (px)
                  </span>
                  <input
                    type="number"
                    min="100"
                    max="10000"
                    value={settings.maxHeight || ""}
                    onChange={(e) =>
                      updateSetting(
                        "maxHeight",
                        Math.max(100, parseInt(e.target.value) || 100),
                      )
                    }
                    disabled={isProcessing}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-blue-500/50 transition text-[11px] font-medium"
                    placeholder="Height"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Trigger compression for all images in queue */}
      <button
        onClick={onApplyAll}
        disabled={isProcessing || !hasFiles}
        className="w-full mt-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 disabled:text-zinc-650 disabled:border-transparent text-white font-semibold py-2.5 px-4 rounded-lg transition duration-150 active:scale-[0.98] cursor-pointer text-xs flex items-center justify-center gap-2 shadow-sm border border-blue-500/50"
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
            Compressing...
          </>
        ) : (
          "Apply compression"
        )}
      </button>
    </div>
  );
}
