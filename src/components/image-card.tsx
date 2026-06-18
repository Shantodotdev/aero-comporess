import { useState } from "react";
import {
  Trash2,
  Download,
  Maximize2,
  Loader2,
  ArrowLeftRight,
} from "lucide-react";

export interface ImageFile {
  // Unique generated id for the image
  id: string;
  // Browser File object referencing original local file
  file: File;
  // File name string
  name: string;
  // Original size in bytes
  originalSize: number;
  // Original width in pixels
  originalWidth: number;
  // Original height in pixels
  originalHeight: number;
  // Object URL of original image preview
  originalUrl: string;
  // Compressed blob representing compressed output data
  compressedBlob: Blob | null;
  // Compressed size in bytes
  compressedSize: number | null;
  // Compressed width in pixels
  compressedWidth: number | null;
  // Compressed height in pixels
  compressedHeight: number | null;
  // Object URL of compressed image preview
  compressedUrl: string | null;
  // Compression processing status enum
  status: "pending" | "compressing" | "success" | "error";
  // Compression engine error message if operation fails
  error?: string;
}

interface ImageCardProps {
  // Individual image queue file state
  image: ImageFile;
  // Callback when user wants to delete this specific image
  onDelete: (id: string) => void;
  // Callback when user triggers download of compressed file
  onDownload: (image: ImageFile) => void;
}

/**
 * Formats file size in bytes to human-readable strings (e.g. KB, MB).
 */
export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

/**
 * Displays compression stats for a file and features an inline interactive split-slider comparison.
 */
export default function ImageCard({
  image,
  onDelete,
  onDownload,
}: ImageCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);

  // Compute percentage savings
  const getSavings = () => {
    if (!image.compressedSize) return null;
    const diff = image.originalSize - image.compressedSize;
    const percentage = Math.round((diff / image.originalSize) * 100);
    return percentage > 0 ? percentage : 0;
  };

  const savings = getSavings();

  return (
    <div className="relative flex flex-col p-4 rounded-xl bg-zinc-900/30 border border-zinc-800/85 hover:border-zinc-700/80 transition-all duration-200 gap-3">
      {/* Top Row: File Details & Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
        {/* Thumbnail representing original image with loading indicator during compression */}
        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 shrink-0 flex items-center justify-center">
          <img
            src={image.originalUrl}
            alt={image.name}
            className="w-full h-full object-cover"
          />
          {image.status === "compressing" && (
            <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
            </div>
          )}
        </div>

        {/* Info panel showing original sizes and processed sizes/savings metrics */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4
              className="text-sm font-medium text-zinc-200 truncate"
              title={image.name}
            >
              {image.name}
            </h4>
          </div>

          {/* Sizes & Savings row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
            <div className="flex items-center gap-1">
              <span className="text-zinc-500">original:</span>
              <span className="font-medium text-zinc-350">
                {formatBytes(image.originalSize)}
              </span>
              {image.originalWidth > 0 && (
                <span className="text-[10px] text-zinc-650">
                  ({image.originalWidth}x{image.originalHeight})
                </span>
              )}
            </div>

            {image.status === "success" && image.compressedSize && (
              <>
                <span className="text-zinc-700">→</span>
                <div className="flex flex-wrap items-center gap-1.5 font-medium text-blue-400">
                  <span>{formatBytes(image.compressedSize)}</span>
                  {image.compressedWidth && (
                    <span className="text-[10px] text-zinc-600">
                      ({image.compressedWidth}x{image.compressedHeight})
                    </span>
                  )}
                  {savings !== null && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400">
                      -{savings}%
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons: Expand slider preview, download individual file, delete card */}
        <div className="flex items-center gap-1 shrink-0 w-full sm:w-auto justify-end sm:justify-start border-t sm:border-t-0 border-zinc-800/80 pt-2 sm:pt-0">
          {image.status === "success" && (
            <>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title="Compare quality inline"
                className={`p-1.5 rounded-lg transition duration-150 cursor-pointer ${
                  isExpanded
                    ? "text-blue-400 bg-blue-950/40 border border-blue-500/20"
                    : "text-zinc-400 hover:text-blue-400 hover:bg-blue-950/30 border border-transparent"
                }`}
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDownload(image)}
                title="Download image"
                className="p-1.5 text-zinc-400 hover:text-blue-400 hover:bg-blue-950/30 rounded-lg transition duration-150 cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={() => onDelete(image.id)}
            title="Remove from queue"
            className="p-1.5 text-zinc-400 hover:text-rose-455 hover:bg-rose-500/10 rounded-lg transition duration-150 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expanded Compare Slider using clipping mask polygon */}
      {isExpanded && image.status === "success" && image.compressedUrl && (
        <div className="w-full mt-1 border-t border-zinc-800/50 pt-3.5 animate-fadeIn">
          <div className="relative w-full h-70 bg-zinc-950 rounded-lg overflow-hidden select-none border border-zinc-850 flex items-center justify-center">
            {/* Original Image Background Layer */}
            <div className="absolute inset-0 flex items-center justify-center p-2">
              <img
                src={image.originalUrl}
                alt="Original"
                className="max-w-full max-h-full object-contain pointer-events-none rounded"
              />
              <span className="absolute bottom-2.5 left-2.5 bg-zinc-950/80 backdrop-blur-sm text-[8px] font-medium px-2 py-0.5 rounded border border-zinc-800 text-zinc-400 uppercase tracking-wider">
                original
              </span>
            </div>

            {/* Compressed Image Foreground Layer with CSS Clip-path polygon mask */}
            <div
              className="absolute inset-0 overflow-hidden flex items-center justify-center p-2"
              style={{
                clipPath: `polygon(${sliderPosition}% 0, 100% 0, 100% 100%, ${sliderPosition}% 100%)`,
              }}
            >
              <img
                src={image.compressedUrl}
                alt="Compressed"
                className="max-w-full max-h-full object-contain pointer-events-none rounded"
              />
              <span className="absolute bottom-2.5 right-2.5 bg-blue-950/80 backdrop-blur-sm text-[8px] font-medium px-2 py-0.5 rounded border border-blue-500/20 text-blue-400 uppercase tracking-wider">
                compressed
              </span>
            </div>

            {/* Visual separator line tracking slider input position */}
            <div
              className="absolute top-0 bottom-0 w-px bg-blue-500 cursor-ew-resize z-10"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-zinc-900 border border-blue-500/50 flex items-center justify-center shadow-md">
                <ArrowLeftRight className="w-2.5 h-2.5 text-blue-400" />
              </div>
            </div>

            {/* Invisible native range slider to control partition position */}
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
        </div>
      )}
    </div>
  );
}
