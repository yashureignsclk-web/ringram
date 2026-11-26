import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  MessageCircle,
  Repeat2,
  Send,
  Plus,
  Check,
  Camera,
  Disc3,
  AudioWaveform,
  ChevronUp,
  ChevronDown,
  Play,
  Pause,
  BadgeCheck,
  Music2,
} from 'lucide-react';
import { ReelItem, formatCompactCount } from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

interface ReelsViewProps {
  reels: ReelItem[];
  onToggleLike: (reelId: string) => void;
  onToggleFollow: (reelId: string) => void;
  onOpenComments: (reelId: string) => void;
  onRemixReel: (reelId: string) => void;
  onShareReel: (reel: ReelItem) => void;
  onOpenCreateReel: () => void;
}

export const ReelsView: React.FC<ReelsViewProps> = ({
  reels,
  onToggleLike,
  onToggleFollow,
  onOpenComments,
  onRemixReel,
  onShareReel,
  onOpenCreateReel,
}) => {
  const [tab, setTab] = useState<'ring' | 'following'>('ring');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(18);
  const [expandedCaption, setExpandedCaption] = useState(false);
  const [showBigHeart, setShowBigHeart] = useState(false);
  const lastTapRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const displayedReels =
    tab === 'following' ? reels.filter((r) => r.isFollowing) : reels;
  const safeIndex = Math.min(currentIndex, Math.max(0, displayedReels.length - 1));
  const activeReel = displayedReels[safeIndex];

  useEffect(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying, activeReel?.id]);

  useEffect(() => {
    if (!isPlaying || !activeReel) return;
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 0.6));
    }, 120);
    return () => clearInterval(timer);
  }, [isPlaying, activeReel]);

  useEffect(() => {
    setProgress(12);
    setExpandedCaption(false);
  }, [safeIndex, tab]);

  const handleCanvasTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 320 && activeReel) {
      if (!activeReel.isLiked) {
        onToggleLike(activeReel.id);
      }
      setShowBigHeart(true);
      setTimeout(() => setShowBigHeart(false), 680);
    } else {
      setIsPlaying((p) => !p);
    }
    lastTapRef.current = now;
  };

  const goPrev = () => {
    if (displayedReels.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + displayedReels.length) % displayedReels.length);
  };

  const goNext = () => {
    if (displayedReels.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % displayedReels.length);
  };

  if (!activeReel) {
    return (
      <div className="w-full max-w-md mx-auto rounded-3xl bg-[#1c1b20] p-10 text-center flex flex-col items-center gap-3 my-4">
        <Music2 className="w-8 h-8 text-[#ddb7ff]" />
        <h2 className="font-display text-lg font-semibold text-[#e6e1e8]">
          No Followed Reels Yet
        </h2>
        <p className="text-sm text-[#cfc2d6]">
          Switch to Ring Feed or follow creators to populate your Following reels stream.
        </p>
        <button
          type="button"
          onClick={() => setTab('ring')}
          className="mt-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#b76dff] to-[#fbabff] text-[#2c0051] text-xs font-semibold"
        >
          Switch to Ring Feed
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-4 w-full">
      {/* Main Vertical Reel Canvas */}
      <div className="relative w-full max-w-[420px] h-[calc(100dvh-160px)] lg:h-[calc(100dvh-96px)] min-h-[540px] max-h-[780px] rounded-3xl overflow-hidden shadow-2xl bg-[#0f0d13] select-none">
        {/* Background Video or Poster Visual */}
        <div
          onClick={handleCanvasTap}
          className="absolute inset-0 cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={isPlaying ? 'Pause reel or double tap to like' : 'Play reel'}
          onKeyDown={(e) => {
            if (e.key === ' ') {
              e.preventDefault();
              setIsPlaying((p) => !p);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              goNext();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              goPrev();
            }
          }}
        >
          {activeReel.videoUrl ? (
            <video
              ref={videoRef}
              src={activeReel.videoUrl}
              poster={activeReel.posterImage}
              autoPlay={isPlaying}
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <ResilientImage
              src={activeReel.posterImage}
              alt={`${activeReel.handle} reel`}
              className={`w-full h-full object-cover transition-transform duration-700 ${
                isPlaying ? 'scale-[1.03]' : 'scale-100 brightness-75'
              }`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0f0d13]/75 via-transparent to-[#0f0d13]/95 pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#0f0d13] via-[#0f0d13]/75 to-transparent pointer-events-none" />

          {/* Paused Indicator */}
          {!isPlaying && !showBigHeart && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-16 h-16 rounded-full bg-[#0f0d13]/70 backdrop-blur-xl flex items-center justify-center text-[#e6e1e8] shadow-xl">
                <Play className="w-7 h-7 fill-[#e6e1e8] ml-0.5" />
              </div>
            </div>
          )}

          {/* Double Tap Heart Pop */}
          {showBigHeart && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Heart className="w-24 h-24 text-[#fbabff] fill-[#fbabff] drop-shadow-[0_0_28px_rgba(251,171,255,0.9)] animate-heart-pop" />
            </div>
          )}
        </div>

        {/* Top Overlay Navigation Tabs */}
        <div className="absolute top-4 inset-x-0 z-20 flex items-center justify-between px-4 pointer-events-none">
          <div className="w-10 flex items-center justify-start pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 rounded-full bg-[#0f0d13]/50 backdrop-blur-md flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
          </div>

          <div className="flex items-center gap-6 pointer-events-auto">
            <button
              type="button"
              onClick={() => setTab('following')}
              className={`text-sm font-semibold tracking-wide transition-colors flex flex-col items-center whitespace-nowrap ${
                tab === 'following'
                  ? 'text-[#e6e1e8]'
                  : 'text-[#cfc2d6]/70 hover:text-[#e6e1e8]'
              }`}
            >
              <span>Following</span>
              {tab === 'following' && (
                <span className="w-5 h-1 bg-gradient-to-r from-[#ddb7ff] to-[#fbabff] rounded-full mt-1 shadow-[0_0_10px_#ddb7ff]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setTab('ring')}
              className={`text-sm font-semibold tracking-wide transition-colors flex flex-col items-center whitespace-nowrap ${
                tab === 'ring'
                  ? 'text-[#e6e1e8]'
                  : 'text-[#cfc2d6]/70 hover:text-[#e6e1e8]'
              }`}
            >
              <span>Ring Feed</span>
              {tab === 'ring' && (
                <span className="w-5 h-1 bg-gradient-to-r from-[#ddb7ff] to-[#fbabff] rounded-full mt-1 shadow-[0_0_10px_#ddb7ff]" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCreateReel}
            aria-label="Record new reel"
            className="w-10 h-10 rounded-full bg-[#0f0d13]/50 backdrop-blur-md flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors pointer-events-auto"
          >
            <Camera className="w-5 h-5" />
          </button>
        </div>

        {/* Right Floating Action Dock */}
        <div className="absolute right-3 bottom-16 z-20 flex flex-col items-center gap-3.5">
          {/* Avatar + Follow */}
          <div className="relative flex flex-col items-center mb-1">
            <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#4cd7f6] via-[#ddb7ff] to-[#fbabff] shadow-[0_0_16px_rgba(221,183,255,0.65)]">
              <ResilientImage
                src={activeReel.avatar}
                alt={activeReel.handle}
                className="w-full h-full rounded-full object-cover bg-[#141318]"
              />
            </div>
            <button
              type="button"
              aria-label={activeReel.isFollowing ? 'Unfollow creator' : 'Follow creator'}
              onClick={() => onToggleFollow(activeReel.id)}
              className={`absolute -bottom-2 w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-transform active:scale-90 ${
                activeReel.isFollowing
                  ? 'bg-[#009eb9] text-[#002f38]'
                  : 'bg-gradient-to-r from-[#b76dff] to-[#fbabff] text-[#2c0051]'
              }`}
            >
              {activeReel.isFollowing ? (
                <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              ) : (
                <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
              )}
            </button>
          </div>

          {/* Like */}
          <div className="flex flex-col items-center gap-0.5">
            <button
              type="button"
              aria-label="Like reel"
              onClick={() => onToggleLike(activeReel.id)}
              className="w-11 h-11 rounded-full bg-[#0f0d13]/55 backdrop-blur-xl flex items-center justify-center text-[#e6e1e8] hover:text-[#fbabff] active:scale-110 transition-all shadow-lg"
            >
              <Heart
                className={`w-5 h-5 ${
                  activeReel.isLiked ? 'fill-[#fbabff] text-[#fbabff]' : ''
                }`}
              />
            </button>
            <span className="text-[11px] font-medium text-[#e6e1e8] tabular-nums">
              {formatCompactCount(activeReel.likesCount)}
            </span>
          </div>

          {/* Comments */}
          <div className="flex flex-col items-center gap-0.5">
            <button
              type="button"
              aria-label="Open comments"
              onClick={() => onOpenComments(activeReel.id)}
              className="w-11 h-11 rounded-full bg-[#0f0d13]/55 backdrop-blur-xl flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] active:scale-95 transition-all shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <span className="text-[11px] font-medium text-[#e6e1e8] tabular-nums">
              {formatCompactCount(activeReel.commentsCount + activeReel.comments.length)}
            </span>
          </div>

          {/* Remix */}
          <div className="flex flex-col items-center gap-0.5">
            <button
              type="button"
              aria-label="Remix reel"
              onClick={() => onRemixReel(activeReel.id)}
              className="w-11 h-11 rounded-full bg-[#0f0d13]/55 backdrop-blur-xl flex items-center justify-center text-[#e6e1e8] hover:text-[#4cd7f6] active:scale-95 transition-all shadow-lg"
            >
              <Repeat2 className="w-5 h-5" />
            </button>
            <span className="text-[11px] font-medium text-[#e6e1e8] tabular-nums">
              {formatCompactCount(activeReel.remixesCount)}
            </span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center gap-0.5">
            <button
              type="button"
              aria-label="Share reel"
              onClick={() => onShareReel(activeReel)}
              className="w-11 h-11 rounded-full bg-[#0f0d13]/55 backdrop-blur-xl flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] active:scale-95 transition-all shadow-lg"
            >
              <Send className="w-5 h-5" />
            </button>
            <span className="text-[11px] font-medium text-[#e6e1e8]">Share</span>
          </div>

          {/* Spinning Vinyl Disc */}
          <div className="pt-1">
            <div className="w-10 h-10 rounded-full bg-[#0f0d13]/90 p-1 ring-1 ring-[#ddb7ff]/40 shadow-[0_0_14px_rgba(221,183,255,0.4)] flex items-center justify-center">
              <div
                className={`w-full h-full rounded-full overflow-hidden ${
                  isPlaying ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '4s' }}
              >
                <ResilientImage
                  src={activeReel.audioCover}
                  alt={activeReel.audioTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Caption & Audio Ticker */}
        <div className="absolute bottom-4 inset-x-0 z-20 px-4 pr-18 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-base font-bold text-[#e6e1e8]">
              @{activeReel.handle}
            </span>
            {activeReel.verified && (
              <BadgeCheck className="w-4 h-4 text-[#fbabff] shrink-0" />
            )}
            {activeReel.badge && (
              <span className="text-[11px] text-[#ddb7ff] font-medium">
                · {activeReel.badge}
              </span>
            )}
          </div>

          <p
            className={`text-sm text-[#e6e1e8]/95 leading-snug ${
              expandedCaption ? '' : 'line-clamp-2'
            }`}
          >
            {activeReel.caption}{' '}
            <span className="inline-flex flex-wrap gap-1.5 ml-1">
              {activeReel.hashtags.map((tag, idx) => (
                <span
                  key={tag}
                  className={
                    idx === 0
                      ? 'text-[#4cd7f6] font-medium'
                      : idx === 1
                      ? 'text-[#ddb7ff] font-medium'
                      : 'text-[#fbabff] font-medium'
                  }
                >
                  {tag}
                </span>
              ))}
            </span>
          </p>

          <button
            type="button"
            onClick={() => setExpandedCaption((e) => !e)}
            className="self-start text-xs font-semibold text-[#cfc2d6] hover:text-[#e6e1e8]"
          >
            {expandedCaption ? 'less' : '...more'}
          </button>

          {/* Audio Ticker */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1c1b20]/75 backdrop-blur-md max-w-[260px] shadow-md">
            <AudioWaveform className="w-3.5 h-3.5 text-[#4cd7f6] shrink-0" />
            <div className="overflow-hidden whitespace-nowrap flex-1">
              <span className="inline-block text-[11px] text-[#e6e1e8] animate-marquee">
                {activeReel.audioTitle} &nbsp;•&nbsp; {activeReel.audioTitle}
              </span>
            </div>
            <Disc3 className="w-3.5 h-3.5 text-[#ddb7ff] shrink-0" />
          </div>
        </div>

        {/* Mobile Quick Reel Switcher Arrows */}
        {displayedReels.length > 1 && (
          <div className="lg:hidden absolute left-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
            <button
              type="button"
              aria-label="Previous reel"
              onClick={goPrev}
              className="w-9 h-9 rounded-full bg-[#0f0d13]/60 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next reel"
              onClick={goNext}
              className="w-9 h-9 rounded-full bg-[#0f0d13]/60 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Bottom Progress Scrub Bar */}
        <div className="absolute bottom-0 inset-x-0 h-1 bg-[#36343a]/70 z-30">
          <div
            className="h-full bg-gradient-to-r from-[#ddb7ff] via-[#fbabff] to-[#4cd7f6] shadow-[0_0_10px_#ddb7ff] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Desktop Reel Rail Controls */}
      {displayedReels.length > 1 && (
        <div className="hidden lg:flex flex-col items-center gap-3">
          <button
            type="button"
            aria-label="Previous reel"
            onClick={goPrev}
            className="w-11 h-11 rounded-full bg-[#201f24] hover:bg-[#2b292f] flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
          >
            <ChevronUp className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center gap-1.5 py-2">
            {displayedReels.map((r, i) => (
              <button
                key={r.id}
                type="button"
                aria-label={`Select reel ${i + 1}`}
                onClick={() => setCurrentIndex(i)}
                className={`rounded-full transition-all ${
                  i === safeIndex
                    ? 'w-2 h-6 bg-[#ddb7ff] shadow-[0_0_8px_#ddb7ff]'
                    : 'w-2 h-2 bg-[#4d4354] hover:bg-[#988d9f]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Next reel"
            onClick={goNext}
            className="w-11 h-11 rounded-full bg-[#201f24] hover:bg-[#2b292f] flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
