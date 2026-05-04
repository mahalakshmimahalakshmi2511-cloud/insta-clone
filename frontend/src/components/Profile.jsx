import React, { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useGetUserProfile from "@/hooks/useGetUserProfile";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import PostMedia from "./PostMedia";
import { useSelector, useDispatch } from "react-redux";
import { setAuthUser } from "../redux/authSlice";
import { Button } from "./ui/button";
import api from "../lib/api";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [userProfile, setUserProfile] = useState(null);
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("posts");
  const [uploadingProfilePic, setUploadingProfilePic] = useState(false);
  const [highlights, setHighlights] = useState([]);
  const [showCreateHighlight, setShowCreateHighlight] = useState(false);
  const [selectedStories, setSelectedStories] = useState([]);
  const [highlightTitle, setHighlightTitle] = useState("");
  const [userStories, setUserStories] = useState([]);
  const [selectedHighlight, setSelectedHighlight] = useState(null);
  const [currentHighlightStoryIndex, setCurrentHighlightStoryIndex] = useState(0);

  useGetUserProfile(id, setUserProfile);

  const isOwnProfile = user?._id === id;

  const isFollowing = userProfile?.followers?.some(f => f._id === user?._id);

  // Fetch highlights for the profile user
  React.useEffect(() => {
    const fetchHighlights = async () => {
      if (!id) return;
      try {
        const res = await api.get(`/story/highlight/user/${id}`);
        if (res.data.success) {
          setHighlights(res.data.highlights);
        }
      } catch (error) {
        console.error("Failed to fetch highlights:", error);
      }
    };

    const fetchUserStories = async () => {
      if (!isOwnProfile) return;
      try {
        const res = await api.get("/story/all");
        if (res.data.success) {
          const myStories = res.data.stories.filter(story => story.author._id === user._id);
          setUserStories(myStories);
        }
      } catch (error) {
        console.error("Failed to fetch user stories:", error);
      }
    };

    fetchHighlights();
    if (isOwnProfile) {
      fetchUserStories();
    }
  }, [id, isOwnProfile, user._id]);

  const handleFollowUnfollow = async () => {
    try {
      const res = await api.post(`/user/followorunfollow/${id}`, {});
      if (res.data.success) {
        toast.success(res.data.message);
        if (isFollowing) {
           setUserProfile(prev => ({
              ...prev,
              followers: prev.followers.filter(f => f._id !== user._id)
           }));
        } else {
           setUserProfile(prev => ({
               ...prev,
               followers: [...prev.followers, { _id: user._id, username: user.username, profilePicture: user.profilePicture }]
           }));
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleProfilePictureClick = () => {
    if (isOwnProfile) {
      fileInputRef.current?.click();
    }
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingProfilePic(true);

      const formData = new FormData();
      formData.append("profilePicture", file);

      const res = await api.post(
        "/user/profile/edit",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (res.data.success) {
        const updatedUser = res.data.user;
        setUserProfile(prev => ({
          ...prev,
          profilePicture: updatedUser.profilePicture,
        }));
        if (isOwnProfile) {
          dispatch(setAuthUser(updatedUser));
        }
        toast.success("Profile picture updated!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to upload profile picture");
    } finally {
      setUploadingProfilePic(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };
  const handleCreateHighlight = async () => {
    if (!highlightTitle.trim() || selectedStories.length === 0) {
      toast.error("Please enter a title and select at least one story");
      return;
    }

    try {
      const res = await api.post(
        "/story/highlight/create",
        {
          title: highlightTitle,
          storyIds: selectedStories,
        }
      );

      if (res.data.success) {
        toast.success("Highlight created successfully!");
        setHighlights(prev => [res.data.highlight, ...prev]);
        setShowCreateHighlight(false);
        setHighlightTitle("");
        setSelectedStories([]);
      }
    } catch (error) {
      toast.error("Failed to create highlight");
    }
  };
  if (!userProfile)
    return (
      <div className="flex justify-center items-center h-screen ml-[16%]">
        <div className="animate-pulse text-gray-400">Loading profile...</div>
      </div>
    );

  return (
    <div className="flex flex-col max-w-4xl mx-auto my-10 px-4 ml-[16%]">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center gap-10 mb-10">
        <div
          className={`relative group ${
            isOwnProfile ? "cursor-pointer" : ""
          }`}
          onClick={handleProfilePictureClick}
        >
          <Avatar className="w-36 h-36 border-4 border-gray-100 shadow-md">
            <AvatarImage
              src={userProfile?.profilePicture || "/default-avatar.svg"}
              alt="profile"
            />
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-4xl font-semibold">
              {userProfile?.username?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {isOwnProfile && (
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="text-center">
                <p className="text-white text-sm font-semibold">Change</p>
                <p className="text-white text-xs">Profile Photo</p>
              </div>
            </div>
          )}
          {uploadingProfilePic && (
            <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleProfilePictureChange}
          accept="image/*"
          className="hidden"
        />

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="text-2xl font-semibold">{userProfile?.username}</h1>
            {isOwnProfile ? (
              <div className="flex gap-2">
                <Button
                  onClick={() => navigate("/account/edit")}
                  variant="secondary"
                  className="font-semibold px-4"
                >
                  Edit Profile
                </Button>
                <Button variant="secondary" className="font-semibold px-4">
                  View Archive
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button
                  onClick={handleFollowUnfollow}
                  className="bg-blue-500 hover:bg-blue-600 font-semibold px-6"
                >
                  {isFollowing
                    ? "Unfollow"
                    : "Follow"}
                </Button>
                <Button
                  onClick={() => navigate("/chat")}
                  variant="secondary"
                  className="font-semibold px-4"
                >
                  Message
                </Button>
              </div>
            )}
          </div>

          <div className="flex gap-8 text-base">
            <p>
              <span className="font-bold">
                {userProfile?.posts?.length || 0}
              </span>{" "}
              posts
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <p className="cursor-pointer hover:text-gray-500">
                  <span className="font-bold">
                    {userProfile?.followers?.length || 0}
                  </span>{" "}
                  followers
                </p>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Followers</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-4 mt-4">
                  {userProfile?.followers?.map((follower) => (
                    <div key={follower._id} className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={follower.profilePicture || "/default-avatar.svg"} alt="profile" />
                        <AvatarFallback>{follower.username?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <p className="font-semibold">{follower.username}</p>
                    </div>
                  ))}
                  {userProfile?.followers?.length === 0 && <p className="text-center text-gray-500 text-sm">No followers yet.</p>}
                </div>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <p className="cursor-pointer hover:text-gray-500">
                  <span className="font-bold">
                    {userProfile?.following?.length || 0}
                  </span>{" "}
                  following
                </p>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Following</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-4 mt-4">
                  {userProfile?.following?.map((followingUser) => (
                    <div key={followingUser._id} className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={followingUser.profilePicture || "/default-avatar.svg"} alt="profile" />
                        <AvatarFallback>{followingUser.username?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <p className="font-semibold">{followingUser.username}</p>
                    </div>
                  ))}
                  {userProfile?.following?.length === 0 && <p className="text-center text-gray-500 text-sm">Not following anyone.</p>}
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="text-sm">
            <p className="font-semibold">{userProfile?.username}</p>
            <p className="text-gray-600">
              {userProfile?.bio || "No bio yet."}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t flex justify-center gap-12 text-sm font-semibold">
        <button
          onClick={() => setActiveTab("posts")}
          className={`py-3 border-t-2 transition-colors ${
            activeTab === "posts"
              ? "border-black text-black"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          POSTS
        </button>
        {isOwnProfile && (
          <button
            onClick={() => setActiveTab("highlights")}
            className={`py-3 border-t-2 transition-colors ${
              activeTab === "highlights"
                ? "border-black text-black"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            HIGHLIGHTS
          </button>
        )}
        <button
          onClick={() => setActiveTab("saved")}
          className={`py-3 border-t-2 transition-colors ${
            activeTab === "saved"
              ? "border-black text-black"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          SAVED
        </button>
      </div>

      {/* Profile Posts Grid */}
      <div className="grid grid-cols-3 gap-1 md:gap-3 mt-4">
        {activeTab === "posts" &&
          userProfile?.posts?.map((post) => {
            const isVideo = post?.mediaType === "video" || post?.image?.includes(".mp4");
            
            const handleMediaClick = (e) => {
              if (isVideo && e.target.tagName === "VIDEO") {
                const video = e.target;
                if (video.paused) {
                  video.play();
                } else {
                  video.pause();
                }
              }
            };

            return (
              <div
                key={post._id}
                className="relative group cursor-pointer aspect-square overflow-hidden rounded-md bg-black"
                onClick={handleMediaClick}
              >
                <PostMedia
                  src={post?.image}
                  mediaType={post?.mediaType}
                  alt="post"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  videoProps={{
                    controls: true,
                    controlsList: "nodownload",
                  }}
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white gap-6 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <p className="font-bold">❤️ {post?.likes?.length || 0}</p>
                  <p className="font-bold">💬 {post?.comments?.length || 0}</p>
                </div>
              </div>
            );
          })}

        {activeTab === "highlights" && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Highlights</h2>
              {isOwnProfile && (
                <Dialog open={showCreateHighlight} onOpenChange={setShowCreateHighlight}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      + New Highlight
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Create Highlight</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Highlight title"
                        value={highlightTitle}
                        onChange={(e) => setHighlightTitle(e.target.value)}
                        className="w-full p-2 border rounded-md"
                      />
                      <div className="max-h-60 overflow-y-auto">
                        <p className="text-sm font-medium mb-2">Select stories:</p>
                        <div className="grid grid-cols-3 gap-2">
                          {userStories.map((story) => (
                            <div
                              key={story._id}
                              className={`relative cursor-pointer rounded-lg overflow-hidden border-2 ${
                                selectedStories.includes(story._id)
                                  ? "border-blue-500"
                                  : "border-gray-200"
                              }`}
                              onClick={() => {
                                setSelectedStories(prev =>
                                  prev.includes(story._id)
                                    ? prev.filter(id => id !== story._id)
                                    : [...prev, story._id]
                                );
                              }}
                            >
                              <img
                                src={story.image}
                                alt="story"
                                className="w-full h-20 object-cover"
                              />
                              {selectedStories.includes(story._id) && (
                                <div className="absolute inset-0 bg-blue-500 bg-opacity-50 flex items-center justify-center">
                                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-sm">✓</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => {
                            setShowCreateHighlight(false);
                            setHighlightTitle("");
                            setSelectedStories([]);
                          }}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleCreateHighlight}
                          className="flex-1"
                          disabled={!highlightTitle.trim() || selectedStories.length === 0}
                        >
                          Create
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4">
              {highlights.map((highlight) => (
                <div key={highlight._id} className="flex flex-col items-center gap-2 min-w-0">
                  <div className="w-16 h-16 rounded-full border-2 border-gray-300 p-[2px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600">
                    <div className="w-full h-full rounded-full bg-white p-[1px] overflow-hidden">
                      <img
                        src={highlight.coverImage}
                        alt={highlight.title}
                        className="w-full h-full object-cover rounded-full cursor-pointer"
                        onClick={() => {
                          setSelectedHighlight(highlight);
                          setCurrentHighlightStoryIndex(0);
                        }}
                      />
                    </div>
                  </div>
                  <p className="text-xs font-medium text-gray-700 text-center max-w-[70px] truncate">
                    {highlight.title}
                  </p>
                </div>
              ))}
              {highlights.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <p>No highlights yet</p>
                  {isOwnProfile && <p className="text-sm">Create your first highlight from your stories!</p>}
                </div>
              )}
            </div>

            {/* Highlight Viewer - Available for all users to view highlights */}
            <Dialog open={!!selectedHighlight} onOpenChange={() => setSelectedHighlight(null)}>
              <DialogContent className="max-w-[100vw] h-[100vh] p-0 bg-black border-none flex flex-col justify-center overflow-hidden">
                {selectedHighlight && (
                  <div className="relative w-full h-full flex items-center justify-center">
                    {selectedHighlight.stories[currentHighlightStoryIndex]?.image.includes("/video/upload") || 
                     selectedHighlight.stories[currentHighlightStoryIndex]?.image.endsWith(".mp4") ? (
                      <video 
                        src={selectedHighlight.stories[currentHighlightStoryIndex].image} 
                        className="max-w-full max-h-full object-contain" 
                        autoPlay 
                        controls 
                      />
                    ) : (
                      <img 
                        src={selectedHighlight.stories[currentHighlightStoryIndex].image} 
                        className="max-w-full max-h-full object-contain" 
                        alt="Highlight story" 
                      />
                    )}

                    {/* Story Navigation */}
                    <div className="absolute top-2 left-0 right-0 flex gap-2 px-4 justify-center">
                      {selectedHighlight.stories.map((_, index) => (
                        <div
                          key={index}
                          className={`size-1.5 rounded-full transition-all ${index === currentHighlightStoryIndex ? 'bg-white' : 'bg-gray-400'}`}
                        />
                      ))}
                    </div>

                    {/* Author Info */}
                    <div className="absolute top-4 left-4 flex items-center gap-2 bg-black bg-opacity-50 rounded-full px-3 py-1">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={userProfile.profilePicture} alt="User" />
                        <AvatarFallback className="bg-gray-600 text-white text-xs">
                          {userProfile.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-white font-semibold text-sm">{selectedHighlight.title}</p>
                    </div>

                    {/* Navigation Arrows */}
                    {currentHighlightStoryIndex > 0 && (
                      <button
                        onClick={() => setCurrentHighlightStoryIndex(prev => prev - 1)}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 rounded-full p-2 text-white"
                      >
                        ‹
                      </button>
                    )}
                    {currentHighlightStoryIndex < selectedHighlight.stories.length - 1 && (
                      <button
                        onClick={() => setCurrentHighlightStoryIndex(prev => prev + 1)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 rounded-full p-2 text-white"
                      >
                        ›
                      </button>
                    )}

                    {/* Close Button */}
                    <button
                      onClick={() => setSelectedHighlight(null)}
                      className="absolute top-4 right-4 text-white text-2xl bg-black bg-opacity-50 rounded-full w-10 h-10 flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        )}

        {activeTab === "saved" &&
          userProfile?.bookmarks?.map((post) => {
            const isVideo = post?.mediaType === "video" || post?.image?.includes(".mp4");
            
            const handleMediaClick = (e) => {
              if (isVideo && e.target.tagName === "VIDEO") {
                const video = e.target;
                if (video.paused) {
                  video.play();
                } else {
                  video.pause();
                }
              }
            };

            return (
              <div
                key={post._id || post}
                className="relative group cursor-pointer aspect-square overflow-hidden rounded-md bg-black"
                onClick={handleMediaClick}
              >
                <PostMedia
                  src={post?.image}
                  mediaType={post?.mediaType}
                  alt="saved post"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  videoProps={{
                    controls: true,
                    controlsList: "nodownload",
                  }}
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white gap-6 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <p className="font-bold">❤️ {post?.likes?.length || 0}</p>
                  <p className="font-bold">💬 {post?.comments?.length || 0}</p>
                </div>
              </div>
            );
          })}
      </div>

      {activeTab === "posts" &&
        (!userProfile?.posts || userProfile.posts.length === 0) && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">📷</p>
            <p className="text-2xl font-light">No Posts Yet</p>
          </div>
        )}

      {activeTab === "saved" &&
        (!userProfile?.bookmarks || userProfile.bookmarks.length === 0) && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🔖</p>
            <p className="text-2xl font-light">No Saved Posts</p>
          </div>
        )}
    </div>
  );
};

export default Profile;