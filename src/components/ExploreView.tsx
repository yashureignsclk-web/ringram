import React, { useState } from 'react';
import { Search, X, Heart, Layers, BadgeCheck } from 'lucide-react';
import {
  CreatorProfile,
  FeedPost,
  formatCompactCount,
} from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

interface ExploreViewProps {
  posts: FeedPost[];
  creators: CreatorProfile[];
  followingHandles: Set<string>;
  initialQuery: string;
  onClearInitialQuery: () => void;
  onSelectPost: (post: FeedPost) => void;
  onToggleFollow: (handle: string) => void;
  onSelectProfile: (handle: string) => void;
}

const CATEGORIES = [
  'All',
  'Cyber Couture',
  '3D Art',
  'Night Tokyo',
  'Synthwave',
] as const;

export const ExploreView: React.FC<ExploreViewProps> = ({
  posts,
  creators,
  followingHandles,
  initialQuery,
  onClearInitialQuery,
  onSelectPost,
  onToggleFollow,
  onSelectProfile,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeQuery = query.trim().toLowerCase();

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' || post.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!activeQuery) return true;

    return (
      post.handle.toLowerCase().includes(activeQuery) ||
      post.caption.toLowerCase().includes(activeQuery) ||
      post.location.toLowerCase().includes(activeQuery) ||
      post.hashtags.some((t) => t.toLowerCase().includes(activeQuery)) ||
      post.category.toLowerCase().includes(activeQuery)
    );
  });

  const filteredCreators = creators.filter((c) => {
    if (!activeQuery) return true;
    return (
      c.handle.toLowerCase().includes(activeQuery) ||
      c.name.toLowerCase().includes(activeQuery) ||
      c.role.toLowerCase().includes(activeQuery)
    );
  });

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="w-5 h-5 text-[#988d9f] absolute left-4 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (initialQuery) onClearInitialQuery();
          }}
          placeholder="Search creators, #hashtags, or locations..."
          className="w-full h-12 pl-12 pr-11 rounded-full bg-[#1c1b20] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50 transition-all"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              onClearInitialQuery();
            }}
            className="absolute right-2 w-9 h-9 rounded-full flex items-center justify-center text-[#988d9f] hover:text-[#e6e1e8]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[38px] ${
                isActive
                  ? 'bg-[#ddb7ff] text-[#2c0051]'
                  : 'bg-[#1c1b20] text-[#cfc2d6] hover:bg-[#2b292f] hover:text-[#e6e1e8]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Featured Creators Row */}
      {filteredCreators.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#e6e1e8]">
              Featured Ringers
            </h2>
            <span className="text-xs text-[#988d9f] tabular-nums">
              {filteredCreators.length} creators
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredCreators.map((creator) => {
              const isFollowing = followingHandles.has(creator.handle);
              return (
                <div
                  key={creator.id}
                  className="p-4 rounded-2xl bg-[#1c1b20] flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProfile(creator.handle)}
                    className="flex items-center gap-3 min-w-0 text-left"
                  >
                    <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#4cd7f6] via-[#ddb7ff] to-[#fbabff] shrink-0">
                      <ResilientImage
                        src={creator.avatar}
                        alt={creator.name}
                        className="w-11 h-11 rounded-full object-cover bg-[#0f0d13]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-semibold text-[#e6e1e8] truncate">
                          {creator.handle}
                        </span>
                        {creator.verified && (
                          <BadgeCheck className="w-3.5 h-3.5 text-[#ddb7ff] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#cfc2d6] truncate">{creator.role}</p>
                      <p className="text-[11px] text-[#988d9f] tabular-nums mt-0.5">
                        {formatCompactCount(creator.ringersCount)} Ringers
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(creator.handle)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                      isFollowing
                        ? 'bg-[#2b292f] text-[#cfc2d6] hover:text-[#e6e1e8]'
                        : 'bg-gradient-to-r from-[#b76dff] to-[#fbabff] text-[#2c0051]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Visual Grid */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#e6e1e8]">
            Ambient Discoveries
          </h2>
          <span className="text-xs text-[#988d9f] tabular-nums">
            {filteredPosts.length} frames
          </span>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="rounded-3xl bg-[#1c1b20] p-8 text-center flex flex-col items-center gap-2">
            <p className="text-sm font-semibold text-[#e6e1e8]">
              No matching transmissions
            </p>
            <p className="text-xs text-[#cfc2d6]">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
                onClearInitialQuery();
              }}
              className="mt-2 px-4 py-2 rounded-full bg-[#2b292f] text-xs font-semibold text-[#ddb7ff]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onSelectPost(post)}
                className="relative aspect-square rounded-2xl overflow-hidden bg-[#201f24] group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb7ff]"
              >
                <ResilientImage
                  src={post.images[0]}
                  alt={post.caption}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d13]/85 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

                {post.images.length > 1 && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0f0d13]/80 backdrop-blur-md flex items-center justify-center text-[#e6e1e8]">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-2 text-[11px] text-[#e6e1e8]">
                  <span className="font-semibold truncate">{post.handle}</span>
                  <span className="flex items-center gap-1 shrink-0 tabular-nums">
                    <Heart className="w-3 h-3 fill-[#fbabff] text-[#fbabff]" />
                    {formatCompactCount(post.likesCount)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
