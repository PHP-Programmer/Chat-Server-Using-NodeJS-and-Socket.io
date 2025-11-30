const express = require('express');
const { log } = require('node:console');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { Server } = require('socket.io');
const app = express();
const server = createServer(app);
const io = new Server(server);
var users = [];
var chatMessages = [];
app.get('/', (req, res) => {
    //   res.send('<h1>Hello world</h1>');
    res.sendFile(join(__dirname, 'index.html'));
});
io.on('connection', (socket) => {
    // console.log("a user connected: ",socket.id);
    socket.on('newuser', (user) => {
        users.push({name:user.name, id:socket.id, key:user.key});
        io.emit("notifyUsers", users);
        io.emit("chatHistory", chatMessages);
        console.log(users);
    });
    socket.on('chat message', (msg) => {
        var msg = {user:findUser(socket.id), msg:msg};
        socket.broadcast.emit("server", msg);
        chatMessages.push({user:msg.user, msg:msg.msg});
    });
    socket.on('disconnect', () => {
        for(var i=0; i<users.length; i++){
            if(users[i].id == socket.id){
                users.splice(i);
                // console.log('user disconnected: ',socket.id);
                socket.emit("notifyUsers", users);
            }
        }
    });
    function findUser(id){
        for(var i=0; i<users.length; i++){
            if(users[i].id == id){
                return users[i];
            }
        }
    }
});
server.listen(3000, () => {
  console.log('server running at http://localhost:3000');
});