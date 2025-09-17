// src/main/resources/static/js/websocket-service.js
let stompClient = null;

const WebSocketService = {
    connect: (onConnected) => {
        const token = localStorage.getItem('jwtToken');
        if (!token) {
            console.error('No JWT token found for WebSocket connection.');
            return;
        }

        const socket = new SockJS(WEBSOCKET_URL);
        stompClient = Stomp.over(socket);

        stompClient.connect({ Authorization: `Bearer ${token}` }, () => {
            console.log('Connected to WebSocket!');
            onConnected();
        }, (error) => {
            console.error('WebSocket connection error:', error);
        });
    },

    subscribe: (chatRoomId, callback) => {
        stompClient.subscribe(`/topic/chatroom.${chatRoomId}`, (message) => {
            const receivedMessage = JSON.parse(message.body);
            callback(receivedMessage);
        });
    },

    sendMessage: (destination, message) => {
        stompClient.send(destination, {}, JSON.stringify(message));
    },

    disconnect: () => {
        if (stompClient !== null) {
            stompClient.disconnect();
            console.log("Disconnected from WebSocket");
        }
    }
};