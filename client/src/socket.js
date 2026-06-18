// import { io } from "socket.io-client";

// const socket = io("http://localhost:3000");

// export default socket;


import { io } from "socket.io-client";

const socket = io("http://localhost:3000", {
  transports: ["websocket"],
});

export default socket;