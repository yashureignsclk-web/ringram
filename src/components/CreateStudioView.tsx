import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  ZapOff,
  Timer,
  Music2,
  X,
  RefreshCw,
  Sparkles,
  Grid3X3,
  ImagePlus,
  Send,
  Check,
} from 'lucide-react';
import { STUDIO_ASSETS, FeedPost } from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

export type StudioMode = 'POST' | 'RING STORY' | 'REEL' | 'LIVE';

interface CreateStudioViewProps {
  initialMode?: StudioMode;
  onClose: () => void;
  onPublish: (payload: {
    mode: StudioMode;
    image: string;
    file?: File;
    mediaKind: 'image' | 'video';
    caption: string;
    location: string;
    category: FeedPost['category'];
    audioTrack: string;
    aspect: '4/5' | '1/1';
  }) => Promise<void> | void;
}

const STUDIO_FILTERS = [
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    css: 'brightness(0.92) contrast(1.12) saturate(1.2)',
    swatch: 'from-[#ddb7ff] to-[#fbabff]',
  },
  {
    id: 'violet-dusk',
    name: 'Violet Dusk',
    css: 'brightness(0.84) contrast(1.22) saturate(1.35) hue-rotate(-14deg)',
    swatch: 'from-[#580065] to-[#b76dff]',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Noir',
    css: 'brightness(0.78) contrast(1.35) grayscale(0.85)',
    swatch: 'from-[#36343a] to-[#0f0d13]',
  },
  {
    id: 'chroma',
    name: 'Chroma',
    css: 'brightness(0.95) contrast(1.24) saturate(1.55) hue-rotate(35deg)',
    swatch: 'from-[#4cd7f6] to-[#fbabff]',
  },
  {
    id: 'ethereal',
    name: 'Ethereal',
    css: 'brightness(1.08) contrast(0.96) saturate(1.15)',
    swatch: 'from-[#f0dbff] to-[#3a383e]',
  },
] as const;

const AUDIO_TRACKS = [
  'Obsidian Dreams · Maya',
  'Sora · Lumina (Original Mix)',
  'Solaris · Midnight Chroma',
  'Kairo · Subharmonic 04',
];

const SCENE_BACKDROPS = [
  STUDIO_ASSETS.studioSceneImg,
  STUDIO_ASSETS.elenaStudioImg,
  STUDIO_ASSETS.solarisReelImg,
  STUDIO_ASSETS.kairoPrismImg,
  STUDIO_ASSETS.tokyoStreetImg,
  STUDIO_ASSETS.berlinSynthImg,
];

const RATIOS: Array<'9:16' | '1:1' | '4:5'> = ['9:16', '1:1', '4:5'];
const SPEEDS = ['0.5x', '1x', '2x', '3x'];
const MODES: StudioMode[] = ['POST', 'RING STORY', 'REEL', 'LIVE'];
const CATEGORIES: FeedPost['category'][] = [
  'Cyber Couture',
  '3D Art',
  'Night Tokyo',
  'Synthwave',
];

