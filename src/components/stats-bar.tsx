import { formatBytes } from "./image-card";

interface StatsBarProps {
  // The total number of files currently in the batch queue
  totalCount: number;
  // The number of files successfully compressed so far
  compressedCount: number;
  // Sum of original file sizes in bytes
  totalOriginalSize: number;
  // Sum of compressed file sizes in bytes (or original size if compression isn't done yet)
  totalCompressedSize: number;
  // Net size difference between original and compressed files
  totalSavings: number;
  // Overall space saved in percentage
  savingsPercentage: number;
}

/**
 * Renders the top metrics bar showing total files, original/compressed sizes, and space savings.
 */
export default function StatsBar({
  totalCount,
  compressedCount,
  totalOriginalSize,
  totalCompressedSize,
  totalSavings,
  savingsPercentage,
}: StatsBarProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-zinc-900/20 border border-zinc-850 animate-fadeIn">
      {/* File counter column */}
      <div className="flex flex-col">
        <span className="text-[11px] font-medium text-zinc-500">
          Total files
        </span>
        <span className="text-base font-semibold text-zinc-200 mt-0.5">
          {totalCount}{" "}
          <span className="text-xs text-zinc-500 font-normal">
            ({compressedCount} done)
          </span>
        </span>
      </div>

      {/* Cumulative original file sizes */}
      <div className="flex flex-col">
        <span className="text-[11px] font-medium text-zinc-500">
          Original size
        </span>
        <span className="text-base font-semibold text-zinc-300 mt-0.5">
          {formatBytes(totalOriginalSize)}
        </span>
      </div>

      {/* Cumulative compressed file sizes */}
      <div className="flex flex-col">
        <span className="text-[11px] font-medium text-zinc-500">
          Compressed size
        </span>
        <span className="text-base font-semibold text-blue-400 mt-0.5">
          {formatBytes(totalCompressedSize)}
        </span>
      </div>

      {/* Cumulative percentage savings and absolute byte savings */}
      <div className="flex flex-col">
        <span className="text-[11px] font-medium text-zinc-500">
          Net savings
        </span>
        <span className="text-base font-semibold text-blue-400 mt-0.5">
          {savingsPercentage > 0 ? `-${savingsPercentage}%` : "0%"}
          <span className="text-xs text-zinc-500 font-normal ml-1.5">
            ({formatBytes(Math.max(0, totalSavings))})
          </span>
        </span>
      </div>
    </div>
  );
}
