import React from 'react';
import { Icon } from './Icon';
import type { HistoryItem } from '../App';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onView: (item: HistoryItem) => void;
  onReuse: (prompt: string) => void;
  onDelete: (id: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  isOpen,
  onClose,
  history,
  onView,
  onReuse,
  onDelete,
}) => {
  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      ></div>

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-900/80 backdrop-blur-lg shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <h2 className="text-xl font-bold text-gray-200">Generation History</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700/50" aria-label="Close history">
              <Icon name="close" className="w-6 h-6" />
            </button>
          </div>

          {history.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-500 p-4">
              <Icon name="history" className="w-16 h-16 mb-4 opacity-50"/>
              <p>Your generated wallpapers will appear here.</p>
            </div>
          ) : (
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
              {history.map((item) => (
                <div key={item.id} className="bg-gray-800/50 rounded-lg p-3 flex gap-4 animate-fade-in">
                  <img
                    src={item.images[0]}
                    alt="History thumbnail"
                    className="w-16 h-16 object-cover rounded-md flex-shrink-0"
                    loading="lazy"
                  />
                  <div className="flex-grow overflow-hidden">
                    <p className="text-sm text-gray-300 truncate font-medium">{item.prompt}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => onView(item)} className="text-xs bg-purple-600 hover:bg-purple-500 text-white font-semibold py-1 px-3 rounded-full transition">View</button>
                      <button onClick={() => onReuse(item.prompt)} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold py-1 px-3 rounded-full transition">Reuse</button>
                      <button onClick={() => onDelete(item.id)} className="ml-auto p-1 text-gray-500 hover:text-red-400 transition" aria-label="Delete history item">
                        <Icon name="trash" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};