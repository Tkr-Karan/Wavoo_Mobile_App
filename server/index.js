const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Track active rooms
const activeRooms = new Set(["nearby"]);

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Send current rooms to the new user
  socket.emit("room_discovery", Array.from(activeRooms));

  socket.on("join_room", (room) => {
    // Leave previous rooms (except their own id room)
    const currentRooms = Array.from(socket.rooms);
    currentRooms.forEach((r) => {
      if (r !== socket.id) {
        socket.leave(r);
      }
    });

    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);

    if (!activeRooms.has(room)) {
      activeRooms.add(room);
      // Notify everyone about the new room
      io.emit("room_discovery", Array.from(activeRooms));
    }
  });

  socket.on("send_message", (data) => {
    console.log(`[SERVER] Message from ${data.username}:`, data.text);
    io.to(data.room).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Mock Discovery triggers
const mocks = [
  { room: "Met Gala Room 🎩", delay: 10000 },
  { room: "VIP Lounge 🥂", delay: 20000 },
  { room: "Secret Gig 🎸", delay: 35000 },
];

mocks.forEach(({ room, delay }) => {
  setTimeout(() => {
    if (!activeRooms.has(room)) {
      activeRooms.add(room);
      io.emit("room_discovery", Array.from(activeRooms));
      console.log(`[MOCK] Room discovered and broadcasted: ${room}`);
    }
  }, delay);
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Socket server is running on port ${PORT}`);
});
