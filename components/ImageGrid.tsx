import React from 'react';
import { Icon } from './Icon';

interface ImageGridProps {
  images: string[];
  onImageClick: (src: string) => void;
}

export const ImageGrid: React.FC<ImageGridProps> = ({ images, onImageClick }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {images.map((src, index) => (
        <div
          key={index}
          className="aspect-[9/16] bg-gray-800 rounded-lg overflow-hidden cursor-pointer group relative transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
          onClick={() => onImageClick(src)}
        >
          <img
            src={src}
            alt={`Generated wallpaper ${index + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-80"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Icon name="expand" className="w-10 h-10 text-white" />
          </div>
        </div>
      ))}
    </div>
  );
};