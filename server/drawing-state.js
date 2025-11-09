// server/drawing-state.js
class DrawingState {
  constructor() {
    this.strokes = []; // Each stroke: { id, color, stroke, segments: [] }
    this.redoStack = [];
  }

  // Add new stroke or segment
  addAction(action) {
    if (action.type === "start") {
      // Start a new stroke group
      this.strokes.push({
        id: action.strokeId,
        color: action.color,
        stroke: action.stroke,
        segments: [],
      });
      this.redoStack = []; // clear redo after new draw
    } else if (action.type === "segment") {
      // Find active stroke and add segment
      const currentStroke = this.strokes.find((s) => s.id === action.strokeId);
      if (currentStroke) currentStroke.segments.push(action);
    }
  }

  // Undo removes one complete stroke
  undo() {
    if (this.strokes.length > 0) {
      const last = this.strokes.pop();
      this.redoStack.push(last);
    }
    return this.getState();
  }

  // Redo restores one stroke
  redo() {
    if (this.redoStack.length > 0) {
      const redoStroke = this.redoStack.pop();
      this.strokes.push(redoStroke);
    }
    return this.getState();
  }

  // Return the current state (list of strokes)
  getState() {
    return this.strokes;
  }
}

module.exports = { DrawingState };
