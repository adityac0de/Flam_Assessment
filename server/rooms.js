const { DrawingState } = require("./drawing-state");

class Room {
  constructor() {
    this.users = {};
    this.state = new DrawingState();
  }

  addUser(id) {
    this.users[id] = { color: this.randomColor() };
  }

  removeUser(id) {
    delete this.users[id];
  }

  getUsers() {
    return this.users;
  }

  getState() {
    return this.state.getActions();
  }

  addAction(data) {
    this.state.addAction(data);
  }

  undo() {
    return this.state.undo();
  }

  redo() {
    return this.state.redo();
  }

  randomColor() {
    const c = () => Math.floor(Math.random() * 255);
    return `rgb(${c()},${c()},${c()})`;
  }
}

class RoomManager {
  constructor() {
    this.defaultRoom = new Room();
  }

  getDefaultRoom() {
    return this.defaultRoom;
  }
}

module.exports = { RoomManager };
