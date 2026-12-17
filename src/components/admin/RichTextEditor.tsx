"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Underline,
} from "lucide-react";
import { MediaPickerModal } from "./MediaPickerModal";

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your article content here...",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || sourceMode) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value, sourceMode]);

  function exec(command: string, val?: string) {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function insertLink() {
    if (sourceMode) return;
    const url = window.prompt("Enter destination URL (https:// or /path/):");
    if (!url) return;
    exec("createLink", url.trim());
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-2">
        <ToolbarBtn
          title="Heading 2"
          disabled={sourceMode}
          onClick={() => exec("formatBlock", "<h2>")}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Heading 3"
          disabled={sourceMode}
          onClick={() => exec("formatBlock", "<h3>")}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarBtn>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarBtn
          title="Bold"
          disabled={sourceMode}
          onClick={() => exec("bold")}
        >
          <Bold className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Italic"
          disabled={sourceMode}
          onClick={() => exec("italic")}
        >
          <Italic className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Underline"
          disabled={sourceMode}
          onClick={() => exec("underline")}
        >
          <Underline className="h-4 w-4" />
        </ToolbarBtn>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarBtn
          title="Bulleted List"
          disabled={sourceMode}
          onClick={() => exec("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Numbered List"
          disabled={sourceMode}
          onClick={() => exec("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Callout / Quote"
          disabled={sourceMode}
          onClick={() => exec("formatBlock", "<blockquote>")}
        >
          <Quote className="h-4 w-4" />
        </ToolbarBtn>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarBtn
          title="Insert Link"
          disabled={sourceMode}
          onClick={insertLink}
        >
          <LinkIcon className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Insert Image from Media Library"
          disabled={sourceMode}
          onClick={() => setPickerOpen(true)}
        >
          <ImagePlus className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Clear Formatting"
          disabled={sourceMode}
          onClick={() => exec("removeFormat")}
        >
          <RemoveFormatting className="h-4 w-4" />
        </ToolbarBtn>

        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setSourceMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
              sourceMode
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            {sourceMode ? "Visual Editor" : "HTML Source"}
          </button>
        </div>
      </div>

      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={15}
          className="w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(e) => onChange((e.currentTarget as HTMLDivElement).innerHTML)}
          className="min-h-[320px] max-h-[580px] overflow-y-auto px-4 py-3 text-sm leading-relaxed text-slate-800 outline-none [&_a]:text-indigo-600 [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-400 [&_blockquote]:bg-indigo-50/50 [&_blockquote]:px-3 [&_blockquote]:py-2 [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold [&_img]:my-3 [&_img]:max-h-72 [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
        />
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          const safeAlt = (item.alt_text || item.filename).replace(/"/g, "&quot;");
          exec(
            "insertHTML",
            `<p><img src="${item.file_url}" alt="${safeAlt}" /></p>`,
          );
        }}
      />
    </div>
  );
}

function ToolbarBtn({
  title,
  disabled,
  onClick,
  children,
}: {
  title: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className="rounded-lg p-1.5 text-slate-700 transition hover:bg-slate-200/80 disabled:opacity-40"
    >
      {children}
    </button>
  );
}
