import { initApp } from "./app.js";
import { connectDB } from "./lib/db.js";
import { createServer } from "http";
import "dotenv/config";
import { initIO } from "./socket/index.js";

connectDB()
  .then(() => {
    const app = initApp();
    const server = createServer(app);
    initIO(server);
    const PORT = process.env.PORT || 3000;

    server.listen(PORT, () => {
      console.log("Server is running of port ", PORT);
    });
  })
  .catch((err) => {
    console.log("Error starting the server", err);
  });
