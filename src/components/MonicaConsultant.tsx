import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Send, X, Bot, RefreshCw, AlertCircle, ArrowRight } from "lucide-react";
import { WritingTask } from "../types";

interface MonicaConsultantProps {
  currentTask?: WritingTask | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function MonicaConsultant({ currentTask, isOpen, onClose }: MonicaConsultantProps) {
  const [messages, setMessages] = useState<Array<{ id: string; role: "user" | "assistant"; text: string }>>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am Monica, your expert AI Writing Consultant. I can help you draft winning bids, refine essay outlines, suggest peer-reviewed databases, explain complex style manuals (APA, MLA, IEEE), or edit paragraphs. How can I assist you today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { id: String(Date.now()), role: "user" as const, text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const promptMessages = [...messages.map(m => ({ role: m.role === "user" ? "user" : "assistant", text: m.text })), { role: "user", text: input }];
      
      const response = await fetch("/api/monica/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: promptMessages,
          currentTask: currentTask || undefined
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with Monica AI");
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { id: String(Date.now() + 1), role: "assistant", text: data.text }]);
    } catch (err: any) {
      console.error(err);
      setError("Failed to connect to Monica. Please verify your internet connection or check if your Gemini API key is configured.");
    } finally {
      setIsLoading(false);
    }
  };

  const insertPrompt = (prompt: string) => {
    setInput(prompt);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white border-l border-neutral-200 shadow-2xl flex flex-col transition-all duration-300 animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-amber-50 to-neutral-50 border-b border-neutral-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-amber-500 rounded-lg text-white">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-display font-semibold text-neutral-900 flex items-center gap-1.5">
              Monica AI Co-Pilot
            </h2>
            <p className="text-xs text-neutral-500">Academic & Proposal Consultant</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-neutral-100 rounded-full text-neutral-400 hover:text-neutral-600 transition-colors"
          title="Close Monica Panel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Task Context Banner if available */}
      {currentTask && (
        <div className="px-6 py-2 bg-neutral-50 border-b border-neutral-100 text-xs text-neutral-600 flex items-center justify-between">
          <span className="truncate max-w-[280px]">
            Focused on: <strong className="font-medium text-neutral-800">{currentTask.title}</strong>
          </span>
          <span className="shrink-0 text-amber-600 font-medium px-1.5 py-0.5 bg-amber-50 rounded text-[10px]">
            {currentTask.style} • {currentTask.pages} Pages
          </span>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`flex items-start gap-2.5 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-neutral-900 text-white rounded-tr-none"
                    : "bg-neutral-100 text-neutral-800 rounded-tl-none border border-neutral-200"
                }`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-start gap-2.5 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 mt-0.5 animate-bounce">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 bg-neutral-100 rounded-2xl text-neutral-500 rounded-tl-none border border-neutral-200 text-sm flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Monica is thinking...
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg flex items-start gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
            <div>
              <p className="font-semibold">Connection Notice</p>
              <p>{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div className="px-6 py-2 border-t border-neutral-100 bg-neutral-50/50">
        <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-1.5">Suggested Prompts</p>
        <div className="flex flex-wrap gap-1.5">
          {currentTask ? (
            <>
              <button
                onClick={() => insertPrompt(`Can you help me outline the structure for "${currentTask.title}"?`)}
                className="text-xs bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 px-2.5 py-1 rounded-full transition-colors text-left"
              >
                Create structured outline
              </button>
              <button
                onClick={() => insertPrompt(`What are the key peer-reviewed databases or source topics I should check for a ${currentTask.level} level paper in "${currentTask.discipline}"?`)}
                className="text-xs bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 px-2.5 py-1 rounded-full transition-colors text-left"
              >
                Find academic databases
              </button>
              <button
                onClick={() => insertPrompt(`Explain the main formatting requirements for ${currentTask.style} style.`)}
                className="text-xs bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 px-2.5 py-1 rounded-full transition-colors text-left"
              >
                Explain {currentTask.style} rules
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => insertPrompt("How can I write a highly persuasive academic bidding pitch?")}
                className="text-xs bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 px-2.5 py-1 rounded-full transition-colors text-left"
              >
                How to write pitches
              </button>
              <button
                onClick={() => insertPrompt("Give me some tips on organizing research literature.")}
                className="text-xs bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 px-2.5 py-1 rounded-full transition-colors text-left"
              >
                Literature review tips
              </button>
            </>
          )}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-neutral-200 bg-white flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Monica for help writing, editing, or outlining..."
          className="flex-1 bg-neutral-50 text-sm text-neutral-800 placeholder-neutral-400 border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-2.5 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
