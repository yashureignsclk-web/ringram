import React, { useState, useRef } from 'react';
import {
  Heart,
  MessageCircle,
  Repeat2,
  Send,
  Bookmark,
  MapPin,
  Disc3,
  UserCheck,
  MoreHorizontal,
  Plus,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  Check,
  Users,
} from 'lucide-react';
import {
  CreatorProfile,
  FeedPost,
  StoryTrayItem,
  formatCompactCount,
} from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

interface HomeFeedProps {
  currentUser: CreatorProfile;
  stories: StoryTrayItem[];
  posts: FeedPost[];
  followingHandles: Set<string>;
  onOpenStory: (storyId: string) => void;
  onOpenCreateStory: () => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleRepost: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onReactEmoji: (postId: string, emoji: string) => void;
  onSharePost: (post: FeedPost) => void;
  onExploreClick: (hashtag?: string) => void;
  onSelectProfile: (handle: string) => void;
  onToggleFollow: (handle: string) => void;
}

export const HomeFeed: React.FC<HomeFeedProps> = ({
  currentUser,
  stories,
  posts,
  followingHandles,
  onOpenStory,
  onOpenCreateStory,
  onToggleLike,
  onToggleSave,
  onToggleRepost,
  onOpenComments,
  onReactEmoji,
  onSharePost,
  onExploreClick,
  onSelectProfile,
  onToggleFollow,
}) => {
  const [feedFilter, setFeedFilter] = useState<'for-you' | 'following'>('for-you');
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});
  const [heartBursts, setHeartBursts] = useState<Record<string, number>>({});
  const [openTagsPostId, setOpenTagsPostId] = useState<string | null>(null);
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);
  const lastTapRef = useRef<Record<string, number>>({});

  const visiblePosts =
    feedFilter === 'following'
      ? posts.filter(
          (p) => followingHandles.has(p.handle) || p.handle === currentUser.handle
        )
      : posts;

  const handleMediaTap = (post: FeedPost) => {
    const now = Date.now();
    const prev = lastTapRef.current[post.id] || 0;
    if (now - prev < 320) {
      if (!post.isLiked) {
        onToggleLike(post.id);
      }
      setHeartBursts((b) => ({ ...b, [post.id]: Date.now() }));
      setTimeout(() => {
        setHeartBursts((b) => {
          const next = { ...b };
          delete next[post.id];
          return next;
        });
      }, 700);
    }
    lastTapRef.current[post.id] = now;
  };

  const setSlide = (postId: string, nextIndex: number, total: number) => {
    const wrapped = (nextIndex + total) % total;
    setSlideIndexes((prev) => ({ ...prev, [postId]: wrapped }));
  };

  const getStoryRingClass = (story: StoryTrayItem) => {
    if (story.viewed) {
      return 'bg-[#36343a]';
    }
    if (story.ringColor === 'cyan') {
      return 'bg-gradient-to-tr from-[#4cd7f6] via-[#ddb7ff] to-[#fbabff] shadow-[0_0_14px_rgba(221,183,255,0.45)]';
    }
    if (story.ringColor === 'magenta') {
      return 'bg-gradient-to-tr from-[#fbabff] via-[#b76dff] to-[#ddb7ff] shadow-[0_0_12px_rgba(183,109,255,0.4)]';
    }
    if (story.ringColor === 'violet') {
      return 'bg-gradient-to-tr from-[#ddb7ff] to-[#b76dff] shadow-[0_0_10px_rgba(221,183,255,0.3)]';
    }
    return 'bg-[#36343a]';
  };

  return (
    <div className="flex flex-col w-full gap-5">
      {/* Interactive Stories Tray */}
      <section aria-label="Creator Stories" className="w-full pt-1">
        <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1.5 px-1">
          {stories.map((story) => {
            const isOwn = story.isOwn;
            return (
              <div
                key={story.id}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      isOwn && story.slides.length === 0
                        ? onOpenCreateStory()
                        : onOpenStory(story.id)
                    }
                    aria-label={
                      isOwn ? 'View or add to your story' : `View story by ${story.handle}`
                    }
                    className={`relative p-[2.5px] rounded-full transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb7ff] ${getStoryRingClass(
                      story
                    )}`}
                  >
                    <div className="p-[2px] rounded-full bg-[#0f0d13]">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-[#2b292f]">
                        <ResilientImage
                          src={isOwn ? currentUser.avatar : story.avatar}
                          alt={story.displayName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </button>

                  {isOwn && (
                    <button
                      type="button"
                      onClick={onOpenCreateStory}
                      aria-label="Add a new story"
                      className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-gradient-to-tr from-[#842bd2] to-[#fbabff] flex items-center justify-center text-[#2c0051] ring-2 ring-[#141318] hover:scale-110 active:scale-95 transition-transform"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
                    </button>
                  )}

                  {story.isLive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#0f0d13] text-[9px] font-semibold uppercase tracking-wider text-[#4cd7f6] ring-1 ring-[#4cd7f6]/40">
                      Live
                    </span>
                  )}
                </div>

                <span
                  className={`text-[11px] truncate max-w-[70px] ${
                    story.viewed || isOwn
                      ? 'text-[#cfc2d6]'
                      : 'text-[#e6e1e8] font-semibold'
                  }`}
                >
                  {isOwn ? 'Your Story' : story.displayName}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feed Mode Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Feed timeline filter"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#1c1b20]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={feedFilter === 'for-you'}
            onClick={() => setFeedFilter('for-you')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
              feedFilter === 'for-you'
                ? 'bg-[#2b292f] text-[#ddb7ff] shadow-sm'
                : 'text-[#cfc2d6] hover:text-[#e6e1e8]'
            }`}
          >
            For You
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={feedFilter === 'following'}
            onClick={() => setFeedFilter('following')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
              feedFilter === 'following'
                ? 'bg-[#2b292f] text-[#ddb7ff] shadow-sm'
                : 'text-[#cfc2d6] hover:text-[#e6e1e8]'
            }`}
          >
            Following
          </button>
        </div>

        <span className="text-xs text-[#988d9f] tabular-nums">
          {visiblePosts.length} {visiblePosts.length === 1 ? 'transmission' : 'transmissions'}
        </span>
      </div>

      {/* Empty state if Following has no posts */}
      {visiblePosts.length === 0 ? (
        <div className="rounded-3xl bg-[#1c1b20] p-8 text-center flex flex-col items-center gap-3">
          <Users className="w-8 h-8 text-[#ddb7ff]" />
          <h3 className="font-display text-lg font-semibold text-[#e6e1e8]">
            Your Following Orbit is Quiet
          </h3>
          <p className="text-sm text-[#cfc2d6] max-w-xs">
            Follow creators in Explore or switch back to For You to discover recent frames.
          </p>
          <button
            type="button"
            onClick={() => onExploreClick()}
            className="mt-1 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#b76dff] to-[#fbabff] text-[#2c0051] text-xs font-semibold hover:opacity-95 active:scale-95 transition-all"
          >
            Discover Creators
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {visiblePosts.map((post) => {
            const currentSlide = slideIndexes[post.id] || 0;
            const totalSlides = post.images.length;
            const isFollowingAuthor = followingHandles.has(post.handle);
            const burstActive = Boolean(heartBursts[post.id]);

            return (
              <article
                key={post.id}
                className="flex flex-col bg-[#1c1b20] rounded-3xl overflow-hidden shadow-[0_16px_36px_-8px_rgba(15,13,19,0.85)]"
              >
                {/* Post Header */}
                <div className="p-4 flex items-center justify-between gap-3 relative">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(post.handle)}
                      className="p-0.5 rounded-full bg-gradient-to-tr from-[#fbabff] to-[#ddb7ff] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb7ff]"
                    >
                      <div className="p-[1.5px] rounded-full bg-[#0f0d13]">
                        <ResilientImage
                          src={post.avatar}
                          alt={post.handle}
                          className="w-9 h-9 rounded-full object-cover"
                        />
                      </div>
                    </button>

                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5 text-sm">
                        <button
                          type="button"
                          onClick={() => onSelectProfile(post.handle)}
                          className="font-display font-semibold text-[#e6e1e8] hover:text-[#ddb7ff] truncate transition-colors"
                        >
                          {post.handle}
                        </button>
                        {post.verified && (
                          <BadgeCheck
                            className="w-4 h-4 text-[#ddb7ff] shrink-0"
                            aria-label="Verified creator"
                          />
                        )}
                        <span className="text-[#988d9f] text-xs shrink-0">· {post.timeAgo}</span>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-[#cfc2d6] truncate">
                        <MapPin className="w-3 h-3 text-[#4cd7f6] shrink-0" />
                        <span className="truncate">{post.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {post.handle !== currentUser.handle && (
                      <button
                        type="button"
                        onClick={() => onToggleFollow(post.handle)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
                          isFollowingAuthor
                            ? 'bg-[#2b292f] text-[#cfc2d6] hover:text-[#e6e1e8]'
                            : 'bg-[#ddb7ff]/15 text-[#ddb7ff] hover:bg-[#ddb7ff]/25'
                        }`}
                      >
                        {isFollowingAuthor ? 'Following' : 'Follow'}
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label="Post options"
                      onClick={() =>
                        setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)
                      }
                      className="w-10 h-10 flex items-center justify-center rounded-full text-[#cfc2d6] hover:text-[#e6e1e8] hover:bg-[#2b292f] transition-colors"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>

                  {openMenuPostId === post.id && (
                    <div className="absolute right-4 top-14 z-30 w-44 rounded-2xl bg-[#201f24] shadow-2xl p-1.5 flex flex-col gap-0.5 ring-1 ring-[#4d4354]/40">
                      <button
                        type="button"
                        onClick={() => {
                          onToggleSave(post.id);
                          setOpenMenuPostId(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#e6e1e8] hover:bg-[#2b292f]"
                      >
                        {post.isSaved ? 'Remove from Saved' : 'Save to Ring Vault'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSharePost(post);
                          setOpenMenuPostId(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#e6e1e8] hover:bg-[#2b292f]"
                      >
                        Share Transmission
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onExploreClick(post.category);
                          setOpenMenuPostId(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#cfc2d6] hover:bg-[#2b292f]"
                      >
                        More in {post.category}
                      </button>
                    </div>
                  )}
                </div>

                {/* Main Media Frame */}
                <div
                  onClick={() => handleMediaTap(post)}
                  className={`relative w-full ${
                    post.aspect === '4/5' ? 'aspect-[4/5]' : 'aspect-square'
                  } bg-[#0f0d13] overflow-hidden cursor-pointer select-none group`}
                >
                  <ResilientImage
                    src={post.images[currentSlide]}
                    alt={`${post.handle} post frame ${currentSlide + 1}`}
                    fallbackLabel={post.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                  />

                  {/* Audio Track Overlay */}
                  {post.audioTrack && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0f0d13]/80 backdrop-blur-xl shadow-lg max-w-[75%]">
                      <Disc3
                        className="w-3.5 h-3.5 text-[#4cd7f6] animate-spin shrink-0"
                        style={{ animationDuration: '5s' }}
                      />
                      <span className="text-[11px] font-medium text-[#e6e1e8] truncate">
                        {post.audioTrack}
                      </span>
                    </div>
                  )}

                  {/* Carousel Counter & Navigation Arrows */}
                  {totalSlides > 1 && (
                    <>
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0f0d13]/80 backdrop-blur-md text-[11px] font-semibold text-[#e6e1e8] tabular-nums">
                        {currentSlide + 1}/{totalSlides}
                      </div>

                      <button
                        type="button"
                        aria-label="Previous slide"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlide(post.id, currentSlide - 1, totalSlides);
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0f0d13]/75 backdrop-blur-md flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <button
                        type="button"
                        aria-label="Next slide"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlide(post.id, currentSlide + 1, totalSlides);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0f0d13]/75 backdrop-blur-md flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0f0d13]/75 backdrop-blur-md">
                        {post.images.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            aria-label={`Go to slide ${idx + 1}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSlide(post.id, idx, totalSlides);
                            }}
                            className={`rounded-full transition-all ${
                              idx === currentSlide
                                ? 'w-2.5 h-2 bg-[#ddb7ff] shadow-[0_0_6px_#ddb7ff]'
                                : 'w-1.5 h-1.5 bg-[#e6e1e8]/35'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  {/* Tagged Creators Button & Popover */}
                  {post.taggedCreators && post.taggedCreators.length > 0 && (
                    <div
                      className="absolute bottom-3 left-3 z-10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label="View tagged creators"
                        onClick={() =>
                          setOpenTagsPostId(openTagsPostId === post.id ? null : post.id)
                        }
                        className="w-9 h-9 rounded-full bg-[#0f0d13]/80 backdrop-blur-md flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] transition-colors"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>

                      {openTagsPostId === post.id && (
                        <div className="mt-2 px-3 py-2 rounded-xl bg-[#0f0d13]/90 backdrop-blur-xl text-xs text-[#e6e1e8] flex items-center gap-2 shadow-xl">
                          <span className="text-[#988d9f]">Tagged:</span>
                          {post.taggedCreators.map((tag) => (
                            <span key={tag} className="text-[#ddb7ff] font-semibold">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Double-tap Heart Burst */}
                  {burstActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Heart className="w-24 h-24 text-[#fbabff] fill-[#fbabff] drop-shadow-[0_0_32px_rgba(251,171,255,0.9)] animate-heart-pop" />
                    </div>
                  )}
                </div>

                {/* Post Interaction & Caption Body */}
                <div className="p-4 flex flex-col gap-3 bg-[#1c1b20]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full transition-all active:scale-95 min-h-[40px] ${
                          post.isLiked
                            ? 'bg-[#fbabff]/15 text-[#fbabff]'
                            : 'bg-[#201f24] text-[#cfc2d6] hover:bg-[#2b292f] hover:text-[#e6e1e8]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            post.isLiked ? 'fill-[#fbabff] text-[#fbabff]' : ''
                          }`}
                        />
                        <span className="text-xs font-semibold tabular-nums">
                          {formatCompactCount(post.likesCount)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenComments(post.id)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#201f24] hover:bg-[#2b292f] text-[#e6e1e8] transition-colors min-h-[40px]"
                      >
                        <MessageCircle className="w-4 h-4 text-[#cfc2d6]" />
                        <span className="text-xs font-semibold tabular-nums">
                          {post.comments.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label="Repost transmission"
                        onClick={() => onToggleRepost(post.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full transition-colors min-h-[40px] ${
                          post.isReposted
                            ? 'bg-[#4cd7f6]/15 text-[#4cd7f6]'
                            : 'bg-[#201f24] text-[#cfc2d6] hover:bg-[#2b292f] hover:text-[#ddb7ff]'
                        }`}
                      >
                        <Repeat2 className="w-4 h-4" />
                        <span className="text-xs font-semibold tabular-nums">
                          {formatCompactCount(post.repostsCount)}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label="Share post"
                        onClick={() => onSharePost(post)}
                        className="w-10 h-10 rounded-full bg-[#201f24] hover:bg-[#2b292f] flex items-center justify-center text-[#cfc2d6] hover:text-[#ddb7ff] transition-colors"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label={post.isSaved ? 'Remove bookmark' : 'Save post'}
                      onClick={() => onToggleSave(post.id)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                        post.isSaved
                          ? 'bg-[#ddb7ff]/20 text-[#ddb7ff]'
                          : 'bg-[#201f24] text-[#cfc2d6] hover:bg-[#2b292f] hover:text-[#ddb7ff]'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${post.isSaved ? 'fill-[#ddb7ff]' : ''}`}
                      />
                    </button>
                  </div>

                  {/* Caption & Clean Inline Hashtags */}
                  <div className="flex flex-col gap-1.5">
                    <p className="text-sm text-[#e6e1e8] leading-relaxed">
                      <button
                        type="button"
                        onClick={() => onSelectProfile(post.handle)}
                        className="font-semibold text-[#f0dbff] hover:underline mr-1.5"
                      >
                        {post.handle}
                      </button>
                      {post.caption}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {post.hashtags.map((tag, idx) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onExploreClick(tag)}
                          className={`hover:underline ${
                            idx % 3 === 0
                              ? 'text-[#4cd7f6]'
                              : idx % 3 === 1
                              ? 'text-[#fbabff]'
                              : 'text-[#ddb7ff]'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Comment & Emoji Resonance Row */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenComments(post.id)}
                      className="flex items-center gap-2.5 flex-1 text-left py-1.5 text-xs text-[#988d9f] hover:text-[#cfc2d6] transition-colors min-w-0"
                    >
                      <ResilientImage
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-6 h-6 rounded-full object-cover shrink-0"
                      />
                      <span className="truncate">
                        {post.comments.length > 0
                          ? `View ${post.comments.length} comment${
                              post.comments.length > 1 ? 's' : ''
                            } or add yours...`
                          : `Add a comment to ${post.handle}...`}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {(['🔥', '✨', '🔮'] as const).map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => onReactEmoji(post.id, emoji)}
                          aria-label={`React with ${emoji}`}
                          className="px-2 py-1 rounded-full bg-[#201f24] hover:bg-[#2b292f] active:scale-95 transition-all text-xs flex items-center gap-1"
                        >
                          <span>{emoji}</span>
                          <span className="text-[11px] text-[#cfc2d6] tabular-nums">
                            {post.reactions[emoji] ?? 0}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* End of Feed Catch-up Card */}
      <div className="flex flex-col items-center justify-center text-center p-7 rounded-3xl bg-[#0f0d13]/75 relative overflow-hidden">
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#b76dff] to-[#fbabff] flex items-center justify-center text-[#2c0051] mb-3 shadow-[0_0_20px_rgba(183,109,255,0.4)]">
          <Check className="w-5 h-5 stroke-[2.75]" />
        </div>
        <h3 className="font-display text-lg font-semibold text-[#e6e1e8]">
          You&apos;re All Caught Up
        </h3>
        <p className="text-sm text-[#cfc2d6] max-w-xs mt-1">
          You&apos;ve viewed all recent transmissions from your circle.
        </p>
        <button
          type="button"
          onClick={() => onExploreClick()}
          className="mt-4 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#b76dff] to-[#fbabff] text-[#2c0051] text-xs font-semibold shadow-[0_8px_24px_rgba(168,85,247,0.3)] hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
        >
          Explore Ambient Discoveries
        </button>
      </div>
    </div>
  );
};
