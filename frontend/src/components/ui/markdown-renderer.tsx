import React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface MarkdownRendererProps {
  content: string | string[];
  className?: string;
  enableDropCap?: boolean;
}

function isSafeUrl(url: string): boolean {
  const sanitized = url.trim().toLowerCase();
  if (
    sanitized.startsWith("javascript:") ||
    sanitized.startsWith("data:") ||
    sanitized.startsWith("vbscript:")
  ) {
    return false;
  }
  return true;
}

function renderInline(text: string): React.ReactNode {
  // Regex to match inline links [text](url), bold **bold**, italic *italic*, code `code`, and images ![alt](url)
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyIndex = 0;

  const inlineRegex =
    /(!?\[([^\]]*)\]\(([^)]+)\))|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)/;

  while (remaining) {
    const match = remaining.match(inlineRegex);
    if (!match || match.index === undefined) {
      parts.push(remaining);
      break;
    }

    if (match.index > 0) {
      parts.push(remaining.slice(0, match.index));
    }

    const fullMatch = match[0];

    if (fullMatch.startsWith("![") && match[2] !== undefined && match[3] !== undefined) {
      // Image with safe URL check
      const imgSrc = match[3];
      if (isSafeUrl(imgSrc)) {
        parts.push(
          <span key={`img-${keyIndex++}`} className="block my-6 overflow-hidden border border-[#D1CDC3]">
            <Image
              src={imgSrc}
              alt={match[2]}
              width={800}
              height={450}
              className="w-full h-auto object-cover"
            />
          </span>
        );
      } else {
        parts.push(match[2]);
      }
    } else if (fullMatch.startsWith("[") && match[2] !== undefined && match[3] !== undefined) {
      // Link with safe URL check
      const rawHref = match[3];
      if (!isSafeUrl(rawHref)) {
        // Disallowed scheme (e.g. javascript:), render text without clickable exploit
        parts.push(match[2]);
      } else {
        const href = rawHref;
        const isInternal = href.startsWith("/") || href.startsWith("#");
        if (isInternal) {
          parts.push(
            <Link
              key={`lnk-${keyIndex++}`}
              href={href}
              className="text-[#141414] underline underline-offset-4 decoration-[#8C877D] hover:decoration-[#141414] transition-colors"
            >
              {match[2]}
            </Link>
          );
        } else {
          parts.push(
            <a
              key={`lnk-${keyIndex++}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141414] underline underline-offset-4 decoration-[#8C877D] hover:decoration-[#141414] transition-colors"
            >
              {match[2]}
            </a>
          );
        }
      }
    } else if (fullMatch.startsWith("**") && match[5] !== undefined) {
      // Bold
      parts.push(
        <strong key={`b-${keyIndex++}`} className="font-semibold text-[#141414]">
          {match[5]}
        </strong>
      );
    } else if (fullMatch.startsWith("*") && match[7] !== undefined) {
      // Italic
      parts.push(
        <em key={`i-${keyIndex++}`} className="italic">
          {match[7]}
        </em>
      );
    } else if (fullMatch.startsWith("`") && match[9] !== undefined) {
      // Inline code
      parts.push(
        <code
          key={`c-${keyIndex++}`}
          className="font-mono text-xs px-1.5 py-0.5 bg-[#EAE7E0] border border-[#D1CDC3] text-[#141414]"
        >
          {match[9]}
        </code>
      );
    }

    remaining = remaining.slice(match.index + fullMatch.length);
  }

  return parts;
}

export function MarkdownRenderer({
  content,
  className,
  enableDropCap = true,
}: MarkdownRendererProps) {
  // Normalize content to array of text blocks
  const blocks: string[] = Array.isArray(content)
    ? content
    : content.split(/\n\n+/).filter((b) => b.trim().length > 0);

  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeBlockLang = "";

  const renderedElements: React.ReactNode[] = [];
  let renderedParagraphCount = 0;

  for (let i = 0; i < blocks.length; i++) {
    const rawBlock = blocks[i].trim();

    // Code block opening or closing
    if (rawBlock.startsWith("```")) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeBlockLang = rawBlock.slice(3).trim();
        codeBlockContent = [];
        continue;
      } else {
        inCodeBlock = false;
        renderedElements.push(
          <div
            key={`codeblock-${i}`}
            className="my-6 border border-[#D1CDC3] bg-[#141414] text-[#F3F1EC] p-4 sm:p-6 overflow-x-auto"
          >
            {codeBlockLang && (
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#78746B] block mb-2">
                {codeBlockLang}
              </span>
            )}
            <pre className="font-mono text-xs sm:text-sm leading-relaxed">
              <code>{codeBlockContent.join("\n")}</code>
            </pre>
          </div>
        );
        continue;
      }
    }

    if (inCodeBlock) {
      codeBlockContent.push(rawBlock);
      continue;
    }

    // Heading 1
    if (rawBlock.startsWith("# ")) {
      renderedElements.push(
        <h2
          key={`h1-${i}`}
          className="font-serif text-2xl sm:text-4xl font-normal text-[#141414] uppercase tracking-tight mt-10 mb-4 pt-4 border-t border-[#D1CDC3]"
        >
          {renderInline(rawBlock.slice(2))}
        </h2>
      );
      continue;
    }

    // Heading 2
    if (rawBlock.startsWith("## ")) {
      renderedElements.push(
        <h3
          key={`h2-${i}`}
          className="font-serif text-xl sm:text-3xl font-normal text-[#141414] uppercase tracking-tight mt-8 mb-3"
        >
          {renderInline(rawBlock.slice(3))}
        </h3>
      );
      continue;
    }

    // Heading 3
    if (rawBlock.startsWith("### ")) {
      renderedElements.push(
        <h4
          key={`h3-${i}`}
          className="font-serif text-lg sm:text-2xl font-normal text-[#141414] uppercase tracking-tight mt-6 mb-2"
        >
          {renderInline(rawBlock.slice(4))}
        </h4>
      );
      continue;
    }

    // Blockquote
    if (rawBlock.startsWith(">")) {
      const quoteText = rawBlock
        .split("\n")
        .map((line) => line.replace(/^>\s?/, ""))
        .join(" ");
      renderedElements.push(
        <blockquote
          key={`quote-${i}`}
          className="my-8 p-6 sm:p-8 border-l-2 border-[#141414] bg-[#EAE7E0] italic font-serif text-lg sm:text-xl text-[#141414] leading-relaxed"
        >
          {renderInline(quoteText)}
        </blockquote>
      );
      continue;
    }

    // Unordered List
    if (rawBlock.startsWith("- ") || rawBlock.startsWith("* ")) {
      const items = rawBlock.split("\n").map((l) => l.replace(/^[-*]\s+/, ""));
      renderedElements.push(
        <ul key={`ul-${i}`} className="my-6 space-y-2 pl-6 list-disc list-outside text-[#262522]">
          {items.map((item, idx) => (
            <li key={`li-${idx}`} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List
    if (/^\d+\.\s/.test(rawBlock)) {
      const items = rawBlock.split("\n").map((l) => l.replace(/^\d+\.\s+/, ""));
      renderedElements.push(
        <ol key={`ol-${i}`} className="my-6 space-y-2 pl-6 list-decimal list-outside text-[#262522]">
          {items.map((item, idx) => (
            <li key={`oli-${idx}`} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard Paragraph
    const isFirstParagraph = renderedParagraphCount === 0 && enableDropCap;
    renderedParagraphCount++;

    renderedElements.push(
      <p
        key={`p-${i}`}
        className={cn(
          "leading-relaxed text-[#262522] text-base sm:text-lg font-sans",
          isFirstParagraph
            ? "first-letter:font-serif first-letter:text-5xl first-letter:float-left first-letter:mr-3 first-letter:font-bold first-letter:text-[#141414]"
            : ""
        )}
      >
        {renderInline(rawBlock)}
      </p>
    );
  }

  return <div className={cn("space-y-6", className)}>{renderedElements}</div>;
}
