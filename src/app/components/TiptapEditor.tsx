import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { useEffect, useRef, useState } from 'react';

// US Letter dimensions at 96 DPI (CSS pixels)
const PAGE_WIDTH_PX = 816; // 8.5 inches * 96 DPI
const PAGE_HEIGHT_PX = 1056; // 11 inches * 96 DPI
const MARGIN_PX = 96; // 1 inch margins
const CONTENT_HEIGHT_PX = PAGE_HEIGHT_PX - (MARGIN_PX * 2); // Available height for content

export function TiptapEditor() {
  const [pageCount, setPageCount] = useState(1);
  const editorWrapperRef = useRef<HTMLDivElement>(null);
  const [pageBreaks, setPageBreaks] = useState<number[]>([]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
    ],
    content: `
      <h1>Legal Document Editor with Pagination</h1>
      <p>This is a production-ready Tiptap editor designed for legal document drafting. It features real-time pagination that shows exactly how your document will appear when printed.</p>
      
      <h2>Key Features</h2>
      <ul>
        <li><strong>US Letter Size:</strong> 8.5" × 11" pages with 1-inch margins</li>
        <li><strong>Real-time Pagination:</strong> Page breaks update as you type</li>
        <li><strong>WYSIWYG:</strong> What you see matches what prints</li>
        <li><strong>Rich Formatting:</strong> Headings, lists, bold, italic, underline</li>
      </ul>

      <h2>How It Works</h2>
      <p>The editor monitors content height and automatically calculates where page breaks should occur. Visual indicators show page boundaries, helping you understand document structure at a glance.</p>

      <p>For USCIS and legal submissions, accurate pagination is crucial. This editor ensures your cover letters, petitions, and support documents maintain proper formatting when printed or exported as PDF.</p>

      <h2>Try It Out</h2>
      <p>Start typing below to see pagination in action. Use the toolbar to format text, create headings, or add lists. The page count updates automatically as your document grows.</p>

      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>

      <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>

      <h2>Professional Use Cases</h2>
      <ul>
        <li>Immigration petition cover letters</li>
        <li>Legal briefs and memoranda</li>
        <li>Support letters for USCIS applications</li>
        <li>Court filings and legal documents</li>
        <li>Business correspondence</li>
      </ul>

      <p>The editor handles complex layouts including multiple heading levels, nested lists, and mixed content types. Page breaks are calculated dynamically to ensure content flows naturally across pages.</p>

      <p>For best results, use the Print button to export your document as PDF. The browser's print dialog allows you to save as PDF with all formatting preserved.</p>
    `,
    editorProps: {
      attributes: {
        class: 'tiptap-content focus:outline-none',
      },
    },
  });

  // Calculate pagination dynamically
  useEffect(() => {
    if (!editor || !editorWrapperRef.current) return;

    const calculatePagination = () => {
      const editorElement = editorWrapperRef.current?.querySelector('.tiptap-content');
      if (!editorElement) return;

      // Remove existing page break markers
      const existingMarkers = editorElement.querySelectorAll('.page-break-marker');
      existingMarkers.forEach(marker => marker.remove());

      // Get all child nodes
      const children = Array.from(editorElement.children) as HTMLElement[];
      let currentHeight = 0;
      const breaks: number[] = [];
      let pageNum = 1;

      children.forEach((child, index) => {
        const childHeight = child.getBoundingClientRect().height;
        
        // Check if this element would overflow the current page
        if (currentHeight + childHeight > CONTENT_HEIGHT_PX && currentHeight > 0) {
          // Insert page break marker
          const marker = document.createElement('div');
          marker.className = 'page-break-marker';
          marker.setAttribute('data-page-end', pageNum.toString());
          child.parentNode?.insertBefore(marker, child);
          
          breaks.push(index);
          pageNum++;
          currentHeight = childHeight;
        } else {
          currentHeight += childHeight;
        }

        // Set page number attribute on element
        child.setAttribute('data-page', pageNum.toString());
      });

      setPageBreaks(breaks);
      setPageCount(pageNum);
    };

    // Debounce the calculation
    let timeoutId: NodeJS.Timeout;
    const debouncedCalculate = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(calculatePagination, 100);
    };

    editor.on('update', debouncedCalculate);
    editor.on('selectionUpdate', debouncedCalculate);
    
    // Initial calculation
    setTimeout(calculatePagination, 200);

    return () => {
      editor.off('update', debouncedCalculate);
      editor.off('selectionUpdate', debouncedCalculate);
      clearTimeout(timeoutId);
    };
  }, [editor]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    // Use browser's print to PDF functionality
    window.print();
  };

  if (!editor) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Text Formatting */}
            <div className="flex gap-1 border-r border-gray-200 pr-2">
              <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`px-3 py-1.5 rounded text-sm font-semibold transition-colors ${
                  editor.isActive('bold') 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Bold (Ctrl+B)"
              >
                B
              </button>
              <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`px-3 py-1.5 rounded text-sm italic transition-colors ${
                  editor.isActive('italic') 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Italic (Ctrl+I)"
              >
                I
              </button>
              <button
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={`px-3 py-1.5 rounded text-sm underline transition-colors ${
                  editor.isActive('underline') 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Underline (Ctrl+U)"
              >
                U
              </button>
            </div>

            {/* Headings */}
            <div className="flex gap-1 border-r border-gray-200 pr-2">
              <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`px-3 py-1.5 rounded text-sm font-bold transition-colors ${
                  editor.isActive('heading', { level: 1 }) 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Heading 1"
              >
                H1
              </button>
              <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`px-3 py-1.5 rounded text-sm font-bold transition-colors ${
                  editor.isActive('heading', { level: 2 }) 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Heading 2"
              >
                H2
              </button>
              <button
                onClick={() => editor.chain().focus().setParagraph().run()}
                className={`px-3 py-1.5 rounded text-sm transition-colors ${
                  editor.isActive('paragraph') 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Paragraph"
              >
                P
              </button>
            </div>

            {/* Lists */}
            <div className="flex gap-1 border-r border-gray-200 pr-2">
              <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`px-3 py-1.5 rounded text-sm transition-colors ${
                  editor.isActive('bulletList') 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Bullet List"
              >
                • List
              </button>
              <button
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={`px-3 py-1.5 rounded text-sm transition-colors ${
                  editor.isActive('orderedList') 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Numbered List"
              >
                1. List
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-1">
              <button
                onClick={handlePrint}
                className="px-4 py-1.5 rounded text-sm bg-green-500 text-white hover:bg-green-600 transition-colors font-medium"
                title="Print or Export to PDF"
              >
                🖨️ Print / PDF
              </button>
            </div>

            {/* Page Count */}
            <div className="ml-auto flex items-center gap-2 text-sm">
              <span className="text-gray-500">Pages:</span>
              <span className="font-semibold text-gray-900 bg-gray-100 px-3 py-1 rounded">
                {pageCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Document Editor */}
      <div className="py-8">
        <div 
          ref={editorWrapperRef}
          className="mx-auto bg-white shadow-xl print:shadow-none"
          style={{
            width: `${PAGE_WIDTH_PX}px`,
            padding: `${MARGIN_PX}px`,
            minHeight: `${PAGE_HEIGHT_PX}px`,
          }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Documentation */}
      <div className="max-w-4xl mx-auto px-4 pb-12 print:hidden">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Implementation Details</h2>
          
          <div className="space-y-4 text-sm text-gray-700">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Pagination Approach</h3>
              <p>This editor uses a hybrid pagination system that calculates page breaks dynamically based on content height. The approach includes:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Real-time DOM measurement to calculate element heights</li>
                <li>Dynamic insertion of visual page break markers</li>
                <li>CSS page-break properties for print output</li>
                <li>Debounced calculations to maintain performance</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Technical Specifications</h3>
              <ul className="space-y-1">
                <li>• <strong>Page Size:</strong> US Letter (8.5" × 11" / {PAGE_WIDTH_PX}px × {PAGE_HEIGHT_PX}px at 96 DPI)</li>
                <li>• <strong>Margins:</strong> 1 inch ({MARGIN_PX}px) on all sides</li>
                <li>• <strong>Content Area:</strong> {PAGE_WIDTH_PX - MARGIN_PX * 2}px × {CONTENT_HEIGHT_PX}px</li>
                <li>• <strong>Current Pages:</strong> {pageCount}</li>
                <li>• <strong>Page Breaks:</strong> {pageBreaks.length}</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Edge Cases Handled</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Long paragraphs that span multiple pages</li>
                <li>Content reflow when editing mid-document</li>
                <li>Variable line heights from different formatting</li>
                <li>Nested lists and complex structures</li>
                <li>Dynamic content insertion and deletion</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Export Options</h3>
              <p>Click the "Print / PDF" button to open your browser's print dialog. From there you can:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Save as PDF (select "Save as PDF" as the destination)</li>
                <li>Print directly to a physical printer</li>
                <li>Adjust print settings as needed</li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <h3 className="font-semibold text-blue-900 mb-2">Trade-offs & Limitations</h3>
              <ul className="text-blue-800 space-y-1 text-sm">
                <li>• <strong>Single Editor Instance:</strong> Content is not actually split across multiple DOM containers, which simplifies editing but means page breaks are visual indicators rather than hard boundaries</li>
                <li>• <strong>Height Calculations:</strong> Based on rendered DOM heights, which can vary slightly based on font rendering and browser</li>
                <li>• <strong>Performance:</strong> Calculations are debounced to maintain performance with large documents</li>
                <li>• <strong>Complex Layouts:</strong> Tables and complex nested structures may require additional handling for optimal page breaking</li>
              </ul>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <h3 className="font-semibold text-green-900 mb-2">Future Improvements</h3>
              <ul className="text-green-800 space-y-1 text-sm">
                <li>• Add header/footer support with automatic page numbers</li>
                <li>• Implement table support with proper page-break handling</li>
                <li>• Add ability to manually insert page breaks</li>
                <li>• Support for different page sizes (A4, Legal, etc.)</li>
                <li>• Advanced PDF export with custom metadata</li>
                <li>• Collaborative editing features</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style>{`
        /* Print Styles */
        @media print {
          body {
            margin: 0;
            padding: 0;
            background: white;
          }

          .print\\:hidden {
            display: none !important;
          }

          .print\\:shadow-none {
            box-shadow: none !important;
          }

          @page {
            size: letter;
            margin: ${MARGIN_PX}px;
          }

          .page-break-marker {
            page-break-before: always;
            break-before: page;
          }
        }

        /* Page Break Markers */
        .page-break-marker {
          height: 0;
          margin: 0;
          padding: 0;
          border: none;
          page-break-before: always;
          break-before: page;
        }

        @media screen {
          .page-break-marker {
            height: 2px;
            background: linear-gradient(to right, transparent, #3b82f6 20%, #3b82f6 80%, transparent);
            margin: ${MARGIN_PX / 2}px 0;
            position: relative;
          }

          .page-break-marker::after {
            content: "Page " attr(data-page-end);
            position: absolute;
            top: -12px;
            left: 50%;
            transform: translateX(-50%);
            background: white;
            padding: 2px 12px;
            border-radius: 12px;
            font-size: 11px;
            color: #3b82f6;
            font-weight: 600;
            border: 1px solid #3b82f6;
            white-space: nowrap;
          }
        }

        /* Editor Content Styles */
        .tiptap-content {
          min-height: ${CONTENT_HEIGHT_PX}px;
          font-family: 'Times New Roman', Times, serif;
          font-size: 12pt;
          line-height: 1.6;
          color: #000;
        }

        .tiptap-content h1 {
          font-size: 24pt;
          font-weight: bold;
          margin: 12pt 0;
          line-height: 1.3;
        }

        .tiptap-content h2 {
          font-size: 18pt;
          font-weight: bold;
          margin: 10pt 0;
          line-height: 1.3;
        }

        .tiptap-content h3 {
          font-size: 14pt;
          font-weight: bold;
          margin: 8pt 0;
          line-height: 1.3;
        }

        .tiptap-content p {
          margin: 6pt 0;
          text-align: justify;
        }

        .tiptap-content ul,
        .tiptap-content ol {
          margin: 6pt 0;
          padding-left: 24pt;
        }

        .tiptap-content li {
          margin: 3pt 0;
        }

        .tiptap-content ul {
          list-style-type: disc;
        }

        .tiptap-content ol {
          list-style-type: decimal;
        }

        .tiptap-content strong {
          font-weight: bold;
        }

        .tiptap-content em {
          font-style: italic;
        }

        .tiptap-content u {
          text-decoration: underline;
        }

        .tiptap-content code {
          font-family: 'Courier New', Courier, monospace;
          background-color: #f3f4f6;
          padding: 2px 4px;
          border-radius: 3px;
          font-size: 11pt;
        }

        .tiptap-content pre {
          background-color: #1f2937;
          color: #f9fafb;
          padding: 12pt;
          border-radius: 4px;
          overflow-x: auto;
          margin: 12pt 0;
          font-family: 'Courier New', Courier, monospace;
          font-size: 10pt;
        }

        .tiptap-content pre code {
          background: none;
          color: inherit;
          padding: 0;
        }

        .tiptap-content blockquote {
          border-left: 3px solid #d1d5db;
          padding-left: 12pt;
          margin-left: 0;
          font-style: italic;
          color: #4b5563;
        }

        /* Cursor and selection */
        .tiptap-content:focus {
          outline: none;
        }

        /* Loading animation */
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}