const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

let males = [];
let females = [];

io.on("connection", (socket) => {
  socket.on("join", ({ gender }) => {
    if (gender === "male") {
      if (females.length > 0) {
        const partner = females.shift();
        match(socket, partner);
      } else males.push(socket);
    }

    if (gender === "female") {
      if (males.length > 0) {
        const partner = males.shift();
        match(socket, partner);
      } else females.push(socket);
    }
  });

  socket.on("disconnect", () => {
    males = males.filter(s => s.id !== socket.id);
    females = females.filter(s => s.id !== socket.id);
  });
});

function match(a, b) {
  a.emit("matched", { partnerId: b.id });
  b.emit("matched", { partnerId: a.id });
}

server.listen(process.env.PORT || 3000);
