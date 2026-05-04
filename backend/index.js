import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";
import messageRoute from "./routes/message.route.js";
import storyRoute from "./routes/story.route.js";
import activityRoute from "./routes/activity.route.js";
import { app, server } from "./socket/socket.js";

const requiredEnvVars = [
  "MONGO_URI",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "API_KEY",
  "API_SECRET",
  "CLOUD_NAME",
];

const missingEnvVars = requiredEnvVars.filter((name) => !process.env[name]);
if (missingEnvVars.length > 0) {
  console.error("Missing required environment variables:", missingEnvVars.join(", "));
  process.exit(1);
}

const PORT = parseInt(process.env.PORT) || 8000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = (process.env.FRONTEND_URLS || process.env.FRONTEND_URL || "http://localhost:5173")
        .split(',')
        .map((url) => url.trim())
        .filter(Boolean);

      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy blocked request from origin: ${origin}`));
      }
    },
    credentials: true,
  })
);


app.use("/api/v1/user", userRoute);
app.use("/api/v1/post", postRoute);
app.use("/api/v1/message", messageRoute);
app.use("/api/v1/story", storyRoute);
app.use("/api/v1/activity", activityRoute);


app.get("/", (req, res) => {
  res.status(200).json({
    message: "Backend running successfully ",
    success: true,
  });
});


const startServer = async () => {
  try {
    await connectDB();

    const serverInstance = server.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
      console.log(` JWT_ACCESS_SECRET: ${process.env.JWT_ACCESS_SECRET ? 'Set' : 'Not Set'}`);
      console.log(` JWT_REFRESH_SECRET: ${process.env.JWT_REFRESH_SECRET ? 'Set' : 'Not Set'}`);
    });

    serverInstance.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.log(` Port ${PORT} is already in use. Trying port ${PORT + 1}...`);

        // Try the next port
        const nextPort = PORT + 1;
        server.listen(nextPort, () => {
          console.log(` Server running on http://localhost:${nextPort} (fallback port)`);
          console.log(` JWT_ACCESS_SECRET: ${process.env.JWT_ACCESS_SECRET ? 'Set' : 'Not Set'}`);
          console.log(` JWT_REFRESH_SECRET: ${process.env.JWT_REFRESH_SECRET ? 'Set' : 'Not Set'}`);
        }).on('error', (fallbackError) => {
          if (fallbackError.code === 'EADDRINUSE') {
            console.error(` Both ports ${PORT} and ${nextPort} are in use. Please free up a port or change PORT in .env file.`);
            process.exit(1);
          } else {
            console.error(' Server error:', fallbackError.message);
            process.exit(1);
          }
        });
      } else {
        console.error(' Server error:', error.message);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error(" Database connection error:", error.message);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown handling
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT. Gracefully shutting down...');
  server.close(() => {
    console.log('✅ Server closed successfully');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM. Gracefully shutting down...');
  server.close(() => {
    console.log('✅ Server closed successfully');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});