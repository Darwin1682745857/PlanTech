"use client";

import { useState } from "react";
import MyEditor from "@/components/Editor";

export default function EditorTestPage() {
  const [editorContent, setEditorContent] = useState("");
  const [savedContent, setSavedContent] = useState("");

  const handleEditorChange = (content, delta) => {
    setEditorContent(content);
  };

  const handleSave = () => {
    setSavedContent(editorContent);
    alert("Content saved!");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Rich Text Editor Test
        </h1>

        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Editor</h2>
          <MyEditor
            initialContent="<p>Welcome to Cambodia! Start writing your amazing travel experience...</p>"
            onChange={handleEditorChange}
            placeholder="Describe your Cambodia adventure..."
          />
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Content
          </button>
          <button
            onClick={() => setEditorContent("")}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Clear
          </button>
        </div>

        {savedContent && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4">Saved Content</h2>
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: savedContent }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
