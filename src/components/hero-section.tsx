import { Lock, Zap, FileImage } from "lucide-react";
import DropZone from "./drop-zone";

interface HeroSectionProps {
  onFilesSelected: (files: File[]) => void;
}

export default function HeroSection({ onFilesSelected }: HeroSectionProps) {
  return (
    <div className="min-h-screen text-zinc-100 flex flex-col items-center justify-center p-6 sm:p-12 select-none">
      <div className="w-full max-w-xl flex flex-col items-center text-center gap-8 animate-fadeIn">
        {/* Logo & Brand Details */}
        <div className="flex flex-col items-center gap-3">
          <img
            src="/logo.png"
            alt="Aero Compress Logo"
            className="w-16 h-16 object-contain"
          />
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">
            Aero Compress
          </h1>
        </div>

        {/* SaaS Copy */}
        <div className="flex flex-col gap-2">
          <p className="text-lg font-medium text-zinc-300">
            Fast, private image compression.
          </p>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md mx-auto leading-relaxed">
            Optimize JPEGs, PNGs, and WebPs directly in your browser. All
            compression is executed client-side—your files never leave your
            device.
          </p>
        </div>

        {/* Centered Uploader */}
        <div className="w-full">
          <DropZone onFilesSelected={onFilesSelected} />
        </div>

        {/* Trust Indicators */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-zinc-400">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/10 text-zinc-350">
            <Lock className="w-3.5 h-3.5 text-blue-500" />
            100% Private
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/10 text-zinc-350">
            <Zap className="w-3.5 h-3.5 text-blue-500" />
            Web Worker Speed
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/10 text-zinc-350">
            <FileImage className="w-3.5 h-3.5 text-blue-500" />
            Multi-Format Conversion
          </span>
        </div>
      </div>
    </div>
  );
}
