// src/main/resources/static/js/api-service.js
const ApiService = {
    login: async (username, password) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (!response.ok) throw new Error('Login failed');
        return await response.json();
    },

    register: async (username, password) => {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (!response.ok) throw new Error('Registration failed');
        return await response.json();
    },

    getChatHistory: async (chatRoomId) => {
        const token = localStorage.getItem('jwtToken');
        const response = await fetch(`${API_BASE_URL}/chat/messages/${chatRoomId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch chat history');
        return await response.json();
    },

    sendMessage: async (messageDto) => {
        const token = localStorage.getItem('jwtToken');
        const response = await fetch(`${API_BASE_URL}/chat/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(messageDto)
        });
        if (!response.ok) throw new Error('Failed to send message');
        return await response.json();
    },

    getAllRooms: async () => {
        const token = localStorage.getItem('jwtToken');
        const response = await fetch(`${API_BASE_URL}/chat/rooms`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch rooms');
        return await response.json();
    },

    createRoom: async (roomName) => {
        const token = localStorage.getItem('jwtToken');
        const response = await fetch(`${API_BASE_URL}/chat/rooms`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name: roomName })
        });
        if (!response.ok) throw new Error('Room creation failed');
        return await response.json();
    }
};