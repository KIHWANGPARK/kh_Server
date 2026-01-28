import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors({ origin: "*" }));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 📌 현재 작업표 상태 (메모리 저장)
let latestState = {
  title: "작업표",
  rows: []
};

io.on("connection", (socket) => {
  console.log("🟢 connected:", socket.id);

  // 새로 접속한 Display에게 현재 상태 전달
  socket.emit("state:update", latestState);

  // Admin에서 작업표 갱신
  socket.on("state:update", (state) => {
    console.log("📝 state update received");
    latestState = state;

    // 모든 Display에게 즉시 반영
    io.emit("state:update", latestState);
  });

  socket.on("disconnect", () => {
    console.log("🔴 disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 server running on port ${PORT}`);
});