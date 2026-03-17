"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import ChatHistory from "./ChatHistory";
import type { ChatMessage } from "@/lib/types";

interface PromptPanelProps {
  messages: ChatMessage[];
  isGenerating: boolean;
  onSend: (prompt: string) => void;
  onSelectMessage: (message: ChatMessage) => void;
}

export default function PromptPanel({
  messages,
  isGenerating,
  onSend,
  onSelectMessage,
}: PromptPanelProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;
    onSend(trimmed);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 150) + "px";
  };

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-hidden flex flex-col">
        <ChatHistory messages={messages} onSelectMessage={onSelectMessage} />
      </div>

      <div className="flex-shrink-0 p-4 pt-2">
        <div
          className="relative rounded-2xl transition-all"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
          }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={
              messages.length > 0
                ? "Describe changes..."
                : "Describe a design..."
            }
            rows={1}
            className="w-full bg-transparent text-[13px] resize-none outline-none pl-4 pr-12 py-3.5 max-h-[150px] leading-relaxed"
            style={{
              color: "var(--foreground)",
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            className="absolute right-2.5 bottom-2.5 w-7 h-7 rounded-lg flex items-center justify-center transition-all text-white"
            style={{
              background: (!input.trim() || isGenerating) ? "var(--border)" : "var(--accent)",
              opacity: (!input.trim() || isGenerating) ? 0.4 : 1,
            }}
          >
            {isGenerating ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ArrowUp size={14} strokeWidth={2.5} />
            )}
          </button>
        </div>
        <p className="text-[10px] mt-2 text-center" style={{ color: "var(--muted-foreground)" }}>
          Enter to send &middot; Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
