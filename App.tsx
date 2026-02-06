
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { PRODUCTS, SYSTEM_INSTRUCTION_BASE } from './constants';
import { AgentStatus, TranscriptionItem, Product } from './types';
import { createPcmBlob, decode, decodeAudioData } from './services/audioUtils';
import Visualizer from './components/Visualizer';

const App: React.FC = () => {
  const [status, setStatus] = useState<AgentStatus>(AgentStatus.IDLE);
  const [transcriptions, setTranscriptions] = useState<TranscriptionItem[]>([]);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const fullInstruction = `${SYSTEM_INSTRUCTION_BASE}\n${JSON.stringify(PRODUCTS, null, 2)}`;

  const connectToHorick = async () => {
    if (status !== AgentStatus.IDLE) return;

    setStatus(AgentStatus.CONNECTING);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus(AgentStatus.LISTENING);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            analyserRef.current = audioContextRef.current!.createAnalyser();
            analyserRef.current.fftSize = 256;
            source.connect(analyserRef.current);

            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              setStatus(AgentStatus.SPEAKING);
              const base64Audio = message.serverContent.modelTurn.parts[0].inlineData.data;
              const ctx = outputAudioContextRef.current!;
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setStatus(AgentStatus.LISTENING);
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              setTranscriptions(prev => {
                const last = prev[prev.length - 1];
                if (last?.type === 'model') {
                  return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                }
                return [...prev, { type: 'model', text, timestamp: new Date() }];
              });
            }

            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              setTranscriptions(prev => [...prev, { type: 'user', text, timestamp: new Date() }]);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setStatus(AgentStatus.LISTENING);
            }
          },
          onerror: (e) => {
            console.error('Session error:', e);
            setStatus(AgentStatus.ERROR);
          },
          onclose: () => {
            setStatus(AgentStatus.IDLE);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: fullInstruction,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
          },
          outputAudioTranscription: {},
          inputAudioTranscription: {}
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to connect:', err);
      setStatus(AgentStatus.ERROR);
    }
  };

  const disconnect = () => {
    if (sessionRef.current) sessionRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setStatus(AgentStatus.IDLE);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-start max-w-7xl mx-auto">
      <header className="w-full flex flex-col md:flex-row justify-between items-center mb-8 gap-6 pt-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 brand-bg-orange rounded-full flex items-center justify-center text-white text-3xl shadow-lg shadow-orange-500/20">
            <i className="fas fa-dog"></i>
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase italic">Horick</h1>
            <p className="text-gray-400 font-medium tracking-wide">NON-STOP DOGWEAR EXPERT</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          {status === AgentStatus.IDLE ? (
            <button 
              onClick={connectToHorick}
              className="px-10 py-4 brand-bg-orange hover:bg-orange-600 text-white font-black rounded-full transition-all flex items-center gap-3 shadow-xl shadow-orange-500/30 uppercase italic"
            >
              <i className="fas fa-microphone"></i>
              Start Barking
            </button>
          ) : (
            <button 
              onClick={disconnect}
              className="px-10 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-full transition-all flex items-center gap-3 shadow-xl shadow-red-500/30 uppercase italic"
            >
              <i className="fas fa-stop"></i>
              End Adventure
            </button>
          )}
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        {/* Left Column: Horick & Visualization */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="gradient-border h-full min-h-[450px]">
            <div className="gradient-border-content p-10 flex flex-col items-center justify-center text-center">
              <div className={`text-9xl mb-8 ${status === AgentStatus.SPEAKING ? 'wag-animation' : ''} drop-shadow-2xl`}>
                🐕
              </div>
              <h2 className="text-3xl font-black mb-4 uppercase italic">
                {status === AgentStatus.IDLE ? "Ready to roll?" : 
                 status === AgentStatus.CONNECTING ? "Sniffing out gear..." :
                 status === AgentStatus.SPEAKING ? "Horick is barking!" : "I'm listening!"}
              </h2>
              <p className="text-gray-400 mb-8 px-4 leading-relaxed font-medium">
                Ask me about our world-class harnesses, life jackets, or why your pup needs booties!
              </p>
              
              <div className="w-full glass rounded-2xl p-6 mt-auto border border-white/5">
                <Visualizer status={status} analyser={analyserRef.current || undefined} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Gear and Transcription */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Chat/Transcription Area */}
          <div className="glass rounded-3xl p-6 h-[300px] overflow-y-auto flex flex-col-reverse gap-4 border border-white/5 shadow-inner">
            {transcriptions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 italic">
                <i className="fas fa-comments text-4xl mb-4 opacity-20"></i>
                <p>Say "Hi Horick!" to begin our adventure...</p>
              </div>
            ) : (
              transcriptions.slice().reverse().map((item, i) => (
                <div key={i} className={`flex ${item.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-5 rounded-3xl shadow-lg ${
                    item.type === 'user' 
                      ? 'bg-orange-500/20 text-orange-50 border border-orange-500/30' 
                      : 'bg-white/5 text-gray-200 border border-white/10'
                  }`}>
                    <p className="text-[10px] font-black mb-2 uppercase tracking-[0.2em] opacity-50">
                      {item.type === 'user' ? 'Human' : 'Horick'}
                    </p>
                    <p className="leading-relaxed font-medium">{item.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {PRODUCTS.map(product => (
              <div 
                key={product.id}
                onClick={() => setActiveProduct(product)}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer transition-all border-2 ${
                  activeProduct?.id === product.id ? 'border-orange-500 ring-4 ring-orange-500/10' : 'border-white/5 hover:border-orange-500/50'
                }`}
              >
                <img src={product.image} alt={product.name} className="w-full h-40 object-cover opacity-60 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent p-4 flex flex-col justify-end">
                  <h3 className="font-black text-sm uppercase italic leading-tight mb-1">{product.name}</h3>
                  <p className="brand-orange font-black text-xs tracking-tighter">{product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md transition-all duration-300" onClick={() => setActiveProduct(null)}>
          <div className="glass max-w-3xl w-full rounded-[2rem] overflow-hidden border border-orange-500/30 shadow-2xl shadow-orange-500/10" onClick={e => e.stopPropagation()}>
            <div className="relative h-72">
              <img src={activeProduct.image} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] to-transparent"></div>
              <button 
                onClick={() => setActiveProduct(null)} 
                className="absolute top-6 right-6 w-12 h-12 glass hover:bg-white/10 rounded-full flex items-center justify-center text-xl transition-all border border-white/10"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-10 -mt-12 relative z-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] brand-orange mb-2 block">{activeProduct.category}</span>
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter">{activeProduct.name}</h2>
                </div>
                <div className="text-3xl font-black brand-orange italic">{activeProduct.price}</div>
              </div>
              
              <p className="text-gray-300 mb-10 leading-relaxed text-lg font-medium">{activeProduct.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                  <h4 className="font-black mb-4 flex items-center gap-3 uppercase italic text-sm"><i className="fas fa-cog brand-orange"></i> Tech Specs</h4>
                  <ul className="space-y-3 text-sm text-gray-400">
                    {activeProduct.specs.map((s, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <i className="fas fa-chevron-right text-[10px] text-orange-500 mt-1"></i> 
                        <span className="font-medium">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-orange-500/5 p-6 rounded-2xl border border-orange-500/10">
                  <h4 className="font-black mb-4 flex items-center gap-3 uppercase italic text-sm"><i className="fas fa-paw brand-orange"></i> Horick's Verdict</h4>
                  <ul className="space-y-3 text-sm text-gray-300">
                    {activeProduct.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <i className="fas fa-heart text-orange-500 mt-1"></i> 
                        <span className="font-semibold">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <button 
                onClick={() => setActiveProduct(null)}
                className="w-full mt-10 py-5 brand-bg-orange hover:bg-orange-600 text-white font-black rounded-2xl transition-all uppercase italic tracking-widest"
              >
                Back to the Pack
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="w-full mt-16 py-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-gray-500 text-[10px] font-black uppercase tracking-[0.3em]">
        <p>&copy; 2025 NON-STOP DOGWEAR / ALPHAPACKS</p>
        <div className="flex gap-8 mt-4 md:mt-0">
          <a href="#" className="hover:text-orange-500 transition-colors">Instagram</a>
          <a href="#" className="hover:text-orange-500 transition-colors">Facebook</a>
          <a href="#" className="hover:text-orange-500 transition-colors">Adventures</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
