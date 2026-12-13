import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileCode2, FileText, FolderTree } from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  type AndroidProjectFile,
  type ProjectFileCategory,
} from '../data/androidProjectFiles';

type FilterCategory = 'all' | ProjectFileCategory;

const FILTER_OPTIONS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All Files' },
  { id: 'java', label: 'Java' },
  { id: 'xml', label: 'XML' },
  { id: 'gradle', label: 'Gradle' },
  { id: 'config', label: 'Firebase' },
];

interface CodeExplorerProps {
  initialFileId?: string | null;
}

export function CodeExplorer({ initialFileId }: CodeExplorerProps) {
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>('all');
  const [selectedFileId, setSelectedFileId] = useState<string>(
    initialFileId || ANDROID_PROJECT_FILES[0].id,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialFileId) {
      setSelectedFileId(initialFileId);
    }
  }, [initialFileId]);

  const visibleFiles = useMemo(() => {
    if (categoryFilter === 'all') {
      return ANDROID_PROJECT_FILES;
    }
    return ANDROID_PROJECT_FILES.filter((file) => file.category === categoryFilter);
  }, [categoryFilter]);

  const activeFile: AndroidProjectFile = useMemo(() => {
    return (
      ANDROID_PROJECT_FILES.find((file) => file.id === selectedFileId) ??
      ANDROID_PROJECT_FILES[0]
    );
  }, [selectedFileId]);

  const codeLines = useMemo(() => activeFile.content.split('\n'), [activeFile.content]);

  async function handleCopy(file: AndroidProjectFile) {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === file.id ? null : prev));
      }, 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = file.content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(file.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === file.id ? null : prev));
      }, 2000);
    }
  }

  return (
    <section
      aria-labelledby="code-explorer-heading"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 id="code-explorer-heading" className="text-xl font-bold text-slate-900">
            Android Studio Project Source
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Complete Java activities, Material 3 XML ScrollView layouts, Gradle scripts, and Firebase rules ready for Android Studio.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter source files by language"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = categoryFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setCategoryFilter(option.id);
                  const matching =
                    option.id === 'all'
                      ? ANDROID_PROJECT_FILES
                      : ANDROID_PROJECT_FILES.filter((f) => f.category === option.id);
                  if (matching.length > 0 && !matching.some((f) => f.id === selectedFileId)) {
                    setSelectedFileId(matching[0].id);
                  }
                }}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Sidebar: File Tree */}
        <aside
          aria-label="Android Studio project file tree"
          className="lg:col-span-4 xl:col-span-3 min-w-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-4"
        >
          <div className="flex items-center gap-2 px-2 pb-3 text-xs font-semibold text-slate-500">
            <FolderTree className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <span>CampusPassStudentPortal</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{visibleFiles.length} files</span>
          </div>

          <ul className="space-y-1 max-h-[320px] lg:max-h-[580px] overflow-y-auto pr-1">
            {visibleFiles.map((file) => {
              const isSelected = file.id === activeFile.id;
              return (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-2.5 min-h-[44px] ${
                      isSelected
                        ? 'bg-blue-50 text-blue-900'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {file.category === 'config' ? (
                      <FileText
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isSelected ? 'text-blue-700' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    ) : (
                      <FileCode2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isSelected ? 'text-blue-700' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{file.name}</div>
                      <div className="text-xs text-slate-500 truncate font-mono mt-0.5">
                        {file.path}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right Code Viewer */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col min-w-0 bg-white">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono text-slate-700 truncate">{activeFile.path}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{codeLines.length} lines</span>
              </div>
              <p className="text-sm text-slate-600 mt-1">{activeFile.summary}</p>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(activeFile)}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-auto bg-slate-950 text-slate-100 p-5 max-h-[600px]">
            <pre className="text-[13px] leading-6 font-mono">
              <code>
                {codeLines.map((line, index) => (
                  <div key={index} className="flex">
                    <span
                      aria-hidden="true"
                      className="select-none w-10 pr-4 text-right text-slate-500 tabular-nums shrink-0"
                    >
                      {index + 1}
                    </span>
                    <span className="whitespace-pre text-slate-100">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
