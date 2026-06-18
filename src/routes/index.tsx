import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Download, Trash2, FileImage, Lock, Zap } from "lucide-react";
import imageCompression from "browser-image-compression";
import JSZip from "jszip";

import DropZone from "../components/DropZone";
import ControlPanel from "../components/ControlPanel";
import type { CompressionSettings } from "../components/ControlPanel";
import ImageCard, { formatBytes } from "../components/ImageCard";
import type { ImageFile } from "../components/ImageCard";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [isMounted, setIsMounted] = useState(false);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const [settings, setSettings] = useState<CompressionSettings>({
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

  useEffect(() => {
    setIsMounted(true);
    return () => {
      // Clean up object URLs on unmount to avoid memory leaks
      images.forEach((img) => {
        URL.revokeObjectURL(img.originalUrl);
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl);
        }
      });
    };
  }, []);

  // Handler for files selection
  const handleFilesSelected = async (files: File[]) => {
    const newImagesPromises = files.map(async (file) => {
      const originalUrl = URL.createObjectURL(file);

      // Load image to get original width/height
      const dimensions = await new Promise<{ width: number; height: number }>(
        (resolve) => {
          const img = new Image();
          img.onload = () => {
            resolve({ width: img.naturalWidth, height: img.naturalHeight });
          };
          img.onerror = () => {
            resolve({ width: 0, height: 0 });
          };
          img.src = originalUrl;
        },
      );

      return {
        id: Math.random().toString(36).substring(2, 9),
        file,
        name: file.name,
        originalSize: file.size,
        originalWidth: dimensions.width,
        originalHeight: dimensions.height,
        originalUrl,
        compressedBlob: null,
        compressedSize: null,
        compressedWidth: null,
        compressedHeight: null,
        compressedUrl: null,
        status: "pending" as const,
      };
    });

    const newImages = await Promise.all(newImagesPromises);
    setImages((prev) => [...prev, ...newImages]);
  };

  // Delete individual image from queue
  const handleDeleteImage = (id: string) => {
    setImages((prev) => {
      const targets = prev.filter((img) => img.id === id);
      targets.forEach((img) => {
        URL.revokeObjectURL(img.originalUrl);
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl);
        }
      });
      return prev.filter((img) => img.id !== id);
    });
  };

  // Clear all images from queue
  const handleClearAll = () => {
    images.forEach((img) => {
      URL.revokeObjectURL(img.originalUrl);
      if (img.compressedUrl) {
        URL.revokeObjectURL(img.compressedUrl);
      }
    });
    setImages([]);
  };

  // Download individual image
  const handleDownload = (image: ImageFile) => {
    if (!image.compressedUrl || !image.compressedBlob) return;
    const link = document.createElement("a");
    link.href = image.compressedUrl;

    // Calculate extension
    let extension = image.file.name.split(".").pop() || "";
    if (settings.outputFormat !== "original") {
      extension = settings.outputFormat.split("/").pop() || extension;
    }
    const baseName =
      image.name.substring(0, image.name.lastIndexOf(".")) || image.name;
    link.download = `${baseName}_compressed.${extension}`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compress all images in queue
  const handleApplyCompression = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);

    // Run compression sequentially to keep CPU responsive
    for (const img of images) {
      // Update status to compressing
      setImages((prev) =>
        prev.map((item) =>
          item.id === img.id ? { ...item, status: "compressing" } : item,
        ),
      );

      try {
        // Calculate resize dimension constraint
        let maxWidthOrHeight: number | undefined = undefined;
        if (settings.resizeEnabled) {
          if (settings.resizeMode === "percentage") {
            const maxDim = Math.max(img.originalWidth, img.originalHeight);
            maxWidthOrHeight = Math.round(
              maxDim * (settings.scalePercentage / 100),
            );
          } else {
            maxWidthOrHeight = Math.max(settings.maxWidth, settings.maxHeight);
          }
        }

        const options = {
          maxSizeMB:
            settings.mode === "targetSize" ? settings.targetSizeKb / 1024 : 50,
          maxWidthOrHeight,
          useWebWorker: true,
          initialQuality:
            settings.mode === "quality" ? settings.quality / 100 : 0.85,
          fileType:
            settings.outputFormat === "original"
              ? undefined
              : settings.outputFormat,
        };

        const compressedBlob = await imageCompression(img.file, options);

        // Get compressed dimensions
        const compressedDimensions = await new Promise<{
          width: number;
          height: number;
        }>((resolve) => {
          const testImg = new Image();
          testImg.onload = () => {
            resolve({
              width: testImg.naturalWidth,
              height: testImg.naturalHeight,
            });
          };
          testImg.onerror = () => {
            resolve({ width: img.originalWidth, height: img.originalHeight });
          };
          testImg.src = URL.createObjectURL(compressedBlob);
        });

        // Clean up old compressed URL if exists
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl);
        }

        const compressedUrl = URL.createObjectURL(compressedBlob);

        setImages((prev) =>
          prev.map((item) =>
            item.id === img.id
              ? {
                  ...item,
                  compressedBlob,
                  compressedSize: compressedBlob.size,
                  compressedWidth: compressedDimensions.width,
                  compressedHeight: compressedDimensions.height,
                  compressedUrl,
                  status: "success" as const,
                }
              : item,
          ),
        );
      } catch (err: any) {
        console.error("Compression error:", err);
        setImages((prev) =>
          prev.map((item) =>
            item.id === img.id
              ? {
                  ...item,
                  status: "error" as const,
                  error: err.message || "Compression failed",
                }
              : item,
          ),
        );
      }
    }

    setIsProcessing(false);
  };

  // Bulk ZIP download
  const handleDownloadAllAsZip = async () => {
    const successImages = images.filter(
      (img) => img.status === "success" && img.compressedBlob,
    );
    if (successImages.length === 0) return;

    const zip = new JSZip();

    successImages.forEach((img) => {
      let extension = img.file.name.split(".").pop() || "";
      if (settings.outputFormat !== "original") {
        extension = settings.outputFormat.split("/").pop() || extension;
      }
      const baseName =
        img.name.substring(0, img.name.lastIndexOf(".")) || img.name;
      const fileName = `${baseName}_compressed.${extension}`;
      zip.file(fileName, img.compressedBlob!);
    });

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const zipUrl = URL.createObjectURL(zipBlob);
    const link = document.createElement("a");
    link.href = zipUrl;
    link.download = `AeroCompress_batch_${Date.now()}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(zipUrl);
  };

  // Computed Stats
  const totalOriginalSize = images.reduce(
    (acc, img) => acc + img.originalSize,
    0,
  );
  const totalCompressedSize = images.reduce(
    (acc, img) => acc + (img.compressedSize || img.originalSize),
    0,
  );
  const totalSavings = totalOriginalSize - totalCompressedSize;
  const savingsPercentage = totalOriginalSize
    ? Math.round((totalSavings / totalOriginalSize) * 100)
    : 0;
  const compressedCount = images.filter(
    (img) => img.status === "success",
  ).length;

  // Loading skeleton for server-side pre-render
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-[#000000] text-zinc-100 flex flex-col items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <img
            src="/logo.png"
            alt="AeroCompress Logo"
            className="w-10 h-10 object-contain animate-pulse"
          />
          <h1 className="text-base font-medium text-zinc-400">
            loading Aero Compress...
          </h1>
        </div>
      </div>
    );
  }

  const hasFiles = images.length > 0;

  if (!hasFiles) {
    return (
      <div className="min-h-screen bg-[#000000] text-zinc-100 flex flex-col items-center justify-center p-6 sm:p-12 select-none">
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
            <DropZone onFilesSelected={handleFilesSelected} />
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

  return (
    <div className="min-h-screen bg-[#000000] text-zinc-100 flex flex-col pb-16">
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex items-center justify-between border-b border-zinc-900">
        <div className="flex items-center gap-3.5">
          <img
            src="/logo.png"
            alt="AeroCompress Logo"
            className="w-10 h-10 object-contain"
          />
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
            Aero Compress
          </h1>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex flex-col gap-6">
        {/* Active State: Two-Panel Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start w-full">
          {/* Left Panel: DropZone + ControlPanel sticky */}
          <div className="lg:col-span-1 flex flex-col gap-5 lg:sticky lg:top-6">
            <DropZone onFilesSelected={handleFilesSelected} />
            <ControlPanel
              settings={settings}
              onChange={setSettings}
              onApplyAll={handleApplyCompression}
              isProcessing={isProcessing}
              hasFiles={hasFiles}
            />
          </div>

          {/* Right Panel: Stats + Queue List */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-zinc-900/20 border border-zinc-850 animate-fadeIn">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-zinc-500">
                  Total files
                </span>
                <span className="text-base font-semibold text-zinc-200 mt-0.5">
                  {images.length}{" "}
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

            {/* Queue List */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                <div className="flex items-center gap-1.5">
                  <FileImage className="w-4 h-4 text-blue-500" />
                  <h2 className="text-sm font-semibold text-zinc-200">Queue</h2>
                </div>

                <div className="flex items-center gap-2">
                  {compressedCount > 0 && (
                    <button
                      onClick={handleDownloadAllAsZip}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-sm border border-blue-500/50"
                    >
                      <Download className="w-3.5 h-3.5" /> Download all (ZIP)
                    </button>
                  )}
                  <button
                    onClick={handleClearAll}
                    disabled={isProcessing}
                    className="px-3 py-1.5 text-xs font-medium border border-zinc-800 text-zinc-400 hover:text-blue-455 hover:bg-blue-950/20 rounded-lg transition duration-150 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear queue
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 max-h-[70vh] overflow-y-auto pr-1">
                {images.map((image) => (
                  <ImageCard
                    key={image.id}
                    image={image}
                    onDelete={handleDeleteImage}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
