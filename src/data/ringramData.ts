import elenaStudioImg from '../assets/images/elena_noir_studio_1795717384502.jpg';
import kairoPrismImg from '../assets/images/kairo_prism_art_1795717384030.jpg';
import solarisReelImg from '../assets/images/solaris_tokyo_reel_1795717383930.jpg';
import studioSceneImg from '../assets/images/create_studio_scene_1795717384904.jpg';
import mayaAvatarImg from '../assets/images/maya_vance_avatar_1795717385138.jpg';
import kairoAvatarImg from '../assets/images/creator_kairo_avatar_1795717385505.jpg';
import tokyoStreetImg from '../assets/images/tokyo_rain_street_1795717386457.jpg';
import berlinSynthImg from '../assets/images/berlin_synth_stage_1795717385929.jpg';

export type NavTab = 'home' | 'explore' | 'create' | 'reels' | 'profile';

export interface CommentItem {
  id: string;
  authorHandle: string;
  authorAvatar: string;
  text: string;
  timeAgo: string;
  likes: number;
  liked?: boolean;
}

export interface CreatorProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  bio: string;
  avatar: string;
  verified: boolean;
  ringersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing: boolean;
}

export interface StorySlide {
  id: string;
  image: string;
  caption: string;
  timeAgo: string;
  audioTrack?: string;
}

export interface StoryTrayItem {
  id: string;
  handle: string;
  displayName: string;
  avatar: string;
  isOwn?: boolean;
  isLive?: boolean;
  viewed: boolean;
  ringColor: 'cyan' | 'magenta' | 'violet' | 'subtle';
  slides: StorySlide[];
}

export interface FeedPost {
  id: string;
  creatorId: string;
  handle: string;
  avatar: string;
  verified: boolean;
  timeAgo: string;
  location: string;
  category: 'Cyber Couture' | '3D Art' | 'Night Tokyo' | 'Synthwave';
  images: string[];
  aspect: '4/5' | '1/1';
  audioTrack?: string;
  taggedCreators?: string[];
  caption: string;
  hashtags: string[];
  likesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  isReposted: boolean;
  repostsCount: number;
  comments: CommentItem[];
  reactions: Record<string, number>;
}

export interface ReelItem {
  id: string;
  handle: string;
  avatar: string;
  verified: boolean;
  badge?: string;
  videoUrl?: string;
  posterImage: string;
  caption: string;
  hashtags: string[];
  audioTitle: string;
  audioCover: string;
  likesCount: number;
  isLiked: boolean;
  isFollowing: boolean;
  commentsCount: number;
  remixesCount: number;
  comments: CommentItem[];
}

export interface HighlightCollection {
  id: string;
  title: string;
  cover: string;
  isVideo?: boolean;
  slides: StorySlide[];
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'follow' | 'comment' | 'remix';
  handle: string;
  avatar: string;
  message: string;
  timeAgo: string;
  unread: boolean;
  thumbnail?: string;
}

export interface DirectMessage {
  id: string;
  sender: 'them' | 'me';
  text: string;
  time: string;
}

export interface MessageThread {
  id: string;
  handle: string;
  name: string;
  avatar: string;
  online: boolean;
  unread: boolean;
  messages: DirectMessage[];
}

export const STUDIO_ASSETS = {
  elenaStudioImg,
  kairoPrismImg,
  solarisReelImg,
  studioSceneImg,
  mayaAvatarImg,
  kairoAvatarImg,
  tokyoStreetImg,
  berlinSynthImg,
};

export const INITIAL_USER: CreatorProfile = {
  id: 'maya',
  name: 'Maya Vance',
  handle: 'mayavance',
  role: 'Digital Artist & Director',
  bio: 'Exploring neon shadows & cinematic visuals. Founder of @chroma_labs. Directing nocturnal visual studies in Tokyo & Berlin.',
  avatar: mayaAvatarImg,
  verified: true,
  ringersCount: 482000,
  followingCount: 512,
  postsCount: 128,
  isFollowing: false,
};

