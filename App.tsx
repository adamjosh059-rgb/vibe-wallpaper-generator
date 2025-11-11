import React, { useState, useCallback } from 'react';
import { PromptForm } from './components/PromptForm';
import { ImageGrid } from './components/ImageGrid';
import { ImageModal } from './components/ImageModal';
import { SkeletonLoader } from './components/SkeletonLoader';
import { HistoryPanel } from './components/HistoryPanel';
import { generateWallpapers } from './services/geminiService';
import { Icon } from './components/Icon';

export interface HistoryItem {
  id: string;
  prompt: string;
  images: string[];
}

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<string>('9:16');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [lastSuccessfulPrompt, setLastSuccessfulPrompt] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleGenerate = useCallback(async (currentPrompt: string, currentAspectRatio: string) => {
    if (!currentPrompt.trim() || isLoading) return;

    setIsHistoryOpen(false); // Close history panel on new generation
    setPrompt(currentPrompt);
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const images = await generateWallpapers(currentPrompt, currentAspectRatio);
      setGeneratedImages(images);
      setLastSuccessfulPrompt(currentPrompt);
      // Add to history
      setHistory(prevHistory => [{ id: Date.now().toString(), prompt: currentPrompt, images }, ...prevHistory]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const handleRemix = useCallback(() => {
    if (lastSuccessfulPrompt) {
      setSelectedImage(null);
      setTimeout(() => {
        handleGenerate(lastSuccessfulPrompt, aspectRatio);
      }, 300);
    }
  }, [lastSuccessfulPrompt, aspectRatio, handleGenerate]);
  
  const handleDownload = useCallback(() => {
    if (!selectedImage) return;
    const link = document.createElement('a');
    link.href = selectedImage;
    link.download = `${lastSuccessfulPrompt.slice(0, 20).replace(/\s+/g, '_')}_wallpaper.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [selectedImage, lastSuccessfulPrompt]);

  const handleExampleClick = (examplePrompt: string) => {
    setPrompt(examplePrompt);
    handleGenerate(examplePrompt, aspectRatio);
  };

  const examplePrompts = [
    "Rainy cyberpunk lo-fi",
    "Serene bioluminescent forest",
    "Vintage synthwave sunset",
    "Minimalist zen garden",
  ];

  const viewHistoryItem = (item: HistoryItem) => {
    setGeneratedImages(item.images);
    setLastSuccessfulPrompt(item.prompt);
    setIsHistoryOpen(false);
  };
  
  const reuseHistoryPrompt = (prompt: string) => {
    setPrompt(prompt);
    setIsHistoryOpen(false);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  }


  return (
    <div className="min-h-screen bg-transparent text-gray-100 flex flex-col">
      <header className="sticky top-0 z-30 p-4 flex items-center justify-between gap-3 text-center border-b border-gray-700/50 shadow-lg bg-gray-900/50 backdrop-blur-sm">
        <div className="flex-1 flex justify-start">
           {/* Placeholder for left content if needed */}
        </div>
        <div className="flex items-center gap-3">
          <Icon name="sparkles" className="w-7 h-7 text-purple-400" />
          <h1 className="text-2xl md:text-3xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
            Vibe Wallpaper Generator
          </h1>
        </div>
        <div className="flex-1 flex justify-end">
          <button onClick={() => setIsHistoryOpen(!isHistoryOpen)} className="p-2 rounded-full hover:bg-gray-700/50 transition-colors" aria-label="Toggle history panel">
            <Icon name="history" className="w-6 h-6 text-gray-300"/>
          </button>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 pb-48 md:pb-40 relative">
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg mb-4 text-center" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {isLoading && <SkeletonLoader />}
        {!isLoading && generatedImages.length > 0 && (
          <ImageGrid images={generatedImages} onImageClick={setSelectedImage} />
        )}
        {!isLoading && generatedImages.length === 0 && (
           <div className="flex flex-col items-center justify-center h-full pt-10 text-center text-gray-400 animate-fade-in">
             <Icon name="sparkles" className="w-20 h-20 mb-4 text-purple-400 opacity-80" />
             <h2 className="text-3xl font-bold text-gray-200">Describe your vibe</h2>
             <p className="mt-2 mb-6 max-w-md">Enter a prompt below, or get started with one of our examples.</p>
             <div className="flex flex-wrap justify-center gap-3">
              {examplePrompts.map(p => (
                <button
                  key={p}
                  onClick={() => handleExampleClick(p)}
                  className="bg-gray-800/80 border border-gray-700 text-gray-300 text-sm font-medium py-2 px-4 rounded-full transition-all hover:bg-purple-500/20 hover:border-purple-500 hover:text-white"
                >
                  {p}
                </button>
              ))}
             </div>
           </div>
        )}

        <HistoryPanel
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          history={history}
          onView={viewHistoryItem}
          onReuse={reuseHistoryPrompt}
          onDelete={deleteHistoryItem}
        />
      </main>
      
      <PromptForm
        prompt={prompt}
        setPrompt={setPrompt}
        aspectRatio={aspectRatio}
        setAspectRatio={setAspectRatio}
        onSubmit={() => handleGenerate(prompt, aspectRatio)}
        isLoading={isLoading}
      />

      {selectedImage && (
        <ImageModal
          imageSrc={selectedImage}
          onClose={() => setSelectedImage(null)}
          onDownload={handleDownload}
          onRemix={handleRemix}
        />
      )}
    </div>
  );
};

export default App;