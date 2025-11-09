import { sendDraw, sendCursor } from "./websocket.js";

class CanvasManager {
  constructor() {
    this.canvas = document.getElementById("board");
    this.ctx = this.canvas.getContext("2d");
    this.isDrawing = false;
    this.isErasing = false;
    this.color = "#000000";
    this.stroke = 3;
    this.history = [];
    this.redoStack = [];
    this.otherCursors = {};

    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
    this.bindEvents();  
  }

  addToHistory(data) {
  // store a single stroke action
  if (!this.history.length || this.history[this.history.length - 1].id !== data.id) {
    this.history.push([data]);
  } else {
    this.history[this.history.length - 1].push(data);
  }
}

loadState(state) {
  // clear and redraw entire canvas
  this.history = [];

  this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

  state.forEach((action) => {
    this.drawAction(action);
    this.addToHistory(action);
  });
}


  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.redrawAll();
  }

  bindEvents() {
  // Listen on the entire window to capture mouseup even outside the canvas
  window.addEventListener("mouseup", () => this.stopDraw());
  window.addEventListener("mouseleave", () => this.stopDraw());
  window.addEventListener("touchend", () => this.stopDraw());
  window.addEventListener("touchcancel", () => this.stopDraw());

  // Canvas-specific events
  this.canvas.addEventListener("mousedown", (e) => this.startDraw(e));
  this.canvas.addEventListener("mousemove", (e) => this.draw(e));
  this.canvas.addEventListener("mouseleave", (e) => this.stopDraw());

  // Touch events for mobile
  this.canvas.addEventListener("touchstart", (e) => this.startDraw(e.touches[0]));
  this.canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    this.draw(e.touches[0]);
  });
}


  startDraw(e) {
    this.isDrawing = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    // ✅ Generate unique ID for the whole stroke
    this.currentStrokeId = Date.now() + "-" + Math.floor(Math.random() * 10000);

    // Immediately send the "start" event with stroke ID
    sendDraw({
      type: "start",
      strokeId: this.currentStrokeId,
      color: this.color,
      stroke: this.stroke,
    });
  }

  draw(e) {
  if (!this.isDrawing || !this.currentStrokeId) return;
  sendCursor({ x: e.clientX, y: e.clientY });

    const data = {
      type: "segment",
      strokeId: this.currentStrokeId, // ✅ same ID for the whole stroke
      prevX: this.lastX,
      prevY: this.lastY,
      x: e.clientX,
      y: e.clientY,
      color: this.color,
      stroke: this.stroke,
    };

    this.ctx.strokeStyle = data.color;
    this.ctx.lineWidth = data.stroke;
    this.ctx.beginPath();
    this.ctx.moveTo(data.prevX, data.prevY);
    this.ctx.quadraticCurveTo(data.prevX, data.prevY, data.x, data.y);
    this.ctx.stroke();

    sendDraw(data);
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  }

  stopDraw() {
  if (!this.isDrawing) return;

  this.isDrawing = false;

  // Send stroke end signal only once per drag
  if (this.currentStrokeId) {
    sendDraw({
      type: "end",
      strokeId: this.currentStrokeId,
    });
    this.currentStrokeId = null; // ✅ reset stroke id
  }
}


  drawAction(data) {
    this.ctx.strokeStyle = data.color;
    this.ctx.lineWidth = data.stroke;
    this.ctx.beginPath();
    this.ctx.moveTo(data.prevX, data.prevY);
    this.ctx.quadraticCurveTo(data.prevX, data.prevY, data.x, data.y);
    this.ctx.stroke();
  }

  redrawAll() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const stroke of this.history) {
      for (const line of stroke) {
        this.drawAction(line);
      }
    }
  }

  applyUndo() {
    if (this.history.length > 0) {
      const lastStroke = this.history.pop();
      this.redoStack.push(lastStroke);
      this.redrawAll();
    }
  }

  applyRedo() {
    if (this.redoStack.length > 0) {
      const stroke = this.redoStack.pop();
      this.history.push(stroke);
      for (const line of stroke) {
        this.drawAction(line);
      }
    }
  }

  showCursor(id, pos) {
  // Create a cursor element for each user if not existing
  let cursor = document.getElementById(`cursor-${id}`);
  if (!cursor) {
    cursor = document.createElement("div");
    cursor.id = `cursor-${id}`;
    cursor.className = "remote-cursor";
    cursor.style.backgroundColor = this.randomColor(id);
    document.body.appendChild(cursor);
  }

  // Move cursor smoothly
  cursor.style.left = `${pos.x}px`;
  cursor.style.top = `${pos.y}px`;
}

addToHistory(data) {
  // Keep a local copy of global state for redraw efficiency
  this.history.push(data);
}

loadState(state) {
  // Clear and redraw entire synced canvas
  this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

  // Redraw each stroke
  state.forEach((stroke) => {
    stroke.segments.forEach((seg) => {
      this.ctx.strokeStyle = stroke.color;
      this.ctx.lineWidth = stroke.stroke;
      this.ctx.beginPath();
      this.ctx.moveTo(seg.prevX, seg.prevY);
      this.ctx.quadraticCurveTo(seg.prevX, seg.prevY, seg.x, seg.y);
      this.ctx.stroke();
    });
  });
}



// helper to give each user a unique color
randomColor(id) {
  const hash = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
  const hue = hash % 360;
  return `hsl(${hue}, 80%, 50%)`;
}

}

export { CanvasManager };
