import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
} from "lucide-react";
import type { PORRichTextDocument } from "../../types/por.types";

interface RichTextEditorProps {
  content?: PORRichTextDocument;
  onChange: (content: PORRichTextDocument) => void;
  readOnly?: boolean;
  placeholder?: string;
}

const defaultContent: PORRichTextDocument = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

function RichTextEditor({
  content,
  onChange,
  readOnly = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
        defaultAlignment: "left",
      }),
    ],
    content: content ?? defaultContent,
    editable: !readOnly,
    immediatelyRender: false,

    onUpdate: ({ editor }) => {
      onChange(editor.getJSON() as PORRichTextDocument);
    },
  });

  useEffect(() => {
    if (!editor || !content) return;

    const currentContent = editor.getJSON();

    if (JSON.stringify(currentContent) !== JSON.stringify(content)) {
      editor.commands.setContent(content, {
        emitUpdate: false,
      });
    }
  }, [editor, content]);

  if (!editor) {
    return (
      <div className="rounded-lg border border-slate-300 p-4 text-sm text-slate-500">
        Editor loading...
      </div>
    );
  }

  const toolbarButtonClass = (active: boolean, disabled = false) =>
    `rounded-md border px-3 py-2 text-sm font-medium transition ${
      active
        ? "border-green-700 bg-green-100 text-green-900"
        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
    } ${disabled ? "cursor-not-allowed opacity-40" : ""}`;

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-3">
          {/* Bold */}
          <button
            type="button"
            title="Bold"
            disabled={!editor.can().chain().focus().toggleBold().run()}
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={toolbarButtonClass(
              editor.isActive("bold"),
              !editor.can().chain().focus().toggleBold().run(),
            )}
          >
            <strong>B</strong>
          </button>

          {/* Italic */}
          <button
            type="button"
            title="Italic"
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={toolbarButtonClass(
              editor.isActive("italic"),
              !editor.can().chain().focus().toggleItalic().run(),
            )}
          >
            <em>I</em>
          </button>

          {/* Strike */}
          <button
            type="button"
            title="Strikethrough"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={toolbarButtonClass(editor.isActive("strike"))}
          >
            <s>S</s>
          </button>

          <div className="mx-1 h-6 border-l border-slate-300" />

          {/* Paragraph */}
          <button
            type="button"
            onClick={() => editor.chain().focus().setParagraph().run()}
            className={toolbarButtonClass(editor.isActive("paragraph"))}
          >
            Paragraph
          </button>

          {/* Heading 2 */}
          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            className={toolbarButtonClass(
              editor.isActive("heading", { level: 2 }),
            )}
          >
            H2
          </button>

          {/* Heading 3 */}
          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
            className={toolbarButtonClass(
              editor.isActive("heading", { level: 3 }),
            )}
          >
            H3
          </button>

          {/* Text alignment */}
          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            className={
              editor.isActive({ textAlign: "left" })
                ? "active-class"
                : "toolbar-button"
            }
            title="Align Left"
            disabled={!editor.can().setTextAlign("left")}
          >
            <AlignLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            className={
              editor.isActive({ textAlign: "center" })
                ? "active-class"
                : "toolbar-button"
            }
            title="Align Center"
            disabled={!editor.can().setTextAlign("center")}
          >
            <AlignCenter size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            className={
              editor.isActive({ textAlign: "right" })
                ? "active-class"
                : "toolbar-button"
            }
            title="Align Right"
            disabled={!editor.can().setTextAlign("right")}
          >
            <AlignRight size={16} />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().setTextAlign("justify").run()}
            className={
              editor.isActive({ textAlign: "justify" })
                ? "active-class"
                : "toolbar-button"
            }
            title="Justify"
            disabled={!editor.can().setTextAlign("justify")}
          >
            <AlignJustify size={16} />
          </button>

          <div className="mx-1 h-6 border-l border-slate-300" />

          {/* Bullet list */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={toolbarButtonClass(editor.isActive("bulletList"))}
          >
            • List
          </button>

          {/* Numbered list */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={toolbarButtonClass(editor.isActive("orderedList"))}
          >
            1. List
          </button>

          <div className="mx-1 h-6 border-l border-slate-300" />

          {/* Undo */}
          <button
            type="button"
            title="Undo"
            disabled={!editor.can().chain().focus().undo().run()}
            onClick={() => editor.chain().focus().undo().run()}
            className={toolbarButtonClass(
              false,
              !editor.can().chain().focus().undo().run(),
            )}
          >
            ↶ Undo
          </button>

          {/* Redo */}
          <button
            type="button"
            title="Redo"
            disabled={!editor.can().chain().focus().redo().run()}
            onClick={() => editor.chain().focus().redo().run()}
            className={toolbarButtonClass(
              false,
              !editor.can().chain().focus().redo().run(),
            )}
          >
            ↷ Redo
          </button>
        </div>
      )}

      <EditorContent editor={editor} className="por-rich-text-editor" />

      <style>{`
        .por-rich-text-editor .tiptap {
          min-height: 350px;
          padding: 20px;
          outline: none;
          font-size: 15px;
          line-height: 2;
          color: #1e293b;
          font-family: inherit;
        }

        .por-rich-text-editor .tiptap p {
          margin-bottom: 12px;
        }

        .por-rich-text-editor .tiptap h2 {
          font-size: 20px;
          font-weight: 700;
          margin-top: 20px;
          margin-bottom: 12px;
        }

        .por-rich-text-editor .tiptap h3 {
          font-size: 17px;
          font-weight: 700;
          margin-top: 16px;
          margin-bottom: 10px;
        }

        .por-rich-text-editor .tiptap ul {
          list-style-type: disc;
          padding-left: 28px;
        }

        .por-rich-text-editor .tiptap ol {
          list-style-type: decimal;
          padding-left: 28px;
        }

        .por-rich-text-editor .tiptap li {
          margin-bottom: 6px;
        }

        .por-rich-text-editor .tiptap:focus {
          outline: none;
        }
      `}</style>
    </div>
  );
}

export default RichTextEditor;
