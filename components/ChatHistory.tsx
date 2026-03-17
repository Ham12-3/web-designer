"use client";

import { Sparkles, User } from "lucide-react";
import type { ChatMessage } from "@/lib/types";

interface ChatHistoryProps {
  messages: ChatMessage[];
  onSelectMessage: (message: ChatMessage) => void;
}

export default function ChatHistory({ messages, onSelectMessage }: ChatHistoryProps) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-xs">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: "var(--accent-surface)", border: "1px solid var(--accent-border)" }}
          >
            <Sparkles size={22} style={{ color: "var(--accent)" }} />
          </div>
          <h3 className="text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
            What do you want to build?
          </h3>
          <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
            Describe any design — a landing page, dashboard, portfolio, app UI — and watch it come to life.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-1.5">
            {[
              "SaaS landing page",
              "Dark dashboard",
              "Portfolio site",
              "Login page",
            ].map((hint) => (
              <span
                key={hint}
                className="px-2.5 py-1 rounded-full text-[10px]"
                style={{
                  color: "var(--muted)",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                {hint}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-0.5">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`group flex gap-3 py-3 rounded-xl px-2 -mx-2 transition-colors ${
            msg.role === "assistant" && msg.html
              ? "cursor-pointer hover:bg-[var(--surface)]"
              : ""
          }`}
          onClick={() => msg.role === "assistant" && msg.html && onSelectMessage(msg)}
        >
          <div
            className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5"
            style={{
              background: msg.role === "user" ? "var(--surface)" : "var(--accent-surface)",
              border: `1px solid ${msg.role === "user" ? "var(--border)" : "var(--accent-border)"}`,
            }}
          >
            {msg.role === "user" ? (
              <User size={13} style={{ color: "var(--muted)" }} />
            ) : (
              <Sparkles size={13} style={{ color: "var(--accent)" }} />
            )}
          </div>
          <div className="flex-1 min-w-0 pt-0.5">
            <p
              className="text-[13px] leading-relaxed transition-colors"
              style={{
                color: msg.role === "user" ? "var(--foreground)" : "var(--muted)",
              }}
            >
              {msg.content}
            </p>
            {msg.role === "assistant" && msg.html && (
              <span
                className="inline-block mt-1.5 text-[10px] opacity-50 group-hover:opacity-100 transition-opacity"
                style={{ color: "var(--accent)" }}
              >
                Click to preview this version
              </span>
            )}
            <span className="block text-[10px] mt-1" style={{ color: "var(--muted-foreground)" }}>
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
