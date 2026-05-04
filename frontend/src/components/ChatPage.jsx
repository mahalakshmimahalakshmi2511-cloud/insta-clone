import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import api from "../lib/api";
import { ArrowLeft, Send, Smile } from "lucide-react";

const ChatPage = () => {
  const { user, suggestedUsers } = useSelector((state) => state.auth);
  const { socket, onlineUsers } = useSelector((state) => state.socket);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!selectedUser) return;

    const fetchMessages = async () => {
      try {
        const res = await api.get(`/message/all/${selectedUser._id}`);
        if (res.data.success) {
          setMessages(res.data.messages || []);
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchMessages();
  }, [selectedUser]);

  useEffect(() => {
    if (socket) {
      socket.on("newMessage", (newMessage) => {
        if (selectedUser && newMessage.senderId === selectedUser._id) {
          setMessages((prev) => [...prev, newMessage]);
        }
      });
      return () => {
        socket.off("newMessage");
      };
    }
  }, [socket, selectedUser, setMessages]);
  const sendMessageHandler = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    try {
      const res = await api.post(`/message/send/${selectedUser._id}`, { message: newMessage });

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.newMessage]);
        setNewMessage("");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex h-[calc(100vh-0px)] ml-[16%]">
      {/* Users sidebar */}
      <div className="w[350px] border-r flex flex-col bg-white">
        <div className="p-5 border-b">
          <h1 className="font-bold text-xl">{user?.username}</h1>
        </div>

        <div className="p-3">
          <p className="font-semibold text-base mb-3">Messages</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {suggestedUsers?.map((chatUser) => (
            <div
              key={chatUser._id}
              onClick={() => setSelectedUser(chatUser)}
              className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 transition-colors ${selectedUser?._id === chatUser._id ? "bg-blue-50" : ""
                }`}
            >
              <div className="relative">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={chatUser?.profilePicture} alt={chatUser?.username} />
                  <AvatarFallback className="bggradient-to-br from-purple-500 to-pink-500 text-white font-semibold">
                    {chatUser?.username?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {onlineUsers.includes(chatUser._id) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                )}
              </div>
              <div>
                <p className="font-semibold text-sm">{chatUser?.username}</p>
                <p className="text-xs text-gray-400">Tap to chat</p>
              </div>
            </div>
          ))}

          {(!suggestedUsers || suggestedUsers.length === 0) && (
            <p className="text-center text-gray-400 text-sm py-8">No users to chat with</p>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedUser ? (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 p-4 border-b">
              <button onClick={() => setSelectedUser(null)} className="lg:hidden">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <Avatar className="w-10 h-10">
                <AvatarImage src={selectedUser?.profilePicture} alt={selectedUser?.username} />
                <AvatarFallback className="bggradient-to-br from-purple-500 to-pink-500 text-white font-semibold">
                  {selectedUser?.username?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold text-sm">{selectedUser?.username}</h2>
                <p className="text-xs text-gray-400">
                  {onlineUsers.includes(selectedUser._id) ? "Active now" : "Offline"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <p className="text-lg font-semibold">No messages yet</p>
                  <p className="text-sm">Say hi to {selectedUser?.username}!</p>
                </div>
              )}

              {messages.map((msg, index) => {
                const isMyMessage =
                  (msg.senderId?._id || msg.senderId) === user?._id;

                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${isMyMessage ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[60%] px-4 py-2 rounded-2xl text-sm ${isMyMessage
                          ? "bg-blue-500 text-white rounded-br-sm"
                          : "bg-white text-gray-800 border rounded-bl-sm shadow-sm"
                        }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input */}
            <form onSubmit={sendMessageHandler} className="p-4 border-t flex items-center gap-2">
              <Smile className="w-6 h-6 text-gray-400 cursor-pointer" />
              <Input
                type="text"
                placeholder="Message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 border-0 bg-gray-100 rounded-full focus-visible:ring-0"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className={`font-semibold text-sm ${newMessage.trim() ? "text-blue-500 hover:text-blue-700" : "text-gray-300"
                  }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="w-24 h-24 border-4 border-gray-300 rounded-full flex items-center justify-center mb-4">
              <Send className="w-10 h-10 text-gray-300" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Your Messages</h2>
            <p className="text-sm mt-1">Send a message to start a chat.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
