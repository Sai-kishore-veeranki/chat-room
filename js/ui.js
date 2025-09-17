// src/main/resources/static/js/ui.js
const UI = {
    messageArea: document.getElementById('message-area'),

    addMessage: (message, isSelf) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', isSelf ? 'self' : 'other');

        const contentElement = document.createElement('div');
        contentElement.classList.add('message-content');
        contentElement.textContent = message.content;

        const infoElement = document.createElement('div');
        infoElement.classList.add('message-info');
        const timestamp = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        infoElement.textContent = `${message.sender.username} at ${timestamp}`;

        messageElement.appendChild(contentElement);
        messageElement.appendChild(infoElement);
        UI.messageArea.appendChild(messageElement);
        UI.messageArea.scrollTop = UI.messageArea.scrollHeight;
    },

    renderChatHistory: (messages, currentUser) => {
        UI.messageArea.innerHTML = '';
        messages.forEach(message => {
            const isSelf = message.sender.username === currentUser;
            UI.addMessage(message, isSelf);
        });
    }
    
};
