import React, { useState } from 'react';
import {
  X,
  Heart,
  Send,
  Bookmark,
  Check,
  TrendingUp,
  Eye,
  Zap,
  MessageCircle,
  Repeat2,
} from 'lucide-react';
import {
  CommentItem,
  CreatorProfile,
  FeedPost,
  MessageThread,
  NotificationItem,
  formatCompactCount,
} from '../data/ringramData';
import { ResilientImage } from './ResilientImage';

/* ---------------- Comments Modal ---------------- */
interface CommentsModalProps {
  title: string;
  comments: CommentItem[];
  currentUser: CreatorProfile;
  onClose: () => void;
  onAddComment: (text: string) => void;
}

export const CommentsModal: React.FC<CommentsModalProps> = ({
  title,
  comments,
  currentUser,
  onClose,
  onAddComment,
}) => {
  const [text, setText] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment(text.trim());
    setText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Comments"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#1c1b20] max-h-[80dvh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#4d4354]/30">
          <h2 className="font-display text-base font-semibold text-[#e6e1e8] truncate">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close comments"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6] hover:text-[#e6e1e8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {comments.length === 0 ? (
            <p className="text-sm text-[#cfc2d6] text-center py-8">
              No comments yet. Start the conversation below.
            </p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-3">
                <ResilientImage
                  src={comment.authorAvatar}
                  alt={comment.authorHandle}
                  className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#f0dbff]">
                      {comment.authorHandle}
                    </span>
                    <span className="text-[#988d9f]">· {comment.timeAgo}</span>
                  </div>
                  <p className="text-sm text-[#e6e1e8] mt-0.5 leading-snug">
                    {comment.text}
                  </p>
                </div>
                <span className="text-[11px] text-[#988d9f] tabular-nums shrink-0">
                  {comment.likes}
                </span>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={submit}
          className="p-4 border-t border-[#4d4354]/30 flex items-center gap-2.5 bg-[#141318]"
        >
          <ResilientImage
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-8 h-8 rounded-full object-cover shrink-0"
          />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 h-10 px-4 rounded-full bg-[#201f24] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="h-10 px-4 rounded-full bg-[#ddb7ff] disabled:opacity-40 text-[#2c0051] text-xs font-semibold shrink-0"
          >
            Post
          </button>
        </form>
      </div>
    </div>
  );
};

