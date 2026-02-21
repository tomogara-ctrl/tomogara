import { io, Socket } from 'socket.io-client';
import Cookies from 'js-cookie';

let socket: Socket | null = null;

export const initSocket = () => {
  if (socket?.connected) return socket;

  const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

  socket = io(SOCKET_URL, {
    transports: ['websocket'],
    autoConnect: true,
  });

  socket.on('connect', () => {
    const userId = Cookies.get('userId');
    if (userId) {
      socket?.emit('join', userId);
    }
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinUser = (userId: string) => {
  socket?.emit('join', userId);
};

export const sendMessage = (receiverId: string, message: string) => {
  const userId = Cookies.get('userId');
  if (userId && socket) {
    socket.emit('chat:message', {
      senderId: userId,
      receiverId,
      message,
    });
  }
};

export const markAsRead = (userId: string, senderId: string) => {
  socket?.emit('chat:read', { userId, senderId });
};
