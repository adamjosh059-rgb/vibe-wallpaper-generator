
import React, { useEffect } from 'react';
import { Icon } from './Icon';

interface ImageModalProps {
  imageSrc: string;
  onClose: () => void;
  onDownload: () => void;
  onRemix: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ imageSrc, onClose, onDownload, onRemix }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative max-w-full max-h-full flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageSrc}
          alt="Selected wallpaper"
          className="max-h-[75vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
        />
        <div className="flex items-center gap-4">
          <button
            onClick={onDownload}
            className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            <Icon name="download" className="w-5 h-5" />
            Download
          </button>
          <button
            onClick={onRemix}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            <Icon name="remix" className="w-5 h-5" />
            Remix
          </button>
        </div>
      </div>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white bg-black/50 rounded-full p-2 hover:bg-black/75 transition"
        aria-label="Close"
      >
        <Icon name="close" className="w-6 h-6" />
      </button>
    </div>
  );
};
