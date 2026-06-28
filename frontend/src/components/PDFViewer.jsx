import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, ZoomIn, ZoomOut, Download, Search, Printer, Bookmark } from "lucide-react";

export default function PDFViewer({ url, title, onClose, darkMode }) {
  const [scale, setScale] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const iframeRef = useRef(null);

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = url;
    link.download = title || "document.pdf";
    link.click();
  };

  const handlePrint = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow.print();
    }
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
    >
      <div className={`relative h-[90vh] w-[95vw] max-w-7xl rounded-2xl shadow-2xl ${darkMode ? "bg-slate-900" : "bg-white"}`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="truncate text-lg font-bold text-slate-900 dark:text-white">{title || "PDF Viewer"}</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handleZoomOut}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              type="button"
              title="Zoom Out"
            >
              <ZoomOut size={18} />
            </button>
            <span className="w-16 text-center text-sm font-medium text-slate-700 dark:text-slate-300">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              type="button"
              title="Zoom In"
            >
              <ZoomIn size={18} />
            </button>
            <div className="h-6 w-px bg-slate-300 dark:bg-slate-700" />
            <button
              onClick={handleDownload}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              type="button"
              title="Download"
            >
              <Download size={18} />
            </button>
            <button
              onClick={handlePrint}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              type="button"
              title="Print"
            >
              <Printer size={18} />
            </button>
            <button
              onClick={handleBookmark}
              className={`rounded-lg p-2 transition ${
                isBookmarked
                  ? "text-purple-600 dark:text-purple-400"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
              type="button"
              title="Bookmark"
            >
              <Bookmark size={18} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              type="button"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-73px)]">
          <div className="flex w-64 flex-col border-r border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search in PDF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Pages
              </p>
              <div className="space-y-1">
                {Array.from({ length: totalPages || 10 }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      currentPage === i + 1
                        ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                        : "text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                    type="button"
                  >
                    Page {i + 1}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-auto">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Page {currentPage} of {totalPages || 10}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-slate-100 p-4 dark:bg-slate-950">
            <div
              className="mx-auto transition-transform"
              style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}
            >
              <iframe
                ref={iframeRef}
                src={`${url}#toolbar=0&navpanes=0&scrollbar=0`}
                className="h-full w-full rounded-lg shadow-lg"
                title={title || "PDF Document"}
                onLoad={() => {
                  if (iframeRef.current?.contentWindow?.PDFViewerApplication) {
                    const pdfViewer = iframeRef.current.contentWindow.PDFViewerApplication;
                    setTotalPages(pdfViewer.pdfDocument?.numPages || 0);
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
