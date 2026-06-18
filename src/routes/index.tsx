import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import imageCompression from 'browser-image-compression'
import JSZip from 'jszip'

import DropZone from '../components/drop-zone'
import ControlPanel from '../components/control-panel'
import type { CompressionSettings } from '../components/control-panel'
import type { ImageFile } from '../components/image-card'

import LoadingScreen from '../components/loading-screen'
import AppHeader from '../components/app-header'
import HeroSection from '../components/hero-section'
import StatsBar from '../components/stats-bar'
import QueueList from '../components/queue-list'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [isMounted, setIsMounted] = useState(false)
  const [images, setImages] = useState<ImageFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const [settings, setSettings] = useState<CompressionSettings>({
    mode: 'quality',
    quality: 80,
    targetSizeKb: 200,
    resizeEnabled: false,
    resizeMode: 'percentage',
    scalePercentage: 100,
    maxWidth: 1920,
    maxHeight: 1080,
    outputFormat: 'original',
  })

  useEffect(() => {
    setIsMounted(true)
    return () => {
      // Clean up object URLs on unmount to avoid memory leaks
      images.forEach((img) => {
        URL.revokeObjectURL(img.originalUrl)
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl)
        }
      })
    }
  }, [])

  // Handler for files selection
  const handleFilesSelected = async (files: File[]) => {
    const newImagesPromises = files.map(async (file) => {
      const originalUrl = URL.createObjectURL(file)

      // Load image to get original width/height
      const dimensions = await new Promise<{ width: number; height: number }>(
        (resolve) => {
          const img = new Image()
          img.onload = () => {
            resolve({ width: img.naturalWidth, height: img.naturalHeight })
          }
          img.onerror = () => {
            resolve({ width: 0, height: 0 })
          }
          img.src = originalUrl
        },
      )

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
        status: 'pending' as const,
      }
    })

    const newImages = await Promise.all(newImagesPromises)
    setImages((prev) => [...prev, ...newImages])
  }

  // Delete individual image from queue
  const handleDeleteImage = (id: string) => {
    setImages((prev) => {
      const targets = prev.filter((img) => img.id === id)
      targets.forEach((img) => {
        URL.revokeObjectURL(img.originalUrl)
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl)
        }
      })
      return prev.filter((img) => img.id !== id)
    })
  }

  // Clear all images from queue
  const handleClearAll = () => {
    images.forEach((img) => {
      URL.revokeObjectURL(img.originalUrl)
      if (img.compressedUrl) {
        URL.revokeObjectURL(img.compressedUrl)
      }
    })
    setImages([])
  }

  // Download individual image
  const handleDownload = (image: ImageFile) => {
    if (!image.compressedUrl || !image.compressedBlob) return
    const link = document.createElement('a')
    link.href = image.compressedUrl

    // Calculate extension
    let extension = image.file.name.split('.').pop() || ''
    if (settings.outputFormat !== 'original') {
      extension = settings.outputFormat.split('/').pop() || extension
    }
    const baseName =
      image.name.substring(0, image.name.lastIndexOf('.')) || image.name
    link.download = `${baseName}_compressed.${extension}`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Compress all images in queue
  const handleApplyCompression = async () => {
    if (images.length === 0) return
    setIsProcessing(true)

    // Run compression sequentially to keep CPU responsive
    for (const img of images) {
      // Update status to compressing
      setImages((prev) =>
        prev.map((item) =>
          item.id === img.id ? { ...item, status: 'compressing' } : item,
        ),
      )

      try {
        // Calculate resize dimension constraint
        let maxWidthOrHeight: number | undefined = undefined
        if (settings.resizeEnabled) {
          if (settings.resizeMode === 'percentage') {
            const maxDim = Math.max(img.originalWidth, img.originalHeight)
            maxWidthOrHeight = Math.round(
              maxDim * (settings.scalePercentage / 100),
            )
          } else {
            maxWidthOrHeight = Math.max(settings.maxWidth, settings.maxHeight)
          }
        }

        const options = {
          maxSizeMB:
            settings.mode === 'targetSize' ? settings.targetSizeKb / 1024 : 50,
          maxWidthOrHeight,
          useWebWorker: true,
          initialQuality:
            settings.mode === 'quality' ? settings.quality / 100 : 0.85,
          fileType:
            settings.outputFormat === 'original'
              ? undefined
              : settings.outputFormat,
        }

        const compressedBlob = await imageCompression(img.file, options)

        // Get compressed dimensions
        const compressedDimensions = await new Promise<{
          width: number;
          height: number;
        }>((resolve) => {
          const testImg = new Image()
          testImg.onload = () => {
            resolve({
              width: testImg.naturalWidth,
              height: testImg.naturalHeight,
            })
          }
          testImg.onerror = () => {
            resolve({ width: img.originalWidth, height: img.originalHeight })
          }
          testImg.src = URL.createObjectURL(compressedBlob)
        })

        // Clean up old compressed URL if exists
        if (img.compressedUrl) {
          URL.revokeObjectURL(img.compressedUrl)
        }

        const compressedUrl = URL.createObjectURL(compressedBlob)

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
                  status: 'success' as const,
                }
              : item,
          ),
        )
      } catch (err: any) {
        console.error('Compression error:', err)
        setImages((prev) =>
          prev.map((item) =>
            item.id === img.id
              ? {
                  ...item,
                  status: 'error' as const,
                  error: err.message || 'Compression failed',
                }
              : item,
          ),
        )
      }
    }

    setIsProcessing(false)
  }

  // Bulk ZIP download
  const handleDownloadAllAsZip = async () => {
    const successImages = images.filter(
      (img) => img.status === 'success' && img.compressedBlob,
    )
    if (successImages.length === 0) return

    const zip = new JSZip()

    successImages.forEach((img) => {
      let extension = img.file.name.split('.').pop() || ''
      if (settings.outputFormat !== 'original') {
        extension = settings.outputFormat.split('/').pop() || extension
      }
      const baseName =
        img.name.substring(0, img.name.lastIndexOf('.')) || img.name
      const fileName = `${baseName}_compressed.${extension}`
      zip.file(fileName, img.compressedBlob!)
    })

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const zipUrl = URL.createObjectURL(zipBlob)
    const link = document.createElement('a')
    link.href = zipUrl
    link.download = `AeroCompress_batch_${Date.now()}.zip`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(zipUrl)
  }

  // Computed Stats
  const totalOriginalSize = images.reduce(
    (acc, img) => acc + img.originalSize,
    0,
  )
  const totalCompressedSize = images.reduce(
    (acc, img) => acc + (img.compressedSize || img.originalSize),
    0,
  )
  const totalSavings = totalOriginalSize - totalCompressedSize
  const savingsPercentage = totalOriginalSize
    ? Math.round((totalSavings / totalOriginalSize) * 100)
    : 0
  const compressedCount = images.filter(
    (img) => img.status === 'success',
  ).length

  if (!isMounted) {
    return <LoadingScreen />
  }

  const hasFiles = images.length > 0

  if (!hasFiles) {
    return <HeroSection onFilesSelected={handleFilesSelected} />
  }

  return (
    <div className="min-h-screen text-zinc-100 flex flex-col pb-16">
      <AppHeader />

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
  )
}
