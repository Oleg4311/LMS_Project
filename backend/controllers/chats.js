const {User, UserChat, Room, Message, UserInfo} = require('../db/models');

exports.findOrCreateChat = async (req, res) => {
    try {
        const {userId} = req.body;
        const {currentUserId} = req.session;
        // прежний подсчёт участников комнаты не находил «Сохранённые сообщения» и плодил дубли
        const existing = await UserChat.findOne({
            where: {user_id: currentUserId, profile_id: userId}
        });
        if (!existing) {
            const newRoom = await Room.create();
            const {login: currentUserName} = await User.findOne({
                where: {
                    id: currentUserId
                }
            })
            const {login: login} = await User.findOne({
                where: {
                    id: userId
                }
            });
            const {
                id, name
            } = await UserChat.create({
                user_id: currentUserId,
                profile_id: userId,
                room_id: newRoom.id,
                name: userId === currentUserId ? "Сохраненные сообщения" : login,
                isGroup: false,
            });
            if (userId !== currentUserId) {
                await UserChat.create({
                    user_id: userId,
                    profile_id: currentUserId,
                    room_id: newRoom.id,
                    name: currentUserName,
                    isGroup: false,
                });
            }
            res.json({
                id,
                name
            });
        } else {
            const {id, name} = existing;
            res.json({
                id,
               name
            });
        }

    } catch (error) {
        res.status(500).send({message: error.message});
    }

};

exports.findAllChatsForCurrentUser = async (req, res) => {
    try {
        if (req.session.currentUserName) {
            const chats = await UserChat.findAll({
                attributes: ['id', 'name'],
                where: {
                    user_id: req.session.currentUserId,
                    isGroup: false,
                }, include: {
                    model: User,
                    attributes: ['id'],
                    include: {
                        model: UserInfo,
                        attributes: ['photo']
                    }
                }
            })
            res.json({
                chats
            });
        } else {
            res.send({message: 'You have to be logged in to see all chats'});
        }
    } catch (error) {
        res.status(500).send({message: error.message});
    }
}

exports.findHistoryForChat = async (req, res) => {
    try {
        if (req.session.currentUserName) {
            const {id} = req.params;
            const chat = await UserChat.findOne({
                where: {
                    id,
                    user_id: req.session.currentUserId,
                },
                include: {
                    model: User,
                    attributes: ['id'],
                    include: {
                        model: UserInfo,
                        attributes: ['photo']
                    }
                }
            })
            if (!chat) {
                return res.status(404).send({message: 'Chat not found'});
            }
            const room = await Room.findOne({
                where: {
                    id: chat.room_id
                }
            });

            const messages = await Message.findAll({
                where: {
                    room_id: chat.room_id
                },
                include: {
                    model: User,
                    attributes: ['login'],
                },
                order: [['createdAt', 'ASC']],
            })
            res.json({
                messages: messages.map(message => ({
                    message: message.dataValues.text,
                    time: message.dataValues.createdAt,
                    user_id: message.dataValues.user_id,
                    user_name: message.dataValues.User.dataValues.login,
                    isRead: message.dataValues.isRead
                })),
                name: chat.name,
                img: chat?.dataValues?.User?.dataValues?.UserInfos?.[0]?.dataValues?.photo,
                isPublic: !!room.dataValues.name,
                our_id: req.session.currentUserId,
            });
        } else {
            res.send({message: 'You have to be logged in to see all chats'});
        }
    } catch (error) {
        res.status(500).send({message: error.message});
    }
}


