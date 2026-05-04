import React, { useState } from "react";
import {
  Home,
  Search,
  PlusSquare,
  Film,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import CreatePost from "./CreatePost";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const user = useSelector((state) => state.auth?.user);

  const navItems = [
    { icon: <Home size={26} />, label: "Home", path: "/" },
    { icon: <Search size={26} />, label: "Search", path: "/search" },
    { icon: <PlusSquare size={26} />, label: "Create", action: "create" },
    { icon: <Film size={26} />, label: "Reels", path: "/reels" },
    {
      icon: (
        <Avatar className="w-7 h-7">
          <AvatarImage src={user?.profilePicture} />
          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-[10px] font-semibold">
            {user?.username?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      ),
      label: "Profile",
      path: `/profile/${user?._id}`,
    },
  ];

  const handleNavClick = (item) => {
    if (item.action === "create") {
      setOpen(true);
    } else if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <>
      <div className="flex justify-around items-center h-14 bg-white border-t border-gray-200">
        {navItems.map((item, idx) => {
          const isActive = item.path && location.pathname === item.path;
          return (
            <button
              key={idx}
              onClick={() => handleNavClick(item)}
              className={`p-2 transition-transform duration-200 ${isActive ? "scale-110 text-black" : "text-gray-700 hover:text-black"}`}
              title={item.label}
            >
              {item.icon}
            </button>
          );
        })}
      </div>

      <CreatePost open={open} setOpen={setOpen} />
    </>
  );
};

export default MobileBottomNav;
