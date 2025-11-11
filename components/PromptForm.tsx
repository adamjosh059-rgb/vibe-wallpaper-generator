import React from 'react';
import { Icon } from './Icon';

interface PromptFormProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  aspectRatio: string;
  setAspectRatio: (ratio: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export const PromptForm: React.FC<PromptFormProps> = ({
  prompt,
  setPrompt,
  aspectRatio,
  setAspectRatio,
  onSubmit,
  isLoading,
}) => {
  const aspectRatios = ["9:16", "16:9", "1:1", "4:3", "3:4"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-800/80 backdrop-blur-lg border-t border-gray-700 p-4 shadow-2xl">
      <div className="container mx-auto">
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-center gap-3">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your wallpaper vibe..."
            className="w-full md:flex-1 bg-gray-700 text-white placeholder-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:outline-none transition resize-none"
            rows={2}
            disabled={isLoading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <div className="w-full md:w-auto flex items-center gap-3">
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              disabled={isLoading}
              className="w-full md:w-auto bg-gray-700 text-white rounded-lg p-3 appearance-none focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
            >
              {aspectRatios.map((ratio) => (
                <option key={ratio} value={ratio}>
                  {ratio}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="flex items-center justify-center gap-2 w-full md:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 hover:shadow-lg hover:shadow-purple-500/40"
            >
              {isLoading ? (
                <>
                  <Icon name="loader" className="animate-spin w-5 h-5"/>
                  Generating...
                </>
              ) : (
                <>
                  <Icon name="sparkles" className="w-5 h-5" />
                  Generate
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};