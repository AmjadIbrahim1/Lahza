// frontend/src/components/ImageGallery.jsx
import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut } from "lucide-react";

export default function ImageGallery({ images, initialIndex, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setZoom(1);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setZoom(1);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = images[currentIndex];
    link.download = `image-${currentIndex + 1}.jpg`;
    link.click();
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  if (!images || images.length === 0) return null;

  return (
    <div
      className="fixed inset-0 bg-black/95 backdrop-blur-sm flex flex-col z-50"
      onClick={onClose}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <span className="text-white font-semibold text-lg">
            {currentIndex + 1} / {images.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleZoomOut();
            }}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 text-white"
            title="Zoom Out"
          >
            <ZoomOut size={20} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleZoomIn();
            }}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 text-white"
            title="Zoom In"
          >
            <ZoomIn size={20} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDownload();
            }}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 text-white"
            title="Download"
          >
            <Download size={20} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-2 bg-red-500/80 hover:bg-red-600 rounded-xl transition-all duration-300 text-white"
            title="Close"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="flex-1 flex items-center justify-center p-4 relative">
        {/* Navigation Buttons */}
        {images.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToPrevious();
              }}
              className="absolute left-4 p-3 bg-black/50 hover:bg-black/70 rounded-full transition-all duration-300 text-white z-10"
            >
              <ChevronLeft size={32} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              className="absolute right-4 p-3 bg-black/50 hover:bg-black/70 rounded-full transition-all duration-300 text-white z-10"
            >
              <ChevronRight size={32} />
            </button>
          </>
        )}

        {/* Image */}
        <div className="max-w-full max-h-full overflow-auto">
          <img
            src={images[currentIndex]}
            className="max-w-full max-h-[calc(100vh-200px)] object-contain transition-transform duration-300"
            style={{ transform: `scale(${zoom})` }}
            alt={`Image ${currentIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="p-4 bg-black/50 backdrop-blur-md">
          <div className="flex gap-2 overflow-x-auto pb-2 justify-center">
            {images.map((img, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                  setZoom(1);
                }}
                className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all duration-300 ${
                  index === currentIndex
                    ? "ring-4 ring-purple-500 scale-110"
                    : "ring-2 ring-white/30 hover:ring-white/50 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  className="w-full h-full object-cover"
                  alt={`Thumbnail ${index + 1}`}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}