module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected to live map: ${socket.id}`);

    // Join a private room using user ID so they can receive private OTP/delivery updates
    socket.on('authenticate', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`Socket ${socket.id} joined private room user_${userId}`);
    });

    // When someone's GPS updates, they broadcast it to get proximity orders
    socket.on('update_location', (data) => {
      // In a full implementation, you would store this in Redis geospatial index
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
