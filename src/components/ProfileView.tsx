import React, { useState } from 'react';
import {
  SlidersHorizontal,
  BarChart3,
  Share2,
  Grid,
  Film,
  Bookmark,
  UserCheck,
  Play,
  Heart,
  Layers,
  Pin,
  Zap,
  Infinity as InfinityIcon,
  LogOut,
  BadgeCheck,
} from 'lucide-react';
import {
  CreatorProfile,
  FeedPost,
  HighlightCollection,
  ReelItem,
  formatCompactCount,
} from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

interface ProfileViewProps {
  user: CreatorProfile;
  allPosts: FeedPost[];
  allReels: ReelItem[];
  highlights: HighlightCollection[];
  onEditProfile: () => void;
  onOpenInsights: () => void;
  onShareProfile: () => void;
  onOpenHighlight: (highlight: HighlightCollection) => void;
  onSelectPost: (post: FeedPost) => void;
  onOpenReels: () => void;
  onSignOut: () => void;
}

type ProfileTab = 'grid' | 'reels' | 'saved' | 'tagged';

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  allPosts,
  allReels,
  highlights,
  onEditProfile,
  onOpenInsights,
  onShareProfile,
  onOpenHighlight,
  onSelectPost,
  onOpenReels,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('grid');

  const savedPosts = allPosts.filter((p) => p.isSaved);
  const taggedPosts = allPosts.filter((p) =>
    p.taggedCreators?.some((t) => t.toLowerCase().includes(user.handle.toLowerCase()))
  );
  const userGridPosts = allPosts.filter((p) => p.handle === user.handle);
  const mosaicPosts = userGridPosts.length > 0 ? [...userGridPosts, ...allPosts] : allPosts;

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Creator Header Core */}
      <section className="relative rounded-3xl bg-[#1c1b20] p-6 sm:p-8 overflow-hidden">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-60 bg-gradient-to-br from-[#ddb7ff]/15 via-[#ae05c6]/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col items-center text-center">
          {/* Concentric Ring Avatar */}
          <div className="relative flex items-center justify-center p-1 mb-4">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#4cd7f6] via-[#b76dff] to-[#fbabff] opacity-85 blur-[2px] shadow-[0_0_24px_rgba(183,109,255,0.45)]" />
            <div className="relative w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-[#ddb7ff] via-[#fbabff] to-[#4cd7f6]">
              <div className="w-full h-full rounded-full p-[2px] bg-[#0f0d13]">
                <ResilientImage
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#0f0d13] flex items-center justify-center shadow-lg">
                <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#ddb7ff] to-[#fbabff] flex items-center justify-center text-[10px] text-[#490080] font-bold">
                  R
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#e6e1e8]">
              {user.name}
            </h1>
            {user.verified && (
              <BadgeCheck className="w-5 h-5 text-[#ddb7ff]" aria-label="Verified" />
            )}
          </div>

          <p className="text-xs font-medium text-[#ddb7ff] mt-0.5">
            @{user.handle} <span className="text-[#cfc2d6] font-normal">· {user.role}</span>
          </p>

          <p className="mt-3 max-w-md text-sm text-[#cfc2d6] leading-relaxed">
            {user.bio}
          </p>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-md mt-5">
            <div className="flex flex-col items-center py-3 px-2 rounded-2xl bg-[#141318]/80">
              <span className="font-display text-xl font-bold text-[#e6e1e8] tabular-nums">
                {user.postsCount + userGridPosts.length}
              </span>
              <span className="text-[11px] font-medium text-[#988d9f] uppercase tracking-wider mt-0.5">
                Posts
              </span>
            </div>

            <div className="flex flex-col items-center py-3 px-2 rounded-2xl bg-[#141318]/80 shadow-[0_0_16px_rgba(183,109,255,0.1)]">
              <div className="flex items-center gap-1">
                <span className="font-display text-xl font-bold text-[#ddb7ff] tabular-nums">
                  {formatCompactCount(user.ringersCount)}
                </span>
                <Zap className="w-3.5 h-3.5 text-[#ddb7ff] fill-[#ddb7ff]" />
              </div>
              <span className="text-[11px] font-semibold text-[#ddb7ff]/85 uppercase tracking-wider mt-0.5">
                Ringers
              </span>
            </div>

            <div className="flex flex-col items-center py-3 px-2 rounded-2xl bg-[#141318]/80">
              <span className="font-display text-xl font-bold text-[#e6e1e8] tabular-nums">
                {user.followingCount}
              </span>
              <span className="text-[11px] font-medium text-[#988d9f] uppercase tracking-wider mt-0.5">
                Following
              </span>
            </div>
          </div>

          {/* Actions Row */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full max-w-md mt-5">
            <button
              type="button"
              onClick={onEditProfile}
              className="flex-1 min-w-[120px] h-11 px-4 rounded-full bg-[#2b292f] hover:bg-[#3a383e] text-[#e6e1e8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#cfc2d6]" />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              onClick={onOpenInsights}
              className="flex-1 min-w-[120px] h-11 px-4 rounded-full bg-gradient-to-r from-[#842bd2] via-[#b76dff] to-[#fbabff] text-[#0f0d13] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_4px_18px_rgba(183,109,255,0.35)] hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Insights</span>
            </button>

            <button
              type="button"
              aria-label="Share profile"
              onClick={onShareProfile}
              className="w-11 h-11 rounded-full bg-[#2b292f] hover:bg-[#3a383e] text-[#e6e1e8] flex items-center justify-center transition-colors shrink-0"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              aria-label="Switch account or sign out"
              onClick={onSignOut}
              title="Open Sign In / Switch Orbit"
              className="w-11 h-11 rounded-full bg-[#2b292f] hover:bg-[#3a383e] text-[#cfc2d6] hover:text-[#ffb4ab] flex items-center justify-center transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Story Highlights Carousel */}
      <section aria-label="Story Highlights" className="w-full">
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1 px-1">
          {highlights.map((hl) => (
            <button
              key={hl.id}
              type="button"
              onClick={() => onOpenHighlight(hl)}
              className="flex flex-col items-center gap-1.5 shrink-0 group"
            >
              <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#ddb7ff] via-[#fbabff] to-[#4cd7f6] group-hover:scale-105 transition-transform">
                <div className="w-full h-full rounded-full p-[2px] bg-[#141318]">
                  <div className="w-full h-full rounded-full overflow-hidden relative bg-[#2b292f]">
                    <ResilientImage
                      src={hl.cover}
                      alt={hl.title}
                      className="w-full h-full object-cover"
                    />
                    {hl.isVideo && (
                      <span className="absolute inset-0 bg-[#0f0d13]/35 flex items-center justify-center">
                        <Play className="w-4 h-4 text-[#ddb7ff] fill-[#ddb7ff]" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#cfc2d6] group-hover:text-[#ddb7ff] transition-colors">
                {hl.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Content Tabs */}
      <div className="grid grid-cols-4 border-b border-[#4d4354]/30">
        {(
          [
            { id: 'grid', label: 'Grid', icon: Grid },
            { id: 'reels', label: 'Reels', icon: Film },
            { id: 'saved', label: 'Saved', icon: Bookmark },
            { id: 'tagged', label: 'Tagged', icon: UserCheck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors min-h-[44px] ${
                isActive
                  ? 'text-[#ddb7ff]'
                  : 'text-[#cfc2d6] hover:text-[#e6e1e8]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 w-10 h-0.5 rounded-full bg-gradient-to-r from-[#ddb7ff] to-[#fbabff] shadow-[0_0_8px_#ddb7ff]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Grids */}
      {activeTab === 'grid' && (
        <div className="grid grid-cols-3 gap-1.5">
          {mosaicPosts.map((post, idx) => (
            <button
              key={`${post.id}-${idx}`}
              type="button"
              onClick={() => onSelectPost(post)}
              className="relative aspect-square rounded-xl overflow-hidden bg-[#2b292f] group text-left"
            >
              <ResilientImage
                src={post.images[0]}
                alt={post.caption}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {idx === 0 && (
                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0f0d13]/80 backdrop-blur-md flex items-center justify-center text-[#ddb7ff]">
                  <Pin className="w-3 h-3 rotate-45" />
                </div>
              )}
              {post.images.length > 1 && idx !== 0 && (
                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0f0d13]/80 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]">
                  <Layers className="w-3 h-3" />
                </div>
              )}
              <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[11px] font-medium text-[#e6e1e8] drop-shadow tabular-nums">
                <Heart className="w-3 h-3 fill-[#fbabff] text-[#fbabff]" />
                <span>{formatCompactCount(post.likesCount)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'reels' && (
        <div className="grid grid-cols-3 gap-1.5">
          {allReels.map((reel) => (
            <button
              key={reel.id}
              type="button"
              onClick={onOpenReels}
              className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#2b292f] group text-left"
            >
              <ResilientImage
                src={reel.posterImage}
                alt={reel.caption}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[11px] font-medium text-[#e6e1e8] drop-shadow tabular-nums">
                <Play className="w-3 h-3 fill-[#ddb7ff] text-[#ddb7ff]" />
                <span>{formatCompactCount(reel.likesCount)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'saved' && (
        <>
          {savedPosts.length === 0 ? (
            <div className="rounded-3xl bg-[#1c1b20] p-8 text-center text-sm text-[#cfc2d6]">
              No saved transmissions yet. Tap the bookmark icon on any post to save it here.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {savedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="relative aspect-square rounded-xl overflow-hidden bg-[#2b292f] group text-left"
                >
                  <ResilientImage
                    src={post.images[0]}
                    alt={post.caption}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[11px] font-medium text-[#e6e1e8] drop-shadow tabular-nums">
                    <Bookmark className="w-3 h-3 fill-[#ddb7ff] text-[#ddb7ff]" />
                    <span>{formatCompactCount(post.likesCount)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'tagged' && (
        <>
          {taggedPosts.length === 0 ? (
            <div className="rounded-3xl bg-[#1c1b20] p-8 text-center text-sm text-[#cfc2d6]">
              No tagged posts yet.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {taggedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="relative aspect-square rounded-xl overflow-hidden bg-[#2b292f] group text-left"
                >
                  <ResilientImage
                    src={post.images[0]}
                    alt={post.caption}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute bottom-2 left-2 text-[11px] font-medium text-[#e6e1e8] drop-shadow">
                    @{post.handle}
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* End of Profile Stamp */}
      <div className="flex flex-col items-center justify-center py-4 text-center opacity-75">
        <div className="w-8 h-8 rounded-full border border-[#ddb7ff]/40 flex items-center justify-center mb-1.5">
          <InfinityIcon className="w-4 h-4 text-[#ddb7ff]" />
        </div>
        <span className="text-xs text-[#988d9f]">
          You&apos;re caught up with {user.name.split(' ')[0]}&apos;s Rings
        </span>
      </div>
    </div>
  );
};
