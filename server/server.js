const http = require('http');
require('dotenv').config({ path: './config.env' });

const app = require('./app');
const dbConfig = require('./config/dbConfig');

const server = http.createServer(app);

const { Server } = require('socket.io');

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

let onlineUsers = [];

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  socket.on("join-chat-app", (userId) => {

    // Remove old entry if exists
    onlineUsers = onlineUsers.filter(
      user => user.userId !== userId
    );

    onlineUsers.push({
      userId,
      socketId: socket.id,
    });

    console.log("Online Users:", onlineUsers);

    io.emit("online-users", onlineUsers);
  });

  socket.on("disconnect", () => {
    onlineUsers = onlineUsers.filter(
      user => user.socketId !== socket.id
    );

    console.log("User Disconnected:", socket.id);

    io.emit("online-users", onlineUsers);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`server is running on PORT:${PORT}`);
});