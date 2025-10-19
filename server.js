const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { nanoid } = require("nanoid");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

app.get("/new", (req, res) => {
  const code = nanoid(8);
  res.redirect(`/display.html?code=${code}`);
});

io.on("connection", (socket) => {
  socket.on("join", (data) => {
    if (!data || !data.code) return;
    socket.join(String(data.code));
    socket.data.code = data.code;
  });

  socket.on("submit_url", (data) => {
    if (!data || !data.code || !data.url) return;
    let url = String(data.url).trim();
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    io.to(data.code).emit("redirect", { url });
  });
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
