import React, { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon } from "lucide-react";

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
}

export default function DropZone({ onFilesSelected }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      const imageFiles = filesArray.filter((file) =>
        file.type.startsWith("image/"),
      );
      if (imageFiles.length > 0) {
        onFilesSelected(imageFiles);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      const imageFiles = filesArray.filter((file) =>
        file.type.startsWith("image/"),
      );
      if (imageFiles.length > 0) {
        onFilesSelected(imageFiles);
      }
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={onButtonClick}
      className={`relative flex flex-col items-center justify-center w-full min-h-55 p-8 transition-all duration-200 rounded-xl cursor-pointer border border-dashed ${
        isDragActive
          ? "border-blue-500 bg-blue-950/10"
          : "border-zinc-800 hover:border-blue-500 bg-zinc-900/5 hover:bg-zinc-900/10"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />

      <div className="flex flex-col items-center text-center">
        <div
          className={`p-3.5 mb-3 rounded-full transition-all duration-200 ${
            isDragActive
              ? "bg-blue-950 text-blue-400 scale-105"
              : "bg-zinc-900/80 text-zinc-500"
          }`}
        >
          {isDragActive ? (
            <UploadCloud className="w-8 h-8 animate-bounce" />
          ) : (
            <ImageIcon className="w-8 h-8" />
          )}
        </div>

        <h3 className="text-base font-medium text-zinc-200 mb-1">
          {isDragActive ? "Drop your images here" : "Drag and drop your images"}
        </h3>
        <p className="text-xs text-zinc-500 mb-4 max-w-sm">
          Supports PNG, JPEG, WebP, SVG, and GIF.
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onButtonClick();
          }}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition duration-150 active:scale-95 shadow-sm cursor-pointer"
        >
          Select Files
        </button>
      </div>
    </div>
  );
}
