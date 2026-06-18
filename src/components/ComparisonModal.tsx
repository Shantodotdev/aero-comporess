import React, { useState } from "react";
import { X, ArrowLeftRight, ImageIcon, Check } from "lucide-react";
import type { ImageFile } from "./ImageCard";
import { formatBytes } from "./ImageCard";

interface ComparisonModalProps {
  image: ImageFile | null;
  onClose: () => void;
}

export default function ComparisonModal({
  image,
  onClose,
}: ComparisonModalProps) {
  if (!image) return null;

  const [sliderPosition, setSliderPosition] = useState(50);
  const [viewMode, setViewMode] = useState<"split" | "original" | "compressed">(
    "split",
  );

  const savings = image.compressedSize
    ? Math.round(
        ((image.originalSize - image.compressedSize) / image.originalSize) *
          100,
      )
    : 0;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/90 backdrop-blur-xs animate-fadeIn"
    >
      <div className="relative w-full max-w-4xl rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-zinc-100 truncate">
              {image.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-zinc-400">
                {formatBytes(image.originalSize)} →{" "}
                <span className="text-blue-400 font-semibold">
                  {formatBytes(image.compressedSize || 0)}
                </span>
              </span>
              {savings > 0 && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Saved {savings}%
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-blue-400 hover:bg-zinc-800 transition cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* View Mode Toolbar */}
        <div className="flex justify-center p-2.5 border-b border-zinc-800 bg-zinc-950/40 gap-2">
          <button
            onClick={() => setViewMode("split")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
              viewMode === "split"
                ? "bg-blue-600/10 text-blue-400 border border-blue-500/35"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> Side-by-side
          </button>
          <button
            onClick={() => setViewMode("original")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
              viewMode === "original"
                ? "bg-zinc-850 text-zinc-200 border border-zinc-800"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Original only
          </button>
          <button
            onClick={() => setViewMode("compressed")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
              viewMode === "compressed"
                ? "bg-zinc-850 text-zinc-250 border border-zinc-800"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            <Check className="w-3.5 h-3.5" /> Compressed only
          </button>
        </div>

        {/* Interactive Compare Slider Container */}
        <div className="flex-1 p-5 flex items-center justify-center overflow-hidden bg-zinc-950/40 min-h-75">
          {viewMode === "split" && (
            <div className="relative w-full h-[50vh] bg-zinc-950/80 rounded-lg overflow-hidden select-none border border-zinc-800/80 flex items-center justify-center">
              {/* Original Image Container (Always underneath) */}
              <div className="absolute inset-0 flex items-center justify-center p-3">
                <img
                  src={image.originalUrl}
                  alt="Original"
                  className="max-w-full max-h-full object-contain pointer-events-none rounded"
                />
                <span className="absolute bottom-3 left-3 bg-zinc-950/80 backdrop-blur-sm text-[10px] font-medium px-2 py-1 rounded border border-zinc-800 text-zinc-400 uppercase tracking-wider">
                  Original
                </span>
              </div>

              {/* Compressed Image Container (Sits on top, width clipped) */}
              <div
                className="absolute inset-0 overflow-hidden flex items-center justify-center p-3"
                style={{
                  clipPath: `polygon(${sliderPosition}% 0, 100% 0, 100% 100%, ${sliderPosition}% 100%)`,
                }}
              >
                <img
                  src={image.compressedUrl || ""}
                  alt="Compressed"
                  className="max-w-full max-h-full object-contain pointer-events-none rounded"
                />
                <span className="absolute bottom-3 right-3 bg-blue-950/80 backdrop-blur-sm text-[10px] font-medium px-2 py-1 rounded border border-blue-500/20 text-blue-400 uppercase tracking-wider">
                  Compressed
                </span>
              </div>

              {/* Divider Handle line */}
              <div
                className="absolute top-0 bottom-0 w-px bg-blue-500 cursor-ew-resize z-10"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-zinc-900 border border-blue-500/50 flex items-center justify-center shadow-md">
                  <ArrowLeftRight className="w-3 h-3 text-blue-400" />
                </div>
              </div>

              {/* Range Input Slider */}
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={sliderPosition}
                onChange={(e) => setSliderPosition(parseFloat(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              />
            </div>
          )}

          {viewMode === "original" && (
            <div className="relative w-full h-[50vh] bg-zinc-950/80 rounded-lg overflow-hidden border border-zinc-800 flex items-center justify-center p-3">
              <img
                src={image.originalUrl}
                alt="Original"
                className="max-w-full max-h-full object-contain rounded"
              />
              <span className="absolute bottom-3 left-3 bg-zinc-950/80 backdrop-blur-sm text-[10px] font-medium px-2 py-1 rounded border border-zinc-800 text-zinc-400 uppercase tracking-wider">
                Original
              </span>
            </div>
          )}

          {viewMode === "compressed" && (
            <div className="relative w-full h-[50vh] bg-zinc-950/80 rounded-lg overflow-hidden border border-zinc-800 flex items-center justify-center p-3">
              <img
                src={image.compressedUrl || ""}
                alt="Compressed"
                className="max-w-full max-h-full object-contain rounded"
              />
              <span className="absolute bottom-3 right-3 bg-blue-950/80 backdrop-blur-sm text-[10px] font-medium px-2 py-1 rounded border border-blue-500/20 text-blue-400 uppercase tracking-wider">
                Compressed
              </span>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="p-3 border-t border-zinc-800 bg-zinc-950/20 rounded-b-xl text-center text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-2 px-4">
          <span>Drag the slider overlay to inspect image details.</span>
          <div className="flex gap-4">
            <span>
              Original:{" "}
              <strong className="text-zinc-400">
                {image.originalWidth}×{image.originalHeight}
              </strong>
            </span>
            <span>
              Compressed:{" "}
              <strong className="text-blue-400">
                {image.compressedWidth || image.originalWidth}×
                {image.compressedHeight || image.originalHeight}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
