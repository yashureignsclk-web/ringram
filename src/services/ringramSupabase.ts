import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  CommentItem,
  CreatorProfile,
  FeedPost,
  ReelItem,
  STUDIO_ASSETS,
  StoryTrayItem,
} from '../data/ringramData';

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

/* ---------------- Authentication ---------------- */

export async function signUpWithSupabase(params: {
  email: string;
  password: string;
  handle: string;
  name: string;
}) {
  if (!supabase) {
    throw new Error('Supabase environment variables are not configured.');
  }

  const cleanHandle = params.handle.replace(/^@/, '').trim().toLowerCase();
  const { data, error } = await supabase.auth.signUp({
    email: params.email.trim(),
    password: params.password,
    options: {
      data: {
        handle: cleanHandle,
        name: params.name.trim() || cleanHandle,
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signInWithSupabase(email: string, password: string) {
  if (!supabase) {
    throw new Error('Supabase environment variables are not configured.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signInWithOAuthSupabase(provider: 'google' | 'apple') {
  if (!supabase) {
    throw new Error('Supabase environment variables are not configured.');
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) throw error;
  return data;
}

export async function signOutSupabase() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/* ---------------- Profiles & Follows ---------------- */

interface DbProfileRow {
  id: string;
  handle: string;
  name: string;
  role: string;
  bio: string;
  avatar_url: string | null;
  verified: boolean;
}

export async function fetchCreatorProfile(
  userId: string
): Promise<CreatorProfile | null> {
  if (!supabase) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, handle, name, role, bio, avatar_url, verified')
    .eq('id', userId)
    .maybeSingle<DbProfileRow>();

  if (error) throw error;
  if (!profile) return null;

  const [postsCountRes, ringersCountRes, followingCountRes] = await Promise.all([
    supabase
      .from('posts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('follows')
      .select('follower_id', { count: 'exact', head: true })
      .eq('following_id', userId),
    supabase
      .from('follows')
      .select('following_id', { count: 'exact', head: true })
      .eq('follower_id', userId),
  ]);

  return {
    id: profile.id,
    handle: profile.handle,
    name: profile.name,
    role: profile.role,
    bio: profile.bio,
    avatar: profile.avatar_url || STUDIO_ASSETS.mayaAvatarImg,
    verified: profile.verified,
    postsCount: postsCountRes.count ?? 0,
    ringersCount: ringersCountRes.count ?? 0,
    followingCount: followingCountRes.count ?? 0,
    isFollowing: false,
  };
}

export async function updateCreatorProfile(
  userId: string,
  updates: { name: string; role: string; bio: string }
) {
  if (!supabase) return;
  const { error } = await supabase
    .from('profiles')
    .update({
      name: updates.name,
      role: updates.role,
      bio: updates.bio,
    })
    .eq('id', userId);

  if (error) throw error;
}

export async function fetchSuggestedProfilesFromSupabase(
  currentUserId: string | null
): Promise<{ creators: CreatorProfile[]; followingHandles: Set<string> }> {
  if (!supabase) {
    return { creators: [], followingHandles: new Set() };
  }

  let query = supabase
    .from('profiles')
    .select('id, handle, name, role, bio, avatar_url, verified')
    .limit(12);

  if (currentUserId) {
    query = query.neq('id', currentUserId);
  }

  const { data: rows, error } = await query.returns<DbProfileRow[]>();
  if (error) throw error;

  const followingIds = new Set<string>();
  if (currentUserId) {
    const { data: followRows, error: followErr } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', currentUserId);
    if (followErr) throw followErr;
    followRows?.forEach((r) => followingIds.add(r.following_id));
  }

  const followingHandles = new Set<string>();
  const creators: CreatorProfile[] = (rows || []).map((row) => {
    const isFollowing = followingIds.has(row.id);
    if (isFollowing) followingHandles.add(row.handle);
    return {
      id: row.id,
      handle: row.handle,
      name: row.name,
      role: row.role,
      bio: row.bio,
      avatar: row.avatar_url || STUDIO_ASSETS.kairoAvatarImg,
      verified: row.verified,
      ringersCount: 0,
      followingCount: 0,
      postsCount: 0,
      isFollowing,
    };
  });

  return { creators, followingHandles };
}

export async function toggleFollowInSupabase(
  followerId: string,
  followingId: string,
  currentlyFollowing: boolean
) {
  if (!supabase) return;
  if (currentlyFollowing) {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('follows')
      .insert({ follower_id: followerId, following_id: followingId });
    if (error) throw error;
  }
}

/* ---------------- Storage Uploads ---------------- */

export async function uploadMediaToSupabaseStorage(
  file: File,
  userId: string
): Promise<{ publicUrl: string; mediaKind: 'image' | 'video' }> {
  if (!supabase) {
    throw new Error('Supabase Storage is not configured.');
  }

  const isImage = IMAGE_MIME_TYPES.has(file.type);
  const isVideo = VIDEO_MIME_TYPES.has(file.type);

  if (!isImage && !isVideo) {
    throw new Error(
      'Unsupported file format. Upload JPEG, PNG, WebP, GIF, MP4, WebM, or MOV.'
    );
  }

  if (isImage && file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds the 10 MB upload limit.');
  }
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error('Video exceeds the 50 MB upload limit.');
  }

  const bucket = isVideo ? 'ringram-videos' : 'ringram-images';
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-64);
  const storagePath = `${userId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(storagePath);

  return {
    publicUrl,
    mediaKind: isVideo ? 'video' : 'image',
  };
}

/* ---------------- Posts, Likes, Comments, Bookmarks ---------------- */

interface DbPostRow {
  id: string;
  user_id: string;
  caption: string;
  location: string;
  category: FeedPost['category'];
  aspect: '4/5' | '1/1';
  media_urls: string[];
  audio_track: string | null;
  hashtags: string[];
  tagged_creators: string[];
  created_at: string;
  profiles: DbProfileRow | null;
  likes: { user_id: string }[];
  comments: {
    id: string;
    body: string;
    created_at: string;
    profiles: DbProfileRow | null;
  }[];
}

export async function fetchPostsFromSupabase(
  currentUserId: string | null
): Promise<FeedPost[]> {
  if (!supabase) return [];

  const { data: postRows, error } = await supabase
    .from('posts')
    .select(
      `
      id, user_id, caption, location, category, aspect, media_urls, audio_track, hashtags, tagged_creators, created_at,
      profiles:user_id (id, handle, name, role, bio, avatar_url, verified),
      likes (user_id),
      comments (
        id, body, created_at,
        profiles:user_id (id, handle, name, role, bio, avatar_url, verified)
      )
    `
    )
    .order('created_at', { ascending: false })
    .limit(30)
    .returns<DbPostRow[]>();

  if (error) throw error;

  const bookmarkedPostIds = new Set<string>();
  if (currentUserId) {
    const { data: bmRows, error: bmErr } = await supabase
      .from('bookmarks')
      .select('post_id')
      .eq('user_id', currentUserId);
    if (bmErr) throw bmErr;
    bmRows?.forEach((b) => bookmarkedPostIds.add(b.post_id));
  }

  return (postRows || []).map((row) => {
    const author = row.profiles;
    const likes = row.likes || [];
    const comments: CommentItem[] = (row.comments || []).map((c) => ({
      id: c.id,
      authorHandle: c.profiles?.handle || 'ringer',
      authorAvatar: c.profiles?.avatar_url || STUDIO_ASSETS.mayaAvatarImg,
      text: c.body,
      timeAgo: formatRelativeTime(c.created_at),
      likes: 0,
    }));

    return {
      id: row.id,
      creatorId: row.user_id,
      handle: author?.handle || 'ringer',
      avatar: author?.avatar_url || STUDIO_ASSETS.mayaAvatarImg,
      verified: Boolean(author?.verified),
      timeAgo: formatRelativeTime(row.created_at),
      location: row.location || 'RINGRAM Studio',
      category: row.category,
      images: row.media_urls,
      aspect: row.aspect,
      audioTrack: row.audio_track || undefined,
      taggedCreators: row.tagged_creators,
      caption: row.caption,
      hashtags: row.hashtags,
      likesCount: likes.length,
      isLiked: currentUserId
        ? likes.some((l) => l.user_id === currentUserId)
        : false,
      isSaved: bookmarkedPostIds.has(row.id),
      isReposted: false,
      repostsCount: 0,
      comments,
      reactions: { '🔥': 0, '✨': 0, '🔮': 0 },
    };
  });
}

export async function createPostInSupabase(params: {
  userId: string;
  caption: string;
  location: string;
  category: FeedPost['category'];
  aspect: '4/5' | '1/1';
  mediaUrls: string[];
  audioTrack?: string;
  hashtags?: string[];
}) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: params.userId,
      caption: params.caption,
      location: params.location,
      category: params.category,
      aspect: params.aspect,
      media_urls: params.mediaUrls,
      audio_track: params.audioTrack || null,
      hashtags: params.hashtags || ['#RINGRAM', '#StudioCapture'],
    })
    .select('id, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function togglePostLikeInSupabase(
  userId: string,
  postId: string,
  currentlyLiked: boolean
) {
  if (!supabase) return;
  if (currentlyLiked) {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('likes')
      .insert({ user_id: userId, post_id: postId });
    if (error) throw error;
  }
}

export async function toggleBookmarkInSupabase(
  userId: string,
  postId: string,
  currentlySaved: boolean
) {
  if (!supabase) return;
  if (currentlySaved) {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('bookmarks')
      .insert({ user_id: userId, post_id: postId });
    if (error) throw error;
  }
}

export async function addCommentInSupabase(params: {
  userId: string;
  targetKind: 'post' | 'reel';
  targetId: string;
  body: string;
}) {
  if (!supabase) return null;
  const payload = {
    user_id: params.userId,
    post_id: params.targetKind === 'post' ? params.targetId : null,
    reel_id: params.targetKind === 'reel' ? params.targetId : null,
    body: params.body,
  };

  const { data, error } = await supabase
    .from('comments')
    .insert(payload)
    .select('id, created_at')
    .single();

  if (error) throw error;
  return data;
}

/* ---------------- Reels & Stories ---------------- */

interface DbReelRow {
  id: string;
  user_id: string;
  video_url: string | null;
  poster_url: string | null;
  caption: string;
  hashtags: string[];
  audio_title: string;
  audio_cover_url: string | null;
  remixes_count: number;
  created_at: string;
  profiles: DbProfileRow | null;
  likes: { user_id: string }[];
  comments: {
    id: string;
    body: string;
    created_at: string;
    profiles: DbProfileRow | null;
  }[];
}

export async function fetchReelsFromSupabase(
  currentUserId: string | null,
  followingHandles: Set<string>
): Promise<ReelItem[]> {
  if (!supabase) return [];

  const { data: rows, error } = await supabase
    .from('reels')
    .select(
      `
      id, user_id, video_url, poster_url, caption, hashtags, audio_title, audio_cover_url, remixes_count, created_at,
      profiles:user_id (id, handle, name, role, bio, avatar_url, verified),
      likes (user_id),
      comments (
        id, body, created_at,
        profiles:user_id (id, handle, name, role, bio, avatar_url, verified)
      )
    `
    )
    .order('created_at', { ascending: false })
    .limit(20)
    .returns<DbReelRow[]>();

  if (error) throw error;

  return (rows || []).map((row) => {
    const author = row.profiles;
    const handle = author?.handle || 'ringer';
    const likes = row.likes || [];
    const comments: CommentItem[] = (row.comments || []).map((c) => ({
      id: c.id,
      authorHandle: c.profiles?.handle || 'ringer',
      authorAvatar: c.profiles?.avatar_url || STUDIO_ASSETS.mayaAvatarImg,
      text: c.body,
      timeAgo: formatRelativeTime(c.created_at),
      likes: 0,
    }));

    return {
      id: row.id,
      handle,
      avatar: author?.avatar_url || STUDIO_ASSETS.mayaAvatarImg,
      verified: Boolean(author?.verified),
      badge: 'Creator',
      videoUrl: row.video_url || undefined,
      posterImage:
        row.poster_url || row.video_url || STUDIO_ASSETS.solarisReelImg,
      caption: row.caption,
      hashtags: row.hashtags,
      audioTitle: row.audio_title,
      audioCover: row.audio_cover_url || STUDIO_ASSETS.kairoPrismImg,
      likesCount: likes.length,
      isLiked: currentUserId
        ? likes.some((l) => l.user_id === currentUserId)
        : false,
      isFollowing: followingHandles.has(handle),
      commentsCount: comments.length,
      remixesCount: row.remixes_count,
      comments,
    };
  });
}

export async function createReelInSupabase(params: {
  userId: string;
  videoUrl?: string;
  posterUrl?: string;
  caption: string;
  audioTitle: string;
  hashtags?: string[];
}) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('reels')
    .insert({
      user_id: params.userId,
      video_url: params.videoUrl || null,
      poster_url: params.posterUrl || null,
      caption: params.caption,
      audio_title: params.audioTitle,
      audio_cover_url: params.posterUrl || null,
      hashtags: params.hashtags || ['#ringram', '#studio'],
    })
    .select('id, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function toggleReelLikeInSupabase(
  userId: string,
  reelId: string,
  currentlyLiked: boolean
) {
  if (!supabase) return;
  if (currentlyLiked) {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('reel_id', reelId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('likes')
      .insert({ user_id: userId, reel_id: reelId });
    if (error) throw error;
  }
}

export async function incrementReelRemixInSupabase(reelId: string) {
  if (!supabase) return;
  const { error } = await supabase.rpc('increment_reel_remix', {
    target_reel_id: reelId,
  });
  if (error) throw error;
}

interface DbStoryRow {
  id: string;
  user_id: string;
  media_url: string;
  caption: string;
  audio_track: string | null;
  is_live: boolean;
  created_at: string;
  profiles: DbProfileRow | null;
}

export async function fetchStoriesFromSupabase(
  currentUserId: string | null
): Promise<StoryTrayItem[]> {
  if (!supabase) return [];

  const { data: rows, error } = await supabase
    .from('stories')
    .select(
      `
      id, user_id, media_url, caption, audio_track, is_live, created_at,
      profiles:user_id (id, handle, name, role, bio, avatar_url, verified)
    `
    )
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .returns<DbStoryRow[]>();

  if (error) throw error;

  const grouped = new Map<string, StoryTrayItem>();
  for (const row of rows || []) {
    const author = row.profiles;
    const handle = author?.handle || 'ringer';
    const existing = grouped.get(row.user_id);
    const slide = {
      id: row.id,
      image: row.media_url,
      caption: row.caption,
      timeAgo: `${formatRelativeTime(row.created_at)} ago`,
      audioTrack: row.audio_track || undefined,
    };

    if (existing) {
      existing.slides.push(slide);
      if (row.is_live) existing.isLive = true;
    } else {
      const isOwn = Boolean(currentUserId && row.user_id === currentUserId);
      grouped.set(row.user_id, {
        id: `story-${row.user_id}`,
        handle,
        displayName: isOwn ? 'Your Story' : handle,
        avatar: author?.avatar_url || STUDIO_ASSETS.mayaAvatarImg,
        isOwn,
        isLive: row.is_live,
        viewed: false,
        ringColor: isOwn ? 'subtle' : row.is_live ? 'cyan' : 'magenta',
        slides: [slide],
      });
    }
  }

  return Array.from(grouped.values());
}

export async function createStoryInSupabase(params: {
  userId: string;
  mediaUrl: string;
  caption: string;
  audioTrack?: string;
  isLive: boolean;
}) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('stories')
    .insert({
      user_id: params.userId,
      media_url: params.mediaUrl,
      caption: params.caption,
      audio_track: params.audioTrack || null,
      is_live: params.isLive,
    })
    .select('id, created_at')
    .single();

  if (error) throw error;
  return data;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

export { isSupabaseConfigured };
