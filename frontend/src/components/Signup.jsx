import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import api from "../lib/api";
import { toast } from "sonner";
import { useNavigate, Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

const Signup = () => {
  const navigate = useNavigate();

  const [input, setInput] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const changeEventHandler = (e) => {
    setInput({
      ...input,
      [e.target.name]: e.target.value,
    });
  };

  const signupHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await api.post(
        "/user/register",
        input
      );

      if (res.data.success) {
        toast.success(res.data.message);

        setInput({
          username: "",
          email: "",
          password: "",
        });

        navigate("/login");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <form
        onSubmit={signupHandler}
        autoComplete="off"
        className="bg-white p-8 rounded-2xl shadow-lg w[350px] flex flex-col gap-4 border"
      >
        <h1 className="text-3xl font-bold text-center my-4" style={{ fontFamily: "cursive" }}>
          𝓘𝓷𝓼𝓽𝓪𝓰𝓻𝓪𝓶
        </h1>

        <p className="text-center text-gray-500 text-sm font-semibold mb-2">
          Sign up to see photos and videos from your friends.
        </p>

        <Input
          type="text"
          name="username"
          value={input.username}
          onChange={changeEventHandler}
          placeholder="Username"
          autoComplete="off"
          className="bg-gray-50"
        />

        <Input
          type="email"
          name="email"
          value={input.email}
          onChange={changeEventHandler}
          placeholder="Email"
          autoComplete="off"
          className="bg-gray-50"
        />

        <Input
          type="password"
          name="password"
          value={input.password}
          onChange={changeEventHandler}
          placeholder="Password"
          autoComplete="new-password"
          className="bg-gray-50"
        />

        {loading ? (
          <Button disabled className="bg-blue-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Signing Up...
          </Button>
        ) : (
          <Button type="submit" className="bg-blue-500 hover:bg-blue-600">
            Sign Up
          </Button>
        )}

        <div className="flex items-center gap-4 my-2">
          <hr className="flex-1" />
          <span className="text-xs text-gray-400 font-semibold">OR</span>
          <hr className="flex-1" />
        </div>

        <span className="text-center text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-semibold">
            Log in
          </Link>
        </span>
      </form>
    </div>
  );
};

export default Signup;