import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import imageCompression from "browser-image-compression";
import JSZip from "jszip";

import DropZone from "../components/drop-zone";
import ControlPanel from "../components/control-panel";
import type { CompressionSettings } from "../components/control-panel";
import type { ImageFile } from "../components/image-card";

import AppHeader from "../components/app-header";
import HeroSection from "../components/hero-section";
import StatsBar from "../components/stats-bar";
import QueueList from "../components/queue-list";

export const Route = createFileRoute("/")({ component: Home });

/**
 * Main orchestrator for Aero Compress. Manages image queue state, settings state,
 * compression pipeline logic, and ZIP packaging.
 */
function Home() {
  // List of uploaded images in queue
  const [images, setImages] = useState<ImageFile[]>([]);
  // Keep track of the latest images state to react to deletion events in parallel compression tasks
  const imagesRef = useRef(images);
  // Processing loader status
  const [isProcessing, setIsProcessing] = useState(false);

  // Global settings for output compression characteristics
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

  // Update the ref whenever the images state changes
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Execute memory cleanup of local Object URLs when component unmounts
  useEffect(() => {
    return () => {
      images.forEach((img) => {
        URL.revokeObjectURL(img.originalUrl);
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl);
        }
      });
    };
  }, [images]);

  // Process dropped or selected image files, read their original dimensions, and add to state
  const handleFilesSelected = async (files: File[]) => {
    const newImagesPromises = files.map(async (file) => {
      const originalUrl = URL.createObjectURL(file);

      // Create dummy Image element to extract width/height from source blob URL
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

  // Remove individual file from the queue and free up preview memory URLs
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

  // Clear all files from the queue and free up memory URLs
  const handleClearAll = () => {
    images.forEach((img) => {
      URL.revokeObjectURL(img.originalUrl);
      if (img.compressedUrl) {
        URL.revokeObjectURL(img.compressedUrl);
      }
    });
    setImages([]);
  };

  // Download a single compressed image output file
  const handleDownload = (image: ImageFile) => {
    if (!image.compressedUrl || !image.compressedBlob) return;
    const link = document.createElement("a");
    link.href = image.compressedUrl;

    // Calculate file extension and name suffix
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

  // Run parallel compression on all files currently loaded in queue with a calculated limit
  const handleApplyCompression = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);

    // Limit concurrency to half of logical cores, capped between 1 and 4 concurrent tasks
    const concurrencyLimit = Math.max(
      1,
      Math.min(4, Math.floor((navigator.hardwareConcurrency || 4) / 2)),
    );

    let index = 0;

    // Concurrency pool worker that fetches the next pending item in the queue snapshot
    const executeNext = async (): Promise<void> => {
      if (index >= images.length) return;
      const img = images[index++];

      // Verify the image was not deleted mid-processing before starting compression
      const isStillInQueue = imagesRef.current.some(
        (item) => item.id === img.id,
      );
      if (!isStillInQueue) {
        await executeNext();
        return;
      }

      // Set status to compressing for current file card
      setImages((prev) =>
        prev.map((item) =>
          item.id === img.id ? { ...item, status: "compressing" } : item,
        ),
      );

      try {
        // Calculate max dimension boundary if resizing constraints are toggled on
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

        // Setup options for browser-image-compression engine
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

        // Extract height and width from new compressed blob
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

        // Revoke older compressed local preview URL if replacing
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl);
        }

        const compressedUrl = URL.createObjectURL(compressedBlob);

        // Update state with compression success metrics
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

      // Proceed to the next image in the queue
      await executeNext();
    };

    // Spawn initial worker pool
    const workers: Promise<void>[] = [];
    for (let i = 0; i < Math.min(concurrencyLimit, images.length); i++) {
      workers.push(executeNext());
    }

    // Wait for all spawned concurrent task workers to finish
    await Promise.all(workers);

    setIsProcessing(false);
  };

  // Compile all successfully compressed files and download as a single ZIP archive
  const handleDownloadAllAsZip = async () => {
    const successImages = images.filter(
      (img) => img.status === "success" && img.compressedBlob,
    );
    if (successImages.length === 0) return;

    const zip = new JSZip();

    // Loop through images and append blobs into JSZip workspace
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

  // Calculate totals and percentage size differences for layout statistics bar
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

  const hasFiles = images.length > 0;

  // Render empty state SaaS hero layout if no files in queue
  if (!hasFiles) {
    return <HeroSection onFilesSelected={handleFilesSelected} />;
  }

  // Render two-column dashboard interface when active files are queued
  return (
    <div className="min-h-screen text-zinc-100 flex flex-col pb-16">
      <AppHeader />

      {/* Main Workspace Layout */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start w-full">
          {/* Settings controls and Drop uploader sidebar */}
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

          {/* Stats details bar and scrollable queue list sidebar */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <StatsBar
              totalCount={images.length}
              compressedCount={compressedCount}
              totalOriginalSize={totalOriginalSize}
              totalCompressedSize={totalCompressedSize}
              totalSavings={totalSavings}
              savingsPercentage={savingsPercentage}
            />
            <QueueList
              images={images}
              compressedCount={compressedCount}
              isProcessing={isProcessing}
              onDownloadAllAsZip={handleDownloadAllAsZip}
              onClearAll={handleClearAll}
              onDeleteImage={handleDeleteImage}
              onDownload={handleDownload}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
