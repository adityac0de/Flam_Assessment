import { CanvasManager } from "./canvas.js";
import { setupWebSocketHandlers, sendUndo, sendRedo } from "./websocket.js";

const canvasManager = new CanvasManager();
setupWebSocketHandlers(canvasManager);

let lastBrushColor = "#000000";
const ERASER_MULTIPLIER = 2.5; // ✅ eraser is 2.5x larger than brush

// ✅ Load previous sizes from localStorage if available
canvasManager.brushSize = parseInt(localStorage.getItem("brushSize") || 5);
canvasManager.eraserSize = parseInt(localStorage.getItem("eraserSize") || canvasManager.brushSize * ERASER_MULTIPLIER);

// Set the slider to the last used brush size
document.getElementById("stroke").value = canvasManager.brushSize;
canvasManager.stroke = canvasManager.brushSize;

// 🎨 Color picker
document.getElementById("colorPicker").addEventListener("input", (e) => {
  const color = e.target.value;
  lastBrushColor = color;
  canvasManager.color = color;
  canvasManager.isErasing = false;
  document.getElementById("eraser").textContent = "Eraser";
});

// 🎚️ Unified size slider logic
document.getElementById("stroke").addEventListener("input", (e) => {
  const newSize = parseInt(e.target.value);
  const eraserCursor = document.getElementById("eraserCursor");

  if (canvasManager.isErasing) {
    // ✅ Apply multiplier for eraser size
    const eraserSize = Math.round(newSize * ERASER_MULTIPLIER);
    canvasManager.eraserSize = eraserSize;
    canvasManager.stroke = eraserSize;
    eraserCursor.style.width = `${eraserSize}px`;
    eraserCursor.style.height = `${eraserSize}px`;
    localStorage.setItem("eraserSize", eraserSize);
  } else {
    // ✅ Brush size (normal)
    canvasManager.brushSize = newSize;
    canvasManager.stroke = newSize;
    localStorage.setItem("brushSize", newSize);
  }
});

// 🧽 Eraser toggle with size sync
document.getElementById("eraser").addEventListener("click", () => {
  const eraserCursor = document.getElementById("eraserCursor");
  const sizeSlider = document.getElementById("stroke");

  if (canvasManager.isErasing) {
    // Switch back to brush
    canvasManager.isErasing = false;
    canvasManager.color = lastBrushColor;
    canvasManager.stroke = canvasManager.brushSize;
    sizeSlider.value = canvasManager.brushSize;
    eraserCursor.style.display = "none";
    document.getElementById("eraser").textContent = "Eraser";
  } else {
    // Switch to eraser
    canvasManager.isErasing = true;
    canvasManager.color = "#ffffff";
    const adjustedEraser = Math.round(canvasManager.brushSize * ERASER_MULTIPLIER);
    canvasManager.eraserSize = adjustedEraser;
    canvasManager.stroke = adjustedEraser;
    sizeSlider.value = canvasManager.brushSize; // slider remains same scale
    eraserCursor.style.display = "block";
    eraserCursor.style.width = `${adjustedEraser}px`;
    eraserCursor.style.height = `${adjustedEraser}px`;
    document.getElementById("eraser").textContent = "Brush";
  }
});

// ↩️ Undo / ↪️ Redo
document.getElementById("undo").addEventListener("click", sendUndo);
document.getElementById("redo").addEventListener("click", sendRedo);
