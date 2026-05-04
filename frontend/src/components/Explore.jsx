import React, { useState } from "react";
import api from "../lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Input } from "./ui/input";
import { Link } from "react-router-dom";
import { Search as SearchIcon, X } from "lucide-react";

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const res = await api.get("/user/suggested");
      if (res.data.success) {
        const filtered = res.data.users.filter((u) =>
          u.username.toLowerCase().includes(query.toLowerCase())
        );
        setSearchResults(filtered);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 ml-[16%]">
      {/* Search bar */}
      <div className="relative mb-8">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full pl-10 pr-10 py-3 rounded-full bg-gray-100 border-0 focus-visible:ring-2 focus-visible:ring-gray-300"
        />
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery("");
              setSearchResults([]);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {/* Search Results */}
      <div className="space-y-2">
        {searchQuery.trim() ? (
          searchResults.length > 0 ? (
            searchResults.map((u) => (
              <Link
                key={u._id}
                to={`/profile/${u._id}`}
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Avatar className="w-12 h-12">
                  <AvatarImage src={u?.profilePicture} alt={u?.username} />
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                    {u?.username?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{u?.username}</p>
                  <p className="text-xs text-gray-500">{u?.bio || "Instagram User"}</p>
                </div>
              </Link>
            ))
          ) : (
            <p className="p-8 text-center text-gray-500 text-sm">No users found</p>
          )
        ) : (
          <p className="p-8 text-center text-gray-400 text-sm">Start typing to search for users</p>
        )}
      </div>
    </div>
  );
};

export default Explore;
