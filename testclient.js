import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("Connected to server:", socket.id);

  // Example test event
  socket.emit("spin", { betAmount: 100 });

  socket.on("spinResult", (data) => {
    console.log("Spin Result:", data);
  });
});