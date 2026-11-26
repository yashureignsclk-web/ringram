import React, { useState, useEffect, useCallback } from 'react';
import {
  Home,
  Search,
  PlusSquare,
  Film,
  User,
  Bell,
  Send,
  Plus,
  LogIn,
  BadgeCheck,
  Disc3,
} from 'lucide-react';
import {
  CreatorProfile,
  FeedPost,
  HighlightCollection,
  INITIAL_HIGHLIGHTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REELS,
  INITIAL_STORIES,
  INITIAL_THREADS,
  INITIAL_USER,
  MessageThread,
  NavTab,
  NotificationItem,
  ReelItem,
  STUDIO_ASSETS,
  SUGGESTED_CREATORS,
  StorySlide,
  StoryTrayItem,
  formatCompactCount,
} from './data/ringramData';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  addCommentInSupabase,
  createPostInSupabase,
  createReelInSupabase,
  createStoryInSupabase,
  fetchCreatorProfile,
  fetchPostsFromSupabase,
  fetchReelsFromSupabase,
  fetchStoriesFromSupabase,
  fetchSuggestedProfilesFromSupabase,
  incrementReelRemixInSupabase,
  isUuid,
  signOutSupabase,
  toggleBookmarkInSupabase,
  toggleFollowInSupabase,
  togglePostLikeInSupabase,
  toggleReelLikeInSupabase,
  updateCreatorProfile,
  uploadMediaToSupabaseStorage,
} from './services/ringramSupabase';
import { RingramLogo } from './components/RingramLogo';
import { ResilientImage } from './components/ResilientImage';
import { HomeFeed } from './components/HomeFeed';
import { ReelsView } from './components/ReelsView';
import { ExploreView } from './components/ExploreView';
import { CreateStudioView, StudioMode } from './components/CreateStudioView';
import { ProfileView } from './components/ProfileView';
import { AuthView } from './components/AuthView';
import { StoryViewerModal } from './components/StoryViewerModal';
import {
  CommentsModal,
  EditProfileModal,
  InsightsModal,
  MessagesModal,
  NotificationsModal,
  PostDetailModal,
} from './components/OverlaysAndDrawers';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<CreatorProfile>(INITIAL_USER);
  const [stories, setStories] = useState<StoryTrayItem[]>(INITIAL_STORIES);
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [reels, setReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [highlights] = useState<HighlightCollection[]>(INITIAL_HIGHLIGHTS);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [threads, setThreads] = useState<MessageThread[]>(INITIAL_THREADS);
  const [creators, setCreators] =
    useState<CreatorProfile[]>(SUGGESTED_CREATORS);

  const [followingHandles, setFollowingHandles] = useState<Set<string>>(
    () => new Set(['kairo_synth', 'elena.noir', 'solaris_core'])
  );

  const [studioInitialMode, setStudioInitialMode] =
    useState<StudioMode>('RING STORY');
  const [exploreInitialQuery, setExploreInitialQuery] = useState('');

  const [activeStory, setActiveStory] = useState<{
    title: string;
    handle: string;
    avatar: string;
    slides: StorySlide[];
  } | null>(null);
  const [commentTarget, setCommentTarget] = useState<{
    kind: 'post' | 'reel';
    id: string;
  } | null>(null);
  const [detailPost, setDetailPost] = useState<FeedPost | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const unreadNotificationsCount = notifications.filter((n) => n.unread).length;
  const unreadMessagesCount = threads.filter((t) => t.unread).length;

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const hydrateFromSupabase = useCallback(async (userId: string | null) => {
    if (!isSupabaseConfigured) return;

    try {
      const [profile, suggested, dbPosts, dbStories] = await Promise.all([
        userId ? fetchCreatorProfile(userId) : Promise.resolve(null),
        fetchSuggestedProfilesFromSupabase(userId),
        fetchPostsFromSupabase(userId),
        fetchStoriesFromSupabase(userId),
      ]);

      if (profile) {
        setCurrentUser(profile);
      }
      if (suggested.creators.length > 0) {
        setCreators(suggested.creators);
      }
      if (userId) {
        setFollowingHandles(suggested.followingHandles);
      }

      const dbReels = await fetchReelsFromSupabase(
        userId,
        suggested.followingHandles
      );

      if (dbPosts.length > 0) setPosts(dbPosts);
      if (dbReels.length > 0) setReels(dbReels);
      if (dbStories.length > 0) setStories(dbStories);
    } catch (err) {
      console.error('Supabase hydration error:', err);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      const uid = session?.user?.id ?? null;
      setAuthUserId(uid);
      hydrateFromSupabase(uid);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      setAuthUserId(uid);
      hydrateFromSupabase(uid);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateFromSupabase]);

  const requireSupabaseAuthIfConfigured = (): boolean => {
    if (isSupabaseConfigured && !authUserId) {
      setShowAuthScreen(true);
      triggerToast('Sign in to sync your activity with Supabase');
      return false;
    }
    return true;
  };

  /* -------- Interaction Handlers -------- */
  const handleToggleFollow = async (handle: string) => {
    if (!requireSupabaseAuthIfConfigured()) return;

    const alreadyFollowing = followingHandles.has(handle);
    const targetCreator = creators.find((c) => c.handle === handle);

    setFollowingHandles((prev) => {
      const next = new Set(prev);
      if (alreadyFollowing) next.delete(handle);
      else next.add(handle);
      return next;
    });

    setCreators((prev) =>
      prev.map((c) =>
        c.handle === handle
          ? {
              ...c,
              isFollowing: !alreadyFollowing,
              ringersCount: alreadyFollowing
                ? Math.max(0, c.ringersCount - 1)
                : c.ringersCount + 1,
            }
          : c
      )
    );

    setCurrentUser((prev) => ({
      ...prev,
      followingCount: alreadyFollowing
        ? Math.max(0, prev.followingCount - 1)
        : prev.followingCount + 1,
    }));

    setReels((prev) =>
      prev.map((r) =>
        r.handle === handle ? { ...r, isFollowing: !alreadyFollowing } : r
      )
    );

    if (
      isSupabaseConfigured &&
      authUserId &&
      targetCreator &&
      isUuid(targetCreator.id)
    ) {
      try {
        await toggleFollowInSupabase(
          authUserId,
          targetCreator.id,
          alreadyFollowing
        );
      } catch (err) {
        console.error(err);
        triggerToast('Could not update follow status');
        return;
      }
    }

    triggerToast(
      alreadyFollowing ? `Unfollowed @${handle}` : `Following @${handle}`
    );
  };

  const handleTogglePostLike = async (postId: string) => {
    if (!requireSupabaseAuthIfConfigured()) return;

    const existing = posts.find((p) => p.id === postId);
    if (!existing) return;
    const nextLiked = !existing.isLiked;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              isLiked: nextLiked,
              likesCount: nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
            }
          : p
      )
    );
    setDetailPost((prev) =>
      prev && prev.id === postId
        ? {
            ...prev,
            isLiked: nextLiked,
            likesCount: nextLiked
              ? prev.likesCount + 1
              : Math.max(0, prev.likesCount - 1),
          }
        : prev
    );

    if (isSupabaseConfigured && authUserId && isUuid(postId)) {
      try {
        await togglePostLikeInSupabase(authUserId, postId, existing.isLiked);
      } catch (err) {
        console.error(err);
        triggerToast('Failed to update like');
      }
    }
  };

  const handleTogglePostSave = async (postId: string) => {
    if (!requireSupabaseAuthIfConfigured()) return;

    const existing = posts.find((p) => p.id === postId);
    if (!existing) return;
    const nextSavedState = !existing.isSaved;

    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isSaved: nextSavedState } : p))
    );
    setDetailPost((prev) =>
      prev && prev.id === postId ? { ...prev, isSaved: nextSavedState } : prev
    );

    if (isSupabaseConfigured && authUserId && isUuid(postId)) {
      try {
        await toggleBookmarkInSupabase(authUserId, postId, existing.isSaved);
      } catch (err) {
        console.error(err);
        triggerToast('Failed to update bookmark');
        return;
      }
    }

    triggerToast(nextSavedState ? 'Saved to Profile Vault' : 'Removed from Saved');
  };

  const handleTogglePostRepost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextReposted = !p.isReposted;
        return {
          ...p,
          isReposted: nextReposted,
          repostsCount: nextReposted
            ? p.repostsCount + 1
            : Math.max(0, p.repostsCount - 1),
        };
      })
    );
  };

  const handleReactEmoji = (postId: string, emoji: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          reactions: {
            ...p.reactions,
            [emoji]: (p.reactions[emoji] ?? 0) + 1,
          },
        };
      })
    );
  };

  const handleToggleReelLike = async (reelId: string) => {
    if (!requireSupabaseAuthIfConfigured()) return;

    const existing = reels.find((r) => r.id === reelId);
    if (!existing) return;
    const nextLiked = !existing.isLiked;

    setReels((prev) =>
      prev.map((r) =>
        r.id === reelId
          ? {
              ...r,
              isLiked: nextLiked,
              likesCount: nextLiked
                ? r.likesCount + 1
                : Math.max(0, r.likesCount - 1),
            }
          : r
      )
    );

    if (isSupabaseConfigured && authUserId && isUuid(reelId)) {
      try {
        await toggleReelLikeInSupabase(authUserId, reelId, existing.isLiked);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleReelFollow = (reelId: string) => {
    const target = reels.find((r) => r.id === reelId);
    if (!target) return;
    handleToggleFollow(target.handle);
  };

  const handleRemixReel = async (reelId: string) => {
    if (!requireSupabaseAuthIfConfigured()) return;

    setReels((prev) =>
      prev.map((r) =>
        r.id === reelId ? { ...r, remixesCount: r.remixesCount + 1 } : r
      )
    );

    if (isSupabaseConfigured && authUserId && isUuid(reelId)) {
      try {
        await incrementReelRemixInSupabase(reelId);
      } catch (err) {
        console.error(err);
      }
    }

    triggerToast('Audio frequency queued for remix in Create Studio');
  };

  const handleAddComment = async (text: string) => {
    if (!commentTarget) return;
    if (!requireSupabaseAuthIfConfigured()) return;

    let commentId = `c-${Date.now()}`;
    if (isSupabaseConfigured && authUserId && isUuid(commentTarget.id)) {
      try {
        const inserted = await addCommentInSupabase({
          userId: authUserId,
          targetKind: commentTarget.kind,
          targetId: commentTarget.id,
          body: text,
        });
        if (inserted?.id) commentId = inserted.id;
      } catch (err) {
        console.error(err);
        triggerToast('Failed to post comment');
        return;
      }
    }

    const newComment = {
      id: commentId,
      authorHandle: currentUser.handle,
      authorAvatar: currentUser.avatar,
      text,
      timeAgo: 'Just now',
      likes: 0,
    };

    if (commentTarget.kind === 'post') {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === commentTarget.id
            ? { ...p, comments: [...p.comments, newComment] }
            : p
        )
      );
    } else {
      setReels((prev) =>
        prev.map((r) =>
          r.id === commentTarget.id
            ? { ...r, comments: [...r.comments, newComment] }
            : r
        )
      );
    }
  };

  const handleOpenStory = (storyId: string) => {
    const story = stories.find((s) => s.id === storyId);
    if (!story || story.slides.length === 0) return;

    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, viewed: true } : s))
    );

    setActiveStory({
      title: story.isOwn ? 'Your Story' : story.displayName,
      handle: story.handle,
      avatar: story.isOwn ? currentUser.avatar : story.avatar,
      slides: story.slides,
    });
  };

  const handleSendStoryReply = (handle: string, text: string) => {
    const existing = threads.find((t) => t.handle === handle);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (existing) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === existing.id
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  { id: `m-${Date.now()}`, sender: 'me', text, time: nowTime },
                ],
              }
            : t
        )
      );
    }
    triggerToast(`Reply sent to @${handle}`);
  };

  const handleSendDirectMessage = (threadId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: false,
              messages: [
                ...t.messages,
                { id: `m-${Date.now()}`, sender: 'me', text, time: nowTime },
              ],
            }
          : t
      )
    );
  };

  const handlePublishFromStudio = async (payload: {
    mode: StudioMode;
    image: string;
    file?: File;
    mediaKind: 'image' | 'video';
    caption: string;
    location: string;
    category: FeedPost['category'];
    audioTrack: string;
    aspect: '4/5' | '1/1';
  }) => {
    if (!requireSupabaseAuthIfConfigured()) return;

    let finalMediaUrl = payload.image;
    let finalMediaKind = payload.mediaKind;

    if (isSupabaseConfigured && authUserId && payload.file) {
      try {
        const uploaded = await uploadMediaToSupabaseStorage(
          payload.file,
          authUserId
        );
        finalMediaUrl = uploaded.publicUrl;
        finalMediaKind = uploaded.mediaKind;
      } catch (err) {
        triggerToast(
          err instanceof Error ? err.message : 'Media upload failed'
        );
        return;
      }
    }

    if (payload.mode === 'RING STORY' || payload.mode === 'LIVE') {
      let storyId = `own-${Date.now()}`;
      if (isSupabaseConfigured && authUserId) {
        try {
          const inserted = await createStoryInSupabase({
            userId: authUserId,
            mediaUrl: finalMediaUrl,
            caption: payload.caption,
            audioTrack: payload.audioTrack,
            isLive: payload.mode === 'LIVE',
          });
          if (inserted?.id) storyId = inserted.id;
        } catch (err) {
          console.error(err);
          triggerToast('Failed to save story');
          return;
        }
      }

      const newSlide: StorySlide = {
        id: storyId,
        image: finalMediaUrl,
        caption: payload.caption,
        timeAgo: 'Just now',
        audioTrack: payload.audioTrack,
      };
      setStories((prev) =>
        prev.map((s) =>
          s.isOwn
            ? {
                ...s,
                viewed: false,
                isLive: payload.mode === 'LIVE',
                slides: [newSlide, ...s.slides],
              }
            : s
        )
      );
      setActiveTab('home');
      triggerToast(
        payload.mode === 'LIVE' ? 'Live Story published!' : 'Added to Your Story'
      );
      return;
    }

    if (payload.mode === 'REEL') {
      let reelId = `reel-${Date.now()}`;
      const isVideo = finalMediaKind === 'video';
      if (isSupabaseConfigured && authUserId) {
        try {
          const inserted = await createReelInSupabase({
            userId: authUserId,
            videoUrl: isVideo ? finalMediaUrl : undefined,
            posterUrl: isVideo ? STUDIO_ASSETS.solarisReelImg : finalMediaUrl,
            caption: payload.caption,
            audioTitle: payload.audioTrack,
          });
          if (inserted?.id) reelId = inserted.id;
        } catch (err) {
          console.error(err);
          triggerToast('Failed to save reel');
          return;
        }
      }

      const newReel: ReelItem = {
        id: reelId,
        handle: currentUser.handle,
        avatar: currentUser.avatar,
        verified: currentUser.verified,
        badge: 'Creator',
        videoUrl: isVideo ? finalMediaUrl : undefined,
        posterImage: isVideo ? STUDIO_ASSETS.solarisReelImg : finalMediaUrl,
        caption: payload.caption,
        hashtags: ['#ringram', '#studio', '#nocturnal'],
        audioTitle: payload.audioTrack,
        audioCover: isVideo ? STUDIO_ASSETS.kairoPrismImg : finalMediaUrl,
        likesCount: 0,
        isLiked: false,
        isFollowing: true,
        commentsCount: 0,
        remixesCount: 0,
        comments: [],
      };
      setReels((prev) => [newReel, ...prev]);
      setActiveTab('reels');
      triggerToast('Reel published to Ring Feed');
      return;
    }

    let postId = `post-${Date.now()}`;
    if (isSupabaseConfigured && authUserId) {
      try {
        const inserted = await createPostInSupabase({
          userId: authUserId,
          caption: payload.caption,
          location: payload.location,
          category: payload.category,
          aspect: payload.aspect,
          mediaUrls: [finalMediaUrl],
          audioTrack: payload.audioTrack,
        });
        if (inserted?.id) postId = inserted.id;
      } catch (err) {
        console.error(err);
        triggerToast('Failed to publish post');
        return;
      }
    }

    const newPost: FeedPost = {
      id: postId,
      creatorId: currentUser.id,
      handle: currentUser.handle,
      avatar: currentUser.avatar,
      verified: currentUser.verified,
      timeAgo: 'Just now',
      location: payload.location,
      category: payload.category,
      images: [finalMediaUrl],
      aspect: payload.aspect,
      audioTrack: payload.audioTrack,
      caption: payload.caption,
      hashtags: ['#RINGRAM', '#StudioCapture'],
      likesCount: 0,
      isLiked: false,
      isSaved: false,
      isReposted: false,
      repostsCount: 0,
      comments: [],
      reactions: { '🔥': 0, '✨': 0, '🔮': 0 },
    };
    setPosts((prev) => [newPost, ...prev]);
    setActiveTab('home');
    triggerToast('Post published to Home Feed');
  };

  if (showAuthScreen) {
    return (
      <AuthView
        onAuthenticated={(handle) => {
          if (handle) {
            setCurrentUser((prev) => ({
              ...prev,
              handle: handle.replace(/^@/, ''),
            }));
          }
          setShowAuthScreen(false);
          triggerToast('Orbit synced');
        }}
        onCancel={() => setShowAuthScreen(false)}
      />
    );
  }

  const activeCommentsList = commentTarget
    ? commentTarget.kind === 'post'
      ? posts.find((p) => p.id === commentTarget.id)?.comments ?? []
      : reels.find((r) => r.id === commentTarget.id)?.comments ?? []
    : [];

  const activeCommentsTitle = commentTarget
    ? commentTarget.kind === 'post'
      ? `Comments · @${posts.find((p) => p.id === commentTarget.id)?.handle ?? ''}`
      : `Reel Comments · @${
          reels.find((r) => r.id === commentTarget.id)?.handle ?? ''
        }`
    : 'Comments';

  return (
    <div className="min-h-screen bg-[#141318] text-[#e6e1e8] flex flex-col">
      {/* Mobile Top App Bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 px-4 bg-[#0f0d13]/85 backdrop-blur-xl flex items-center justify-between border-b border-[#4d4354]/20">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2 shrink-0"
        >
          <RingramLogo className="w-7 h-7" />
          <span className="font-display text-lg font-bold tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-[#ddb7ff] via-[#fbabff] to-[#b76dff] whitespace-nowrap">
            RINGRAM
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setShowNotifications(true)}
            className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] hover:bg-[#2b292f]/60 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#ddb7ff] ring-2 ring-[#0f0d13]" />
            )}
          </button>

          <button
            type="button"
            aria-label="Messages"
            onClick={() => setShowMessages(true)}
            className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#e6e1e8] hover:text-[#ddb7ff] hover:bg-[#2b292f]/60 transition-colors"
          >
            <Send className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#4cd7f6] ring-2 ring-[#0f0d13]" />
            )}
          </button>

          <button
            type="button"
            aria-label="Open profile"
            onClick={() => setActiveTab('profile')}
            className="ml-1 w-9 h-9 rounded-full overflow-hidden ring-2 ring-[#ddb7ff]/40 shrink-0"
          >
            <ResilientImage
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* Main Responsive Container */}
      <div className="flex-1 w-full max-w-7xl mx-auto flex gap-8 px-4 sm:px-6 lg:px-8 pt-4 pb-24 lg:py-6">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden lg:flex flex-col justify-between w-60 shrink-0 sticky top-6 h-[calc(100vh-3rem)]">
          <div className="flex flex-col gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 px-2 text-left"
            >
              <RingramLogo className="w-8 h-8" />
              <span className="font-display text-2xl font-bold tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-[#ddb7ff] via-[#fbabff] to-[#b76dff] whitespace-nowrap">
                RINGRAM
              </span>
            </button>

            <nav aria-label="Primary Navigation" className="flex flex-col gap-1.5">
              {(
                [
                  { id: 'home', label: 'Home Feed', icon: Home },
                  { id: 'explore', label: 'Explore', icon: Search },
                  { id: 'reels', label: 'Reels', icon: Film },
                  { id: 'create', label: 'Create Studio', icon: PlusSquare },
                  { id: 'profile', label: 'Profile Hub', icon: User },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full h-12 px-4 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2b292f] text-[#ddb7ff]'
                        : 'text-[#cfc2d6] hover:bg-[#1c1b20] hover:text-[#e6e1e8]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowNotifications(true)}
                className="w-full h-12 px-4 rounded-2xl flex items-center justify-between text-sm font-semibold text-[#cfc2d6] hover:bg-[#1c1b20] hover:text-[#e6e1e8] transition-colors whitespace-nowrap"
              >
                <span className="flex items-center gap-3">
                  <Bell className="w-5 h-5 shrink-0" />
                  <span>Activity</span>
                </span>
                {unreadNotificationsCount > 0 && (
                  <span className="text-xs font-bold text-[#ddb7ff] tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowMessages(true)}
                className="w-full h-12 px-4 rounded-2xl flex items-center justify-between text-sm font-semibold text-[#cfc2d6] hover:bg-[#1c1b20] hover:text-[#e6e1e8] transition-colors whitespace-nowrap"
              >
                <span className="flex items-center gap-3">
                  <Send className="w-5 h-5 shrink-0" />
                  <span>Messages</span>
                </span>
                {unreadMessagesCount > 0 && (
                  <span className="text-xs font-bold text-[#4cd7f6] tabular-nums">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>
            </nav>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="p-3 rounded-2xl bg-[#1c1b20] hover:bg-[#201f24] flex items-center gap-3 text-left transition-colors"
            >
              <ResilientImage
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[#ddb7ff]/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#e6e1e8] truncate">
                  {currentUser.name}
                </div>
                <div className="text-xs text-[#988d9f] truncate">
                  @{currentUser.handle}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowAuthScreen(true)}
              className="w-full h-10 px-3 rounded-xl bg-[#1c1b20] hover:bg-[#2b292f] text-xs font-semibold text-[#cfc2d6] hover:text-[#ddb7ff] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {authUserId ? 'Switch Orbit ID' : 'Orbit Login / Sign Up'}
              </span>
            </button>
          </div>
        </aside>

        {/* Center Main Stage */}
        <main className="flex-1 min-w-0 flex justify-center">
          <div
            className={`w-full ${
              activeTab === 'home'
                ? 'max-w-[580px]'
                : activeTab === 'create' || activeTab === 'reels'
                ? 'max-w-4xl'
                : 'max-w-3xl'
            }`}
          >
            {activeTab === 'home' && (
              <HomeFeed
                currentUser={currentUser}
                stories={stories}
                posts={posts}
                followingHandles={followingHandles}
                onOpenStory={handleOpenStory}
                onOpenCreateStory={() => {
                  setStudioInitialMode('RING STORY');
                  setActiveTab('create');
                }}
                onToggleLike={handleTogglePostLike}
                onToggleSave={handleTogglePostSave}
                onToggleRepost={handleTogglePostRepost}
                onOpenComments={(postId) =>
                  setCommentTarget({ kind: 'post', id: postId })
                }
                onReactEmoji={handleReactEmoji}
                onSharePost={(post) =>
                  triggerToast(`Copied link to @${post.handle}'s transmission`)
                }
                onExploreClick={(tag) => {
                  setExploreInitialQuery(tag || '');
                  setActiveTab('explore');
                }}
                onSelectProfile={(handle) => {
                  if (handle === currentUser.handle) {
                    setActiveTab('profile');
                  } else {
                    setExploreInitialQuery(handle);
                    setActiveTab('explore');
                  }
                }}
                onToggleFollow={handleToggleFollow}
              />
            )}

            {activeTab === 'explore' && (
              <ExploreView
                posts={posts}
                creators={creators}
                followingHandles={followingHandles}
                initialQuery={exploreInitialQuery}
                onClearInitialQuery={() => setExploreInitialQuery('')}
                onSelectPost={(post) => setDetailPost(post)}
                onToggleFollow={handleToggleFollow}
                onSelectProfile={(handle) => {
                  if (handle === currentUser.handle) {
                    setActiveTab('profile');
                  } else {
                    setExploreInitialQuery(handle);
                  }
                }}
              />
            )}

            {activeTab === 'create' && (
              <CreateStudioView
                initialMode={studioInitialMode}
                onClose={() => setActiveTab('home')}
                onPublish={handlePublishFromStudio}
              />
            )}

            {activeTab === 'reels' && (
              <ReelsView
                reels={reels}
                onToggleLike={handleToggleReelLike}
                onToggleFollow={handleToggleReelFollow}
                onOpenComments={(reelId) =>
                  setCommentTarget({ kind: 'reel', id: reelId })
                }
                onRemixReel={handleRemixReel}
                onShareReel={(reel) =>
                  triggerToast(`Shared @${reel.handle}'s reel link`)
                }
                onOpenCreateReel={() => {
                  setStudioInitialMode('REEL');
                  setActiveTab('create');
                }}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                user={currentUser}
                allPosts={posts}
                allReels={reels}
                highlights={highlights}
                onEditProfile={() => setShowEditProfile(true)}
                onOpenInsights={() => setShowInsights(true)}
                onShareProfile={() =>
                  triggerToast(`Copied ringram.io/@${currentUser.handle}`)
                }
                onOpenHighlight={(hl) =>
                  setActiveStory({
                    title: hl.title,
                    handle: currentUser.handle,
                    avatar: currentUser.avatar,
                    slides: hl.slides,
                  })
                }
                onSelectPost={(post) => setDetailPost(post)}
                onOpenReels={() => setActiveTab('reels')}
                onSignOut={async () => {
                  if (isSupabaseConfigured && authUserId) {
                    await signOutSupabase();
                    setAuthUserId(null);
                    setCurrentUser(INITIAL_USER);
                  }
                  setShowAuthScreen(true);
                }}
              />
            )}
          </div>
        </main>

        {/* Desktop Right Discovery Sidebar on Home Feed */}
        {activeTab === 'home' && (
          <aside className="hidden xl:flex flex-col gap-5 w-76 shrink-0 sticky top-6 self-start">
            <div className="rounded-3xl bg-[#1c1b20] p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-[#e6e1e8]">
                  Active Ringers
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore')}
                  className="text-xs font-semibold text-[#ddb7ff] hover:text-[#f0dbff]"
                >
                  See all
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {creators.map((creator) => {
                  const isFollowing = followingHandles.has(creator.handle);
                  return (
                    <div
                      key={creator.id}
                      className="flex items-center justify-between gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setExploreInitialQuery(creator.handle);
                          setActiveTab('explore');
                        }}
                        className="flex items-center gap-2.5 min-w-0 text-left"
                      >
                        <ResilientImage
                          src={creator.avatar}
                          alt={creator.name}
                          className="w-9 h-9 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-semibold text-[#e6e1e8] truncate">
                              {creator.handle}
                            </span>
                            {creator.verified && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#ddb7ff] shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#988d9f] tabular-nums truncate">
                            {formatCompactCount(creator.ringersCount)} Ringers
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFollow(creator.handle)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isFollowing
                            ? 'bg-[#2b292f] text-[#cfc2d6]'
                            : 'bg-[#ddb7ff] text-[#2c0051]'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-[#1c1b20] p-5 flex flex-col gap-3">
              <h2 className="font-display text-sm font-semibold text-[#e6e1e8]">
                Trending Audio
              </h2>
              {[
                { title: 'Sora · Lumina (Original Mix)', uses: '18.4K reels' },
                { title: 'Solaris · Midnight Chroma', uses: '12.1K reels' },
                { title: 'Kairo · Subharmonic 04', uses: '6.8K reels' },
              ].map((track) => (
                <button
                  key={track.title}
                  type="button"
                  onClick={() => setActiveTab('reels')}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#141318] hover:bg-[#201f24] text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Disc3 className="w-4 h-4 text-[#4cd7f6] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#e6e1e8] truncate">
                        {track.title}
                      </div>
                      <div className="text-[11px] text-[#988d9f] tabular-nums">
                        {track.uses}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Bottom Floating Pill Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-2 inset-x-0 z-40 px-4 pointer-events-none"
      >
        <div className="max-w-md mx-auto pointer-events-auto h-14 rounded-full bg-[#0f0d13]/90 backdrop-blur-2xl px-3 flex items-center justify-between shadow-[0_12px_32px_-4px_rgba(183,109,255,0.25),0_0_0_1px_rgba(221,183,255,0.15)]">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center w-12 h-11 gap-0.5 transition-colors ${
              activeTab === 'home' ? 'text-[#ddb7ff]' : 'text-[#cfc2d6]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-medium">Home</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className={`flex flex-col items-center justify-center w-12 h-11 gap-0.5 transition-colors ${
              activeTab === 'explore' ? 'text-[#ddb7ff]' : 'text-[#cfc2d6]'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px] font-medium">Explore</span>
          </button>

          <button
            type="button"
            aria-label="Create Studio"
            onClick={() => {
              setStudioInitialMode('RING STORY');
              setActiveTab('create');
            }}
            className="-mt-4 w-12 h-12 rounded-full bg-gradient-to-tr from-[#842bd2] via-[#b76dff] to-[#fbabff] p-0.5 shadow-[0_0_20px_rgba(183,109,255,0.6)] active:scale-95 transition-transform flex items-center justify-center"
          >
            <span className="w-full h-full rounded-full bg-[#0f0d13]/85 flex items-center justify-center">
              <Plus className="w-6 h-6 text-[#ddb7ff] stroke-[2.5]" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reels')}
            className={`flex flex-col items-center justify-center w-12 h-11 gap-0.5 transition-colors ${
              activeTab === 'reels' ? 'text-[#ddb7ff]' : 'text-[#cfc2d6]'
            }`}
          >
            <Film className="w-5 h-5" />
            <span className="text-[10px] font-medium">Reels</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center w-12 h-11 gap-0.5 transition-colors ${
              activeTab === 'profile' ? 'text-[#ddb7ff]' : 'text-[#cfc2d6]'
            }`}
          >
            <span className="p-[1.5px] rounded-full bg-gradient-to-tr from-[#4cd7f6] via-[#ddb7ff] to-[#fbabff]">
              <ResilientImage
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-5 h-5 rounded-full object-cover"
              />
            </span>
            <span className="text-[10px] font-medium">Profile</span>
          </button>
        </div>
      </nav>

      {/* Modals & Drawers */}
      {activeStory && (
        <StoryViewerModal
          title={activeStory.title}
          handle={activeStory.handle}
          avatar={activeStory.avatar}
          slides={activeStory.slides}
          onClose={() => setActiveStory(null)}
          onSendReply={handleSendStoryReply}
        />
      )}

      {commentTarget && (
        <CommentsModal
          title={activeCommentsTitle}
          comments={activeCommentsList}
          currentUser={currentUser}
          onClose={() => setCommentTarget(null)}
          onAddComment={handleAddComment}
        />
      )}

      {detailPost && (
        <PostDetailModal
          post={detailPost}
          onClose={() => setDetailPost(null)}
          onToggleLike={handleTogglePostLike}
          onToggleSave={handleTogglePostSave}
          onToggleRepost={handleTogglePostRepost}
          onOpenComments={(postId) =>
            setCommentTarget({ kind: 'post', id: postId })
          }
        />
      )}

      {showNotifications && (
        <NotificationsModal
          notifications={notifications}
          followingHandles={followingHandles}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onToggleFollow={handleToggleFollow}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {showMessages && (
        <MessagesModal
          threads={threads}
          onSendMessage={handleSendDirectMessage}
          onClose={() => setShowMessages(false)}
        />
      )}

      {showEditProfile && (
        <EditProfileModal
          user={currentUser}
          onSave={async (updates) => {
            if (isSupabaseConfigured && authUserId) {
              try {
                await updateCreatorProfile(authUserId, updates);
              } catch (err) {
                console.error(err);
                triggerToast('Failed to update profile in Supabase');
                return;
              }
            }
            setCurrentUser((prev) => ({ ...prev, ...updates }));
            triggerToast('Profile updated');
          }}
          onClose={() => setShowEditProfile(false)}
        />
      )}

      {showInsights && (
        <InsightsModal
          user={currentUser}
          onClose={() => setShowInsights(false)}
        />
      )}

      {/* Subtle Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#2b292f] text-[#f0dbff] text-xs font-semibold shadow-2xl ring-1 ring-[#ddb7ff]/30 whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
