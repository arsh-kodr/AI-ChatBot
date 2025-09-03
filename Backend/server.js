require("dotenv").config();

const { log } = require("console");
const app = require("./src/app");
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require("./src/service/ai.service");

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods : ["GET" , "POST"],
    allowedHeaders : ["Content-Type"],
    credentials : true
  }
});

const chatHistory = [];

io.on("connection", (socket) => {
  console.log("A user connected ");
  socket.on("disconnect", () => {
    console.log("User Disconnect");
  });

  socket.on("ai-message", async (data) => {
    console.log("Received AI message : ", data);

    chatHistory.push({
      role: "user",
      parts: [{ text: data }],
    });

    const response = await generateResponse(chatHistory);

    chatHistory.push({
      role: "model",
      parts: [{ text: response }],
    });
    console.log("AI Response : ", response);
    socket.emit("ai-message-response", { response });
  });
});

const PORT = process.env.PORT;

httpServer.listen(PORT, () => {
  console.log(`Server is running on PORT http://localhost:${PORT}`);
});
