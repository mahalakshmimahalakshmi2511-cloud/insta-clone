

import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Link } from "react-router-dom";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setPosts } from "../redux/postSlice";
import Comment from "./Comment";

const CommentDialog = ({ open, setOpen, post, comments, setComments }) => {
  const [newComment, setNewComment] = useState("");
  const [showDeleteMenu, setShowDeleteMenu] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { posts } = useSelector((state) => state.post);
  const dispatch = useDispatch();

  const deletePostHandler = async () => {
    const validId = post?._id || post?.id;
    console.log("Deleting post with ID:", validId, "Post Data:", post);

    if (!validId) return toast.error("Corrupted post. Missing ID.");
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await api.delete(`/post/delete/${validId}`);
      if (res.data.success) {
        const updatedPosts = posts.filter((p) => p._id !== validId && p.id !== validId);
        dispatch(setPosts(updatedPosts));
        toast.success(res.data.message);
        setOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Deletion failed");
    }
  };


  const addCommentHandler = async () => {
    if (!newComment.trim()) return;

    try {
      const res = await api.post(
        `/post/${post._id}/comment`,
        { text: newComment }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setComments([...comments, res.data.comment]);
        setNewComment("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add comment");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        onInteractOutside={() => setOpen(false)}
        className={`[&]:max-w-4xl w-full h-[480px!important] p-0 flex flex-col bg-white rounded-xl overflow-hidden shadow-2xl border`}
      >
        <div className="flex h-full w-full">


          <div className="w-1/2 bg-black shrink-0">
            {post?.mediaType === "video" || post?.image?.includes('.mp4') ? (
              <video
                src={post?.image}
                className="w-full h-full object-cover"
                controls
                preload="metadata"
                playsInline
              />
            ) : (
              <img
                src={post?.image || "https://images.unsplash.com/photo-1719937206168-f4c829152b91?q=80&w=2070&auto=format&fit=crop"}
                alt="post"
                className="w-full h-full object-cover"
              />
            )}
          </div>


          <div className="w-1/2 flex flex-col bg-white grow">


            <div className="flex items-center justify-between p-3 border-b pr-10">
              <div className="flex gap-3 items-center">
                <Link to={`/profile/${post?.author?._id}`}>
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={post?.author?.profilePicture} alt="avatar" />
                    <AvatarFallback>{post?.author?.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Link>


                <span className="font-semibold text-sm">
                  {post?.author?.username}
                </span>
              </div>

              {user?._id === post?.author?._id || !post?.author ? (
                <div className="relative">
                  <button onClick={() => setShowDeleteMenu(!showDeleteMenu)}>
                    <MoreHorizontal size={20} className="cursor-pointer mr-6" />
                  </button>
                  {showDeleteMenu && (
                    <div className="absolute right-6 top-8 w-32 bg-white rounded-md shadow-lg border z-50 overflow-hidden">
                      <button
                        onClick={() => {
                          setShowDeleteMenu(false);
                          deletePostHandler();
                        }}
                        className="w-full text-red-500 font-bold py-3 hover:bg-gray-100 text-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <MoreHorizontal size={20} className="cursor-pointer mr-6 opacity-50" />
              )}
            </div>


            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-sm">
              {comments?.map((c) => (
                <Comment
                  key={c._id || c.id}
                  comment={c}
                  postId={post._id}
                />
              ))}
            </div>


            <div className="p-3 border-t">
              <div className="flex items-center">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="w-full outline-none px-2 text-sm"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button
                  onClick={addCommentHandler}
                  disabled={!newComment.trim()}
                  className={`text-sm font-semibold ${newComment.trim()
                    ? "text-blue-500 cursor-pointer"
                    : "text-gray-400 cursor-not-allowed"
                    }`}
                >
                  Send
                </button>
              </div>
            </div>

          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CommentDialog;