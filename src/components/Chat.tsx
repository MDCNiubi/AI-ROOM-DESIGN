import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { useSpaceStore, ChatMessage, Room } from '../store/useSpaceStore';
import ReactMarkdown from 'react-markdown';
import { Send, Sparkles, Loader2, RefreshCcw, X } from 'lucide-react';
import { cn } from '../lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface ChatProps {
  onClose?: () => void;
}

export const Chat = ({ onClose }: ChatProps) => {
  const { chatHistory, addChatMessage, setGenerating, isGenerating, setRooms, clearRooms } = useSpaceStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const { rooms } = useSpaceStore.getState();
    const userMsg: ChatMessage = { role: 'user', content: input };
    addChatMessage(userMsg);
    setInput('');
    setGenerating(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          { 
            role: 'user', 
            parts: [{ 
              text: `Current Layout: ${JSON.stringify(rooms)}
              
              User Request: ${input}
              
              Please refine or generate the layout based on the request. You can modify existing rooms, add new ones, or remove them. Ensure furniture is placed logically within rooms.` 
            }] 
          }
        ],
        config: {
          systemInstruction: `You are an expert AI Space Designer. 
          Your goal is to generate or refine a functional and logical floor plan layout in JSON format.
          
          The output MUST be a valid JSON object with a 'rooms' property containing an array of rooms.
          Each room MUST have:
          - id: string (unique)
          - name: string (e.g., "Living Room", "Kitchen", "Bedroom")
          - x: number (position in meters, center-based)
          - y: number (position in meters, center-based)
          - width: number (size in meters)
          - height: number (size in meters)
          - color: string (hex color code)
          - floor: number (usually 1 or 2)
          - weight: number (importance, 0.5 to 3.0, default 1.0)
          - isLocked: boolean (default false)
          - furniture: array of furniture objects
            - id: string (unique)
            - name: string
            - type: "bed" | "sofa" | "table" | "chair" | "cabinet" | "toilet" | "sink"
            - x: number (relative to room center)
            - y: number (relative to room center)
            - width: number
            - height: number
            - rotation: number (in radians)

          Ensure rooms are properly aligned and connected. 
          Furniture placement MUST be logical:
          - Bedroom: bed, cabinet, chair, table
          - Living Room: sofa, table, chair, cabinet
          - Kitchen: table, chair, sink, cabinet
          - Bathroom: toilet, sink, cabinet
          - Study: table, chair, cabinet
          
          Furniture MUST NOT overlap and MUST stay within room boundaries.
          Provide a brief explanation of your design choices in a 'description' field.
          Respond ONLY with the JSON object.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rooms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER },
                    width: { type: Type.NUMBER },
                    height: { type: Type.NUMBER },
                    color: { type: Type.STRING },
                    floor: { type: Type.NUMBER },
                    weight: { type: Type.NUMBER },
                    isLocked: { type: Type.BOOLEAN },
                    furniture: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          name: { type: Type.STRING },
                          type: { type: Type.STRING, enum: ["bed", "sofa", "table", "chair", "cabinet", "toilet", "sink"] },
                          x: { type: Type.NUMBER },
                          y: { type: Type.NUMBER },
                          width: { type: Type.NUMBER },
                          height: { type: Type.NUMBER },
                          rotation: { type: Type.NUMBER }
                        },
                        required: ["id", "name", "type", "x", "y", "width", "height", "rotation"]
                      }
                    }
                  },
                  required: ["id", "name", "x", "y", "width", "height", "color", "floor", "weight", "isLocked", "furniture"]
                }
              },
              description: { type: Type.STRING }
            },
            required: ["rooms", "description"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      if (result.rooms && Array.isArray(result.rooms)) {
        setRooms(result.rooms);
        addChatMessage({ 
          role: 'assistant', 
          content: `Layout generated! ${result.description || ''}` 
        });
      } else {
        throw new Error("Invalid layout format received from AI.");
      }
    } catch (error) {
      console.error("AI Generation Error:", error);
      addChatMessage({ 
        role: 'assistant', 
        content: "Sorry, I encountered an error while generating the layout. Please try again." 
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="w-80 h-full bg-white border-l border-slate-200 flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-white flex items-center justify-between">
        <div className="flex flex-col">
          <span className="technical-label mb-1">AI Assistant</span>
          <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
            <Sparkles size={16} className="text-amber-500" /> Design Engine
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={clearRooms}
            className="p-2 hover:bg-slate-50 rounded-xl text-slate-300 transition-colors"
            title="Reset Workspace"
          >
            <RefreshCcw size={14} />
          </button>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-50 rounded-xl text-slate-300 transition-colors"
              title="Close Chat"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
        {chatHistory.map((msg, idx) => (
          <div 
            key={idx} 
            className={cn(
              "max-w-[90%] p-4 text-xs leading-relaxed shadow-sm transition-all",
              msg.role === 'user' 
                ? "bg-slate-900 text-white ml-auto rounded-2xl rounded-tr-none" 
                : "bg-white text-slate-600 mr-auto rounded-2xl rounded-tl-none border border-slate-100"
            )}
          >
            <div className="markdown-body prose prose-xs prose-slate max-w-none">
              <ReactMarkdown>
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}
        {isGenerating && (
          <div className="bg-white text-slate-400 mr-auto p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-3">
            <Loader2 size={14} className="animate-spin" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Computing Topology...</span>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-slate-100">
        <div className="relative group">
          <textarea 
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Describe your design intent..."
            className="w-full p-4 pr-12 bg-slate-50 border border-slate-100 rounded-2xl text-xs focus:ring-2 focus:ring-slate-900 focus:bg-white focus:border-transparent resize-none transition-all placeholder:text-slate-300"
          />
          <button 
            onClick={handleSend}
            disabled={isGenerating || !input.trim()}
            className="absolute right-3 bottom-3 p-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:bg-slate-200 transition-all shadow-lg active:scale-95"
          >
            <Send size={14} />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-center gap-2">
          <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">System Ready | Gemini 3.1 Pro</span>
        </div>
      </div>
    </div>
  );
};

export default Chat;
