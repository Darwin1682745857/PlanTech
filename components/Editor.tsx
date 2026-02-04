"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Dynamic import with error handling
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-8 border rounded-md bg-gray-50">
      <Loader2 className="h-6 w-6 animate-spin mr-2" />
      <span className="text-sm text-gray-600">Loading editor...</span>
    </div>
  ),
});

// Import Quill styles
import "react-quill-new/dist/quill.snow.css";

interface MyEditorProps {
  value?: string;
  onChange?: (event: { target: { value: string; name: string } }) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  height?: number;
  /**
   * Limit which formatting features are available and persisted.
   * Example: ["bold", "italic", "underline", "header"]
   * Default: ["bold","italic","underline"]
   */
  allowedFeatures?: string[];
  /**
   * Maximum allowed plain-text characters for the editor. If provided,
   * the editor will attempt to enforce this limit and show a counter.
   */
  maxLength?: number;
  /**
   * When true, shows a small character counter under the editor.
   */
  showCharCount?: boolean;
}

// Error Boundary Component
class EditorErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: {
    children: React.ReactNode;
    fallback?: React.ReactNode;
  }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Editor Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load the editor. Please refresh the page or try again
              later.
            </AlertDescription>
          </Alert>
        )
      );
    }

    return this.props.children;
  }
}

// Custom styles for the editor
const editorStyles = `
  .ql-editor {
    min-height: 300px;
    max-height: 420px; /* keep editor from growing too tall and push layout */
    overflow-y: auto; /* internal scroll for long content */
    font-size: 16px;
    line-height: 1.6;
    font-family: inherit;
    /* Ensure extremely long words or pasted content wrap instead of forcing horizontal scroll */
    overflow-wrap: anywhere;
    word-break: break-word;
    white-space: pre-wrap;
    hyphens: auto;
  }
  .ql-toolbar {
    border-top: 1px solid #d1d5db;
    border-left: 1px solid #d1d5db;
    border-right: 1px solid #d1d5db;
    border-bottom: none;
    border-radius: 6px 6px 0 0;
    background: #f9fafb;
  }
  .ql-container {
    border-bottom: 1px solid #d1d5db;
    border-left: 1px solid #d1d5db;
    border-right: 1px solid #d1d5db;
    border-top: none;
    border-radius: 0 0 6px 6px;
  }
  .ql-editor.ql-blank::before {
    color: #9ca3af;
    font-style: normal;
    font-size: 16px;
  }
  .ql-toolbar .ql-picker-label {
    color: #374151;
  }
  .ql-toolbar .ql-stroke {
    stroke: #6b7280;
  }
  .ql-toolbar .ql-fill {
    fill: #6b7280;
  }
  .ql-toolbar button:hover {
    background: #e5e7eb;
  }
  .ql-toolbar button.ql-active {
    background: #dbeafe;
    color: #1d4ed8;
  }
  .ql-editor:focus {
    outline: none;
  }
`;

