import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Image as ImageIcon, Banana, Terminal, 
  Activity, Cpu 
} from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const UNSAFE_API_KEY = "AIzaSyCFYeKXqc9fdy9OIjJe7u5bbpCF5u3ouSM"; 
const TARGET_MODEL = "gemini-1.5-flash"; 

const NanoBananaMobile = () => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [resultText, setResultText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [logs, setLogs] = useState<string[]>(['> System Ready']);
  const [genAIInstance, setGenAIInstance] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const genAI = new GoogleGenerativeAI(UNSAFE_API_KEY);
      setGenAIInstance(genAI);
      addLog("SDK Initialized");
    } catch (e: any) { addLog(`Error: ${e.message}`); }
  }, []);

  const addLog = (msg: string) => setLogs(p => [...p.slice(-4), `> ${msg}`]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target?.result as string);
        addLog(`Img: ${file.name.substring(0,8)}...`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt || !genAIInstance) return;
    setIsGenerating(true);
    setResultText('');
    addLog(`Sending...`);
    try {
      const model = genAIInstance.getGenerativeModel({ model: TARGET_MODEL });
      let result;
      if (image) {
        const data = image.split(',')[1];
        result = await model.generateContent([prompt, { inlineData: { data, mimeType: "image/jpeg" } }]);
      } else {
        result = await model.generateContent(prompt);
      }
      const text = result.response.text();
      setResultText(text);
      addLog("Done.");
    } catch (e: any) {
      setResultText(`Error: ${e.message}`);
      addLog("Failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-300 font-mono flex flex-col p-4 text-sm">
      <div className="flex items-center gap-3 mb-4 border-b border-gray-800 pb-3">
        <div className="bg-yellow-500 p-2 rounded text-black"><Banana size={20} /></div>
        <div>
          <h1 className="font-bold text-white">NANO BANANA</h1>
          <span className="text-[10px] text-yellow-500 font-bold tracking-widest">MOBILE OPS</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-3 mb-3 border border-gray-900 rounded p-2 bg-gray-950">
        {image && (
          <div className="relative rounded overflow-hidden border border-gray-800 mb-2">
            <img src={image} className="w-full object-cover max-h-48 opacity-80" alt="Context" />
            <button onClick={() => setImage(null)} className="absolute top-2 right-2 bg-red-900 text-white text-[10px] px-2 py-1 rounded">DEL</button>
          </div>
        )}
        {resultText ? (
          <div className="whitespace-pre-wrap leading-relaxed animate-in fade-in text-gray-200">
            <h3 className="text-yellow-500 text-[10px] font-bold mb-1 flex items-center gap-1"><Terminal size={10}/> OUT</h3>
            {resultText}
          </div>
        ) : (
          <div className="text-center py-10 opacity-20"><Cpu size={40} className="mx-auto mb-2"/><p className="text-[10px]">READY</p></div>
        )}
      </div>
      <div className="mt-auto space-y-2">
        <div className="flex gap-2">
          <div onClick={() => fileInputRef.current?.click()} className="p-3 bg-gray-900 border border-gray-800 rounded flex-1 flex items-center justify-center gap-2 active:bg-gray-800">
            <ImageIcon size={16} className={image ? "text-green-500" : "text-gray-500"} />
            <span className="text-[10px] font-bold">{image ? "IMG SET" : "ADD IMG"}</span>
          </div>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
        </div>
        <div className="flex gap-2">
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Command..." className="flex-1 bg-gray-900 border border-gray-800 rounded p-3 focus:border-yellow-500 outline-none resize-none" rows={1} />
          <button onClick={handleGenerate} disabled={isGenerating || !prompt} className={`px-4 rounded font-bold text-black flex items-center justify-center ${isGenerating ? 'bg-yellow-700' : 'bg-yellow-500'}`}>{isGenerating ? <Activity className="animate-spin" size={16}/> : <Send size={16}/>}</button>
        </div>
        <div className="text-[10px] text-gray-600 h-8 overflow-hidden pt-1">{logs.map((l,i) => <div key={i}>{l}</div>)}</div>
      </div>
    </div>
  );
};
export default NanoBananaMobile;



