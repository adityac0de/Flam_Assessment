// client/websocket.js

// Connect to the WebSocket server
const socket = io();

/**
 * Sets up all WebSocket event handlers.
 * Handles drawing sync, global undo/redo, and real-time updates across users.
 */
function setupWebSocketHandlers(canvasManager) {
  // When a new user connects → load the full current state
  socket.on("init", ({ state }) => {
    console.log("🟢 Initial canvas state received:", state);
    canvasManager.loadState(state);
  });

  // Live drawing event from other users
  socket.on("draw", (data) => {
    // Draw every segment as it comes in
    canvasManager.drawAction(data);
  });

  // Global undo/redo → server sends full canvas state
  socket.on("sync-state", (newState) => {
    console.log("🔁 Syncing new state from server:", newState);
    canvasManager.loadState(newState);
  });

  // (Optional) Cursor tracking for multi-user pointers
  socket.on("cursor", ({ id, pos }) => {
    if (canvasManager.showCursor) {
      canvasManager.showCursor(id, pos);
    }
  });
}

/**
 * Sends a drawing event (start / segment / end)
 * @param {Object} data - stroke data to send to server
 */
function sendDraw(data) {
  socket.emit("draw", data);
}

/**
 * Sends cursor position (optional)
 */
function sendCursor(pos) {
  socket.emit("cursor", pos);
}

/**
 * Sends undo request to server (global undo)
 */
function sendUndo() {
  socket.emit("undo");
}

/**
 * Sends redo request to server (global redo)
 */
function sendRedo() {
  socket.emit("redo");
}

function sendClear() {
  socket.emit("clear");
}

// Export functions so they can be used in canvas.js
export { setupWebSocketHandlers, sendDraw, sendCursor, sendUndo, sendRedo };
