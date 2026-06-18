import {
  Trash2,
  Download,
  Maximize2,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export interface ImageFile {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  originalUrl: string;
  compressedBlob: Blob | null;
  compressedSize: number | null;
  compressedWidth: number | null;
  compressedHeight: number | null;
  compressedUrl: string | null;
  status: "pending" | "compressing" | "success" | "error";
  error?: string;
}

interface ImageCardProps {
  image: ImageFile;
  onDelete: (id: string) => void;
  onDownload: (image: ImageFile) => void;
  onCompare: (image: ImageFile) => void;
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export default function ImageCard({
  image,
  onDelete,
  onDownload,
  onCompare,
}: ImageCardProps) {
  const getSavings = () => {
    if (!image.compressedSize) return null;
    const diff = image.originalSize - image.compressedSize;
    const percentage = Math.round((diff / image.originalSize) * 100);
    return percentage > 0 ? percentage : 0;
  };

  const savings = getSavings();

  return (
    <div className="relative flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-xl bg-zinc-900/30 border border-zinc-800/85 hover:border-blue-500/30 transition-all duration-200">
      {/* Thumbnail */}
      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 shrink-0 flex items-center justify-center">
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

      {/* Info */}
      <div className="flex-1 min-w-0 w-full">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4
            className="text-sm font-medium text-zinc-200 truncate"
            title={image.name}
          >
            {image.name}
          </h4>
          {image.status === "success" && savings !== null && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
              -{savings}%
            </span>
          )}
        </div>

        {/* File sizes and dimensions */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1 gap-x-4 text-xs text-zinc-400">
          <div>
            <span className="text-zinc-500">Original:</span>{" "}
            <span className="font-medium text-zinc-350">
              {formatBytes(image.originalSize)}
            </span>
          </div>
          {image.originalWidth > 0 && (
            <div className="hidden sm:block">
              <span className="text-zinc-500">Size:</span>{" "}
              <span className="font-medium text-zinc-350">
                {image.originalWidth}x{image.originalHeight}
              </span>
            </div>
          )}
          {image.status === "success" && image.compressedSize && (
            <div>
              <span className="text-zinc-500">Compressed:</span>{" "}
              <span className="font-semibold text-blue-400">
                {formatBytes(image.compressedSize)}
              </span>
            </div>
          )}
          {image.status === "success" && image.compressedWidth && (
            <div className="hidden sm:block">
              <span className="text-zinc-500">New size:</span>{" "}
              <span className="font-medium text-zinc-300">
                {image.compressedWidth}x{image.compressedHeight}
              </span>
            </div>
          )}
        </div>

        {/* Status indicator */}
        <div className="mt-1.5 flex items-center gap-2">
          {image.status === "pending" && (
            <span className="inline-flex items-center text-[11px] font-medium text-zinc-500">
              Ready to compress
            </span>
          )}
          {image.status === "compressing" && (
            <span className="inline-flex items-center text-[11px] font-medium text-blue-450 gap-1">
              Compressing...
            </span>
          )}
          {image.status === "success" && (
            <span className="inline-flex items-center text-[11px] font-medium text-blue-400 gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Done
            </span>
          )}
          {image.status === "error" && (
            <span
              className="inline-flex items-center text-[11px] font-medium text-rose-500 gap-1"
              title={image.error}
            >
              <AlertCircle className="w-3.5 h-3.5" /> {image.error || "Failed"}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 shrink-0 w-full sm:w-auto justify-end sm:justify-start border-t sm:border-t-0 border-zinc-800/80 pt-2 sm:pt-0">
        {image.status === "success" && (
          <>
            <button
              onClick={() => onCompare(image)}
              title="Compare quality"
              className="p-1.5 text-zinc-400 hover:text-blue-400 hover:bg-blue-950/30 rounded-lg transition duration-150 cursor-pointer"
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
          className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition duration-150 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