// Debounce hook for performance
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function MyEditor({
  value = "",
  onChange,
  placeholder = "Start typing your Cambodia experience...",
  disabled = false,
  className = "",
  height = 300,
  allowedFeatures,
  maxLength,
  showCharCount = false,
}: MyEditorProps) {
  const [content, setContent] = useState(value);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [limitReached, setLimitReached] = useState(false);
  // Editor ref used to manipulate editor content when sanitizing
  const quillRef = useRef<any>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const getPlainTextFromHtml = (html: string) =>
    html
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();

  // Debounce the content to avoid excessive onChange calls
  const debouncedContent = useDebounce(content, 300);

  // Update content when value prop changes
  useEffect(() => {
    if (value !== content) {
      setContent(value);
    }
    const plain = getPlainTextFromHtml(value || "");
    setCharCount(plain.length);
    setLimitReached(maxLength ? plain.length > maxLength : false);
  }, [value, maxLength]);

  // Notify parent of changes with debouncing
  useEffect(() => {
    if (debouncedContent !== value && onChange) {
      const syntheticEvent = {
        target: {
          value: debouncedContent,
          name: "content",
        },
      };
      onChange(syntheticEvent);
    }
  }, [debouncedContent, onChange, value]);

  // Handle editor ready state
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Enhanced handleChange with error handling
  const handleChange = useCallback(
    (editorContent: string, delta: any, source: string, editor: any) => {
      try {
        // Sanitize content based on allowed features
        const sanitized = sanitizeHTML(editorContent);

        // Get plain text length
        const plain =
          editor && typeof editor.getText === "function"
            ? editor.getText().replace(/\n/g, "").trim()
            : getPlainTextFromHtml(sanitized);

        if (maxLength && plain.length > maxLength) {
          // Truncate to allowed length - try to preserve as much as possible
          const allowedText = plain.slice(0, maxLength);
          const quill = quillRef.current?.getEditor?.();
          if (quill && typeof quill.setText === "function") {
            quill.setText(allowedText);
            quill.setSelection(quill.getLength(), 0);
            setContent(quill.root ? quill.root.innerHTML : allowedText);
          } else {
            // Fallback: set content to truncated plain text
            setContent(allowedText);
          }
          setCharCount(maxLength);
          setLimitReached(true);
          return;
        }

        setCharCount(plain.length);
        setLimitReached(false);

        // If sanitized differs from editor content, update editor to cleaned HTML
        if (sanitized !== editorContent) {
          const quill = quillRef.current?.getEditor?.();
          if (
            quill &&
            typeof quill.clipboard?.dangerouslyPasteHTML === "function"
          ) {
            quill.clipboard.dangerouslyPasteHTML(sanitized);
          }
          setContent(sanitized);
        } else {
          setContent(editorContent);
        }

        // Store delta for advanced operations if needed
        if (editor && typeof editor.getContents === "function") {
          // Delta is available for advanced operations
        }
      } catch (error) {
        console.error("Error handling editor change:", error);
        setHasError(true);
      }
    },
    [maxLength],
  );

  // Handle editor errors
  const handleEditorError = useCallback((error: Error) => {
    console.error("Editor error:", error);
    setHasError(true);
    setIsLoading(false);
  }, []);

  // Derive toolbar and formats from allowedFeatures prop
  const defaultAllowed = ["bold", "italic", "underline"];
  const allowed = new Set(
    allowedFeatures && allowedFeatures.length
      ? allowedFeatures
      : defaultAllowed,
  );

  const buildToolbar = () => {
    const toolbar: any[] = [];

    // Headers
    if (allowed.has("header")) {
      toolbar.push([{ header: [1, 2, 3, false] }]);
    }

    // Inline styles
    const inline: string[] = [];
    ["bold", "italic", "underline", "strike"].forEach((f) => {
      if (allowed.has(f)) inline.push(f);
    });
    if (inline.length) toolbar.push(inline);

    // Keep toolbar minimal - lists, links, images etc. are excluded unless explicitly allowed
    if (allowed.has("list"))
      toolbar.push([{ list: "ordered" }, { list: "bullet" }]);
    if (allowed.has("align")) toolbar.push([{ align: [] }]);

    return toolbar;
  };

  const modules = {
    toolbar: {
      container: buildToolbar(),
      handlers: {},
    },
    clipboard: { matchVisual: false },
    history: { delay: 1000, maxStack: 50, userOnly: true },
  };

  // Map allowed features to Quill formats
  const allFormats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "list",
    "bullet",
    "indent",
    "link",
    "image",
    "video",
    "color",
    "background",
    "align",
    "code-block",
  ];

  const formats = allFormats.filter((f) => allowed.has(f));

  // Simple HTML sanitizer - keeps only allowed tags derived from features
  const sanitizeHTML = (html: string) => {
    if (!html) return html;

    // Allowed tag mapping based on allowed features
    const allowedTags = new Set<string>(["p", "br", "div"]);
    if (allowed.has("bold")) {
      allowedTags.add("strong");
      allowedTags.add("b");
    }
    if (allowed.has("italic")) {
      allowedTags.add("em");
      allowedTags.add("i");
    }
    if (allowed.has("underline")) {
      allowedTags.add("u");
    }
    if (allowed.has("strike")) {
      allowedTags.add("s");
      allowedTags.add("strike");
    }
    if (allowed.has("header")) {
      allowedTags.add("h1");
      allowedTags.add("h2");
      allowedTags.add("h3");
    }
    // Create DOM and strip disallowed elements/attributes
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const sanitizeNode = (node: ChildNode) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        // Recurse first to sanitize children
        Array.from(el.childNodes).forEach(sanitizeNode);

        if (!allowedTags.has(el.tagName.toLowerCase())) {
          // Replace node with its children
          const parent = el.parentNode;
          if (!parent) return;
          while (el.firstChild) parent.insertBefore(el.firstChild, el);
          parent.removeChild(el);
        } else {
          // Remove all attributes for safety
          Array.from(el.attributes).forEach((attr) =>
            el.removeAttribute(attr.name),
          );
        }
      }
      // Text nodes are fine
    };

    Array.from(doc.body.childNodes).forEach(sanitizeNode);

    // Break up very long unbroken text nodes so they don't break layout in the editor
    const breakLongWordsInTextNodes = (node: ChildNode) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = (node.textContent || "").replace(
          /([^\s]{120})/g,
          "$1\u200B",
        );
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from((node as Element).childNodes).forEach(
          breakLongWordsInTextNodes,
        );
      }
    };

    Array.from(doc.body.childNodes).forEach(breakLongWordsInTextNodes);

    return doc.body.innerHTML;
  };

  // Retry function for error recovery
  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    setIsReady(false);

    // Reset after a short delay
    setTimeout(() => {
      setIsReady(true);
      setIsLoading(false);
    }, 1000);
  };

  if (hasError) {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              Failed to load the rich text editor. Some formatting features may
              not be available.
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="ml-4"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
        {/* Fallback to textarea */}
        <textarea
          value={content}
          onChange={(e) => {
            const val = e.target.value;
            if (
              maxLength &&
              val.replace(/\s+/g, " ").trim().length > maxLength
            ) {
              const truncated = val
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, maxLength);
              setContent(truncated);
              setCharCount(maxLength);
              setLimitReached(true);
            } else {
              setContent(val);
              setCharCount(
                val
                  .replace(/<[^>]*>/g, "")
                  .replace(/\s+/g, " ")
                  .trim().length,
              );
              setLimitReached(false);
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[300px] font-mono text-sm"
          style={{ minHeight: height }}
          maxLength={maxLength}
        />
        {(showCharCount || maxLength) && (
          <div className="text-xs flex justify-end mt-1">
            <div
              className={`${limitReached ? "text-red-600" : "text-muted-foreground"}`}
            >
              {charCount}/{maxLength ?? "∞"}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <EditorErrorBoundary>
      <div className={`space-y-4 ${className}`}>
        <style dangerouslySetInnerHTML={{ __html: editorStyles }} />

        {isLoading && (
          <div className="flex items-center justify-center p-8 border rounded-md bg-gray-50">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm text-gray-600">
              Loading rich text editor...
            </span>
          </div>
        )}

        <div
          className={`border rounded-md overflow-hidden bg-white transition-opacity ${
            isLoading ? "opacity-0" : "opacity-100"
          }`}
          style={{ minHeight: height + 42 }} // Account for toolbar height
        >
          {isReady && (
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
          )}
          {(showCharCount || maxLength) && (
            <div className="text-xs flex justify-end mt-2 mr-1">
              <div
                className={`${limitReached ? "text-red-600" : "text-muted-foreground"}`}
              >
                {charCount}/{maxLength ?? "∞"}
              </div>
            </div>
          )}
        </div>

        {/* Content preview for debugging - only in development */}
        {process.env.NODE_ENV === "development" && content && (
          <details className="bg-gray-50 p-4 rounded-md">
            <summary className="font-bold text-sm cursor-pointer mb-2">
              Content Preview (Dev Mode)
            </summary>
            <div className="text-xs text-gray-600 mb-2">
              Length: {content.length} characters
            </div>
            <div
              className="text-sm prose prose-sm max-w-none border rounded p-3 bg-white overflow-auto max-h-48"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </details>
        )}
      </div>
    </EditorErrorBoundary>
  );
}
