import React, { useState, useCallback } from 'react';
import { PromptForm } from './components/PromptForm';
import { ImageGrid } from './components/ImageGrid';
import { ImageModal } from './components/ImageModal';
import { SkeletonLoader } from './components/SkeletonLoader';
import { HistoryPanel } from './components/HistoryPanel';
import { generateWallpapers, editWallpaper } from './services/geminiService';
import { Icon } from './components/Icon';

export interface HistoryItem {
  id: string;
  prompt: string;
  images: string[];
}

const ApiKeyError: React.FC = () => (
  <div className="min-h-screen bg-transparent text-gray-100 flex flex-col items-center justify-center text-center p-4">
    <Icon name="close" className="w-16 h-16 text-red-500 mb-4" />
    <h1 className="text-3xl font-bold text-red-400">Configuration Error</h1>
    <p className="mt-2 max-w-md text-gray-300">
      The Gemini API key is missing. Please add it as an environment variable named <code>API_KEY</code> in your Vercel project settings.
    </p>
    <a 
      href="https://vercel.com/docs/projects/environment-variables" 
      target="_blank" 
      rel="noopener noreferrer" 
      className="mt-6 bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2 px-4 rounded-lg transition"
    >
      How to add Environment Variables on Vercel
    </a>
  </div>
);


const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<string>('9:16');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRemixing, setIsRemixing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [lastSuccessfulPrompt, setLastSuccessfulPrompt] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Check for API Key. This is the most common cause of a blank screen on Vercel.
  if (!process.env.API_KEY) {
    return <ApiKeyError />;
  }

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

  const handleImageRemix = useCallback(async (remixPrompt: string) => {
    if (!remixPrompt.trim() || !selectedImage) return;
    
    setIsRemixing(true);
    setError(null);

    try {
      const editedImage = await editWallpaper(selectedImage, remixPrompt);
      
      // Update the image grid
      const updatedImages = generatedImages.map(img => img === selectedImage ? editedImage : img);
      setGeneratedImages(updatedImages);
      
      // Update history
      const updatedHistory = history.map(item => {
        if (item.images.includes(selectedImage)) {
          return {
            ...item,
            images: item.images.map(img => img === selectedImage ? editedImage : img)
          };
        }
        return item;
      });
      setHistory(updatedHistory);

      // Update the modal view
      setSelectedImage(editedImage);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsRemixing(false);
    }
  }, [selectedImage, generatedImages, history]);
  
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
        isLoading={isLoading || isRemixing}
      />

      {selectedImage && (
        <ImageModal
          imageSrc={selectedImage}
          onClose={() => setSelectedImage(null)}
          onDownload={handleDownload}
          onRemix={handleImageRemix}
          isRemixLoading={isRemixing}
        />
      )}
    </div>
  );
};

export default App;
