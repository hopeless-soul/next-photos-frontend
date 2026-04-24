import { io, Socket } from "socket.io-client";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

let socket: Socket | null = null;

export function connectSocket(token: string): Socket {
    if (socket) {
        if (socket.connected) return socket;
        // Socket exists but is disconnected — refresh token and reconnect
        (socket.auth as Record<string, string>).token = token;
        socket.connect();
        return socket;
    }

    socket = io(`${BASE_URL}/chat`, {
        auth: { token },
        transports: ['websocket'],
        autoConnect: true,
    });

    return socket;
}

export function disconnectSocket(): void {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

export function getSocket(): Socket | null {
    return socket;
}