const { io } = require("socket.io-client");

const token = process.env.JWT_TOKEN;

if (!token) {
  console.error("JWT_TOKEN environment variable is missing");
  process.exit(1);
}

const socket = io("http://localhost:8000", {
  query: { token },
  transports: ["websocket"]
});

socket.on("connect", () => {
  console.log("Connected:", socket.id);
});

socket.on("connect_error", (error) => {
  console.error("Connection error:", error.message);
});

socket.on("update", (payload) => {
  console.log("Received update event:");
  console.log(JSON.stringify(payload, null, 2));
});

socket.on("disconnect", (reason) => {
  console.log("Disconnected:", reason);
});
