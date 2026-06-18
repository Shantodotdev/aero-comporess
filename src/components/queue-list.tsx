import { FileImage, Download, Trash2 } from "lucide-react";
import ImageCard from "./image-card";
import type { ImageFile } from "./image-card";

interface QueueListProps {
  // Array of image files representing the current batch queue
  images: ImageFile[];
  // Number of files that have been successfully compressed
  compressedCount: number;
  // Flag indicating if a compression operation is currently running
  isProcessing: boolean;
  // Callback when user wants to package all compressed files into a single ZIP file
  onDownloadAllAsZip: () => void;
  // Callback when user wants to empty the batch queue
  onClearAll: () => void;
  // Callback when user deletes a single file card
  onDeleteImage: (id: string) => void;
  // Callback when user downloads a single compressed file
  onDownload: (image: ImageFile) => void;
}

/**
 * Displays the current compression batch queue list and manages bulk clear/download actions.
 */
export default function QueueList({
  images,
  compressedCount,
  isProcessing,
  onDownloadAllAsZip,
  onClearAll,
  onDeleteImage,
  onDownload,
}: QueueListProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Header Bar containing title status and bulk action controls */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
        <div className="flex items-center gap-1.5">
          <FileImage className="w-4 h-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-zinc-200">Queue</h2>
        </div>

        {/* Action Controls Panel */}
        <div className="flex items-center gap-2">
          {/* Show the Download All button only if at least one image has finished compressing */}
          {compressedCount > 0 && (
            <button
              onClick={onDownloadAllAsZip}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-sm border border-blue-500/50"
            >
              <Download className="w-3.5 h-3.5" /> Download all (ZIP)
            </button>
          )}
          {/* Button to clear the queue */}
          <button
            onClick={onClearAll}
            disabled={isProcessing}
            className="px-3 py-1.5 text-xs font-medium border border-zinc-800 text-zinc-400 hover:text-blue-455 hover:bg-blue-950/20 rounded-lg transition duration-150 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear queue
          </button>
        </div>
      </div>

      {/* Queue items lists */}
      <div className="flex flex-col gap-2.5 max-h-[70vh] overflow-y-auto pr-1">
        {images.map((image) => (
          <ImageCard
            key={image.id}
            image={image}
            onDelete={onDeleteImage}
            onDownload={onDownload}
          />
        ))}
      </div>
    </div>
  );
}
