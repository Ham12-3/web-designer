"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Sun,
  Moon,
  Plus,
  ChevronDown,
  FileCode,
  FileText,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import PromptPanel from "@/components/PromptPanel";
import PreviewPanel from "@/components/PreviewPanel";
import type { ChatMessage } from "@/lib/types";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentHtml, setCurrentHtml] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCode, setShowCode] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);

  // Sync dark mode class on every change
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Read stored preference on mount
  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "light") setDarkMode(false);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSend = useCallback(
    async (prompt: string) => {
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: prompt,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsGenerating(true);

      const isRefine = currentHtml.length > 0;
      const url = isRefine ? "/api/refine" : "/api/generate";
      const body = isRefine
        ? { html: currentHtml, instruction: prompt }
        : { prompt };

      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Unknown error" }));
          throw new Error(err.error || `HTTP ${res.status}`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No stream");

        const decoder = new TextDecoder();
        let html = "";
        let lastUpdate = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          html += decoder.decode(value, { stream: true });

          // Throttle UI updates to every 300ms to prevent iframe flicker
          const now = Date.now();
          if (now - lastUpdate >= 300) {
            setCurrentHtml(html);
            lastUpdate = now;
          }
        }
        // Final update with the complete HTML
        setCurrentHtml(html);

        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: isRefine
            ? `Refined: "${prompt}"`
            : `Generated: "${prompt}"`,
          html,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const detail = err instanceof Error ? err.message : "Unknown error";
        const errorMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Error: ${detail}`,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsGenerating(false);
      }
    },
    [currentHtml]
  );

  const handleSelectMessage = useCallback((msg: ChatMessage) => {
    if (msg.html) setCurrentHtml(msg.html);
  }, []);

  const handleNewDesign = useCallback(() => {
    setMessages([]);
    setCurrentHtml("");
  }, []);

  const handleExportHtml = useCallback(() => {
    if (!currentHtml) return;
    const blob = new Blob([currentHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "design.html";
    a.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  }, [currentHtml]);

  const handleExportReact = useCallback(() => {
    if (!currentHtml) return;
    const escaped = currentHtml.replace(/`/g, "\\`").replace(/\$/g, "\\$");
    const reactWrapper = `export default function Design() {\n  return (\n    <div dangerouslySetInnerHTML={{ __html: \`${escaped}\` }} />\n  );\n}`;
    const blob = new Blob([reactWrapper], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Design.tsx";
    a.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  }, [currentHtml]);

  const handleExportPng = useCallback(async () => {
    if (!currentHtml) return;
    const html2canvas = (await import("html2canvas")).default;
    const iframe = document.querySelector(
      'iframe[title="Design Preview"]'
    ) as HTMLIFrameElement;
    if (iframe?.contentDocument?.body) {
      const canvas = await html2canvas(iframe.contentDocument.body, {
        useCORS: true,
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "design.png";
      a.click();
    }
    setExportOpen(false);
  }, [currentHtml]);

  return (
    <div className="h-screen flex flex-col" style={{ background: "var(--background)", color: "var(--foreground)" }}>
      {/* Navbar */}
      <nav
        className="flex-shrink-0 h-12 flex items-center justify-between px-4"
        style={{ background: "var(--background)", borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <Sparkles size={13} className="text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight">DesignPilot</span>
            <span
              className="text-[10px] font-medium px-1.5 py-0.5 rounded"
              style={{ color: "var(--accent)", background: "var(--accent-surface)" }}
            >
              AI
            </span>
          </div>
          <div className="w-px h-4" style={{ background: "var(--border)" }} />
          <button
            onClick={handleNewDesign}
            className="nav-btn flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs"
          >
            <Plus size={13} />
            New
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative" ref={exportRef}>
            <button
              onClick={() => currentHtml && setExportOpen(!exportOpen)}
              disabled={!currentHtml}
              className="nav-btn flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs"
            >
              Export
              <ChevronDown size={11} />
            </button>
            {exportOpen && (
              <div
                className="absolute right-0 top-full mt-1.5 w-44 rounded-xl overflow-hidden z-50"
                style={{
                  background: "var(--background)",
                  border: "1px solid var(--border)",
                  boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
                }}
              >
                <div className="p-1">
                  <button onClick={handleExportHtml} className="dropdown-item w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs">
                    <FileCode size={13} />
                    HTML File
                  </button>
                  <button onClick={handleExportReact} className="dropdown-item w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs">
                    <FileText size={13} />
                    React Component
                  </button>
                  <button onClick={handleExportPng} className="dropdown-item w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs">
                    <ImageIcon size={13} />
                    PNG Screenshot
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="nav-btn w-8 h-8 rounded-lg flex items-center justify-center"
          >
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        <div className="w-[40%] flex-shrink-0" style={{ borderRight: "1px solid var(--border)" }}>
          <PromptPanel
            messages={messages}
            isGenerating={isGenerating}
            onSend={handleSend}
            onSelectMessage={handleSelectMessage}
          />
        </div>

        <PreviewPanel
          html={currentHtml}
          showCode={showCode}
          onToggleCode={() => setShowCode(!showCode)}
          isGenerating={isGenerating}
          darkMode={darkMode}
        />
      </div>
    </div>
  );
}
