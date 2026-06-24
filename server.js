const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const users = {};

io.on('connection', (socket) => {
  socket.on('join', (username, avatar) => {
    users[socket.id] = { name: username, avatar: avatar || '👤' };
    io.emit('system', `${avatar || '👤'} ${username} chat-এ যোগ দিয়েছে`);
    io.emit('user-list', Object.values(users).map(u => u.name));
  });

  socket.on('message', (data) => {
    const user = users[socket.id];
    if (!user) return;
    io.emit('message', {
      user: user.name,
      avatar: user.avatar,
      text: data.text,
      isSticker: data.isSticker || false,
      time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    });
  });

  socket.on('disconnect', () => {
    const user = users[socket.id];
    if (user) {
      delete users[socket.id];
      io.emit('system', `${user.avatar} ${user.name} চলে গেছে`);
      io.emit('user-list', Object.values(users).map(u => u.name));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server চলছে: http://localhost:${PORT}`);
});