/* ---------------- Notifications Modal ---------------- */
interface NotificationsModalProps {
  notifications: NotificationItem[];
  followingHandles: Set<string>;
  onMarkAllRead: () => void;
  onToggleFollow: (handle: string) => void;
  onClose: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  notifications,
  followingHandles,
  onMarkAllRead,
  onToggleFollow,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#1c1b20] max-h-[80dvh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#4d4354]/30">
          <h2 className="font-display text-base font-semibold text-[#e6e1e8]">
            Activity &amp; Resonance
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-semibold text-[#ddb7ff] hover:text-[#f0dbff] px-2 py-1"
            >
              Mark all read
            </button>
            <button
              type="button"
              aria-label="Close notifications"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
          {notifications.map((item) => {
            const isFollowing = followingHandles.has(item.handle);
            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl flex items-center justify-between gap-3 ${
                  item.unread ? 'bg-[#2b292f]/80' : 'bg-[#201f24]/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ResilientImage
                    src={item.avatar}
                    alt={item.handle}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 text-xs leading-snug">
                    <span className="font-semibold text-[#f0dbff]">
                      @{item.handle}
                    </span>{' '}
                    <span className="text-[#e6e1e8]">{item.message}</span>
                    <div className="text-[#988d9f] mt-0.5">{item.timeAgo}</div>
                  </div>
                </div>

                {item.type === 'follow' ? (
                  <button
                    type="button"
                    onClick={() => onToggleFollow(item.handle)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isFollowing
                        ? 'bg-[#201f24] text-[#cfc2d6]'
                        : 'bg-[#ddb7ff] text-[#2c0051]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow Back'}
                  </button>
                ) : item.thumbnail ? (
                  <ResilientImage
                    src={item.thumbnail}
                    alt="Notification preview"
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- Direct Messages Modal ---------------- */
interface MessagesModalProps {
  threads: MessageThread[];
  onSendMessage: (threadId: string, text: string) => void;
  onClose: () => void;
}

export const MessagesModal: React.FC<MessagesModalProps> = ({
  threads,
  onSendMessage,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState(threads[0]?.id || '');
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === selectedId) || threads[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Direct Messages"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#1c1b20] h-[82dvh] max-h-[640px] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#4d4354]/30">
          <h2 className="font-display text-base font-semibold text-[#e6e1e8]">
            Direct Frequencies
          </h2>
          <button
            type="button"
            aria-label="Close messages"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thread Picker */}
        <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#4d4354]/20">
          {threads.map((thread) => {
            const active = thread.id === activeThread?.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => setSelectedId(thread.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#ddb7ff] text-[#2c0051]'
                    : 'bg-[#201f24] text-[#cfc2d6] hover:bg-[#2b292f]'
                }`}
              >
                <ResilientImage
                  src={thread.avatar}
                  alt={thread.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span>@{thread.handle}</span>
              </button>
            );
          })}
        </div>

        {/* Messages Stream */}
        {activeThread && (
          <>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-snug ${
                    msg.sender === 'me'
                      ? 'self-end bg-gradient-to-r from-[#842bd2] to-[#b76dff] text-[#f0dbff]'
                      : 'self-start bg-[#2b292f] text-[#e6e1e8]'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className="block text-[10px] opacity-70 mt-1 text-right">
                    {msg.time}
                  </span>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="p-4 border-t border-[#4d4354]/30 flex items-center gap-2 bg-[#141318]"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message @${activeThread.handle}...`}
                className="flex-1 h-11 px-4 rounded-full bg-[#201f24] text-sm text-[#e6e1e8] placeholder:text-[#988d9f] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-11 h-11 rounded-full bg-[#ddb7ff] text-[#2c0051] flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

/* ---------------- Post Detail Modal ---------------- */
interface PostDetailModalProps {
  post: FeedPost;
  onClose: () => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onToggleRepost: (postId: string) => void;
  onOpenComments: (postId: string) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  onClose,
  onToggleLike,
  onToggleSave,
  onToggleRepost,
  onOpenComments,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/85 backdrop-blur-xl flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Post by ${post.handle}`}
    >
      <div className="w-full max-w-2xl rounded-3xl bg-[#1c1b20] overflow-hidden shadow-2xl flex flex-col md:flex-row">
        <div className="md:w-1/2 aspect-square bg-[#0f0d13]">
          <ResilientImage
            src={post.images[0]}
            alt={post.caption}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="md:w-1/2 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <ResilientImage
                  src={post.avatar}
                  alt={post.handle}
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#e6e1e8] truncate">
                    @{post.handle}
                  </div>
                  <div className="text-xs text-[#988d9f] truncate">
                    {post.location} · {post.timeAgo}
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close detail"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#e6e1e8] leading-relaxed">
              {post.caption}
            </p>

            <div className="flex flex-wrap gap-2 text-xs text-[#4cd7f6]">
              {post.hashtags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#4d4354]/30">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleLike(post.id)}
                className="px-3 py-2 rounded-full bg-[#201f24] text-xs font-semibold flex items-center gap-1.5 text-[#e6e1e8]"
              >
                <Heart
                  className={`w-4 h-4 ${
                    post.isLiked ? 'fill-[#fbabff] text-[#fbabff]' : ''
                  }`}
                />
                <span className="tabular-nums">
                  {formatCompactCount(post.likesCount)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenComments(post.id);
                }}
                className="px-3 py-2 rounded-full bg-[#201f24] text-xs font-semibold flex items-center gap-1.5 text-[#e6e1e8]"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="tabular-nums">{post.comments.length}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleRepost(post.id)}
                className={`p-2 rounded-full bg-[#201f24] ${
                  post.isReposted ? 'text-[#4cd7f6]' : 'text-[#cfc2d6]'
                }`}
              >
                <Repeat2 className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(post.id)}
              className={`p-2 rounded-full bg-[#201f24] ${
                post.isSaved ? 'text-[#ddb7ff]' : 'text-[#cfc2d6]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${post.isSaved ? 'fill-[#ddb7ff]' : ''}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Edit Profile Modal ---------------- */
interface EditProfileModalProps {
  user: CreatorProfile;
  onSave: (updates: { name: string; role: string; bio: string }) => void;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  user,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [bio, setBio] = useState(user.bio);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || user.name,
      role: role.trim() || user.role,
      bio: bio.trim() || user.bio,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Profile"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl bg-[#1c1b20] p-6 flex flex-col gap-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#e6e1e8]">
            Edit Creator Profile
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-name" className="text-xs font-semibold text-[#cfc2d6]">
            Display Name
          </label>
          <input
            id="edit-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 rounded-xl bg-[#201f24] px-3.5 text-sm text-[#e6e1e8] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-role" className="text-xs font-semibold text-[#cfc2d6]">
            Role / Discipline
          </label>
          <input
            id="edit-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-11 rounded-xl bg-[#201f24] px-3.5 text-sm text-[#e6e1e8] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-bio" className="text-xs font-semibold text-[#cfc2d6]">
            Bio
          </label>
          <textarea
            id="edit-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="rounded-xl bg-[#201f24] p-3.5 text-sm text-[#e6e1e8] focus:outline-none focus:ring-2 focus:ring-[#ddb7ff]/50 resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full bg-[#2b292f] text-xs font-semibold text-[#cfc2d6]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#ddb7ff] text-[#2c0051] text-xs font-semibold flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* ---------------- Creator Insights Modal ---------------- */
interface InsightsModalProps {
  user: CreatorProfile;
  onClose: () => void;
}

export const InsightsModal: React.FC<InsightsModalProps> = ({ user, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f0d13]/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Creator Insights"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#1c1b20] p-6 flex flex-col gap-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#e6e1e8]">
              Ring Insights
            </h2>
            <p className="text-xs text-[#cfc2d6]">Last 30 days · @{user.handle}</p>
          </div>
          <button
            type="button"
            aria-label="Close insights"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#2b292f] flex items-center justify-center text-[#cfc2d6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[#141318]">
            <div className="flex items-center gap-1.5 text-xs text-[#cfc2d6]">
              <Eye className="w-4 h-4 text-[#4cd7f6]" />
              <span>Orbit Reach</span>
            </div>
            <div className="font-display text-2xl font-bold text-[#e6e1e8] tabular-nums mt-1">
              1.42M
            </div>
            <div className="text-[11px] text-[#4cd7f6] mt-0.5">+18.4% vs prior</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#141318]">
            <div className="flex items-center gap-1.5 text-xs text-[#cfc2d6]">
              <Zap className="w-4 h-4 text-[#ddb7ff]" />
              <span>New Ringers</span>
            </div>
            <div className="font-display text-2xl font-bold text-[#ddb7ff] tabular-nums mt-1">
              +14.8K
            </div>
            <div className="text-[11px] text-[#fbabff] mt-0.5">+9.2% velocity</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#141318] flex items-center justify-between">
          <div>
            <div className="text-xs text-[#cfc2d6]">Engagement Rate</div>
            <div className="font-display text-xl font-bold text-[#e6e1e8] tabular-nums mt-0.5">
              8.64%
            </div>
          </div>
          <TrendingUp className="w-6 h-6 text-[#ddb7ff]" />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-full bg-[#2b292f] hover:bg-[#3a383e] text-xs font-semibold text-[#e6e1e8]"
        >
          Done
        </button>
      </div>
    </div>
  );
};
