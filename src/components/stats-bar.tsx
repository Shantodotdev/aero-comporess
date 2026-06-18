import { formatBytes } from "./image-card";

interface StatsBarProps {
  totalCount: number;
  compressedCount: number;
  totalOriginalSize: number;
  totalCompressedSize: number;
  totalSavings: number;
  savingsPercentage: number;
}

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
      <div className="flex flex-col">
        <span className="text-[11px] font-medium text-zinc-500">
          Original size
        </span>
        <span className="text-base font-semibold text-zinc-300 mt-0.5">
          {formatBytes(totalOriginalSize)}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] font-medium text-zinc-500">
          Compressed size
        </span>
        <span className="text-base font-semibold text-blue-400 mt-0.5">
          {formatBytes(totalCompressedSize)}
        </span>
      </div>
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
