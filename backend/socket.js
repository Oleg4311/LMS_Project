const { UserChat, Message } = require('./db/models');

// Сокет использует ту же сессию, что и HTTP: писать и читать можно только в своих чатах.
function attachChat(io, sessionMiddleware) {
  io.use((socket, next) => sessionMiddleware(socket.request, {}, next));
  io.use((socket, next) => (socket.request.session?.currentUserId ? next() : next(new Error('unauthorized'))));

  io.on('connection', (socket) => {
    const { currentUserId, currentUserName } = socket.request.session;
    const findOwnChat = (id) => UserChat.findOne({ where: { id, user_id: currentUserId } });

    socket.on('join_contact', async ({ chatId } = {}) => {
      try {
        const chat = await findOwnChat(chatId);
        if (chat) socket.join(chat.room_id);
      } catch (error) {
        console.log(error.message);
      }
    });

    socket.on('send_message', async (data) => {
      try {
        const chat = await findOwnChat(data?.chatId);
        if (!chat || typeof data.message !== 'string' || !data.message) return;
        await Message.create({ room_id: chat.room_id, text: data.message, user_id: currentUserId, isRead: false });
        socket.to(chat.room_id).emit('receive_message', { ...data, user_id: currentUserId, user_name: currentUserName });
      } catch (error) {
        console.log(error.message);
      }
    });
  });
}

module.exports = attachChat;
