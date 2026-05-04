import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import api from '../lib/api';
import { toast } from 'sonner';

const Comment = ({ comment, postId, onReply, level = 0 }) => {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies] = useState(comment.replies || []);
  const [showReplies, setShowReplies] = useState(false);

  const handleReply = async () => {
    if (!replyText.trim()) return;

    try {
      const res = await api.post(
        `/post/comment/${comment._id}/reply`,
        { text: replyText }
      );

      if (res.data.success) {
        toast.success('Reply added');
        setReplies([...replies, res.data.reply]);
        setReplyText('');
        setShowReplyInput(false);
        setShowReplies(true); // Show replies after adding one
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reply');
    }
  };

  const loadReplies = async () => {
    if (replies.length > 0) {
      setShowReplies(!showReplies);
      return;
    }

    try {
      const res = await api.get(`/post/comment/${comment._id}/replies`);

      if (res.data.success) {
        setReplies(res.data.replies);
        setShowReplies(true);
      }
    } catch (error) {
      toast.error('Failed to load replies');
    }
  };

  return (
    <div className={`${level > 0 ? 'ml-8 mt-2' : ''}`}>
      <div className="flex gap-2">
        <Avatar className="w-7 h-7 flex-shrink-0">
          <AvatarImage src={comment.author?.profilePicture} alt="avatar" />
          <AvatarFallback>
            {comment.author?.username?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="bg-gray-100 rounded-lg px-3 py-2">
            <span className="font-semibold text-sm mr-2">
              {comment.author?.username}
            </span>
            <span className="text-sm">{comment.text}</span>
          </div>
          <div className="flex gap-4 mt-1 ml-3">
            <button
              onClick={() => setShowReplyInput(!showReplyInput)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Reply
            </button>
            {comment.replies && comment.replies.length > 0 && (
              <button
                onClick={loadReplies}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                {showReplies ? 'Hide' : `View ${comment.replies.length} ${comment.replies.length === 1 ? 'reply' : 'replies'}`}
              </button>
            )}
          </div>

          {showReplyInput && (
            <div className="mt-2 ml-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a reply..."
                  className="flex-1 text-sm border rounded-full px-3 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleReply()}
                />
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim()}
                  className={`text-sm font-semibold px-3 py-1 rounded-full ${
                    replyText.trim()
                      ? 'text-blue-500 hover:bg-blue-50'
                      : 'text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Reply
                </button>
              </div>
            </div>
          )}

          {showReplies && replies.length > 0 && (
            <div className="mt-2">
              {replies.map((reply) => (
                <Comment
                  key={reply._id}
                  comment={reply}
                  postId={postId}
                  onReply={onReply}
                  level={level + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Comment;