import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Link } from "react-router-dom";
import useGetSuggestedUsers from "@/hooks/useGetSuggestedUsers";
import api from "../lib/api";
import { toast } from "sonner";

const RightSidebar = () => {
  useGetSuggestedUsers();
  const [showAllSuggested, setShowAllSuggested] = useState(false);
  const [allSuggestedUsers, setAllSuggestedUsers] = useState([]);
  const [followingStates, setFollowingStates] = useState({});

  const { user, suggestedUsers } = useSelector((state) => state.auth);

  const handleSeeAll = async () => {
    if (!showAllSuggested) {
      try {
        // Fetch all suggested users from backend
        const res = await api.get("/user/suggested");
        if (res.data.success) {
          setAllSuggestedUsers(res.data.users);
        }
      } catch (error) {
        console.error("Failed to fetch all suggested users:", error);
        toast.error("Failed to fetch all suggested users");
      }
    }
    setShowAllSuggested(!showAllSuggested);
  };

  const handleFollow = async (userId) => {
    try {
      const res = await api.post(`/user/followorunfollow/${userId}`, {});
      if (res.data.success) {
        toast.success(res.data.message);
        // Update local following state
        setFollowingStates(prev => ({
          ...prev,
          [userId]: !prev[userId]
        }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  // Check if user is being followed (either from Redux state or local state)
  const isFollowing = (userId) => {
    // Check if user is in current user's following list
    return user?.following?.some(followedUser => followedUser._id === userId) || followingStates[userId] || false;
  };

  return (
    <div className="w-[320px] pr-8 hidden lg:block">
      {/* Current user */}
      <div className="flex items-center gap-3 my-6">
        <Link to={`/profile/${user?._id}`}>
          <Avatar className="w-11 h-11">
            <AvatarImage src={user?.profilePicture} alt="user" />
            <AvatarFallback className="bggradient-to-br from-purple-500 to-pink-500 text-white font-semibold">
              {user?.username?.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1">
          <Link to={`/profile/${user?._id}`} className="font-semibold text-sm hover:underline">
            {user?.username}
          </Link>
          <p className="text-gray-500 text-xs">{user?.bio || "Welcome to Instagram"}</p>
        </div>
        <button className="text-blue-500 text-xs font-semibold hover:text-blue-700">
          Switch
        </button>
      </div>

      {/* Suggested Users */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-500 font-semibold text-sm">Suggested for you</span>
        <button 
          onClick={handleSeeAll}
          className="text-xs font-bold hover:text-gray-500"
        >
          {showAllSuggested ? "Show Less" : "See All"}
        </button>
      </div>

      <div className="space-y-3">
        {(showAllSuggested ? allSuggestedUsers : suggestedUsers?.slice(0, 5))?.map((suggestedUser) => (
          <div key={suggestedUser._id} className="flex items-center gap-3">
            <Link to={`/profile/${suggestedUser._id}`}>
              <Avatar className="w-9 h-9">
                <AvatarImage src={suggestedUser?.profilePicture} alt={suggestedUser?.username} />
                <AvatarFallback className="bggradient-to-br from-orange-400 to-pink-500 text-white text-xs font-semibold">
                  {suggestedUser?.username?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-1">
              <Link to={`/profile/${suggestedUser._id}`} className="font-semibold text-sm hover:underline">
                {suggestedUser?.username}
              </Link>
              <p className="text-gray-400 text-xs">Suggested for you</p>
            </div>
            <button
              onClick={() => handleFollow(suggestedUser._id)}
              className={`text-xs font-semibold ${
                isFollowing(suggestedUser._id)
                  ? "text-gray-500 hover:text-red-500"
                  : "text-blue-500 hover:text-blue-700"
              }`}
            >
              {isFollowing(suggestedUser._id) ? "Following" : "Follow"}
            </button>
          </div>
        ))}

        {(!suggestedUsers || suggestedUsers.length === 0) && !showAllSuggested && (
          <p className="text-gray-400 text-sm text-center py-4">No suggestions yet</p>
        )}

        {showAllSuggested && (!allSuggestedUsers || allSuggestedUsers.length === 0) && (
          <p className="text-gray-400 text-sm text-center py-4">No more suggestions</p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 text-xs text-gray-300 leading-5">
        <p>About · Help · Press · API · Jobs · Privacy · Terms</p>
        <p className="mt-2">© 2026 INSTAGRAM CLONE</p>
      </div>
    </div>
  );
};

export default RightSidebar;