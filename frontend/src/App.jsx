import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useEffect } from "react";
import { io } from "socket.io-client";
import { useDispatch, useSelector } from "react-redux";
import { setOnlineUsers, setSocket } from "./redux/socketSlice";
import MainLayout from "./components/MainLayout";
import Feed from "./components/Feed";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Profile from "./components/Profile";
import EditProfile from "./components/EditProfile";
import ChatPage from "./components/ChatPage";
import Search from "./components/Search";
import ProtectedRoutes from "./components/ProtectedRoutes";
import Reels from "./components/Reels";
import Bookmarks from "./components/Bookmarks";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoutes>
        <MainLayout />
      </ProtectedRoutes>
    ),
    children: [
      {
        path: "/",
        element: <Feed />,
      },
      {
        path: "/profile/:id",
        element: <Profile />,
      },
      {
        path: "/account/edit",
        element: <EditProfile />,
      },
      {
        path: "/chat",
        element: <ChatPage />,
      },
      {
        path: "/search",
        element: <Search />,
      },
      {
        path: "/reels",
        element: <Reels />,
      },
      {
        path: "/bookmarks",
        element: <Bookmarks />,
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
]);

function App() {
  const { user } = useSelector((state) => state.auth);
  const { socket } = useSelector((state) => state.socket);
  const dispatch = useDispatch();

  useEffect(() => {
    let socketio;
    const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:8001";

    if (user) {
      socketio = io(socketUrl, {
        query: {
          userId: user._id,
        },
        transports: ["websocket"],
      });

      dispatch(setSocket(socketio));

      socketio.on("getOnlineUsers", (onlineUsers) => {
        dispatch(setOnlineUsers(onlineUsers));
      });
    } else if (socket) {
        socket.close();
        dispatch(setSocket(null));
    }

    return () => {
      if (socketio) {
        socketio.close();
        dispatch(setSocket(null));
      }
    };
  }, [user, dispatch]);

  return <RouterProvider router={router} />;
}

export default App;