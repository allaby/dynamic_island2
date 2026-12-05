import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { AndroidProjectFile } from '../types/island';

interface AndroidCodeExplorerProps {
  files: AndroidProjectFile[];
  onExportZip: () => void;
}

export const AndroidCodeExplorer: React.FC<AndroidCodeExplorerProps> = ({
  files,
  onExportZip,
}) => {
  const defaultFile =
    files.find((f) => f.path.endsWith('DynamicIslandRoot.kt')) ?? files[0];
  const [selectedPath, setSelectedPath] = useState<string>(defaultFile.path);
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API fallback ignored if blocked
    }
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-xs">
      <div className="px-6 py-5 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-neutral-900">
            Jetpack Compose Material 3 Expressive Project
          </h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Complete Gradle project with GitHub Actions APK workflow · Open in Android Studio or run <span className="font-mono text-neutral-700">gradle assembleDebug</span> to generate your Pixel 8 APK
          </p>
        </div>
        <button
          type="button"
          onClick={onExportZip}
          className="h-10 px-4 rounded-xl bg-neutral-900 text-white text-xs font-semibold flex items-center gap-2 hover:bg-neutral-800 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download Gradle ZIP</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* File Tree Sidebar */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-200 bg-neutral-50/70 p-3 space-y-1">
          {files.map((file) => {
            const isSelected = file.path === activeFile.path;
            const shortName = file.path.split('/').pop() ?? file.path;
            const folderPath = file.path.split('/').slice(0, -1).join('/');
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-700 hover:bg-neutral-200/60'
                }`}
              >
                <FileCode2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isSelected ? 'text-white' : 'text-neutral-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{shortName}</div>
                  <div
                    className={`font-mono text-[11px] truncate ${
                      isSelected ? 'text-neutral-300' : 'text-neutral-400'
                    }`}
                  >
                    {folderPath}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Code Viewer */}
        <div className="lg:col-span-8 flex flex-col bg-[#0F1217] text-neutral-100">
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono text-xs font-medium text-neutral-200 truncate">
                {activeFile.path}
              </div>
              <div className="text-xs text-neutral-400 truncate mt-0.5">{activeFile.summary}</div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-neutral-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy file'}</span>
            </button>
          </div>
          <pre className="p-5 overflow-auto text-[12.5px] leading-relaxed font-mono text-neutral-200 flex-1 max-h-[600px]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
