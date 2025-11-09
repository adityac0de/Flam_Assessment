const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const { DrawingState } = require("./drawing-state");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

const clientPath = path.join(__dirname, "../client");
app.use(express.static(clientPath));
app.get("/", (req, res) => res.sendFile(path.join(clientPath, "index.html")));

// Shared canvas state for everyone
const canvasState = new DrawingState();

io.on("connection", (socket) => {
  socket.emit("init", { state: canvasState.getState() });

  socket.on("draw", (data) => {
    canvasState.addAction(data);
    io.emit("draw", data); // broadcast live drawing
  });

  socket.on("undo", () => {
    const updated = canvasState.undo();
    io.emit("sync-state", updated);
  });

  socket.on("redo", () => {
    const updated = canvasState.redo();
    io.emit("sync-state", updated);
  });

  socket.on("clear", () => {
    console.log(" Clear command received");
    canvasState.clear();
    io.emit("clear"); // broadcast to all users
  });
  
  socket.on("cursor", (pos) => {
    socket.broadcast.emit("cursor", { id: socket.id, pos });
  });

  socket.on("disconnect", () => {
    console.log(`🔴 User disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
