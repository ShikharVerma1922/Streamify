import { Server } from "socket.io";
import jwt from "jsonwebtoken";

export const initIO = (server) => {
  const io = new Server(server);

  io.on("connection", (socket) => {
    const token =
      socket.handshake.auth?.accessToken || socket.handshake.headers?.cookie;

    try {
      const decodedToken = jwt.verify(
        token,
        process.env.ACCESSTOKEN_SECRET_KEY
      );
      socket.userId = decodedToken._id;
      console.log(socket.userId);
    } catch (error) {
      console.log("Error connection to socket: ", error);
      socket.disconnect(true);
    }

    socket.on("message", (msg) => {
      console.log(msg);
      io.emit("message", { user: socket.data.userId, message: msg });
    });
  });
};
