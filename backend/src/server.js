const http = require('http');
const app = require('./app');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' }
});

// Pass io to Express request object so controllers can broadcast when an order is created!
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Initialize socket listeners
require('./socket/orderSocket')(io);

// Start the lightweight order expiry background job
const { startExpiryJob } = require('./jobs/orderExpiry.job');
startExpiryJob(io);

server.listen(PORT, () => {
  console.log(`SideQuest API & WebSockets are running on port ${PORT}`);
});
