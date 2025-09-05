import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io("https://koi-market-backend-okzn8.ondigitalocean.app", {
      transports: ['websocket'],
    });

    socket.on("connect", () => {
      console.log("🟢 Connected to WebSocket");
    });

    socket.on("disconnect", () => {
      console.log("🔴 Disconnected from WebSocket");
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    console.log("🔴 Socket manually disconnected");
    socket = null;
  }
};