"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Code2 } from "lucide-react";

interface MarkdownArticleBodyProps {
  content: string;
}

export function MarkdownArticleBody({ content }: MarkdownArticleBodyProps) {
  return (
    <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-5">
      {parseMarkdownSections(content)}
    </div>
  );
}

function parseMarkdownSections(markdown: string): React.ReactNode[] {
  // Split on triple backticks for code blocks vs text blocks
  const parts = markdown.split(/(```[\s\S]*?```)/g);

  return parts.map((part, index) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      return <CodeSnippetBlock key={index} rawCodeBlock={part} />;
    }

    // Split text into lines/paragraphs
    const lines = part.split("\n");
    const elements: React.ReactNode[] = [];
    let currentParagraph: string[] = [];
    let currentBlockquote: string[] = [];
    let currentList: string[] = [];
    let isNumberedList = false;

    const flushParagraph = () => {
      if (currentParagraph.length > 0) {
        const text = currentParagraph.join(" ").trim();
        if (text) {
          elements.push(
            <p key={`p-${elements.length}`} className="text-slate-300 leading-relaxed font-normal">
              {renderInlineSpans(text)}
            </p>
          );
        }
        currentParagraph = [];
      }
    };

    const flushBlockquote = () => {
      if (currentBlockquote.length > 0) {
        const text = currentBlockquote.join(" ").trim();
        if (text) {
          elements.push(
            <blockquote
              key={`bq-${elements.length}`}
              className="p-4 my-3 rounded-2xl bg-indigo-950/20 border-l-4 border-indigo-500 text-slate-200 italic space-y-1"
            >
              {renderInlineSpans(text)}
            </blockquote>
          );
        }
        currentBlockquote = [];
      }
    };

    const flushList = () => {
      if (currentList.length > 0) {
        const items = currentList.map((li, i) => (
          <li key={i} className="leading-relaxed">
            {renderInlineSpans(li)}
          </li>
        ));

        if (isNumberedList) {
          elements.push(
            <ol key={`ol-${elements.length}`} className="list-decimal list-inside space-y-1.5 pl-2 text-slate-300">
              {items}
            </ol>
          );
        } else {
          elements.push(
            <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
              {items}
            </ul>
          );
        }
        currentList = [];
        isNumberedList = false;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();

      if (!line) {
        flushParagraph();
        flushBlockquote();
        flushList();
        continue;
      }

      // Horizontal Rule
      if (line === "---" || line === "***" || line === "___") {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(<hr key={`hr-${elements.length}`} className="border-slate-800 my-6" />);
        continue;
      }

      // Headings
      if (line.startsWith("### ")) {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(
          <h3
            key={`h3-${elements.length}`}
            className="text-lg sm:text-xl font-bold text-white pt-4 pb-1 tracking-tight"
          >
            {renderInlineSpans(line.replace(/^###\s+/, ""))}
          </h3>
        );
        continue;
      }

      if (line.startsWith("## ")) {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(
          <h2
            key={`h2-${elements.length}`}
            className="text-xl sm:text-2xl font-black text-white pt-6 pb-2 border-b border-slate-800/80 tracking-tight"
          >
            {renderInlineSpans(line.replace(/^##\s+/, ""))}
          </h2>
        );
        continue;
      }

      if (line.startsWith("# ")) {
        flushParagraph();
        flushBlockquote();
        flushList();
        elements.push(
          <h1
            key={`h1-${elements.length}`}
            className="text-2xl sm:text-3xl font-black text-white pt-6 pb-2 tracking-tight"
          >
            {renderInlineSpans(line.replace(/^#\s+/, ""))}
          </h1>
        );
        continue;
      }

      // Blockquotes
      if (line.startsWith("> ")) {
        flushParagraph();
        flushList();
        currentBlockquote.push(line.replace(/^>\s*/, ""));
        continue;
      }

      // Bullet lists
      if (line.startsWith("- ") || line.startsWith("* ")) {
        flushParagraph();
        flushBlockquote();
        if (isNumberedList) flushList();
        isNumberedList = false;
        currentList.push(line.replace(/^[-*]\s+/, ""));
        continue;
      }

      // Numbered lists (e.g. "1. ")
      if (/^\d+\.\s+/.test(line)) {
        flushParagraph();
        flushBlockquote();
        if (!isNumberedList) flushList();
        isNumberedList = true;
        currentList.push(line.replace(/^\d+\.\s+/, ""));
        continue;
      }

      // Normal prose line
      flushBlockquote();
      flushList();
      currentParagraph.push(line);
    }

    flushParagraph();
    flushBlockquote();
    flushList();

    return <React.Fragment key={index}>{elements}</React.Fragment>;
  });
}

function CodeSnippetBlock({ rawCodeBlock }: { rawCodeBlock: string }) {
  const [copied, setCopied] = useState(false);

  const match = rawCodeBlock.match(/^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/);
  const language = match ? match[1] || "text" : "text";
  const code = match ? match[2] : rawCodeBlock.replace(/```/g, "");

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden my-5 shadow-2xl font-mono text-xs">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-slate-400">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span className="uppercase text-[11px] font-bold tracking-wider text-slate-300">
            {language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all text-[11px] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      <pre className="p-4 sm:p-5 text-slate-200 overflow-x-auto leading-relaxed text-xs sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineSpans(text: string): React.ReactNode[] {
  // Regex parsing: markdown links [text](url), bold **text**, inline code `code`
  const regex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(regex);

  return parts.map((part, i) => {
    if (!part) return null;

    // Link: [text](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const anchor = linkMatch[1];
      const url = linkMatch[2];
      const isInternal = url.startsWith("/");

      if (isInternal) {
        return (
          <Link
            key={i}
            href={url}
            className="text-indigo-400 hover:text-cyan-300 underline font-semibold underline-offset-2 transition-colors"
          >
            {anchor}
          </Link>
        );
      }

      return (
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 hover:text-cyan-300 underline font-semibold underline-offset-2 transition-colors"
        >
          {anchor}
        </a>
      );
    }

    // Bold: **text**
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="text-white font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Inline Code: `code`
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-indigo-300 font-mono text-[12px] sm:text-[13px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}
