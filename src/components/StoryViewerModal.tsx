import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Send,
  Pause,
  Play,
  Disc3,
} from 'lucide-react';
import { StorySlide } from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

interface StoryViewerModalProps {
  title: string;
  handle: string;
  avatar: string;
  slides: StorySlide[];
  onClose: () => void;
  onSendReply: (handle: string, text: string) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  title,
  handle,
  avatar,
  slides,
  onClose,
  onSendReply,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [liked, setLiked] = useState(false);
  const [reply, setReply] = useState('');

  const currentSlide = slides[slideIndex];

  useEffect(() => {
    setProgress(0);
    setLiked(false);
  }, [slideIndex]);

  useEffect(() => {
    if (paused || !currentSlide) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (slideIndex < slides.length - 1) {
            setSlideIndex((i) => i + 1);
            return 0;
          }
          onClose();
          return 100;
        }
        return prev + 2;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [paused, slideIndex, slides.length, currentSlide, onClose]);

  if (!currentSlide) return null;

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onSendReply(handle, reply.trim());
    setReply('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/95 backdrop-blur-2xl flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} story viewer`}
    >
      <div className="relative w-full max-w-[420px] h-[90dvh] max-h-[780px] rounded-3xl overflow-hidden bg-[#141318] shadow-2xl flex flex-col justify-between">
        {/* Background Media */}
        <ResilientImage
          src={currentSlide.image}
          alt={currentSlide.caption}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f0d13]/85 via-transparent to-[#0f0d13]/90 pointer-events-none" />

        {/* Top Progress & Author Header */}
        <div className="relative z-20 p-4 flex flex-col gap-3">
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <div
                key={s.id}
                className="flex-1 h-1 rounded-full bg-[#e6e1e8]/25 overflow-hidden"
              >
                <div
                  className="h-full bg-[#ddb7ff] transition-all duration-100"
                  style={{
                    width:
                      idx < slideIndex
                        ? '100%'
                        : idx === slideIndex
                        ? `${progress}%`
                        : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <ResilientImage
                src={avatar}
                alt={title}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-[#ddb7ff]/60 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#e6e1e8] truncate">
                  {title}
                </div>
                <div className="text-[11px] text-[#cfc2d6]">
                  {currentSlide.timeAgo}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={paused ? 'Resume story' : 'Pause story'}
                onClick={() => setPaused((p) => !p)}
                className="w-9 h-9 rounded-full bg-[#0f0d13]/60 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]"
              >
                {paused ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Close story viewer"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#0f0d13]/60 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {currentSlide.audioTrack && (
            <div className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0f0d13]/70 backdrop-blur-md text-[11px] text-[#e6e1e8]">
              <Disc3 className="w-3.5 h-3.5 text-[#4cd7f6] animate-spin" />
              <span>{currentSlide.audioTrack}</span>
            </div>
          )}
        </div>

        {/* Left / Right Tap Areas */}
        <div className="relative z-10 flex-1 flex items-center justify-between px-2">
          <button
            type="button"
            aria-label="Previous story slide"
            onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
            className="w-11 h-24 rounded-full flex items-center justify-start text-[#e6e1e8]/70 hover:text-[#e6e1e8]"
          >
            {slideIndex > 0 && <ChevronLeft className="w-6 h-6" />}
          </button>

          <button
            type="button"
            aria-label="Next story slide"
            onClick={() =>
              slideIndex < slides.length - 1
                ? setSlideIndex((i) => i + 1)
                : onClose()
            }
            className="w-11 h-24 rounded-full flex items-center justify-end text-[#e6e1e8]/70 hover:text-[#e6e1e8]"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom Caption & Reply */}
        <div className="relative z-20 p-4 flex flex-col gap-3">
          <p className="text-sm text-[#e6e1e8] leading-snug">
            {currentSlide.caption}
          </p>

          <form onSubmit={handleSubmitReply} className="flex items-center gap-2">
            <input
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              placeholder={`Reply to ${handle}...`}
              className="flex-1 h-11 px-4 rounded-full bg-[#1c1b20]/85 backdrop-blur-md text-xs text-[#e6e1e8] placeholder:text-[#cfc2d6]/70 focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
            />
            <button
              type="button"
              aria-label="Heart story"
              onClick={() => setLiked((l) => !l)}
              className="w-11 h-11 rounded-full bg-[#1c1b20]/85 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]"
            >
              <Heart
                className={`w-5 h-5 ${
                  liked ? 'fill-[#fbabff] text-[#fbabff]' : ''
                }`}
              />
            </button>
            <button
              type="submit"
              aria-label="Send reply"
              className="w-11 h-11 rounded-full bg-[#ddb7ff] text-[#2c0051] flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