export const CreateStudioView: React.FC<CreateStudioViewProps> = ({
  initialMode = 'RING STORY',
  onClose,
  onPublish,
}) => {
  const [mode, setMode] = useState<StudioMode>(initialMode);
  const [activeFilterId, setActiveFilterId] = useState<string>('cyber-neon');
  const [flashOn, setFlashOn] = useState(true);
  const [timerSec, setTimerSec] = useState<0 | 3 | 10>(0);
  const [ratioIdx, setRatioIdx] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [audioIdx, setAudioIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | undefined>(undefined);
  const [uploadedKind, setUploadedKind] = useState<'image' | 'video'>('image');
  const [showGrid, setShowGrid] = useState(true);
  const [auraBoost, setAuraBoost] = useState(true);
  const [focusPos, setFocusPos] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });
  const [shutterFlash, setShutterFlash] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('Chroma Studio, Tokyo');
  const [category, setCategory] = useState<FeedPost['category']>('Cyber Couture');
  const [isPublishing, setIsPublishing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl && uploadedPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  const currentFilter =
    STUDIO_FILTERS.find((f) => f.id === activeFilterId) || STUDIO_FILTERS[0];
  const currentRatio = RATIOS[ratioIdx];
  const previewSrc = uploadedPreviewUrl || SCENE_BACKDROPS[sceneIdx];

  const handleViewfinderClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(88, Math.max(12, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    setFocusPos({ x, y });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedPreviewUrl && uploadedPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    const isVideo = file.type.startsWith('video/');
    const objectUrl = URL.createObjectURL(file);
    setUploadedFile(file);
    setUploadedKind(isVideo ? 'video' : 'image');
    setUploadedPreviewUrl(objectUrl);
    if (isVideo) {
      setMode('REEL');
    }
    setComposerOpen(true);
  };

  const handleShutterCapture = () => {
    setShutterFlash(true);
    setTimeout(() => {
      setShutterFlash(false);
      setComposerOpen(true);
    }, 240);
  };

  const handleSubmitPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPublishing) return;
    setIsPublishing(true);
    try {
      await onPublish({
        mode,
        image: previewSrc,
        file: uploadedFile,
        mediaKind: uploadedFile ? uploadedKind : 'image',
        caption:
          caption.trim() ||
          `Captured in ${currentFilter.name} mode inside ${location}.`,
        location: location.trim() || 'RINGRAM Studio',
        category,
        audioTrack: AUDIO_TRACKS[audioIdx],
        aspect: currentRatio === '1:1' ? '1/1' : '4/5',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full items-start justify-center">
      {/* Left / Main Viewfinder Column */}
      <div className="w-full max-w-[440px] mx-auto lg:mx-0 flex flex-col gap-4">
        {/* Viewfinder Frame */}
        <div
          onClick={handleViewfinderClick}
          className={`relative w-full ${
            currentRatio === '1:1'
              ? 'aspect-square'
              : currentRatio === '4:5'
              ? 'aspect-[4/5]'
              : 'aspect-[9/16] max-h-[68vh]'
          } rounded-3xl overflow-hidden bg-[#0f0d13] shadow-2xl flex flex-col justify-between p-4 cursor-crosshair select-none transition-all duration-300`}
        >
          {/* Visual Layer */}
          <div className="absolute inset-0">
            {uploadedFile && uploadedKind === 'video' ? (
              <video
                src={previewSrc}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <ResilientImage
                src={previewSrc}
                alt="Studio viewfinder preview"
                className="w-full h-full object-cover transition-all duration-300"
              />
            )}
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-300"
              style={{
                backdropFilter: currentFilter.css,
                background: auraBoost
                  ? 'radial-gradient(circle at 50% 40%, rgba(183,109,255,0.12), rgba(15,13,19,0.45))'
                  : 'rgba(15,13,19,0.2)',
              }}
            />
          </div>

          {/* Shutter Flash */}
          {shutterFlash && (
            <div className="absolute inset-0 bg-[#f0dbff]/85 z-40 pointer-events-none" />
          )}

          {/* Rule of Thirds Grid */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none opacity-25 grid grid-cols-3 grid-rows-3 z-0">
              <div className="border-r border-b border-[#ddb7ff]/40" />
              <div className="border-r border-b border-[#ddb7ff]/40" />
              <div className="border-b border-[#ddb7ff]/40" />
              <div className="border-r border-b border-[#ddb7ff]/40" />
              <div className="border-r border-b border-[#ddb7ff]/40" />
              <div className="border-b border-[#ddb7ff]/40" />
              <div className="border-r border-[#ddb7ff]/40" />
              <div className="border-r border-[#ddb7ff]/40" />
              <div />
            </div>
          )}

          {/* Tap-to-Focus Reticle */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex items-center justify-center transition-all duration-200"
            style={{ left: `${focusPos.x}%`, top: `${focusPos.y}%` }}
          >
            <div className="w-16 h-16 rounded-full border-2 border-[#fbabff]/85 shadow-[0_0_18px_rgba(221,183,255,0.6)] flex items-center justify-center relative">
              <div className="w-1.5 h-1.5 rounded-full bg-[#f0dbff]" />
              <span className="absolute -top-1 w-2 h-0.5 bg-[#ddb7ff]" />
              <span className="absolute -bottom-1 w-2 h-0.5 bg-[#ddb7ff]" />
              <span className="absolute -left-1 w-0.5 h-2 bg-[#ddb7ff]" />
              <span className="absolute -right-1 w-0.5 h-2 bg-[#ddb7ff]" />
            </div>
          </div>

          {/* Top Floating HUD */}
          <div
            className="relative z-20 flex items-center justify-between gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-1.5 bg-[#0f0d13]/75 backdrop-blur-xl px-2.5 py-1 rounded-full shadow-lg">
              <button
                type="button"
                aria-label="Toggle flash"
                onClick={() => setFlashOn((f) => !f)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  flashOn ? 'text-[#ddb7ff]' : 'text-[#988d9f]'
                }`}
              >
                {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
              </button>

              <button
                type="button"
                aria-label="Cycle self-timer"
                onClick={() =>
                  setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 10 : 0))
                }
                className={`px-2 h-8 rounded-full flex items-center gap-1 text-xs font-semibold transition-colors ${
                  timerSec > 0 ? 'text-[#4cd7f6]' : 'text-[#cfc2d6]'
                }`}
              >
                <Timer className="w-4 h-4" />
                {timerSec > 0 && <span className="tabular-nums">{timerSec}s</span>}
              </button>

              <div className="h-4 w-px bg-[#4d4354]/60" />

              <button
                type="button"
                onClick={() => setRatioIdx((r) => (r + 1) % RATIOS.length)}
                className="px-2.5 py-1 rounded-full bg-[#ddb7ff]/20 text-[#ddb7ff] text-xs font-semibold tabular-nums"
              >
                {currentRatio}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAudioIdx((a) => (a + 1) % AUDIO_TRACKS.length)}
              className="flex items-center gap-1.5 bg-[#0f0d13]/80 backdrop-blur-xl px-3 py-2 rounded-full text-xs text-[#e6e1e8] max-w-[145px]"
            >
              <Music2 className="w-3.5 h-3.5 text-[#4cd7f6] shrink-0" />
              <span className="truncate">{AUDIO_TRACKS[audioIdx]}</span>
            </button>

            <button
              type="button"
              aria-label="Exit studio"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#0f0d13]/75 backdrop-blur-xl flex items-center justify-center text-[#e6e1e8] hover:text-[#ffb4ab] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Right-hand Creator Rail */}
          <div
            className="relative z-20 self-end flex flex-col items-center gap-2 bg-[#0f0d13]/70 backdrop-blur-2xl p-1.5 rounded-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setUploadedPreviewUrl(null);
                setUploadedFile(undefined);
                setUploadedKind('image');
                setSceneIdx((s) => (s + 1) % SCENE_BACKDROPS.length);
              }}
              className="w-10 h-10 rounded-full flex flex-col items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
              title="Switch scene backdrop"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="text-[9px] text-[#cfc2d6]">Scene</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeedIdx((s) => (s + 1) % SPEEDS.length)}
              className="w-10 h-10 rounded-full flex flex-col items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
              title="Playback speed"
            >
              <span className="text-xs font-bold text-[#ddb7ff] tabular-nums">
                {SPEEDS[speedIdx]}
              </span>
              <span className="text-[9px] text-[#cfc2d6]">Speed</span>
            </button>

            <button
              type="button"
              onClick={() => setAuraBoost((a) => !a)}
              className={`w-10 h-10 rounded-full flex flex-col items-center justify-center transition-colors ${
                auraBoost ? 'text-[#fbabff]' : 'text-[#988d9f]'
              }`}
              title="Toggle studio aura"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-[9px]">Aura</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              className={`w-10 h-10 rounded-full flex flex-col items-center justify-center transition-colors ${
                showGrid ? 'text-[#4cd7f6]' : 'text-[#988d9f]'
              }`}
              title="Toggle thirds grid"
            >
              <Grid3X3 className="w-4 h-4" />
              <span className="text-[9px]">Grid</span>
            </button>
          </div>

          {/* Bottom Viewfinder Footer */}
          <div
            className="relative z-20 flex items-center justify-between text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="px-3 py-1.5 rounded-full bg-[#0f0d13]/80 backdrop-blur-md text-[#f0dbff] font-medium">
              {currentFilter.name} · {SPEEDS[speedIdx]}
            </span>

            <button
              type="button"
              onClick={() => setComposerOpen((c) => !c)}
              className="px-3.5 py-1.5 rounded-full bg-[#ddb7ff] text-[#2c0051] font-semibold hover:opacity-95 transition-opacity"
            >
              {composerOpen ? 'Hide Details' : 'Next: Caption'}
            </button>
          </div>
        </div>

        {/* Studio Filters Carousel */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#cfc2d6] font-semibold">Ring Tone Filters</span>
            <span className="text-[#ddb7ff] font-medium">{currentFilter.name}</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {STUDIO_FILTERS.map((filter) => {
              const isSelected = filter.id === activeFilterId;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilterId(filter.id)}
                  className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-all min-h-[38px] ${
                    isSelected
                      ? 'bg-[#2b292f] text-[#e6e1e8] ring-1 ring-[#ddb7ff]/50 shadow-[0_0_12px_rgba(221,183,255,0.25)]'
                      : 'bg-[#1c1b20] text-[#cfc2d6] hover:bg-[#2b292f]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full bg-gradient-to-tr ${filter.swatch}`}
                  />
                  <span className="whitespace-nowrap">{filter.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Shutter & Mode Controls */}
        <div className="flex flex-col items-center gap-4 pt-1">
          <div className="w-full flex items-center justify-between px-4">
            {/* Upload from Device (Images or Videos) */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                aria-label="Upload image or video from device"
                onClick={() => fileInputRef.current?.click()}
                className="w-14 h-14 rounded-2xl bg-[#1c1b20] hover:bg-[#2b292f] ring-1 ring-[#ddb7ff]/30 flex flex-col items-center justify-center text-[#e6e1e8] active:scale-95 transition-all"
              >
                <ImagePlus className="w-5 h-5 text-[#ddb7ff]" />
                <span className="text-[10px] text-[#cfc2d6] mt-0.5">Upload</span>
              </button>
            </div>

            {/* Hero Shutter */}
            <div className="relative flex items-center justify-center">
              <div className="w-22 h-22 rounded-full p-1 bg-gradient-to-tr from-[#ddb7ff] via-[#ae05c6] to-[#fbabff] flex items-center justify-center shadow-[0_0_28px_rgba(183,109,255,0.5)]">
                <div className="w-full h-full rounded-full bg-[#0f0d13] flex items-center justify-center p-1.5">
                  <button
                    type="button"
                    aria-label="Capture frame"
                    onClick={handleShutterCapture}
                    className="w-full h-full rounded-full bg-gradient-to-br from-[#f0dbff] to-[#ddb7ff] text-[#2c0051] flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#0f0d13]/20 flex items-center justify-center">
                      <span className="w-3 h-3 rounded-full bg-[#490080]" />
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Cycle Scene */}
            <button
              type="button"
              onClick={() => {
                setUploadedPreviewUrl(null);
                setUploadedFile(undefined);
                setUploadedKind('image');
                setSceneIdx((s) => (s + 1) % SCENE_BACKDROPS.length);
              }}
              className="w-14 h-14 rounded-2xl bg-[#1c1b20] hover:bg-[#2b292f] flex flex-col items-center justify-center text-[#e6e1e8] active:scale-95 transition-all"
            >
              <RefreshCw className="w-5 h-5 text-[#ddb7ff]" />
              <span className="text-[10px] text-[#cfc2d6] mt-0.5">Cycle</span>
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center justify-center gap-6 py-1">
            {MODES.map((item) => {
              const isSelected = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  className={`text-xs font-semibold tracking-wider whitespace-nowrap flex flex-col items-center transition-colors ${
                    isSelected
                      ? 'text-[#ddb7ff]'
                      : 'text-[#cfc2d6]/65 hover:text-[#e6e1e8]'
                  }`}
                >
                  <span>{item}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-1 ${
                      isSelected
                        ? 'bg-[#ddb7ff] shadow-[0_0_6px_#ddb7ff]'
                        : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right / Composer Panel */}
      <form
        onSubmit={handleSubmitPublish}
        className={`w-full lg:w-[360px] rounded-3xl bg-[#1c1b20] p-6 flex flex-col gap-4 shadow-xl ${
          composerOpen ? 'block' : 'hidden lg:flex'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#e6e1e8]">
              Publish {mode === 'RING STORY' ? 'Story' : mode === 'REEL' ? 'Reel' : 'Post'}
            </h2>
            <p className="text-xs text-[#cfc2d6] mt-0.5">
              Ready to share directly into your RINGRAM feed
            </p>
          </div>
          {composerOpen && (
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="lg:hidden w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="studio-caption"
            className="text-xs font-semibold text-[#cfc2d6]"
          >
            Caption
          </label>
          <textarea
            id="studio-caption"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Describe the light, atmosphere, or sound..."
            className="w-full rounded-2xl bg-[#201f24] p-3.5 text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50 resize-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="studio-location"
            className="text-xs font-semibold text-[#cfc2d6]"
          >
            Location
          </label>
          <input
            id="studio-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full h-11 rounded-xl bg-[#201f24] px-3.5 text-sm text-[#e6e1e8] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-[#cfc2d6]">Category</span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-[#ddb7ff] text-[#2c0051]'
                    : 'bg-[#201f24] text-[#cfc2d6] hover:bg-[#2b292f]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isPublishing}
          className="mt-2 w-full h-12 rounded-full bg-gradient-to-r from-[#b76dff] via-[#842bd2] to-[#fbabff] disabled:opacity-60 text-[#f0dbff] text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(183,109,255,0.35)] hover:opacity-95 active:scale-[0.98] transition-all"
        >
          {isPublishing ? (
            <span>Uploading &amp; Publishing...</span>
          ) : mode === 'LIVE' ? (
            <>
              <Check className="w-4 h-4" />
              <span>Start Live Story</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Publish to RINGRAM</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
