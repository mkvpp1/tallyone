import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Smartphone, Sun, Moon } from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidSourceFile } from './data/androidProjectFiles';
import { buildZipBlob } from './utils/zipBuilder';

const STORAGE_COUNT_KEY = 'tallyone_prefs_count';
const STORAGE_CHECKLIST_KEY = 'tallyone_release_checklist';
const ATTACHED_ICON_SRC = '/assets/aistudio/tallyone_512_341bf975.jpg';

type PhoneTheme = 'light' | 'dark';
type IconMaskShape = 'circle' | 'squircle' | 'rounded' | 'square';

interface ChecklistItem {
  id: string;
  step: string;
  detail: string;
}

const RELEASE_CHECKLIST: ChecklistItem[] = [
  {
    id: 'create-project',
    step: 'Create Empty Views Activity in Android Studio',
    detail: 'Set Name to tallyone, Package name to com.technoworm.tallyone, Language to Kotlin, and Minimum SDK to API 24.',
  },
  {
    id: 'paste-files',
    step: 'Replace Gradle, Manifest, Kotlin, Layout, and Resource files',
    detail: 'Paste build.gradle.kts, AndroidManifest.xml, MainActivity.kt, activity_main.xml, strings.xml, and both themes.xml files.',
  },
  {
    id: 'import-icon',
    step: 'Generate mipmap launcher icons from tallyone_512.jpg',
    detail: 'Open Resource Manager -> + -> Image Asset, load tallyone_512.jpg at 74% scaling with #08182E background.',
  },
  {
    id: 'build-aab',
    step: 'Build Signed Android App Bundle (.aab)',
    detail: 'Choose Build -> Generate Signed App Bundle / APK -> Android App Bundle using your upload keystore.',
  },
  {
    id: 'play-console',
    step: 'Upload .aab and tallyone_512.jpg to Google Play Console',
    detail: 'Verify App Content declares zero data collection and upload tallyone_512.jpg as the 512x512 store icon.',
  },
];

