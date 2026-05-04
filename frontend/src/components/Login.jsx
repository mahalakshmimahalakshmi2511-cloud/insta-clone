import React, { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import api from "../lib/api";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { setAuthUser } from "../redux/authSlice";

const Login = () => {
  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const loginHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const res = await api.post(
        "/user/login",
        input
      );

      if (res.data.success) {
        localStorage.setItem("accessToken", res.data.accessToken);
        dispatch(setAuthUser(res.data.user));
        toast.success(res.data.message);
        navigate("/");
      }

    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <form
        onSubmit={loginHandler}
        autoComplete="off"
        className="bg-white shadow-lg rounded-2xl p-8 flex flex-col gap-5 w-[350px] border"
      >
        <h1 className="text-3xl font-bold text-center my-4" style={{ fontFamily: "cursive" }}>
          𝓘𝓷𝓼𝓽𝓪𝓰𝓻𝓪𝓶
        </h1>

        <Input
          type="email"
          name="email"
          placeholder="Email"
          value={input.email}
          onChange={changeEventHandler}
          autoComplete="off"
          className="bg-gray-50"
        />

        <Input
          type="password"
          name="password"
          placeholder="Password"
          value={input.password}
          onChange={changeEventHandler}
          autoComplete="new-password"
          className="bg-gray-50"
        />

        {loading ? (
          <Button disabled className="bg-blue-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Please wait
          </Button>
        ) : (
          <Button type="submit" className="bg-blue-500 hover:bg-blue-600">
            Log in
          </Button>
        )}

        <div className="flex items-center gap-4 my-2">
          <hr className="flex-1" />
          <span className="text-xs text-gray-400 font-semibold">OR</span>
          <hr className="flex-1" />
        </div>

        <span className="text-center text-sm">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-blue-600 font-semibold">
            Sign up
          </Link>
        </span>
      </form>
    </div>
  );
};

export default Login;