
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import ChatMessage from './components/ChatMessage';
import { AppTab, Message, PromptMode, ImageStyle } from './types';
import { PROMPT_MODES, IMAGE_STYLES, APP_NAME } from './constants';
import { generateChatResponse, generateImage } from './services/gemini';
// Fix: Added missing Bot and Image (as ImageIcon) imports from lucide-react
import { Send, ImagePlus, PlusCircle, Trash2, Camera, Loader2, Sparkles, Wand2, Download, Bot, Image as ImageIcon } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CHAT);
  const [currentMode, setCurrentMode] = useState<PromptMode>(PromptMode.GENERAL);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<ImageStyle>(IMAGE_STYLES[0]);
  const [generatedImages, setGeneratedImages] = useState<{url: string, prompt: string}[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: Date.now(),
      image: selectedImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputText;
    const currentImg = selectedImage;
    setInputText('');
    setSelectedImage(null);
    setIsTyping(true);

    try {
      const modeConfig = PROMPT_MODES.find(m => m.id === currentMode);
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const responseText = await generateChatResponse(
        currentInput || "Tell me about this image",
        history,
        modeConfig?.systemInstruction || PROMPT_MODES[0].systemInstruction,
        currentImg || undefined
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText || '',
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error. Please check your connection and try again.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        if (activeTab !== AppTab.CHAT) setActiveTab(AppTab.CHAT);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || isGeneratingImage) return;
    setIsGeneratingImage(true);
    try {
      const imageUrl = await generateImage(imagePrompt, selectedStyle.prompt);
      setGeneratedImages(prev => [{ url: imageUrl, prompt: imagePrompt }, ...prev]);
      setImagePrompt('');
    } catch (error) {
      alert('Failed to generate image. Please try again.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your chat history?')) {
      setMessages([]);
    }
  };

  const renderChat = () => (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <header className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
            <Sparkles className="text-white" size={18} />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 dark:text-slate-100 leading-tight">{APP_NAME}</h1>
            <p className="text-[10px] text-blue-500 font-medium tracking-widest uppercase">
              {PROMPT_MODES.find(m => m.id === currentMode)?.name}
            </p>
          </div>
        </div>
        <button onClick={() => setActiveTab(AppTab.MODES)} className="text-slate-400 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
          <PlusCircle size={20} />
        </button>
      </header>

      <div className="flex-1 p-4 overflow-y-auto hide-scrollbar space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6 animate-slide-in">
            <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center">
              <Bot size={40} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Welcome to {APP_NAME}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Your creative companion. Ask me anything, generate images, or select a mode to get started.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              {PROMPT_MODES.slice(1, 5).map(mode => (
                <button
                  key={mode.id}
                  onClick={() => { setCurrentMode(mode.id); setActiveTab(AppTab.CHAT); }}
                  className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-left hover:border-blue-500 transition-colors shadow-sm"
                >
                  <div className={`${mode.color} w-8 h-8 rounded-lg flex items-center justify-center text-white mb-2`}>
                    {mode.icon}
                  </div>
                  <span className="text-xs font-semibold block dark:text-slate-200">{mode.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => <ChatMessage key={m.id} message={m} />)}
        {isTyping && (
          <div className="flex justify-start items-center space-x-2 animate-pulse mb-4">
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center">
              <Bot size={14} className="text-slate-400" />
            </div>
            <div className="bg-white dark:bg-slate-800 px-3 py-2 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700">
               <div className="flex space-x-1">
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
               </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 pb-2 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 sticky bottom-0">
        <div className="flex flex-col space-y-2">
          {selectedImage && (
            <div className="relative inline-block self-start">
              <img src={selectedImage} alt="Preview" className="h-16 w-16 object-cover rounded-lg border-2 border-blue-500 shadow-lg" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
              >
                <Trash2 size={12} />
              </button>
            </div>
          )}
          <form onSubmit={handleSendMessage} className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-900 p-2 rounded-2xl border border-transparent focus-within:border-blue-500 transition-all">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
            >
              <ImagePlus size={20} />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent border-none outline-none text-sm p-1 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={(!inputText.trim() && !selectedImage) || isTyping}
              className={`p-2 rounded-xl transition-all ${
                (!inputText.trim() && !selectedImage) || isTyping
                  ? 'bg-slate-300 dark:bg-slate-700 text-white cursor-not-allowed'
                  : 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
              }`}
            >
              {isTyping ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </form>
          <p className="text-[10px] text-center text-slate-400">Nova may generate inaccurate information.</p>
        </div>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
      </div>
    </div>
  );

  const renderModes = () => (
    <div className="p-4 space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Smart Modes</h1>
        <p className="text-slate-500 dark:text-slate-400">Specialized AI models for your specific needs.</p>
      </header>
      <div className="grid grid-cols-1 gap-4">
        {PROMPT_MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => { setCurrentMode(mode.id); setActiveTab(AppTab.CHAT); }}
            className={`p-4 rounded-3xl text-left transition-all group border-2 ${
              currentMode === mode.id 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' 
                : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className={`${mode.color} p-3 rounded-2xl text-white mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                {mode.icon}
              </div>
              {currentMode === mode.id && <div className="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">Active</div>}
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">{mode.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{mode.description}</p>
          </button>
        ))}
      </div>
    </div>
  );

  const renderImages = () => (
    <div className="p-4 space-y-6 pb-24">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Studio</h1>
        <p className="text-slate-500 dark:text-slate-400">Turn your ideas into visual art.</p>
      </header>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Choose Style</label>
          <div className="flex overflow-x-auto gap-2 hide-scrollbar pb-1">
            {IMAGE_STYLES.map(style => (
              <button
                key={style.id}
                onClick={() => setSelectedStyle(style)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedStyle.id === style.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {style.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Your Prompt</label>
          <div className="relative">
            <textarea
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              placeholder="A cosmic forest with floating bioluminescent jellyfish..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 text-sm h-28 resize-none dark:text-slate-100"
            />
          </div>
        </div>

        <button
          onClick={handleGenerateImage}
          disabled={!imagePrompt.trim() || isGeneratingImage}
          className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center space-x-2 transition-all ${
            !imagePrompt.trim() || isGeneratingImage
              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-600/20'
          }`}
        >
          {isGeneratingImage ? <Loader2 size={20} className="animate-spin" /> : <><Wand2 size={20} /> <span>Generate Magic</span></>}
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 px-1">Gallery</h2>
        {generatedImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <ImageIcon size={48} className="opacity-20 mb-2" />
            <p className="text-sm">No images generated yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {generatedImages.map((img, idx) => (
              <div key={idx} className="group relative rounded-2xl overflow-hidden shadow-md animate-slide-in">
                <img src={img.url} alt={img.prompt} className="w-full h-48 object-cover transition-transform group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                  <a href={img.url} download={`nova-ai-${idx}.png`} className="p-2 bg-white rounded-full text-slate-900 shadow-lg">
                    <Download size={18} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="p-4 space-y-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400">Configure your assistant experience.</p>
      </header>

      <div className="space-y-2">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">Preferences</h3>
        <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600">
                <Sparkles size={20} />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">Dark Mode</span>
            </div>
            <button className="w-12 h-6 bg-blue-600 rounded-full relative">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </button>
          </div>
          <div className="p-4 flex items-center justify-between">
             <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center text-amber-600">
                <Camera size={20} />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">High Res Images</span>
            </div>
            <button className="w-12 h-6 bg-slate-200 dark:bg-slate-700 rounded-full relative">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">Account & Data</h3>
        <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          <button onClick={clearHistory} className="w-full p-4 flex items-center space-x-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center text-red-600">
              <Trash2 size={20} />
            </div>
            <span className="font-semibold text-red-600">Clear All Chat Data</span>
          </button>
        </div>
      </div>

      <div className="p-6 bg-blue-600 rounded-3xl text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10">
          <h3 className="text-xl font-bold mb-1">Go Premium</h3>
          <p className="text-blue-100 text-sm mb-4">Unlock 4K images and priority reasoning.</p>
          <button className="bg-white text-blue-600 px-6 py-2 rounded-full font-bold text-sm shadow-md">Upgrade Now</button>
        </div>
        <Sparkles className="absolute -right-4 -bottom-4 text-blue-500/50 w-32 h-32" />
      </div>

      <div className="text-center pt-8">
        <p className="text-xs text-slate-400">Nova AI Version 2.0.4</p>
        <p className="text-[10px] text-slate-500 mt-1">&copy; 2024 Nova Intelligence Labs</p>
      </div>
    </div>
  );

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="h-full">
        {activeTab === AppTab.CHAT && renderChat()}
        {activeTab === AppTab.MODES && renderModes()}
        {activeTab === AppTab.IMAGES && renderImages()}
        {activeTab === AppTab.SETTINGS && renderSettings()}
      </div>
    </Layout>
  );
};

export default App;
