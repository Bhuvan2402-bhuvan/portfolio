"use client";

import React from "react";
import { Terminal, Copy, Check } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Simple and highly effective inline tokenizer for bold, code, and links
  const tokenizeInline = (text: string) => {
    let parts: React.ReactNode[] = [text];

    // Bold (**text**)
    parts = parts.flatMap((part) => {
      if (typeof part !== "string") return part;
      const regex = /\*\*(.*?)\*\*/g;
      const matches = [...part.matchAll(regex)];
      if (matches.length === 0) return part;

      const elements: React.ReactNode[] = [];
      let lastIndex = 0;
      matches.forEach((match) => {
        const index = match.index!;
        if (index > lastIndex) {
          elements.push(part.substring(lastIndex, index));
        }
        elements.push(
          <strong key={index} className="font-bold text-slate-100">
            {match[1]}
          </strong>
        );
        lastIndex = index + match[0].length;
      });
      if (lastIndex < part.length) {
        elements.push(part.substring(lastIndex));
      }
      return elements;
    });

    // Inline Code (`code`)
    parts = parts.flatMap((part, i) => {
      if (typeof part !== "string") return part;
      const regex = /`(.*?)`/g;
      const matches = [...part.matchAll(regex)];
      if (matches.length === 0) return part;

      const elements: React.ReactNode[] = [];
      let lastIndex = 0;
      matches.forEach((match, mi) => {
        const index = match.index!;
        if (index > lastIndex) {
          elements.push(part.substring(lastIndex, index));
        }
        elements.push(
          <code key={`${i}-${mi}-${index}`} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 text-xs font-mono">
            {match[1]}
          </code>
        );
        lastIndex = index + match[0].length;
      });
      if (lastIndex < part.length) {
        elements.push(part.substring(lastIndex));
      }
      return elements;
    });

    return parts;
  };

  // Parse lines into logical blocks
  const parseBlocks = () => {
    const lines = content.split("\n");
    const blocks: React.ReactNode[] = [];
    
    let inCodeBlock = false;
    let codeLanguage = "";
    let codeContent: string[] = [];
    let codeBlockIndex = 0;

    let inTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];

    let inList = false;
    let listItems: string[] = [];

    const flushList = (key: number) => {
      if (listItems.length > 0) {
        blocks.push(
          <ul key={`list-${key}`} className="list-disc pl-6 my-4 space-y-2 text-slate-300 text-sm leading-relaxed font-normal">
            {listItems.map((item, idx) => (
              <li key={idx} className="marker:text-cyan-400">
                {tokenizeInline(item)}
              </li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    const flushTable = (key: number) => {
      if (tableHeaders.length > 0 || tableRows.length > 0) {
        blocks.push(
          <div key={`table-wrapper-${key}`} className="overflow-x-auto my-6 rounded-lg border border-slate-900 shadow">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-850">
                  {tableHeaders.map((header, idx) => (
                    <th key={idx} className="px-4 py-3 font-semibold text-slate-200">
                      {header.trim()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 bg-slate-950/20">
                {tableRows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-slate-900/10">
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className="px-4 py-3 text-slate-350">
                        {tokenizeInline(cell.trim())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableHeaders = [];
        tableRows = [];
        inTable = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // 1. Fenced Code Blocks
      if (line.startsWith("```")) {
        if (inCodeBlock) {
          // End of code block
          const blockText = codeContent.join("\n");
          const blockLang = codeLanguage;
          const currentCodeId = `code-block-${codeBlockIndex++}`;
          
          blocks.push(
            <div key={currentCodeId} className="my-6 rounded-xl border border-slate-900 bg-slate-950 overflow-hidden shadow-lg">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-950">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  {blockLang || "code"}
                </span>
                <button
                  onClick={() => handleCopy(blockText, currentCodeId)}
                  className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  {copiedId === currentCodeId ? (
                    <Check className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-xs font-mono text-cyan-300 bg-slate-950/50 leading-relaxed">
                <code>{blockText}</code>
              </pre>
            </div>
          );
          
          codeContent = [];
          inCodeBlock = false;
        } else {
          // Flush previous blocks if necessary
          flushList(i);
          flushTable(i);
          
          // Start of code block
          inCodeBlock = true;
          codeLanguage = line.substring(3).trim();
        }
        continue;
      }

      if (inCodeBlock) {
        codeContent.push(line);
        continue;
      }

      // 2. Headings
      if (line.startsWith("# ")) {
        flushList(i);
        flushTable(i);
        blocks.push(
          <h1 key={i} className="font-heading text-2xl sm:text-3xl font-extrabold text-white mt-8 mb-4">
            {tokenizeInline(line.substring(2))}
          </h1>
        );
        continue;
      }

      if (line.startsWith("## ")) {
        flushList(i);
        flushTable(i);
        blocks.push(
          <h2 key={i} className="font-heading text-xl sm:text-2xl font-bold text-white mt-8 mb-4 pb-1.5 border-b border-slate-900/60">
            {tokenizeInline(line.substring(3))}
          </h2>
        );
        continue;
      }

      if (line.startsWith("### ")) {
        flushList(i);
        flushTable(i);
        blocks.push(
          <h3 key={i} className="font-heading text-lg font-bold text-white mt-6 mb-3">
            {tokenizeInline(line.substring(4))}
          </h3>
        );
        continue;
      }

      // 3. Tables
      if (line.startsWith("|")) {
        flushList(i);
        inTable = true;
        const cells = line.split("|").slice(1, -1);
        
        // Check if it's separator row (like | --- | --- |)
        const isSeparator = cells.every((cell) => cell.trim().startsWith("-"));
        
        if (isSeparator) {
          continue; // skip the separator row
        }

        if (tableHeaders.length === 0) {
          tableHeaders = cells;
        } else {
          tableRows.push(cells);
        }
        continue;
      } else if (inTable) {
        flushTable(i);
      }

      // 4. Bullet lists
      if (line.startsWith("- ") || line.startsWith("* ")) {
        flushTable(i);
        inList = true;
        listItems.push(line.substring(2));
        continue;
      } else if (inList && line.trim() !== "") {
        // If line does not start with bullet, check if we should continue list
        if (line.startsWith("  ")) {
          // Indented list element
          listItems[listItems.length - 1] += "\n" + line.trim();
          continue;
        } else {
          flushList(i);
        }
      } else if (inList && line.trim() === "") {
        flushList(i);
      }

      // 5. Standard Paragraphs
      if (line.trim() !== "") {
        blocks.push(
          <p key={i} className="my-4 text-slate-350 text-sm sm:text-base leading-relaxed font-normal">
            {tokenizeInline(line)}
          </p>
        );
      }
    }

    // Flush any remaining elements at the end
    flushList(lines.length);
    flushTable(lines.length);

    return blocks;
  };

  return <div className="markdown-body text-slate-300 font-sans">{parseBlocks()}</div>;
}
