import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useSelector } from "react-redux";
import { Heart, MessageCircle, UserPlus } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { useNavigate } from "react-router-dom";

const Activity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const res = await api.get("/activity");
        if (res.data.success) {
          setActivities(res.data.activities || []);
        }
      } catch (error) {
        console.error("Error fetching activities:", error);
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const getActivityIcon = (type) => {
    switch (type) {
      case "like":
        return <Heart className="w-4 h-4 text-red-500 fill-red-500" />;
      case "comment":
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
      case "follow":
        return <UserPlus className="w-4 h-4 text-green-500" />;
      default:
        return <Heart className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActivityText = (activity) => {
    const actorName = activity.actor?.username || "Someone";
    switch (activity.type) {
      case "like":
        return `${actorName} liked your post`;
      case "comment":
        return `${actorName} commented on your post`;
      case "follow":
        return `${actorName} followed you`;
      default:
        return `${actorName} interacted with you`;
    }
  };

  const formatTime = (createdAt) => {
    const date = new Date(createdAt);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleActivityClick = (activity) => {
    if (activity.post?._id) {
      navigate(`/`);
    } else if (activity.actor?._id) {
      navigate(`/profile/${activity.actor._id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-gray-500">Loading activities...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Activity</h1>

      {activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Heart className="w-16 h-16 text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">No activity yet</p>
          <p className="text-gray-400 text-sm">When someone likes or comments on your posts, you'll see it here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg cursor-pointer transition"
              onClick={() => handleActivityClick(activity)}
            >
              {/* Actor Avatar */}
              <Avatar className="w-12 h-12 flex-shrink-0">
                <AvatarImage src={activity.actor?.profilePicture} />
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white font-semibold">
                  {activity.actor?.username?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              {/* Activity Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">
                    {activity.actor?.username || "User"}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400 text-sm">
                    {getActivityText(activity)}
                  </span>
                </div>

                {/* Activity Type Icon & Time */}
                <div className="flex items-center gap-2 mt-1">
                  {getActivityIcon(activity.type)}
                  <span className="text-xs text-gray-500">
                    {formatTime(activity.createdAt)}
                  </span>
                </div>

                {/* Post Preview for likes/comments */}
                {(activity.type === "like" || activity.type === "comment") &&
                  activity.post && (
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      "{activity.post?.caption || "View post"}"
                    </div>
                  )}
              </div>

              {/* Post Thumbnail */}
              {activity.post?.image && (
                <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden">
                  <img
                    src={activity.post.image}
                    alt="post"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Activity;