export const SUGGESTED_CREATORS: CreatorProfile[] = [
  {
    id: 'kairo',
    name: 'Kairo Vance',
    handle: 'kairo_synth',
    role: '3D Sculptor & Synth Producer',
    bio: 'Real-time ray-traced audio reactivity and obsidian light studies.',
    avatar: kairoAvatarImg,
    verified: true,
    ringersCount: 314200,
    followingCount: 284,
    postsCount: 94,
    isFollowing: true,
  },
  {
    id: 'elena',
    name: 'Elena Noir',
    handle: 'elena.noir',
    role: 'Avant-Garde Creative Director',
    bio: 'Luminous nocturnal fashion frames calibrated at Roppongi midnight.',
    avatar: elenaStudioImg,
    verified: true,
    ringersCount: 229500,
    followingCount: 410,
    postsCount: 162,
    isFollowing: true,
  },
  {
    id: 'tokyo',
    name: 'Ren Sato',
    handle: 'tokyo_drift',
    role: 'Nocturnal Street Photographer',
    bio: 'Rain-soaked alleys, 35mm neon reflections, and quiet Tokyo midnights.',
    avatar: tokyoStreetImg,
    verified: false,
    ringersCount: 98400,
    followingCount: 312,
    postsCount: 215,
    isFollowing: false,
  },
  {
    id: 'sora',
    name: 'Sora Audio',
    handle: 'sora.wav',
    role: 'Modular Sound Architect',
    bio: 'Analog patch cables, Berlin rooms, and sub-bass frequencies.',
    avatar: berlinSynthImg,
    verified: true,
    ringersCount: 146800,
    followingCount: 189,
    postsCount: 73,
    isFollowing: false,
  },
];

export const INITIAL_STORIES: StoryTrayItem[] = [
  {
    id: 'story-own',
    handle: 'mayavance',
    displayName: 'Your Story',
    avatar: mayaAvatarImg,
    isOwn: true,
    viewed: false,
    ringColor: 'subtle',
    slides: [
      {
        id: 'own-1',
        image: studioSceneImg,
        caption: 'Calibrating the violet tube rig before midnight capture.',
        timeAgo: '18m ago',
        audioTrack: 'Maya · Studio Check',
      },
    ],
  },
  {
    id: 'story-kairo',
    handle: 'kairo_synth',
    displayName: 'kairo_synth',
    avatar: kairoAvatarImg,
    isLive: true,
    viewed: false,
    ringColor: 'cyan',
    slides: [
      {
        id: 'kairo-1',
        image: kairoPrismImg,
        caption: 'Ray-traced obsidian refraction study — Render 09 live in Holo-Lab.',
        timeAgo: '12m ago',
        audioTrack: 'Kairo · Subharmonic 04',
      },
      {
        id: 'kairo-2',
        image: berlinSynthImg,
        caption: 'Routing modular clock pulses straight into the shader geometry.',
        timeAgo: '9m ago',
        audioTrack: 'Kairo · Patch 11',
      },
    ],
  },
  {
    id: 'story-elena',
    handle: 'elena.noir',
    displayName: 'elena.noir',
    avatar: elenaStudioImg,
    viewed: false,
    ringColor: 'magenta',
    slides: [
      {
        id: 'elena-1',
        image: elenaStudioImg,
        caption: 'Smoked vinyl & optic filament test shoots in Roppongi.',
        timeAgo: '34m ago',
        audioTrack: 'Sora · Lumina (Original Mix)',
      },
    ],
  },
  {
    id: 'story-tokyo',
    handle: 'tokyo_drift',
    displayName: 'tokyo_drift',
    avatar: tokyoStreetImg,
    viewed: false,
    ringColor: 'cyan',
    slides: [
      {
        id: 'tokyo-1',
        image: tokyoStreetImg,
        caption: 'Rain started just as the alley signage flickered on.',
        timeAgo: '1h ago',
        audioTrack: 'Solaris · Midnight Chroma',
      },
      {
        id: 'tokyo-2',
        image: solarisReelImg,
        caption: 'Shinjuku rooftop view after the storm cleared.',
        timeAgo: '48m ago',
      },
    ],
  },
  {
    id: 'story-arcana',
    handle: 'arcana_3d',
    displayName: 'arcana_3d',
    avatar: kairoPrismImg,
    viewed: false,
    ringColor: 'violet',
    slides: [
      {
        id: 'arcana-1',
        image: kairoPrismImg,
        caption: 'Procedural crystal symmetry baked at 4K.',
        timeAgo: '2h ago',
      },
    ],
  },
  {
    id: 'story-sora',
    handle: 'sora.wav',
    displayName: 'sora.wav',
    avatar: berlinSynthImg,
    viewed: true,
    ringColor: 'subtle',
    slides: [
      {
        id: 'sora-1',
        image: berlinSynthImg,
        caption: 'Late-night tape saturation pass in Kreuzberg.',
        timeAgo: '4h ago',
        audioTrack: 'Sora · Midnight Tape',
      },
    ],
  },
];

