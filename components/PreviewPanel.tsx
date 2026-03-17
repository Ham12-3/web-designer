"use client";

import { useState, useRef, useEffect } from "react";
import {
  Copy,
  Check,
  ChevronUp,
  ChevronDown,
  Code,
  Eye,
  Monitor,
  Tablet,
  Smartphone,
  Minus,
  Plus,
} from "lucide-react";
import { Light as SyntaxHighlighter } from "react-syntax-highlighter";
import xml from "react-syntax-highlighter/dist/esm/languages/hljs/xml";
import {
  atomOneDark,
  atomOneLight,
} from "react-syntax-highlighter/dist/esm/styles/hljs";

SyntaxHighlighter.registerLanguage("html", xml);

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 375, height: 812 },
} as const;

type ViewportKey = keyof typeof VIEWPORTS;

interface PreviewPanelProps {
  html: string;
  showCode: boolean;
  onToggleCode: () => void;
  isGenerating: boolean;
  darkMode?: boolean;
}

export default function PreviewPanel({
  html,
  showCode,
  onToggleCode,
  isGenerating,
  darkMode = true,
}: PreviewPanelProps) {
  const [copied, setCopied] = useState(false);
  const [viewport, setViewport] = useState<ViewportKey>("desktop");
  const [zoom, setZoom] = useState(0.55);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Write HTML to iframe via document.write instead of srcDoc to prevent blinking
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !html) return;

    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) return;
      // Inject <base> tag so relative URLs (like /api/image) resolve to the app origin
      const baseTag = `<base href="${window.location.origin}/">`;
      const htmlWithBase = html.replace("<head>", `<head>${baseTag}`);
      doc.open();
      doc.write(htmlWithBase);
      doc.close();
    } catch {
      // Fallback if contentDocument is not accessible
      iframe.srcdoc = html;
    }
  }, [html]);

  const handleCopy = () => {
    navigator.clipboard.writeText(html).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const { width, height } = VIEWPORTS[viewport];

  const adjustZoom = (delta: number) => {
    setZoom((prev) =>
      Math.min(1.5, Math.max(0.25, Math.round((prev + delta) * 100) / 100))
    );
  };

  return (
    <div
      className="flex-1 flex flex-col min-w-0"
      style={{ background: "var(--background)" }}
    >
      {/* Viewport toolbar */}
      {html && (
        <div
          className="flex-shrink-0 flex items-center justify-between px-3 py-1.5"
          style={{
            borderBottom: "1px solid var(--border)",
            background: "var(--surface)",
          }}
        >
          <div className="flex items-center gap-1">
            {(
              [
                ["desktop", Monitor, "Desktop"],
                ["tablet", Tablet, "Tablet"],
                ["mobile", Smartphone, "Mobile"],
              ] as [ViewportKey, typeof Monitor, string][]
            ).map(([key, Icon, label]) => (
              <button
                key={key}
                onClick={() => setViewport(key)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors"
                style={{
                  color:
                    viewport === key ? "var(--accent)" : "var(--muted)",
                  background:
                    viewport === key ? "var(--accent-surface)" : "transparent",
                }}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => adjustZoom(-0.1)}
              className="nav-btn w-6 h-6 rounded flex items-center justify-center"
            >
              <Minus size={12} />
            </button>
            <span
              className="text-[11px] w-10 text-center tabular-nums"
              style={{ color: "var(--muted)" }}
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => adjustZoom(0.1)}
              className="nav-btn w-6 h-6 rounded flex items-center justify-center"
            >
              <Plus size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Canvas / Preview area */}
      <div
        className={`relative ${showCode && html ? "h-[85%]" : "h-full"} transition-all`}
      >
        {html ? (
          <div
            className="w-full h-full overflow-auto flex justify-center"
            style={{
              background: darkMode ? "#111113" : "#f0f0f2",
              backgroundImage: darkMode
                ? "radial-gradient(circle, #27272a 1px, transparent 1px)"
                : "radial-gradient(circle, #d4d4d8 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              padding: "40px 40px 80px",
            }}
          >
            <div style={{ flexShrink: 0 }}>
              {/* Artboard label */}
              <div
                className="text-[10px] mb-2 flex items-center gap-2"
                style={{ color: "var(--muted-foreground)" }}
              >
                <span>
                  {width} &times; {height}
                </span>
              </div>
              {/* Artboard — outer div takes scaled layout size */}
              <div
                style={{
                  width: width * zoom,
                  height: height * zoom,
                }}
              >
                {/* Inner div is actual artboard size, scaled via transform */}
                <div
                  style={{
                    width,
                    height,
                    transform: `scale(${zoom})`,
                    transformOrigin: "top left",
                    borderRadius: "8px",
                    overflow: "hidden",
                    boxShadow: darkMode
                      ? "0 4px 40px rgba(0,0,0,0.5)"
                      : "0 4px 40px rgba(0,0,0,0.12)",
                  }}
                >
                  <iframe
                    ref={iframeRef}
                    sandbox="allow-scripts allow-same-origin"
                    className="w-full h-full border-0 bg-white"
                    title="Design Preview"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                <Eye size={24} style={{ color: "var(--muted-foreground)" }} />
              </div>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Your design preview will appear here
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "var(--muted-foreground)" }}
              >
                Describe something in the left panel to get started
              </p>
            </div>
          </div>
        )}

        {isGenerating && (
          <div
            className="absolute top-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs backdrop-blur-md z-10"
            style={{
              background: "var(--accent-surface)",
              border: "1px solid var(--accent-border)",
              color: "var(--accent)",
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: "var(--accent)" }}
            />
            Generating...
          </div>
        )}
      </div>

      {/* Code viewer */}
      {html && (
        <div
          className={`flex flex-col transition-all ${showCode ? "h-[15%]" : "h-8"}`}
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <div
            className="flex items-center justify-between px-3 py-1 flex-shrink-0"
            style={{ background: "var(--surface)" }}
          >
            <button
              onClick={onToggleCode}
              className="flex items-center gap-1.5 text-xs transition-colors hover:opacity-80"
              style={{ color: "var(--muted)" }}
            >
              {showCode ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
              <Code size={12} />
              HTML
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs transition-colors hover:opacity-80"
              style={{ color: "var(--muted)" }}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {showCode && (
            <div className="flex-1 overflow-auto">
              <SyntaxHighlighter
                language="html"
                style={darkMode ? atomOneDark : atomOneLight}
                customStyle={{
                  margin: 0,
                  padding: "8px 12px",
                  fontSize: "11px",
                  lineHeight: "1.5",
                  height: "100%",
                  background: "var(--code-bg)",
                }}
                wrapLongLines
              >
                {html}
              </SyntaxHighlighter>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
