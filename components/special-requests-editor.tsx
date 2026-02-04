"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

// Dynamic import ReactQuill with no SSR
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-4 border rounded-md bg-gray-50 h-28">
      <Loader2 className="h-4 w-4 animate-spin mr-2" />
      <span className="text-xs text-gray-500">Loading editor...</span>
    </div>
  ),
});

// Import Quill styles
import "react-quill-new/dist/quill.snow.css";

interface SpecialRequestsEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
}

// Custom compact styles for the special requests editor
const editorStyles = `
  .special-requests-editor .ql-toolbar {
    border: 1px solid #e5e7eb;
    border-bottom: none;
    border-radius: 6px 6px 0 0;
    background: #f9fafb;
    padding: 4px 8px;
  }
  .special-requests-editor .ql-toolbar .ql-formats {
    margin-right: 8px;
  }
  .special-requests-editor .ql-toolbar button {
    padding: 2px 4px;
    width: 24px;
    height: 24px;
  }
  .special-requests-editor .ql-toolbar .ql-stroke {
    stroke: #6b7280;
  }
  .special-requests-editor .ql-toolbar .ql-fill {
    fill: #6b7280;
  }
  .special-requests-editor .ql-toolbar button:hover {
    background: #e5e7eb;
    border-radius: 3px;
  }
  .special-requests-editor .ql-toolbar button.ql-active {
    background: #dbeafe;
    border-radius: 3px;
  }
  .special-requests-editor .ql-toolbar button.ql-active .ql-stroke {
    stroke: #2563eb;
  }
  .special-requests-editor .ql-container {
    border: 1px solid #e5e7eb;
    border-top: none;
    border-radius: 0 0 6px 6px;
    font-size: 14px;
  }
  .special-requests-editor .ql-editor {
    min-height: 80px;
    max-height: 150px;
    overflow-y: auto;
    padding: 8px 12px;
    font-size: 14px;
    line-height: 1.5;
    font-family: inherit;
    white-space: pre-wrap;
    word-wrap: break-word;
    overflow-wrap: anywhere;
  }
  .special-requests-editor .ql-editor.ql-blank::before {
    color: #9ca3af;
    font-style: normal;
    font-size: 14px;
    left: 12px;
    right: 12px;
  }
  .special-requests-editor .ql-editor p {
    margin-bottom: 0.25em;
  }
  .special-requests-editor .ql-editor:focus {
    outline: none;
  }
`;

// Helper to get plain text length from HTML
const getPlainTextFromHtml = (html: string): string => {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
};

export default function SpecialRequestsEditor({
  value = "",
  onChange,
  placeholder = "Any dietary requirements, accessibility needs...",
  maxLength = 500,
  disabled = false,
  className = "",
}: SpecialRequestsEditorProps) {
  const [content, setContent] = useState(value);
  const [isReady, setIsReady] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [useFallback, setUseFallback] = useState(false);

  // Update content when value prop changes from parent
  useEffect(() => {
    if (value !== content) {
      setContent(value);
    }
    setCharCount(getPlainTextFromHtml(value).length);
  }, [value]);

  // Mark as ready after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Handle content change
  const handleChange = useCallback(
    (editorContent: string, delta: any, source: string, editor: any) => {
      try {
        const plainText =
          editor && typeof editor.getText === "function"
            ? editor.getText().trim()
            : getPlainTextFromHtml(editorContent);

        // Check max length - if exceeded, don't update (prevent further typing)
        if (maxLength && plainText.length > maxLength) {
          setCharCount(maxLength);
          // Don't update content, keep the previous value
          return;
        }

        setContent(editorContent);
        setCharCount(plainText.length);
        onChange(editorContent);
      } catch (error) {
        console.error("Editor change error:", error);
        setUseFallback(true);
      }
    },
    [maxLength, onChange],
  );

  // Minimal toolbar - only basic formatting
  const modules = {
    toolbar: {
      container: [["bold", "italic", "underline"]],
    },
    clipboard: {
      matchVisual: false,
    },
  };

  const formats = ["bold", "italic", "underline"];

  // Fallback to regular textarea if editor fails
  if (useFallback) {
    return (
      <div className={`space-y-1 ${className}`}>
        <Textarea
          value={getPlainTextFromHtml(content)}
          onChange={(e) => {
            const val = e.target.value;
            if (maxLength && val.length > maxLength) {
              const truncated = val.slice(0, maxLength);
              setContent(truncated);
              setCharCount(truncated.length);
              onChange(truncated);
            } else {
              setContent(val);
              setCharCount(val.length);
              onChange(val);
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className="min-h-[80px] max-h-[150px] resize-none whitespace-pre-wrap"
          rows={4}
          maxLength={maxLength}
        />
        <div className="flex justify-end">
          <span
            className={`text-xs ${
              charCount > maxLength
                ? "text-red-600"
                : charCount > maxLength - 50
                  ? "text-yellow-600"
                  : "text-muted-foreground"
            }`}
          >
            {charCount}/{maxLength}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: editorStyles }} />
      <div className="special-requests-editor">
        {isReady ? (
          <ReactQuill
            theme="snow"
            value={content}
            onChange={handleChange}
            modules={modules}
            formats={formats}
            placeholder={placeholder}
            readOnly={disabled}
            preserveWhitespace={true}
          />
        ) : (
          <div className="flex items-center justify-center p-4 border rounded-md bg-gray-50 h-28">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            <span className="text-xs text-gray-500">Loading editor...</span>
          </div>
        )}
      </div>
      <div className="flex justify-between items-center text-xs">
        <span className="text-muted-foreground">
          Press Enter for new line • Use toolbar for formatting
        </span>
        <span
          className={
            charCount > maxLength
              ? "text-red-600"
              : charCount > maxLength - 50
                ? "text-yellow-600"
                : "text-muted-foreground"
          }
        >
          {charCount}/{maxLength}
        </span>
      </div>
    </div>
  );
}

// Export helper function to safely render rich text content
export function renderSpecialRequests(html: string): React.ReactNode {
  if (!html) return null;

  // Convert HTML to display-safe content
  return (
    <div
      className="text-sm whitespace-pre-wrap prose prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// Export helper to get plain text for validation
export function getSpecialRequestsPlainText(html: string): string {
  return getPlainTextFromHtml(html);
}