export const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    creatorId: 'elena',
    handle: 'elena.noir',
    avatar: elenaStudioImg,
    verified: true,
    timeAgo: '24m',
    location: 'Neo-Tokyo Studio, Roppongi',
    category: 'Cyber Couture',
    images: [elenaStudioImg],
    aspect: '4/5',
    audioTrack: 'Sora · Lumina (Original Mix)',
    taggedCreators: ['@mayavance', '@sora.wav'],
    caption:
      'Descending deeper into the luminous nocturnal frequency. High-shutter studio frames calibrated at Roppongi midnight.',
    hashtags: ['#ObsidianAesthetics', '#CyberPulse', '#NeoTokyo'],
    likesCount: 18420,
    isLiked: true,
    isSaved: false,
    isReposted: false,
    repostsCount: 312,
    reactions: { '🔥': 42, '✨': 67, '🔮': 29 },
    comments: [
      {
        id: 'c-1',
        authorHandle: 'kairo_synth',
        authorAvatar: kairoAvatarImg,
        text: 'The cyan rim against the smoked vinyl texture is unreal.',
        timeAgo: '14m',
        likes: 48,
      },
      {
        id: 'c-2',
        authorHandle: 'mayavance',
        authorAvatar: mayaAvatarImg,
        text: 'That fiber-optic filament drape came out cleaner than the test renders.',
        timeAgo: '8m',
        likes: 23,
      },
    ],
  },
  {
    id: 'post-2',
    creatorId: 'kairo',
    handle: 'kairo_synth',
    avatar: kairoAvatarImg,
    verified: true,
    timeAgo: '2h',
    location: 'Holo-Lab 04 · Interactive Artifacts',
    category: '3D Art',
    images: [kairoPrismImg, berlinSynthImg, studioSceneImg],
    aspect: '1/1',
    taggedCreators: ['@arcana_3d'],
    caption:
      "Form 09: 'Prism of Starlight'. Synthesized utilizing real-time ray-traced audio reactivity. Swipe for the hardware clock rig and lighting setup.",
    hashtags: ['#3DArt', '#Procedural', '#Hologram'],
    likesCount: 31205,
    isLiked: false,
    isSaved: true,
    isReposted: false,
    repostsCount: 618,
    reactions: { '🔥': 91, '✨': 114, '🔮': 84 },
    comments: [
      {
        id: 'c-3',
        authorHandle: 'sora.wav',
        authorAvatar: berlinSynthImg,
        text: 'Love how the patch bay drives the refraction index in slide 2.',
        timeAgo: '1h',
        likes: 112,
      },
    ],
  },
  {
    id: 'post-3',
    creatorId: 'tokyo',
    handle: 'tokyo_drift',
    avatar: tokyoStreetImg,
    verified: false,
    timeAgo: '5h',
    location: 'Golden Gai, Shinjuku',
    category: 'Night Tokyo',
    images: [tokyoStreetImg, solarisReelImg],
    aspect: '4/5',
    audioTrack: 'Solaris · Midnight Chroma',
    caption:
      'Rain-slicked asphalt turns every alleyway into a living mirror. Shot wide open at f/1.4 between midnight showers.',
    hashtags: ['#NightTokyo', '#StreetFrames', '#35mmNoir'],
    likesCount: 9640,
    isLiked: false,
    isSaved: false,
    isReposted: false,
    repostsCount: 145,
    reactions: { '🔥': 24, '✨': 39, '🔮': 15 },
    comments: [
      {
        id: 'c-4',
        authorHandle: 'elena.noir',
        authorAvatar: elenaStudioImg,
        text: 'Color grade on the wet stone reflections is pure cinema.',
        timeAgo: '3h',
        likes: 19,
      },
    ],
  },
  {
    id: 'post-4',
    creatorId: 'sora',
    handle: 'sora.wav',
    avatar: berlinSynthImg,
    verified: true,
    timeAgo: '8h',
    location: 'Kreuzberg Mastering Room, Berlin',
    category: 'Synthwave',
    images: [berlinSynthImg],
    aspect: '1/1',
    audioTrack: 'Sora · Analog Pulse 07',
    caption:
      'Zero plugins on tonight’s stem bounce — purely voltage-controlled oscillators, tape delay, and obsidian room acoustics.',
    hashtags: ['#ModularSynth', '#BerlinNight', '#AnalogAudio'],
    likesCount: 14380,
    isLiked: true,
    isSaved: true,
    isReposted: true,
    repostsCount: 289,
    reactions: { '🔥': 53, '✨': 41, '🔮': 33 },
    comments: [],
  },
];

