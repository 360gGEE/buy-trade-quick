
import React, { useState, useRef, useEffect } from 'react';
import { analyzeImage, editImage, searchGrounding, mapsGrounding, generateVideo } from '../services/gemini';
import { GoogleGenAI, Modality } from "@google/genai";

interface AIToolsProps {
  onClose: () => void;
}

const AITools: React.FC<AIToolsProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'voice' | 'search' | 'maps' | 'image'>('voice');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);

  // Live API Setup
  const startLiveSession = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY || '') as string });
      const session = await ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        callbacks: {
          onopen: () => {
            setIsLive(true);
            setTranscription(prev => [...prev, "Connected! Start speaking..."]);
          },
          onmessage: async (message) => {
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
              playAudio(base64Audio);
            }
            if (message.serverContent?.modelTurn?.parts?.[0]?.text) {
              setTranscription(prev => [...prev, `Gemini: ${message.serverContent?.modelTurn?.parts?.[0]?.text}`]);
            }
          },
          onclose: () => setIsLive(false),
          onerror: (e) => console.error("Live API Error:", e)
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: "You are a helpful Nigerian marketplace assistant. Help users find products, understand prices, and navigate the app.",
        }
      });
      sessionRef.current = session;
      startMic(session);
    } catch (err) {
      console.error("Failed to start Live session", err);
    }
  };

  const startMic = async (session: any) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContextRef.current = new AudioContext({ sampleRate: 16000 });
    const source = audioContextRef.current.createMediaStreamSource(stream);
    const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmData = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
      }
      const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
      session.sendRealtimeInput({ media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' } });
    };

    source.connect(processor);
    processor.connect(audioContextRef.current.destination);
  };

  const playAudio = async (base64: string) => {
    if (!audioContextRef.current) return;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const pcm = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++) float32[i] = pcm[i] / 0x7FFF;

    const buffer = audioContextRef.current.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.start();
  };

  const stopLiveSession = () => {
    sessionRef.current?.close();
    audioContextRef.current?.close();
    setIsLive(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const runImageTool = async (type: 'analyze' | 'edit' | 'video') => {
    if (!image) return;
    setLoading(true);
    const base64 = image.split(',')[1];
    try {
      if (type === 'analyze') {
        const res = await analyzeImage(base64, input || "Analyze this product image for a marketplace listing.");
        setResult({ type: 'text', content: res });
      } else if (type === 'edit') {
        const res = await editImage(base64, input || "Make this image look professional for a marketplace.");
        setResult({ type: 'image', content: res });
      } else if (type === 'video') {
        const res = await generateVideo(base64, input || "Animate this product to make it more engaging.");
        setResult({ type: 'video', content: res });
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const runSearch = async () => {
    setLoading(true);
    try {
      const res = await searchGrounding(input);
      setResult({ type: 'search', content: res });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const runMaps = async () => {
    setLoading(true);
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const res = await mapsGrounding(input, pos.coords.latitude, pos.coords.longitude);
        setResult({ type: 'maps', content: res });
      }, async () => {
        const res = await mapsGrounding(input);
        setResult({ type: 'maps', content: res });
      });
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center bg-green-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <i className="fas fa-robot text-xl"></i>
            </div>
            <div>
              <h2 className="font-black text-lg leading-tight">BTQA AI Assistant</h2>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Powered by Gemini</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex border-b overflow-x-auto no-scrollbar">
          {[
            { id: 'voice', icon: 'fa-microphone', label: 'Voice' },
            { id: 'search', icon: 'fa-search', label: 'Search' },
            { id: 'maps', icon: 'fa-map-marker-alt', label: 'Nearby' },
            { id: 'image', icon: 'fa-magic', label: 'Magic' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setResult(null); }}
              className={`flex-1 py-4 px-2 flex flex-col items-center gap-1 transition-all border-b-2 ${activeTab === tab.id ? 'border-green-600 text-green-600 bg-green-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              <i className={`fas ${tab.icon} text-lg`}></i>
              <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'voice' && (
            <div className="flex flex-col items-center justify-center h-full space-y-8 py-10">
              <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${isLive ? 'bg-green-100 scale-110 shadow-lg shadow-green-200' : 'bg-gray-100'}`}>
                <div className={`w-24 h-24 rounded-full flex items-center justify-center ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}>
                  <i className={`fas fa-microphone text-3xl text-white`}></i>
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="font-black text-xl text-gray-900">{isLive ? "Listening..." : "Conversational Assistant"}</h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">Ask me anything about the market, prices, or how to use the app.</p>
              </div>
              <button 
                onClick={isLive ? stopLiveSession : startLiveSession}
                className={`px-10 py-4 rounded-2xl font-black text-white transition-all active:scale-95 shadow-lg ${isLive ? 'bg-red-500 shadow-red-200' : 'bg-green-600 shadow-green-200'}`}
              >
                {isLive ? "Stop Session" : "Start Conversation"}
              </button>
              {transcription.length > 0 && (
                <div className="w-full bg-gray-50 rounded-2xl p-4 max-h-40 overflow-y-auto space-y-2 border border-gray-100">
                  {transcription.map((t, i) => (
                    <p key={i} className="text-xs text-gray-600 font-medium">{t}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'search' && (
            <div className="space-y-4">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about market trends, prices..."
                  className="w-full bg-gray-100 rounded-2xl px-6 py-4 pr-16 font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                />
                <button 
                  onClick={runSearch}
                  disabled={loading || !input}
                  className="absolute right-2 top-2 bottom-2 w-12 bg-green-600 text-white rounded-xl flex items-center justify-center disabled:opacity-50"
                >
                  {loading ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-arrow-right"></i>}
                </button>
              </div>
              {result?.type === 'search' && (
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{result.content.text}</p>
                  {result.content.sources.length > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Sources</p>
                      <div className="flex flex-wrap gap-2">
                        {result.content.sources.map((s: any, i: number) => (
                          <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-lg text-blue-600 font-bold hover:bg-blue-50 transition-colors">
                            {s.title || "Source"}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'maps' && (
            <div className="space-y-4">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Find nearby logistics, shops, services..."
                  className="w-full bg-gray-100 rounded-2xl px-6 py-4 pr-16 font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                />
                <button 
                  onClick={runMaps}
                  disabled={loading || !input}
                  className="absolute right-2 top-2 bottom-2 w-12 bg-green-600 text-white rounded-xl flex items-center justify-center disabled:opacity-50"
                >
                  {loading ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-map-marker-alt"></i>}
                </button>
              </div>
              {result?.type === 'maps' && (
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{result.content.text}</p>
                  {result.content.chunks.length > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Locations</p>
                      <div className="grid grid-cols-1 gap-2">
                        {result.content.chunks.map((c: any, i: number) => c.maps && (
                          <a key={i} href={c.maps.uri} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-white border border-gray-200 px-4 py-3 rounded-xl hover:bg-green-50 transition-colors">
                            <span className="text-xs font-bold text-gray-700">{c.maps.title}</span>
                            <i className="fas fa-external-link-alt text-[10px] text-green-600"></i>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'image' && (
            <div className="space-y-6">
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-3xl p-8 bg-gray-50 relative overflow-hidden min-h-[200px]">
                {image ? (
                  <>
                    <img src={image} alt="Upload" className="max-h-60 rounded-2xl shadow-lg" />
                    <button onClick={() => setImage(null)} className="absolute top-4 right-4 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center">
                      <i className="fas fa-times"></i>
                    </button>
                  </>
                ) : (
                  <label className="flex flex-col items-center cursor-pointer">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                      <i className="fas fa-cloud-upload-alt text-2xl text-green-600"></i>
                    </div>
                    <span className="text-sm font-bold text-gray-700">Upload Product Image</span>
                    <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">JPG, PNG up to 5MB</span>
                    <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
                  </label>
                )}
              </div>

              {image && (
                <div className="space-y-4">
                  <div className="relative">
                    <input 
                      type="text" 
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Describe what to do (e.g. 'Add a retro filter', 'Analyze this'...)"
                      className="w-full bg-gray-100 rounded-2xl px-6 py-4 font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <button 
                      onClick={() => runImageTool('analyze')}
                      disabled={loading}
                      className="bg-blue-600 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider flex flex-col items-center gap-1 disabled:opacity-50"
                    >
                      <i className="fas fa-search"></i> Analyze
                    </button>
                    <button 
                      onClick={() => runImageTool('edit')}
                      disabled={loading}
                      className="bg-purple-600 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider flex flex-col items-center gap-1 disabled:opacity-50"
                    >
                      <i className="fas fa-wand-magic-sparkles"></i> Edit
                    </button>
                    <button 
                      onClick={() => runImageTool('video')}
                      disabled={loading}
                      className="bg-orange-600 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider flex flex-col items-center gap-1 disabled:opacity-50"
                    >
                      <i className="fas fa-video"></i> Animate
                    </button>
                  </div>
                </div>
              )}

              {result && (
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4 animate-in fade-in slide-in-from-bottom-4">
                  {result.type === 'text' && <p className="text-sm text-gray-700 leading-relaxed">{result.content}</p>}
                  {result.type === 'image' && <img src={result.content} alt="Edited" className="w-full rounded-xl shadow-lg" />}
                  {result.type === 'video' && <video src={result.content} controls autoPlay loop className="w-full rounded-xl shadow-lg" />}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AITools;
