import React, { useState, useEffect } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import Post from "./Post";

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        setLoading(true);
        const res = await api.get("/post/bookmarks");

        if (res.data.success) {
          setBookmarks(res.data.bookmarkedPosts || []);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load bookmarks");
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookmarks();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen ml-[16%]">
        <div className="animate-pulse text-gray-400">Loading bookmarks...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col max-w-2xl mx-auto my-10 px-4 ml-[16%]">
      <h1 className="text-3xl font-bold mb-8">Saved Posts</h1>

      {bookmarks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No saved posts yet</p>
          <p className="text-gray-400 text-sm">Save posts to see them here</p>
        </div>
      ) : (
        <div className="space-y-8">
          {bookmarks.map((post) => (
            <Post key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