export const INITIAL_REELS: ReelItem[] = [
  {
    id: 'reel-1',
    handle: 'solaris_core',
    avatar: mayaAvatarImg,
    verified: true,
    badge: 'Creator',
    posterImage: solarisReelImg,
    caption:
      "Late night sessions in the neon rain. Immersed inside Tokyo's twilight glow from the Shinjuku rooftop deck.",
    hashtags: ['#ringram', '#visuals', '#tokyonight'],
    audioTitle: 'Solaris · Midnight Chroma (Official Audio)',
    audioCover: kairoPrismImg,
    likesCount: 248600,
    isLiked: false,
    isFollowing: false,
    commentsCount: 3120,
    remixesCount: 14200,
    comments: [
      {
        id: 'rc-1',
        authorHandle: 'elena.noir',
        authorAvatar: elenaStudioImg,
        text: 'That rooftop puddle reflection hit at the exact beat drop.',
        timeAgo: '22m',
        likes: 204,
      },
      {
        id: 'rc-2',
        authorHandle: 'tokyo_drift',
        authorAvatar: tokyoStreetImg,
        text: 'Best view in Shinjuku during monsoon season.',
        timeAgo: '1h',
        likes: 87,
      },
    ],
  },
  {
    id: 'reel-2',
    handle: 'elena.noir',
    avatar: elenaStudioImg,
    verified: true,
    badge: 'Studio',
    posterImage: elenaStudioImg,
    caption:
      'Behind the scenes wiring optical filaments into translucent outerwear for the Autumn Nocturne lookbook.',
    hashtags: ['#cybercouture', '#backstage', '#ringram'],
    audioTitle: 'Sora · Lumina (Extended Edit)',
    audioCover: berlinSynthImg,
    likesCount: 184100,
    isLiked: true,
    isFollowing: true,
    commentsCount: 1490,
    remixesCount: 6840,
    comments: [
      {
        id: 'rc-3',
        authorHandle: 'mayavance',
        authorAvatar: mayaAvatarImg,
        text: 'Every frame feels like a film still.',
        timeAgo: '45m',
        likes: 112,
      },
    ],
  },
  {
    id: 'reel-3',
    handle: 'kairo_synth',
    avatar: kairoAvatarImg,
    verified: true,
    badge: 'Audio',
    posterImage: studioSceneImg,
    caption:
      'Setting dual-tube violet and cyan key lights inside Studio B before live-scoring the fractal monolith premiere.',
    hashtags: ['#lightingdesign', '#modular', '#ringstudio'],
    audioTitle: 'Kairo · Subharmonic 04 (Live)',
    audioCover: kairoPrismImg,
    likesCount: 92400,
    isLiked: false,
    isFollowing: true,
    commentsCount: 840,
    remixesCount: 3190,
    comments: [],
  },
];