export default function App() {
  const [count, setCount] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_COUNT_KEY);
      if (saved !== null) {
        const parsed = Number.parseInt(saved, 10);
        return Number.isNaN(parsed) ? 0 : parsed;
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    return 0;
  });

  const [phoneTheme, setPhoneTheme] = useState<PhoneTheme>('light');
  const [iconMask, setIconMask] = useState<IconMaskShape>('circle');
  const [showSafeZone, setShowSafeZone] = useState<boolean>(true);
  const [iconScalePct, setIconScalePct] = useState<number>(74);
  const [iconLoadError, setIconLoadError] = useState<boolean>(false);

  const [selectedFileId, setSelectedFileId] = useState<string>(ANDROID_PROJECT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zipDownloaded, setZipDownloaded] = useState<boolean>(false);

  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_CHECKLIST_KEY);
      if (saved) {
        return JSON.parse(saved) as Record<string, boolean>;
      }
    } catch {
      // Ignore invalid JSON
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COUNT_KEY, String(count));
    } catch {
      // Ignore storage write errors
    }
  }, [count]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(completedSteps));
    } catch {
      // Ignore storage write errors
    }
  }, [completedSteps]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (event.key === '+' || event.key === '=') {
        setCount((prev) => prev + 1);
      } else if (event.key === '-' || event.key === '_') {
        setCount((prev) => prev - 1);
      } else if (event.key.toLowerCase() === 'r') {
        setCount(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const selectedFile: AndroidSourceFile = useMemo(() => {
    return ANDROID_PROJECT_FILES.find((f) => f.id === selectedFileId) ?? ANDROID_PROJECT_FILES[0];
  }, [selectedFileId]);

  const handleCopyFile = async (file: AndroidSourceFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === file.id ? null : current));
      }, 1800);
    } catch {
      // Fallback selection copy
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
        setCopiedId((current) => (current === file.id ? null : current));
      }, 1800);
    }
  };

  const handleDownloadSingleFile = (file: AndroidSourceFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.path.split('/').pop() ?? `${file.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadProjectZip = () => {
    const readmeContent = `tallyone (com.technoworm.tallyone)
===================================

Android Studio Setup
--------------------
1. Create a new "Empty Views Activity" project in Android Studio.
   - Name: tallyone
   - Package name: com.technoworm.tallyone
   - Language: Kotlin
   - Minimum SDK: API 24 (Android 7.0)
2. Copy the files inside app/ into your Android Studio project's app/ directory.
3. Launcher Icon:
   - Right-click res/ -> New -> Image Asset (Icon Type: Launcher Icons Adaptive and Legacy).
   - Foreground Layer -> Path: select your tallyone_512.jpg, Scaling Resize: 74%.
   - Background Layer -> Color: #08182E.
   - Or keep the included vector adaptive icon files under res/drawable/ and res/mipmap-anydpi-v26/.
4. Build -> Generate Signed App Bundle / APK -> Android App Bundle (.aab) for Google Play Console.
`;

    const entries = [
      ...ANDROID_PROJECT_FILES.map((file) => ({
        path: file.path,
        content: file.content,
      })),
      {
        path: 'README.txt',
        content: readmeContent,
      },
    ];

    const zipBlob = buildZipBlob(entries);
    const url = URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tallyone-android-source.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setZipDownloaded(true);
    window.setTimeout(() => setZipDownloaded(false), 2400);
  };

  const toggleChecklist = (id: string) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const completedCount = RELEASE_CHECKLIST.filter((item) => completedSteps[item.id]).length;

  const maskClass = useMemo(() => {
    switch (iconMask) {
      case 'circle':
        return 'rounded-full';
      case 'squircle':
        return 'rounded-[28%]';
      case 'rounded':
        return 'rounded-2xl';
      case 'square':
        return 'rounded-none';
    }
  }, [iconMask]);

  const codeLines = useMemo(() => selectedFile.content.split('\n'), [selectedFile.content]);

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#simulator"
            className="text-lg font-bold tracking-tight text-[#08182E] whitespace-nowrap shrink-0"
          >
            tallyone
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#simulator"
              className="hover:text-[#08182E] transition-colors whitespace-nowrap shrink-0"
            >
              Simulator
            </a>
            <a
              href="#source"
              className="hover:text-[#08182E] transition-colors whitespace-nowrap shrink-0"
            >
              Source Files
            </a>
            <a
              href="#icon"
              className="hover:text-[#08182E] transition-colors whitespace-nowrap shrink-0"
            >
              Launcher Icon
            </a>
            <a
              href="#release"
              className="hover:text-[#08182E] transition-colors whitespace-nowrap shrink-0"
            >
              Play Release
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadProjectZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132E52] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
            >
              {zipDownloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{zipDownloaded ? 'Bundle Downloaded' : 'Download ZIP'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-14">
        {/* Hero & Interactive Simulator Section */}
        <section id="simulator" className="scroll-mt-24">
          <div className="mb-8 max-w-3xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              <span>com.technoworm.tallyone</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>Kotlin + Material Design 3</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>API 24–35</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>Zero Permissions</span>
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Minimal Android tally counter, ready for Android Studio and Google Play
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Test the single-screen Material 3 interface below, inspect adaptive icon framing with your{' '}
              <span className="font-mono text-sm text-slate-800">tallyone_512.jpg</span> artwork, and copy or
              download every compilation-ready file for your signed <span className="font-mono text-sm text-slate-800">.aab</span> build.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: Live Interactive Android Device Preview */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Smartphone className="w-4 h-4 text-slate-500" />
                  <span>Interactive Preview</span>
                </div>

                <div
                  className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
                  role="group"
                  aria-label="Preview theme"
                >
                  <button
                    type="button"
                    onClick={() => setPhoneTheme('light')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      phoneTheme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneTheme('dark')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      phoneTheme === 'dark'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              {/* Android 15 Device Viewport */}
              <div className="my-6 w-full max-w-[310px]">
                <div
                  className={`rounded-[36px] border-[8px] border-slate-900 shadow-lg overflow-hidden transition-colors duration-200 ${
                    phoneTheme === 'light' ? 'bg-[#F6F8FB] text-[#0F172A]' : 'bg-[#081220] text-[#F8FAFC]'
                  }`}
                >
                  {/* Simulated Android Status Bar */}
                  <div className="px-6 pt-3 pb-1 flex items-center justify-between text-[11px] font-medium opacity-70 tabular-nums">
                    <span>11:40</span>
                    <div className="w-3.5 h-3.5 rounded-full bg-slate-950/90 border border-slate-700/40" aria-hidden="true" />
                    <span>100%</span>
                  </div>

                  {/* Activity Main Content */}
                  <div className="px-6 pt-4 pb-6 min-h-[470px] flex flex-col items-center justify-between">
                    <div
                      className={`text-sm font-medium tracking-wide ${
                        phoneTheme === 'light' ? 'text-[#64748B]' : 'text-[#94A3B8]'
                      }`}
                    >
                      tallyone
                    </div>

                    <div
                      className="my-auto py-8 text-[84px] leading-none font-medium tabular-nums select-none tracking-tight"
                      aria-live="polite"
                    >
                      {count}
                    </div>

                    <div className="w-full flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setCount((prev) => prev + 1)}
                        className={`w-full h-[76px] rounded-[24px] text-[28px] font-medium transition-transform duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          phoneTheme === 'light'
                            ? 'bg-[#0B1F3A] text-white hover:bg-[#122D52] focus-visible:outline-[#0B1F3A]'
                            : 'bg-[#CBD5E1] text-[#08182E] hover:bg-[#E2E8F0] focus-visible:outline-[#CBD5E1]'
                        }`}
                      >
                        +1
                      </button>

                      <button
                        type="button"
                        onClick={() => setCount((prev) => prev - 1)}
                        className={`mt-4 w-[156px] h-[50px] rounded-[18px] text-[18px] font-medium transition-transform duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          phoneTheme === 'light'
                            ? 'bg-[#E2E8F0] text-[#0F172A] hover:bg-[#CBD5E1] focus-visible:outline-[#0B1F3A]'
                            : 'bg-[#1E293B] text-[#E2E8F0] hover:bg-[#2A3950] focus-visible:outline-[#CBD5E1]'
                        }`}
                      >
                        -1
                      </button>

                      <button
                        type="button"
                        onClick={() => setCount(0)}
                        className={`mt-3 min-w-[96px] min-h-[44px] px-4 rounded-xl text-[14px] font-medium transition-colors ${
                          phoneTheme === 'light'
                            ? 'text-[#0B1F3A] hover:bg-slate-200/70'
                            : 'text-[#CBD5E1] hover:bg-slate-800/80'
                        }`}
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Gesture Nav Pill */}
                  <div className="pb-2.5 flex justify-center">
                    <div
                      className={`w-24 h-1 rounded-full ${
                        phoneTheme === 'light' ? 'bg-slate-900/25' : 'bg-white/30'
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="w-full pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Saved locally (mirrors SharedPreferences)</span>
                <span className="font-mono">Keys: + / - / R</span>
              </div>
            </div>

            {/* Right Column: Specifications & Icon Safe-Zone Preview */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Technical Specifications Grid */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Project Configuration</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                  <div className="pb-3 border-b border-slate-100">
                    <div className="text-xs text-slate-500">Namespace & Application ID</div>
                    <div className="font-mono font-medium text-slate-900 mt-0.5">com.technoworm.tallyone</div>
                  </div>
                  <div className="pb-3 border-b border-slate-100">
                    <div className="text-xs text-slate-500">App Label</div>
                    <div className="font-mono font-medium text-slate-900 mt-0.5">tallyone</div>
                  </div>
                  <div className="pb-3 border-b border-slate-100">
                    <div className="text-xs text-slate-500">Android SDK Range</div>
                    <div className="font-mono font-medium text-slate-900 mt-0.5 tabular-nums">
                      minSdk 24 · targetSdk 35
                    </div>
                  </div>
                  <div className="pb-3 border-b border-slate-100">
                    <div className="text-xs text-slate-500">Persistence Engine</div>
                    <div className="font-mono font-medium text-slate-900 mt-0.5">SharedPreferences (Private)</div>
                  </div>
                  <div className="pb-3 sm:pb-0">
                    <div className="text-xs text-slate-500">Permissions Requested</div>
                    <div className="font-medium text-slate-900 mt-0.5">None (0 manifest permissions)</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Third-Party Dependencies</div>
                    <div className="font-medium text-slate-900 mt-0.5">None (AndroidX & Material 3 only)</div>
                  </div>
                </div>
              </div>

              {/* Adaptive Icon Mask Simulator */}
              <div id="icon" className="scroll-mt-24 bg-white border border-slate-200 rounded-2xl p-6 flex-1 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Launcher Icon & Safe-Zone Inspector</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Previewing <span className="font-mono text-slate-700">tallyone_512.jpg</span> across Android Adaptive Icon launcher masks
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'circle', label: 'Circle' },
                        { id: 'squircle', label: 'Squircle' },
                        { id: 'rounded', label: 'Rounded' },
                        { id: 'square', label: '512px' },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setIconMask(option.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          iconMask === option.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-5 flex flex-col items-center justify-center py-4 bg-slate-50 border border-slate-100 rounded-xl">
                    <div
                      className={`relative w-36 h-36 bg-[#08182E] overflow-hidden flex items-center justify-center shadow-sm transition-all duration-150 ${maskClass}`}
                    >
                      {!iconLoadError ? (
                        <img
                          src={ATTACHED_ICON_SRC}
                          alt="tallyone_512.jpg launcher icon preview"
                          referrerPolicy="no-referrer"
                          onError={() => setIconLoadError(true)}
                          style={{
                            width: iconMask === 'square' ? '100%' : `${iconScalePct}%`,
                            height: iconMask === 'square' ? '100%' : `${iconScalePct}%`,
                          }}
                          className="object-contain transition-all duration-150"
                        />
                      ) : (
                        <div className="text-white text-2xl font-bold">+1</div>
                      )}

                      {showSafeZone && iconMask !== 'square' && (
                        <div
                          className="pointer-events-none absolute inset-0 flex items-center justify-center"
                          aria-hidden="true"
                        >
                          <div className="w-[61.1%] h-[61.1%] rounded-full border border-dashed border-sky-300/80" />
                        </div>
                      )}
                    </div>

                    <span className="mt-3 text-xs text-slate-500 font-mono tabular-nums">
                      {iconMask === 'square' ? '512 × 512 Store Asset (100%)' : `Adaptive Scale: ${iconScalePct}%`}
                    </span>
                  </div>

                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                        <label htmlFor="icon-scale-slider">Image Asset Studio Resize</label>
                        <span className="font-mono tabular-nums">{iconScalePct}%</span>
                      </div>
                      <input
                        id="icon-scale-slider"
                        type="range"
                        min={60}
                        max={100}
                        value={iconScalePct}
                        onChange={(e) => setIconScalePct(Number(e.target.value))}
                        className="w-full accent-[#0B1F3A] cursor-pointer"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Set Resize to <span className="font-mono text-slate-800">74%</span> with background{' '}
                        <span className="font-mono text-slate-800">#08182E</span> so the metallic silver ring never clips under circular or teardrop launcher masks.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <label htmlFor="safe-zone-toggle" className="text-xs font-medium text-slate-700 cursor-pointer">
                        Show 66dp Adaptive Safe-Zone Circle
                      </label>
                      <button
                        id="safe-zone-toggle"
                        type="button"
                        onClick={() => setShowSafeZone((prev) => !prev)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          showSafeZone
                            ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {showSafeZone ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Complete Ready-to-Compile Source Files Explorer */}
        <section id="source" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Ready-to-Compile Android Studio Files
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Paste these directly into a new Empty Views Activity project, or download the complete ZIP bundle.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadProjectZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export All Files (.zip)</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* File Tree Sidebar */}
            <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
              <div className="px-2.5 pb-2 text-xs font-semibold text-slate-500">
                Core Deliverables & Resources
              </div>
              {ANDROID_PROJECT_FILES.map((file) => {
                const isActive = file.id === selectedFile.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{file.title}</div>
                      <div
                        className={`text-[11px] font-mono truncate mt-0.5 ${
                          isActive ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {file.path}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        isActive ? 'text-slate-200' : 'text-slate-400'
                      }`}
                    >
                      {file.requiredForPaste ? 'Core' : 'Asset'}
                    </span>
                  </button>
                );
              })}
            </aside>

            {/* Code Viewer */}
            <div className="lg:col-span-8 flex flex-col min-w-0">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-mono text-sm font-semibold text-slate-900 truncate">
                    {selectedFile.path}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedFile.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownloadSingleFile(selectedFile)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyFile(selectedFile)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132E52] transition-colors whitespace-nowrap"
                  >
                    {copiedId === selectedFile.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-[#0B1220] text-slate-100 p-5 overflow-x-auto max-h-[540px] text-[13px] leading-6 font-mono">
                <table className="w-full border-collapse">
                  <tbody>
                    {codeLines.map((line, index) => (
                      <tr key={index} className="hover:bg-white/5">
                        <td className="select-none pr-4 text-right text-slate-500 w-10 align-top tabular-nums">
                          {index + 1}
                        </td>
                        <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Launcher Icon Setup & Google Play Release Checklist */}
        <section id="release" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Launcher Icon & Play Asset Guide */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                App Icon Setup (<span className="font-mono text-lg">tallyone_512.jpg</span>)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Preserve the exact metallic silver ring, +1 emblem, and five-bar tally mark on both launcher icons and your Google Play listing.
              </p>
            </div>

            <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 mb-1">
                  01. Generate Adaptive & Legacy Mipmaps in Android Studio
                </h3>
                <p>
                  In Android Studio, right-click <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">app/src/main/res</span> and choose{' '}
                  <span className="font-medium text-slate-900">New → Image Asset</span>. Keep Icon Type set to{' '}
                  <span className="font-medium text-slate-900">Launcher Icons (Adaptive and Legacy)</span> and Name as{' '}
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">ic_launcher</span>.
                </p>
              </div>

              <div className="pb-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 mb-1">
                  02. Configure Foreground & Background Layers
                </h3>
                <p>
                  In <span className="font-medium text-slate-900">Foreground Layer</span>, set Source Asset to Image, browse to{' '}
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">tallyone_512.jpg</span>, and set{' '}
                  <span className="font-medium text-slate-900">Scaling → Resize to 74%</span>. In{' '}
                  <span className="font-medium text-slate-900">Background Layer</span>, choose Color and enter{' '}
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">#08182E</span>. Android Studio automatically outputs all{' '}
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">mipmap-mdpi</span> through{' '}
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">mipmap-xxxhdpi</span> and{' '}
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">mipmap-anydpi-v26</span> files.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-1">
                  03. Google Play Console 512×512 Store Icon
                </h3>
                <p>
                  Upload <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">tallyone_512.jpg</span> (or a lossless 512×512 PNG export of it) directly to{' '}
                  <span className="font-medium text-slate-900">Grow → Store presence → Main store listing → App icon</span>. Google Play automatically applies rounded corners on store cards.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Release Checklist */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Signed .aab Release Checklist</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Track progress as you assemble and publish in Google Play Console.
                  </p>
                </div>
                <div className="text-sm font-mono font-semibold text-[#0B1F3A] tabular-nums shrink-0">
                  {completedCount}/{RELEASE_CHECKLIST.length}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {RELEASE_CHECKLIST.map((item) => {
                  const checked = Boolean(completedSteps[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChecklist(item.id)}
                      className="w-full py-3.5 text-left flex items-start gap-3.5 hover:bg-slate-50/70 rounded-lg px-2 -mx-2 transition-colors"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <span>
                        <span
                          className={`block text-sm font-semibold ${
                            checked ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {item.detail}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {completedCount > 0 && (
              <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCompletedSteps({})}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Checklist</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>tallyone · com.technoworm.tallyone</span>
          <span>Target API 35 · Min API 24 · Zero Permissions</span>
        </div>
      </footer>
    </div>
  );
}
