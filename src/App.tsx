import { useState } from 'react';
import { TopBar, type WorkspaceSection } from './components/TopBar';
import { AndroidSimulator } from './components/AndroidSimulator';
import { CodeExplorer } from './components/CodeExplorer';
import { FirebaseSetupGuide } from './components/FirebaseSetupGuide';
import { ANDROID_PROJECT_FILES } from './data/androidProjectFiles';
import { buildZipArchive } from './utils/zipBuilder';

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('preview');
  const [selectedCodeFileId, setSelectedCodeFileId] = useState<string | null>(null);
  const [downloadedRecently, setDownloadedRecently] = useState(false);

  function handleDownloadProjectZip() {
    const archiveBytes = buildZipArchive(
      ANDROID_PROJECT_FILES.map((file) => ({
        path: `CampusPassStudentPortal/${file.path}`,
        content: file.content,
      })),
    );
    const blob = new Blob([archiveBytes.buffer as ArrayBuffer], {
      type: 'application/zip',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CampusPassStudentPortal-AndroidStudio.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedRecently(true);
    window.setTimeout(() => setDownloadedRecently(false), 3000);
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onDownloadZip={handleDownloadProjectZip}
        downloadedRecently={downloadedRecently}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8 space-y-8">
        {/* Compact Editorial Hero Summary */}
        <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="max-w-3xl">
            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Android Student Registration, Firebase Auth &amp; Profile Portal
            </h1>
            <p className="text-base text-slate-600 mt-3 leading-relaxed">
              Complete Android Studio Java and XML project with 10-field validation, Firebase
              Email/Password authentication, and <code className="font-mono text-sm text-slate-800">Students/&#123;uid&#125;</code>{' '}
              Realtime Database synchronization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 shrink-0">
            <span>Java 17 &amp; Material 3 XML</span>
            <span aria-hidden="true">·</span>
            <span>Firebase BoM 33.7.0</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{ANDROID_PROJECT_FILES.length} Deliverable Files</span>
          </div>
        </section>

        {activeSection === 'preview' && (
          <AndroidSimulator
            onOpenCodeFile={(fileId) => {
              setSelectedCodeFileId(fileId);
              setActiveSection('code');
            }}
          />
        )}

        {activeSection === 'code' && <CodeExplorer initialFileId={selectedCodeFileId} />}

        {activeSection === 'setup' && <FirebaseSetupGuide />}
      </main>
    </div>
  );
}