export const INITIAL_HIGHLIGHTS: HighlightCollection[] = [
  {
    id: 'hl-reels',
    title: 'Reels',
    cover: solarisReelImg,
    isVideo: true,
    slides: [
      {
        id: 'hl-r1',
        image: solarisReelImg,
        caption: 'Rooftop dusk sequence from Tokyo.',
        timeAgo: '2d ago',
        audioTrack: 'Solaris · Midnight Chroma',
      },
    ],
  },
  {
    id: 'hl-visuals',
    title: 'Visuals',
    cover: kairoPrismImg,
    slides: [
      {
        id: 'hl-v1',
        image: kairoPrismImg,
        caption: 'Chroma Labs crystalline monolith render.',
        timeAgo: '1w ago',
      },
    ],
  },
  {
    id: 'hl-studio',
    title: 'Studio',
    cover: studioSceneImg,
    slides: [
      {
        id: 'hl-s1',
        image: studioSceneImg,
        caption: 'Dual tube lighting calibration.',
        timeAgo: '2w ago',
      },
    ],
  },
  {
    id: 'hl-gear',
    title: 'Gear',
    cover: berlinSynthImg,
    slides: [
      {
        id: 'hl-g1',
        image: berlinSynthImg,
        caption: 'Berlin hardware synth rack.',
        timeAgo: '3w ago',
      },
    ],
  },
  {
    id: 'hl-presets',
    title: 'Presets',
    cover: tokyoStreetImg,
    slides: [
      {
        id: 'hl-p1',
        image: tokyoStreetImg,
        caption: 'Obsidian Violet LUT v3 test frame.',
        timeAgo: '1mo ago',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    type: 'like',
    handle: 'elena.noir',
    avatar: elenaStudioImg,
    message: 'resonated with your Neo-Tokyo Studio frame.',
    timeAgo: '4m',
    unread: true,
    thumbnail: studioSceneImg,
  },
  {
    id: 'n-2',
    type: 'follow',
    handle: 'tokyo_drift',
    avatar: tokyoStreetImg,
    message: 'entered your Ringer orbit.',
    timeAgo: '19m',
    unread: true,
  },
  {
    id: 'n-3',
    type: 'comment',
    handle: 'kairo_synth',
    avatar: kairoAvatarImg,
    message: 'commented: "Let’s sync audio stems for Form 10."',
    timeAgo: '1h',
    unread: false,
    thumbnail: kairoPrismImg,
  },
  {
    id: 'n-4',
    type: 'remix',
    handle: 'sora.wav',
    avatar: berlinSynthImg,
    message: 'remixed your Lumina studio audio track.',
    timeAgo: '3h',
    unread: false,
    thumbnail: berlinSynthImg,
  },
];

export const INITIAL_THREADS: MessageThread[] = [
  {
    id: 'dm-1',
    handle: 'elena.noir',
    name: 'Elena Noir',
    avatar: elenaStudioImg,
    online: true,
    unread: true,
    messages: [
      {
        id: 'm-1',
        sender: 'them',
        text: 'We wrapped the Roppongi midnight shoot. Sending raw selects over shortly.',
        time: '23:14',
      },
      {
        id: 'm-2',
        sender: 'me',
        text: 'Amazing — drop them in Chroma Vault and I will grade the violet channel tonight.',
        time: '23:16',
      },
    ],
  },
  {
    id: 'dm-2',
    handle: 'kairo_synth',
    name: 'Kairo Vance',
    avatar: kairoAvatarImg,
    online: true,
    unread: false,
    messages: [
      {
        id: 'm-3',
        sender: 'them',
        text: 'Form 09 shader loop is ready for your Berlin showcase projection.',
        time: '21:40',
      },
    ],
  },
  {
    id: 'dm-3',
    handle: 'sora.wav',
    name: 'Sora Audio',
    avatar: berlinSynthImg,
    online: false,
    unread: false,
    messages: [
      {
        id: 'm-4',
        sender: 'them',
        text: 'Mastered the 48kHz bounce of Midnight Chroma. Check your inbox.',
        time: '18:05',
      },
    ],
  },
];

export function formatCompactCount(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    const val = num / 1_000;
    return `${val >= 100 ? val.toFixed(0) : val.toFixed(1)}K`;
  }
  return num.toLocaleString();
}
