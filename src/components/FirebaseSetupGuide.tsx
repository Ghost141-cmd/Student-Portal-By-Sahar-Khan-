import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectFiles';

export function FirebaseSetupGuide() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const databaseRules =
    ANDROID_PROJECT_FILES.find((f) => f.id === 'database-rules')?.content ?? '';
  const appGradle =
    ANDROID_PROJECT_FILES.find((f) => f.id === 'app-gradle')?.content ?? '';

  async function copySnippet(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  }

  return (
    <section
      aria-labelledby="firebase-setup-heading"
      className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 space-y-8"
    >
      <div className="max-w-3xl">
        <h2 id="firebase-setup-heading" className="text-2xl font-bold text-slate-900">
          Firebase &amp; Android Studio Setup Guide
        </h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Connect the downloaded Android Studio project to your Firebase console in four steps.
          All Java activities use the modern Firebase BoM (<code className="font-mono text-slate-800">33.7.0</code>),
          non-deprecated <code className="font-mono text-slate-800">FirebaseAuth</code> calls, and scoped{' '}
          <code className="font-mono text-slate-800">Students/&#123;uid&#125;</code> Realtime Database paths.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="min-w-0 space-y-6">
          <div className="pb-6 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              01. Connect via Firebase Assistant or google-services.json
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Open the project in Android Studio and register package{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                com.campus.studentportal
              </code>{' '}
              in the Firebase Console. Download <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">google-services.json</code> and place it inside the{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">app/</code> directory.
              Alternatively, use <strong>Tools &gt; Firebase</strong> in Android Studio to link Authentication and Realtime Database automatically.
            </p>
          </div>

          <div className="pb-6 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              02. Enable Email / Password Sign-In
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              In Firebase Console, navigate to <strong>Build &gt; Authentication &gt; Sign-in method</strong>.
              Select <strong>Email/Password</strong>, switch <strong>Enable</strong> on, and save.
              Keep passwordless email link disabled so <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">createUserWithEmailAndPassword</code> and{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">signInWithEmailAndPassword</code> work out of the box.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-900">
              03. Initialize Realtime Database &amp; Sync Gradle
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Open <strong>Build &gt; Realtime Database</strong>, click <strong>Create Database</strong>, and start in{' '}
              <strong>Locked mode</strong>. Publish the owner-scoped rules on the right, then click{' '}
              <strong>Sync Project with Gradle Files</strong> in Android Studio before running on an emulator or device.
            </p>
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-900">
                Realtime Database Rules (database.rules.json)
              </span>
              <button
                type="button"
                onClick={() => copySnippet('rules', databaseRules)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                {copiedKey === 'rules' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>Copy Rules</span>
                  </>
                )}
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs leading-6 font-mono overflow-x-auto">
              <code>{databaseRules}</code>
            </pre>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-900">
                Module Dependencies (app/build.gradle)
              </span>
              <button
                type="button"
                onClick={() => copySnippet('gradle', appGradle)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                {copiedKey === 'gradle' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>Copy Gradle</span>
                  </>
                )}
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs leading-6 font-mono overflow-x-auto max-h-[260px]">
              <code>{appGradle}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
