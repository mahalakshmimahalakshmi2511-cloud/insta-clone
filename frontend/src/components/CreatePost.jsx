import React, { useRef, useState } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { addPost } from "@/redux/postSlice";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const CreatePost = ({ open, setOpen }) => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  const imageRef = useRef();

  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false)

  const readFileAsDataURL = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  };

  const fileChangeHandler = async (e) => {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      setFile(selectedFile);
      const dataUrl = await readFileAsDataURL(selectedFile);
      setImagePreview(dataUrl);
    }
  };

  const createPostHandler = async (e) => {
    e.preventDefault();

    if (!file) return toast.error("Select image");

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("caption", caption);
      formData.append("image", file);
      formData.append("isReel", file.type.startsWith("video/") ? "true" : "false");

      const res = await api.post(
        "/post/addpost",
        formData
      );

      if (res.data.success) {
        toast.success(res.data.message);
        dispatch(addPost(res.data.post));
        setCaption("");
        setFile(null);
        setImagePreview("");
        if (imageRef.current) imageRef.current.value = "";
        setOpen(false);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/30 z-40"></div>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg rounded-xl p-0 z-50 bg-white">

          <DialogHeader className="border-b p-4">
            <DialogTitle className="text-center font-semibold text-lg">
              Create New Post
            </DialogTitle>

            <DialogDescription className="sr-only">
              Create a new post
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={createPostHandler} className="p-4 flex flex-col gap-4">

            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user?.profilePicture} alt="user" />
                <AvatarFallback>{user?.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>

              <div>
                <h1 className="text-sm font-semibold">{user?.username}</h1>
              </div>
            </div>

            {imagePreview && file?.type?.startsWith("video/") ? (
              <video
                src={imagePreview}
                className="w-full h-48 object-cover rounded-md"
                controls
              />
            ) : imagePreview ? (
              <img
                src={imagePreview}
                className="w-full h-48 object-cover rounded-md"
              />
            ) : null}

            <Textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
            />

            <input
              ref={imageRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={fileChangeHandler}
            />

            <Button
              type="button"
              onClick={() => imageRef.current.click()}
              className="w-full bg-blue-500 hover:bg-blue-600"
            >
              Select Image / Video
            </Button>

            <Button type="submit" disabled={loading}>
              {loading ? "Posting..." : "Post"}
            </Button>

          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CreatePost;