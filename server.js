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
  console.log('একজন user connect করেছে:', socket.id);

  socket.on('join', (username) => {
    users[socket.id] = username;
    io.emit('system', `${username} chat-এ যোগ দিয়েছে`);
    io.emit('user-list', Object.values(users));
  });

  socket.on('message', (data) => {
    io.emit('message', {
      user: users[socket.id] || 'Unknown',
      text: data.text,
      time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
    });
  });

  socket.on('disconnect', () => {
    const username = users[socket.id];
    if (username) {
      delete users[socket.id];
      io.emit('system', `${username} চলে গেছে`);
      io.emit('user-list', Object.values(users));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server চলছে: http://localhost:${PORT}`);
});
