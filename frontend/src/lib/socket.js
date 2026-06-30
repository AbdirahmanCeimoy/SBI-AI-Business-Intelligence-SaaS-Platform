import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, { autoConnect: false, withCredentials: true });
  }
  return socket;
}

export function connectSocket(companyId) {
  const s = getSocket();
  if (!s.connected) s.connect();
  s.once('connect', () => s.emit('join-company', companyId));
  if (s.connected) s.emit('join-company', companyId);
  return s;
}

export function disconnectSocket() {
  if (socket?.connected) socket.disconnect();
}
