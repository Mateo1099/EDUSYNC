// JavaScript para la página de mensajes
document.addEventListener('DOMContentLoaded', function() {
    // Datos simulados de conversaciones
    const conversationsData = [
        {
            id: 1,
            name: 'Prof. Ana García',
            type: 'teacher',
            avatar: 'AG',
            lastMessage: 'Recuerda entregar la tarea de matemáticas mañana',
            time: '10:30 AM',
            unread: 2,
            online: true,
            messages: [
                {
                    id: 1,
                    content: 'Hola Juan, ¿cómo vas con los ejercicios de álgebra?',
                    time: '09:15 AM',
                    sent: false,
                    type: 'text'
                },
                {
                    id: 2,
                    content: 'Hola profesora, voy bien pero tengo dudas en el ejercicio 15',
                    time: '09:20 AM',
                    sent: true,
                    type: 'text'
                },
                {
                    id: 3,
                    content: 'Perfecto, te explico: primero debes factorizar la ecuación...',
                    time: '09:25 AM',
                    sent: false,
                    type: 'text'
                },
                {
                    id: 4,
                    content: 'Recuerda entregar la tarea de matemáticas mañana',
                    time: '10:30 AM',
                    sent: false,
                    type: 'text'
                }
            ]
        },
        {
            id: 2,
            name: 'Prof. Carlos Mendoza',
            type: 'teacher',
            avatar: 'CM',
            lastMessage: 'El ensayo está muy bien redactado, felicidades',
            time: 'Ayer',
            unread: 0,
            online: false,
            messages: [
                {
                    id: 1,
                    content: 'He revisado tu ensayo sobre la Revolución Mexicana',
                    time: 'Ayer 2:30 PM',
                    sent: false,
                    type: 'text'
                },
                {
                    id: 2,
                    content: 'El ensayo está muy bien redactado, felicidades',
                    time: 'Ayer 2:31 PM',
                    sent: false,
                    type: 'text'
                },
                {
                    id: 3,
                    content: 'Muchas gracias profesor, me esforcé mucho',
                    time: 'Ayer 3:15 PM',
                    sent: true,
                    type: 'text'
                }
            ]
        },
        {
            id: 3,
            name: 'María López (Compañera)',
            type: 'student',
            avatar: 'ML',
            lastMessage: '¿Tienes los apuntes de ciencias?',
            time: '8:45 AM',
            unread: 1,
            online: true,
            messages: [
                {
                    id: 1,
                    content: 'Hola Juan, ¿tienes los apuntes de la clase de ayer?',
                    time: '8:40 AM',
                    sent: false,
                    type: 'text'
                },
                {
                    id: 2,
                    content: '¿Tienes los apuntes de ciencias?',
                    time: '8:45 AM',
                    sent: false,
                    type: 'text'
                }
            ]
        },
        {
            id: 4,
            name: 'Grupo 3°A - Matemáticas',
            type: 'group',
            avatar: '3A',
            lastMessage: 'Pedro: ¿Alguien entiende el ejercicio 20?',
            time: '7:30 AM',
            unread: 5,
            online: false,
            messages: [
                {
                    id: 1,
                    content: 'Recuerden que mañana tenemos examen',
                    time: '7:00 AM',
                    sent: false,
                    type: 'text',
                    sender: 'Ana'
                },
                {
                    id: 2,
                    content: '¿Alguien entiende el ejercicio 20?',
                    time: '7:30 AM',
                    sent: false,
                    type: 'text',
                    sender: 'Pedro'
                }
            ]
        },
        {
            id: 5,
            name: 'Prof. Jennifer Smith',
            type: 'teacher',
            avatar: 'JS',
            lastMessage: 'Great job on your presentation!',
            time: 'Mar 18',
            unread: 0,
            online: false,
            messages: [
                {
                    id: 1,
                    content: 'Hello Juan, how are you doing with your English studies?',
                    time: 'Mar 18 10:00 AM',
                    sent: false,
                    type: 'text'
                },
                {
                    id: 2,
                    content: 'Hello teacher, I\'m doing well. I have been practicing speaking',
                    time: 'Mar 18 10:15 AM',
                    sent: true,
                    type: 'text'
                },
                {
                    id: 3,
                    content: 'Great job on your presentation!',
                    time: 'Mar 18 11:00 AM',
                    sent: false,
                    type: 'text'
                }
            ]
        }
    ];

    // Datos de contactos para sugerencias
    const contactsData = [
        { id: 1, name: 'Prof. Ana García', type: 'teacher', avatar: 'AG' },
        { id: 2, name: 'Prof. Carlos Mendoza', type: 'teacher', avatar: 'CM' },
        { id: 3, name: 'Prof. María López', type: 'teacher', avatar: 'ML' },
        { id: 4, name: 'Prof. Jennifer Smith', type: 'teacher', avatar: 'JS' },
        { id: 5, name: 'María López (Compañera)', type: 'student', avatar: 'ML' },
        { id: 6, name: 'Pedro Martínez', type: 'student', avatar: 'PM' },
        { id: 7, name: 'Ana Rodríguez', type: 'student', avatar: 'AR' },
        { id: 8, name: 'Grupo 3°A - Matemáticas', type: 'group', avatar: '3A' },
        { id: 9, name: 'Grupo 3°A - Ciencias', type: 'group', avatar: '3C' }
    ];

    // Emojis por categoría
    const emojisData = {
        smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰'],
        people: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕'],
        nature: ['🌱', '🌿', '🍀', '🌳', '🌲', '🌴', '🌵', '🌾', '🌻', '🌺', '🌸', '🌼', '🌷', '🥀', '🌹', '🏵️'],
        food: ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅'],
        activities: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍'],
        travel: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵'],
        objects: ['💡', '🔦', '🕯️', '🪔', '📱', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀', '📼'],
        symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖']
    };

    // Referencias a elementos del DOM
    const conversationsList = document.getElementById('conversationsList');
    const messagesArea = document.getElementById('messagesArea');
    const messageInputArea = document.getElementById('messageInputArea');
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const contactName = document.getElementById('contactName');
    const contactStatus = document.getElementById('contactStatus');
    const searchInput = document.getElementById('searchConversations');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const newMessageBtn = document.getElementById('newMessageBtn');
    const newMessageModal = document.getElementById('newMessageModal');
    const attachmentModal = document.getElementById('attachmentModal');
    const emojiPanel = document.getElementById('emojiPanel');
    const closeModals = document.querySelectorAll('.close-modal');

    // Variables de estado
    let currentConversation = null;
    let currentFilter = 'all';
    let currentSearch = '';

    // Inicializar página
    function init() {
        renderConversations();
        setupEventListeners();
        setupEmojiPanel();
        autoResizeTextarea();
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Búsqueda
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.toLowerCase();
            renderConversations();
        });

        // Filtros
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentFilter = e.target.dataset.filter;
                renderConversations();
            });
        });

        // Enviar mensaje
        sendBtn.addEventListener('click', sendMessage);
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        // Botones de acción
        document.getElementById('videoCallBtn').addEventListener('click', () => {
            alert('Iniciando videollamada...');
        });

        document.getElementById('voiceCallBtn').addEventListener('click', () => {
            alert('Iniciando llamada de voz...');
        });

        document.getElementById('attachmentBtn').addEventListener('click', () => {
            attachmentModal.style.display = 'block';
        });

        document.getElementById('emojiBtn').addEventListener('click', toggleEmojiPanel);

        // Nuevo mensaje
        newMessageBtn.addEventListener('click', () => {
            newMessageModal.style.display = 'block';
            setupNewMessageModal();
        });

        // Cerrar modales
        closeModals.forEach(btn => {
            btn.addEventListener('click', closeAllModals);
        });

        // Opciones de adjuntos
        document.querySelectorAll('.attachment-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                handleAttachmentType(type);
            });
        });

        // Auto-resize del textarea
        messageInput.addEventListener('input', autoResizeTextarea);
    }

    // Renderizar conversaciones
    function renderConversations() {
        let filteredConversations = [...conversationsData];

        // Aplicar filtros
        if (currentFilter !== 'all') {
            filteredConversations = filteredConversations.filter(conv => {
                switch (currentFilter) {
                    case 'unread':
                        return conv.unread > 0;
                    case 'teachers':
                        return conv.type === 'teacher';
                    case 'students':
                        return conv.type === 'student' || conv.type === 'group';
                    default:
                        return true;
                }
            });
        }

        // Aplicar búsqueda
        if (currentSearch) {
            filteredConversations = filteredConversations.filter(conv =>
                conv.name.toLowerCase().includes(currentSearch) ||
                conv.lastMessage.toLowerCase().includes(currentSearch)
            );
        }

        // Renderizar
        conversationsList.innerHTML = filteredConversations.map(conv => `
            <div class="conversation-item ${conv.unread > 0 ? 'unread' : ''} ${currentConversation?.id === conv.id ? 'active' : ''}" 
                 data-conversation-id="${conv.id}">
                <div class="conversation-avatar">
                    ${conv.avatar}
                </div>
                <div class="conversation-info">
                    <div class="conversation-name">${conv.name}</div>
                    <div class="conversation-preview">${conv.lastMessage}</div>
                </div>
                <div class="conversation-meta">
                    <div class="conversation-time">${conv.time}</div>
                    ${conv.unread > 0 ? `<div class="unread-badge">${conv.unread}</div>` : ''}
                </div>
            </div>
        `).join('');

        // Agregar event listeners
        document.querySelectorAll('.conversation-item').forEach(item => {
            item.addEventListener('click', () => {
                const conversationId = parseInt(item.dataset.conversationId);
                openConversation(conversationId);
            });
        });
    }

    // Abrir conversación
    function openConversation(conversationId) {
        const conversation = conversationsData.find(c => c.id === conversationId);
        if (!conversation) return;

        currentConversation = conversation;
        
        // Marcar como leída
        conversation.unread = 0;
        
        // Actualizar header
        contactName.textContent = conversation.name;
        contactStatus.textContent = conversation.online ? 'En línea' : 'Desconectado';
        
        // Mostrar área de input
        messageInputArea.style.display = 'block';
        
        // Renderizar mensajes
        renderMessages(conversation.messages);
        
        // Actualizar lista de conversaciones
        renderConversations();
    }

    // Renderizar mensajes
    function renderMessages(messages) {
        messagesArea.innerHTML = messages.map(message => {
            const messageClass = message.sent ? 'sent' : 'received';
            const senderInfo = message.sender ? `<strong>${message.sender}:</strong> ` : '';
            
            return `
                <div class="message-bubble ${messageClass}">
                    <div class="message-content">
                        ${senderInfo}${message.content}
                        ${message.type === 'file' ? renderAttachment(message) : ''}
                    </div>
                    <div class="message-time">${message.time}</div>
                </div>
            `;
        }).join('');
        
        // Scroll al final
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // Renderizar adjunto
    function renderAttachment(message) {
        return `
            <div class="message-attachment">
                <i class="fas fa-file"></i>
                <span>${message.fileName}</span>
                <button onclick="downloadAttachment('${message.fileName}')">
                    <i class="fas fa-download"></i>
                </button>
            </div>
        `;
    }

    // Enviar mensaje
    function sendMessage() {
        const content = messageInput.value.trim();
        if (!content || !currentConversation) return;

        const newMessage = {
            id: Date.now(),
            content: content,
            time: new Date().toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            }),
            sent: true,
            type: 'text'
        };

        // Agregar mensaje a la conversación
        currentConversation.messages.push(newMessage);
        currentConversation.lastMessage = content;
        currentConversation.time = 'Ahora';

        // Limpiar input
        messageInput.value = '';
        autoResizeTextarea();

        // Renderizar mensajes actualizados
        renderMessages(currentConversation.messages);
        renderConversations();

        // Simular respuesta automática (opcional)
        setTimeout(() => {
            simulateResponse();
        }, 2000);
    }

    // Simular respuesta automática
    function simulateResponse() {
        if (!currentConversation) return;

        const responses = [
            'Entendido, gracias por el mensaje',
            'Perfecto, revisaré eso',
            'De acuerdo, nos vemos en clase',
            'Excelente trabajo',
            'Tienes razón, lo revisaremos'
        ];

        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        const responseMessage = {
            id: Date.now(),
            content: randomResponse,
            time: new Date().toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            }),
            sent: false,
            type: 'text'
        };

        currentConversation.messages.push(responseMessage);
        currentConversation.lastMessage = randomResponse;
        currentConversation.unread = 1;

        renderMessages(currentConversation.messages);
        renderConversations();
    }

    // Auto-resize textarea
    function autoResizeTextarea() {
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
        
        // Habilitar/deshabilitar botón de envío
        sendBtn.disabled = !messageInput.value.trim();
    }

    // Configurar modal de nuevo mensaje
    function setupNewMessageModal() {
        const recipientInput = document.getElementById('recipient');
        const suggestions = document.getElementById('recipientSuggestions');

        recipientInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            if (query.length < 2) {
                suggestions.style.display = 'none';
                return;
            }

            const filteredContacts = contactsData.filter(contact =>
                contact.name.toLowerCase().includes(query)
            );

            if (filteredContacts.length > 0) {
                suggestions.innerHTML = filteredContacts.map(contact => `
                    <div class="suggestion-item" data-contact-id="${contact.id}">
                        <div class="conversation-avatar">${contact.avatar}</div>
                        <span>${contact.name}</span>
                    </div>
                `).join('');
                suggestions.style.display = 'block';

                // Event listeners para sugerencias
                suggestions.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const contactId = parseInt(item.dataset.contactId);
                        const contact = contactsData.find(c => c.id === contactId);
                        recipientInput.value = contact.name;
                        suggestions.style.display = 'none';
                    });
                });
            } else {
                suggestions.style.display = 'none';
            }
        });

        // Enviar nuevo mensaje
        document.getElementById('sendNewMessage').addEventListener('click', () => {
            const recipient = recipientInput.value;
            const subject = document.getElementById('subject').value;
            const content = document.getElementById('messageContent').value;

            if (recipient && content) {
                alert(`Mensaje enviado a ${recipient}\nAsunto: ${subject}\nContenido: ${content}`);
                closeAllModals();
                
                // Limpiar formulario
                document.getElementById('newMessageForm').reset();
            } else {
                alert('Por favor completa los campos obligatorios');
            }
        });
    }

    // Configurar panel de emojis
    function setupEmojiPanel() {
        const emojiGrid = document.getElementById('emojiGrid');
        const emojiCategories = document.querySelectorAll('.emoji-category');

        // Cargar emojis por defecto (smileys)
        loadEmojis('smileys');

        // Event listeners para categorías
        emojiCategories.forEach(category => {
            category.addEventListener('click', (e) => {
                emojiCategories.forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                const categoryName = e.target.dataset.category;
                loadEmojis(categoryName);
            });
        });

        function loadEmojis(category) {
            const emojis = emojisData[category] || [];
            emojiGrid.innerHTML = emojis.map(emoji => `
                <button class="emoji-item" data-emoji="${emoji}">${emoji}</button>
            `).join('');

            // Event listeners para emojis
            emojiGrid.querySelectorAll('.emoji-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    const emoji = e.target.dataset.emoji;
                    insertEmoji(emoji);
                });
            });
        }
    }

    // Alternar panel de emojis
    function toggleEmojiPanel() {
        const isVisible = emojiPanel.style.display === 'block';
        emojiPanel.style.display = isVisible ? 'none' : 'block';
    }

    // Insertar emoji
    function insertEmoji(emoji) {
        const cursorPos = messageInput.selectionStart;
        const textBefore = messageInput.value.substring(0, cursorPos);
        const textAfter = messageInput.value.substring(cursorPos);
        
        messageInput.value = textBefore + emoji + textAfter;
        messageInput.focus();
        messageInput.setSelectionRange(cursorPos + emoji.length, cursorPos + emoji.length);
        
        autoResizeTextarea();
        emojiPanel.style.display = 'none';
    }

    // Manejar tipos de adjuntos
    function handleAttachmentType(type) {
        const fileInput = document.getElementById('fileInput');
        
        switch (type) {
            case 'file':
                fileInput.accept = '*/*';
                break;
            case 'image':
                fileInput.accept = 'image/*';
                break;
            case 'document':
                fileInput.accept = '.pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx';
                break;
            case 'link':
                const url = prompt('Ingresa la URL:');
                if (url) {
                    insertLinkIntoMessage(url);
                }
                attachmentModal.style.display = 'none';
                return;
        }
        
        fileInput.click();
        attachmentModal.style.display = 'none';
        
        fileInput.onchange = function(e) {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                insertFileIntoMessage(file);
            });
        };
    }

    // Insertar archivo en mensaje
    function insertFileIntoMessage(file) {
        const fileName = file.name;
        const fileSize = (file.size / 1024 / 1024).toFixed(2);
        messageInput.value += `📎 ${fileName} (${fileSize} MB)\n`;
        autoResizeTextarea();
    }

    // Insertar enlace en mensaje
    function insertLinkIntoMessage(url) {
        messageInput.value += `🔗 ${url}\n`;
        autoResizeTextarea();
    }

    // Cerrar modales
    function closeAllModals() {
        newMessageModal.style.display = 'none';
        attachmentModal.style.display = 'none';
        emojiPanel.style.display = 'none';
        document.getElementById('recipientSuggestions').style.display = 'none';
    }

    // Función global para descargar adjuntos
    window.downloadAttachment = function(fileName) {
        alert(`Descargando archivo: ${fileName}`);
    };

    // Cerrar panel de emojis al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (!emojiPanel.contains(e.target) && !document.getElementById('emojiBtn').contains(e.target)) {
            emojiPanel.style.display = 'none';
        }
    });

    // Inicializar
    init();
});
