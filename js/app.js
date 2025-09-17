// src/main/resources/static/js/app.js
document.addEventListener('DOMContentLoaded', () => {
    const loginContainer = document.getElementById('login-container');
    const registerContainer = document.getElementById('register-container');
    const chatContainer = document.getElementById('chat-container');

    const showLoginLink = document.getElementById('show-login');
    const showRegisterLink = document.getElementById('show-register');

    const loginUsernameInput = document.getElementById('login-username');
    const loginPasswordInput = document.getElementById('login-password');
    const loginButton = document.getElementById('login-button');
    const logoutButton = document.getElementById('logout-button');
    const currentUserInfo = document.getElementById('current-user-info');

    const registerUsernameInput = document.getElementById('register-username');
    const registerPasswordInput = document.getElementById('register-password');
    const registerButton = document.getElementById('register-button');

    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');

const chatList = document.getElementById('chat-list');
const roomNameInput = document.getElementById('room-name-input');
const createRoomButton = document.getElementById('create-room-button');

let CHAT_ROOM_ID = null;
let currentUser = null;
function loadChatRooms() {
  ApiService.getAllRooms()
    .then(rooms => {
      const sidebar = document.querySelector('.sidebar');
      const chatList = document.getElementById('chat-list');
      chatList.innerHTML = '';

      if (rooms.length === 0) {
        sidebar.classList.add('hidden');
      } else {
        sidebar.classList.remove('hidden');
        rooms.forEach(room => {
          const li = document.createElement('li');
          li.textContent = room.name;
          li.classList.add('chat-room-item');
          li.addEventListener('click', () => switchRoom(room.id));
          chatList.appendChild(li);
        });
      }
    })
    .catch(error => console.error('Failed to load rooms:', error));
}

async function switchRoom(roomId) {
    CHAT_ROOM_ID = roomId;
    WebSocketService.disconnect();

    WebSocketService.connect(() => {
        WebSocketService.subscribe(CHAT_ROOM_ID, (message) => {
            const isSelf = message.sender.username === currentUser;
            UI.addMessage(message, isSelf);
        });
    });

    try {
        const messages = await ApiService.getChatHistory(CHAT_ROOM_ID);
        UI.renderChatHistory(messages, currentUser);

        const rooms = await ApiService.getAllRooms();
        const activeRoom = rooms.find(room => room.id === CHAT_ROOM_ID);
        if (activeRoom) {
            document.getElementById('chat-title').textContent = activeRoom.name;
        }
    } catch (error) {
        console.error('Error switching room:', error);
    }
}

createRoomButton.addEventListener('click', async () => {
    const roomName = roomNameInput.value.trim();
    if (!roomName) return;
    try {
        const room = await ApiService.createRoom(roomName);
        loadChatRooms();
        switchRoom(room.id);
        roomNameInput.value = '';
    } catch (error) {
        console.error('Error creating room:', error);
    }
});

    function parseJwt(token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        ).join(''));
        return JSON.parse(jsonPayload);
    }

    function showLoginUI() {
        loginContainer.style.display = 'flex';
        registerContainer.style.display = 'none';
        chatContainer.style.display = 'none';
    }

    function showRegisterUI() {
        loginContainer.style.display = 'none';
        registerContainer.style.display = 'flex';
        chatContainer.style.display = 'none';
    }

    function showChatUI(username) {
        loginContainer.style.display = 'none';
        registerContainer.style.display = 'none';
        chatContainer.style.display = 'flex';
        currentUserInfo.textContent = `Welcome, ${username}!`;

        loadChatRooms(); // ✅ Load room list dynamically
    }

    function checkLoginStatus() {
        const token = localStorage.getItem('jwtToken');
        if (token) {
            const decoded = parseJwt(token);
            currentUser = decoded.sub;
            showChatUI(currentUser);
        } else {
            showLoginUI();
        }
    }

    showRegisterLink.addEventListener('click', e => {
        e.preventDefault();
        showRegisterUI();
    });

    showLoginLink.addEventListener('click', e => {
        e.preventDefault();
        showLoginUI();
    });

    loginButton.addEventListener('click', async () => {
        const username = loginUsernameInput.value;
        const password = loginPasswordInput.value;
        try {
            const response = await ApiService.login(username, password);
            localStorage.setItem('jwtToken', response.token);
            currentUser = username;
            showChatUI(username);
        } catch (error) {
            alert('Login failed. Please check your credentials.');
            console.error(error);
        }
    });

    registerButton.addEventListener('click', async () => {
        const username = registerUsernameInput.value;
        const password = registerPasswordInput.value;
        try {
            await ApiService.register(username, password);
            alert('Registration successful! Please log in.');
            showLoginUI();
        } catch (error) {
            alert('Registration failed. Username may already be taken.');
            console.error(error);
        }
    });

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('jwtToken');
        currentUser = null;
        WebSocketService.disconnect();
        showLoginUI();
    });

    sendButton.addEventListener('click', async () => {
        const content = messageInput.value.trim();
        if (content && currentUser) {
            const messageDto = {
                content,
                sender: { username: currentUser },
                chatRoom: { id: CHAT_ROOM_ID }
            };
            try {
                await ApiService.sendMessage(messageDto);
                messageInput.value = '';
            } catch (error) {
                console.error('Error sending message:', error);
            }
        }
    });

    checkLoginStatus();
});