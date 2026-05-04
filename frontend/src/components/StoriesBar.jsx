import React, { useEffect, useState, useRef } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Heart, MessageCircle, MoreHorizontal, Send } from "lucide-react";
import { FaHeart } from "react-icons/fa";

const StoryViewer = ({ authorGroup }) => {
  const { user } = useSelector((state) => state.auth);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showDeleteMenu, setShowDeleteMenu] = useState(false);

  const currentStory = authorGroup.stories[currentStoryIndex];

  useEffect(() => {
    if (currentStory) {
      const isLiked = currentStory.likes?.includes(user._id) || false;
      setLiked(isLiked);
    }
  }, [currentStory, user._id]);

  const handleLike = async () => {
    try {
      const res = await api.get(`/story/${currentStory._id}/like`);
      if (res.data.success) {
        setLiked(!liked);
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Failed to like story:", error);
      toast.error("Failed to like story");
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;

    try {
      const res = await api.post(`/story/${currentStory._id}/comment`, { text: commentText });
      if (res.data.success) {
        toast.success("Comment added");
        setCommentText("");
      }
    } catch (error) {
      console.error("Failed to comment on story:", error);
      toast.error("Failed to add comment");
    }
  };

  const handleDelete = async () => {
    try {
      const res = await api.delete(`/story/${currentStory._id}/delete`);
      if (res.data.success) {
        toast.success("Story deleted");
        // Refresh stories
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to delete story:", error);
      toast.error("Failed to delete story");
    }
  };

  const nextStory = () => {
    if (currentStoryIndex < authorGroup.stories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    }
  };

  const prevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="flex flex-col items-center gap-2 cursor-pointer shrink-0 min-w-0">
          <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600">
            <div className="w-full h-full rounded-full bg-white p-[1px]">
              <Avatar className="w-full h-full">
                <AvatarImage src={authorGroup.author.profilePicture} alt={authorGroup.author.username} className="rounded-full object-cover" />
                <AvatarFallback className="rounded-full bg-gray-200 text-gray-600 font-semibold">
                  {authorGroup.author.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
          <p className="text-xs font-medium text-gray-700 text-center max-w-[70px] truncate">
            {authorGroup.author._id === user._id ? "Your story" : authorGroup.author.username}
          </p>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-[100vw] h-[100vh] p-0 bg-black border-none flex flex-col justify-center overflow-hidden">
        <div className="relative w-full h-full flex items-center justify-center">
          {currentStory?.image.includes("/video/upload") || currentStory?.image.endsWith(".mp4") ? (
            <video src={currentStory.image} className="max-w-full max-h-full object-contain" autoPlay controls />
          ) : (
            <img src={currentStory.image} className="max-w-full max-h-full object-contain" alt="Story" />
          )}

          {/* Story Navigation */}
          <div className="absolute top-2 left-0 right-0 flex gap-2 px-4 justify-center">
            {authorGroup.stories.map((_, index) => (
              <div
                key={index}
                className={`size-1.5 rounded-full transition-all ${index === currentStoryIndex ? 'bg-white' : 'bg-gray-400'}`}
              />
            ))}
          </div>

          {/* Author Info */}
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-black bg-opacity-50 rounded-full px-3 py-1">
            <Avatar className="w-8 h-8">
              <AvatarImage src={authorGroup.author.profilePicture} alt="User" />
              <AvatarFallback className="bg-gray-600 text-white text-xs">
                {authorGroup.author.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <p className="text-white font-semibold text-sm">{authorGroup.author._id === user._id ? "Your Story" : authorGroup.author.username}</p>
          </div>

          {/* Navigation Arrows */}
          {currentStoryIndex > 0 && (
            <button
              onClick={prevStory}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 rounded-full p-2 text-white"
            >
              ‹
            </button>
          )}
          {currentStoryIndex < authorGroup.stories.length - 1 && (
            <button
              onClick={nextStory}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 rounded-full p-2 text-white"
            >
              ›
            </button>
          )}

          {/* Action Buttons */}
          <div className="absolute bottom-20 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={handleLike} className="text-white text-2xl">
                {liked ? <FaHeart className="text-red-500" /> : <Heart />}
              </button>
              <div className="flex items-center gap-2 bg-black bg-opacity-50 rounded-full px-3 py-1">
                <input
                  type="text"
                  placeholder="Send message"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleComment()}
                  className="bg-transparent text-white placeholder-gray-400 outline-none flex-1 min-w-0"
                />
                <button onClick={handleComment} className="text-blue-500">
                  <Send size={16} />
                </button>
              </div>
            </div>

            {user._id === authorGroup.author._id && (
              <div className="relative">
                <button onClick={() => setShowDeleteMenu(!showDeleteMenu)} className="text-white">
                  <MoreHorizontal size={20} />
                </button>
                {showDeleteMenu && (
                  <div className="absolute bottom-12 right-0 bg-white rounded-md shadow-lg border z-50 overflow-hidden">
                    <button
                      onClick={() => {
                        setShowDeleteMenu(false);
                        handleDelete();
                      }}
                      className="w-full text-red-500 font-bold py-3 px-4 hover:bg-gray-100 text-sm cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const StoriesBar = () => {
  const { user } = useSelector((state) => state.auth);
  const [stories, setStories] = useState([]);
  const [myStories, setMyStories] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchStories = async () => {
    try {
      const res = await api.get("/story/all");
      if (res.data.success) {
        const allStories = res.data.stories;
        // Separate user's own stories from others
        const myStories = allStories.filter(story => story.author._id === user._id);
        const otherStories = allStories.filter(story => story.author._id !== user._id);

        // Group stories by author
        const groupedStories = {};
        otherStories.forEach(story => {
          const authorId = story.author._id;
          if (!groupedStories[authorId]) {
            groupedStories[authorId] = {
              author: story.author,
              stories: []
            };
          }
          groupedStories[authorId].stories.push(story);
        });

        // Convert to array and sort by latest story
        const authorStories = Object.values(groupedStories).map(group => ({
          ...group,
          latestStory: group.stories.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
        })).sort((a, b) => new Date(b.latestStory.createdAt) - new Date(a.latestStory.createdAt));

        setStories(authorStories);
        setMyStories(myStories);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchStories();
  }, [user]);

  const handleAddStory = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("image", file);

      const res = await api.post("/story/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        toast.success(res.data.message);
        fetchStories(); // refresh
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add story");
    } finally {
      setLoading(false);
      e.target.value = null; // reset
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto w-full scrollbar-hide py-4 mb-6 border-b bg-white">
      {/* Your Story */}
      {myStories.length > 0 ? (
        <StoryViewer 
          key={user._id} 
          authorGroup={{
            author: user,
            stories: myStories.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          }} 
        />
      ) : (
        <div className="flex flex-col items-center gap-2 cursor-pointer shrink-0 min-w-0" onClick={() => fileInputRef.current.click()}>
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-gray-300 p-[2px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600">
              <div className="w-full h-full rounded-full bg-white p-[1px]">
                <Avatar className="w-full h-full">
                  <AvatarImage src={user?.profilePicture} alt="Your story" className="rounded-full object-cover" />
                  <AvatarFallback className="rounded-full bg-gray-200 text-gray-600 font-semibold">
                    {user?.username?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 bg-blue-500 rounded-full w-6 h-6 flex items-center justify-center text-white border-2 border-white text-lg font-bold shadow-sm">
              +
            </div>
          </div>
          <p className="text-xs font-medium text-gray-700 text-center max-w-[70px] truncate">
            {loading ? "Uploading..." : "Your story"}
          </p>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleAddStory} />
        </div>
      )}

      {/* Other Users' Stories */}
      {stories.map((authorGroup) => (
        <StoryViewer key={authorGroup.author._id} authorGroup={authorGroup} />
      ))}
    </div>
  );
};

export default StoriesBar;
