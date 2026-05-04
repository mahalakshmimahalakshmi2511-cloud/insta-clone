import React, { useState } from "react";
import {
  Home,
  Search,
  MessageCircle,
  Heart,
  PlusSquare,
  LogOut,
  Film,
  Bookmark,
  X,
} from "lucide-react";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "./ui/avatar";

import { useNavigate, useLocation } from "react-router-dom";
import api from "../lib/api";
import { toast } from "sonner";
import { useSelector, useDispatch } from "react-redux";
import { setAuthUser } from "@/redux/authSlice";

import CreatePost from "./CreatePost";

const LeftSidebar = ({ sidebarOpen = false, setSidebarOpen = () => {} }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const user = useSelector((state) => state.auth?.user);

  const logoutHandler = async () => {
    try {
      const res = await api.get("/user/logout");

      if (res.data.success) {
        localStorage.removeItem("accessToken");
        dispatch(setAuthUser(null));
        toast.success(res.data.message);
        navigate("/login");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  const sidebarHandler = (text) => {
    setSidebarOpen?.(false);
    if (text === "Home") {
      navigate("/");
    } else if (text === "Search") {
      navigate("/search");
    } else if (text === "Reels") {
      navigate("/reels");
    } else if (text === "Messages") {
      navigate("/chat");
    } else if (text === "Saved") {
      navigate("/bookmarks");
    } else if (text === "Profile") {
      navigate(`/profile/${user?._id}`);
    } else if (text === "Logout") {
      logoutHandler();
      return;
    } else if (text === "Create") {
      setOpen(true);
      return;
    }
  };

  const sidebarItems = [
    { icon: <Home size={20} />, text: "Home", path: "/" },
    { icon: <Search size={20} />, text: "Search", path: "/search" },
    { icon: <Film size={20} />, text: "Reels", path: "/reels" },
    { icon: <MessageCircle size={20} />, text: "Messages", path: "/chat" },
    { icon: <Bookmark size={20} />, text: "Saved", path: "/bookmarks" },
    { icon: <PlusSquare size={20} />, text: "Create", path: null },
    {
      icon: (
        <Avatar className="w-6 h-6">
          <AvatarImage
            src={user?.profilePicture}
          />
          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-[10px] font-semibold">
            {user?.username?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      ),
      text: "Profile",
      path: `/profile/${user?._id}`,
    },
    { icon: <LogOut size={20} />, text: "Logout", path: null },
  ];

  return (
    <>
      <div className="flex flex-col h-full w-full">
        {/* Header with close button for mobile */}
        <div className="flex items-center justify-between md:justify-center lg:justify-start px-4 md:px-0 lg:px-4 py-6 border-b border-gray-200 md:border-0">
          <h1 className="font-bold text-xl tracking-wide hidden lg:block">
            Instagram
          </h1>
          {/* Small icon for tablet */}
          <div className="hidden md:flex lg:hidden items-center justify-center p-2">
            <span className="font-bold text-xl">In</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1 hover:bg-gray-100 rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          {sidebarItems.slice(0, -1).map((item, index) => {
            const isActive = item.path && location.pathname === item.path;

            return (
              <button
                key={index}
                onClick={() => sidebarHandler(item.text)}
                className={`w-full flex items-center md:justify-center lg:justify-start gap-3 px-4 md:px-0 lg:px-4 py-3 rounded-lg transition-all duration-200 hover:bg-gray-100 ${
                  isActive ? "font-bold bg-gray-50" : ""
                }`}
              >
                <span className={`flex items-center justify-center ${isActive ? "scale-110" : ""}`}>{item.icon}</span>
                <span className="text-sm font-medium hidden lg:block">{item.text}</span>
              </button>
            );
          })}
        </div>

        {/* Logout Button */}
        <div className="px-2 mb-4 mt-auto">
          <button
            onClick={() => sidebarHandler("Logout")}
            className="w-full flex items-center md:justify-center lg:justify-start gap-3 px-4 md:px-0 lg:px-4 py-3 rounded-lg transition-all duration-200 hover:bg-gray-100 text-red-500"
          >
            <LogOut size={20} />
            <span className="text-sm font-medium hidden lg:block">Logout</span>
          </button>
        </div>
      </div>

      <CreatePost open={open} setOpen={setOpen} />
    </>
  );
};

export default LeftSidebar;
