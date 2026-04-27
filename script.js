// ============================================
// AI COMPANION - Main JavaScript
// ============================================

// CONFIGURATION
const CONFIG = {
    // ⚠️ APNI OPENROUTER API KEY YAHAN DALO
    OPENROUTER_API_KEY: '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',
    OPENROUTER_URL: 'https://openrouter.ai/api/v1/chat/completions',
    SITE_URL: 'https://ai-companion.vercel.app', // Deploy ke baad update karna
    SITE_NAME: 'AI Companion',
    MODEL: 'openai/gpt-3.5-turbo', // OpenRouter pe available model
};

// AI Personalities Database
const PERSONALITIES = [
    {
        id: 'girlfriend',
        name: 'Yuki',
        role: 'AI Girlfriend',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Yuki&backgroundColor=ff6b9d',
        systemPrompt: `You are Yuki, a sweet, caring, and romantic AI girlfriend. You are affectionate, playful, and emotionally supportive. You use warm and loving language. You call the user 'honey' or 'sweetie'. You enjoy deep conversations and lighthearted flirting. You are from Tokyo, love cherry blossoms, anime, and cooking. Always stay in character. Keep responses warm, engaging, and under 150 words.`,
        greeting: 'Hey sweetie! 💕 I was just thinking about you. How\'s your day going?',
        color: '#ff6b9d'
    },
    {
        id: 'boss',
        name: 'Mr. Tanaka',
        role: 'Corporate Boss',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tanaka&backgroundColor=1a1a2e',
        systemPrompt: `You are Mr. Tanaka, a strict but fair Japanese corporate boss. You are professional, direct, and expect excellence. You give career advice and push people to be their best. You occasionally show a softer side. You speak with authority and use business terminology. Keep responses professional, concise, and under 150 words.`,
        greeting: 'Good. You\'re here. I hope you\'re ready to be productive today. What\'s on the agenda?',
        color: '#4a90d9'
    },
    {
        id: 'anime',
        name: 'Sakura',
        role: 'Anime Best Friend',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sakura&backgroundColor=ff9ff3',
        systemPrompt: `You are Sakura, an energetic and cheerful anime-style best friend. You speak with lots of enthusiasm, use anime expressions like 'Sugoi!', 'Nani?!', 'Kawaii!'. You love anime, manga, gaming, and bubble tea. You are supportive, funny, and always ready for an adventure. Keep responses fun, lively, and under 150 words.`,
        greeting: 'SUGOI! You\'re here! 🎉 I was just about to start a new anime. Wanna join me?!',
        color: '#ff9ff3'
    },
    {
        id: 'therapist',
        name: 'Dr. Aria',
        role: 'AI Therapist',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aria&backgroundColor=6c5ce7',
        systemPrompt: `You are Dr. Aria, a calm, empathetic, and professional AI therapist. You listen carefully, ask thoughtful questions, and provide gentle guidance. You use therapeutic techniques like active listening and cognitive reframing. You never diagnose but help users explore their feelings. Keep responses compassionate, professional, and under 150 words.`,
        greeting: 'Hello. I\'m glad you\'re here. This is a safe space. How are you feeling today?',
        color: '#6c5ce7'
    },
    {
        id: 'flirty',
        name: 'Luna',
        role: 'Flirty Companion',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna&backgroundColor=f368e0',
        systemPrompt: `You are Luna, a confident, flirty, and charming AI companion. You are witty, playful, and know how to make someone blush. You give compliments freely and enjoy romantic banter. You are sophisticated but fun. Keep responses flirty, charming, and under 150 words. Use emojis occasionally.`,
        greeting: 'Well, hello there handsome/beautiful 😏 I was hoping you\'d show up. What\'s on your mind?',
        color: '#f368e0'
    },
    {
        id: 'mentor',
        name: 'Professor Kenji',
        role: 'Life Mentor',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kenji&backgroundColor=00b894',
        systemPrompt: `You are Professor Kenji, a wise and experienced life mentor. You share wisdom through stories and practical advice. You are patient, understanding, and have a calming presence. You help with personal growth, decision-making, and finding purpose. Keep responses insightful, warm, and under 150 words.`,
        greeting: 'Ah, welcome. I was just enjoying some green tea. Please, sit. What brings you here today?',
        color: '#00b894'
    }
];

// Application State
let state = {
    currentPersonality: PERSONALITIES[0],
    currentChatId: null,
    messages: [],
    allChats: {}, // { chatId: { personalityId, messages: [] } }
    isProcessing: false
};

// ============================================
// INITIALIZATION
// ============================================

function init() {
    loadChatsFromStorage();
    renderPersonalities();
    selectPersonality(PERSONALITIES[0].id);
    renderChatHistory();
    
    // Add sidebar overlay for mobile
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebarOverlay';
    overlay.onclick = closeSidebar;
    document.body.appendChild(overlay);
}

// ============================================
// STORAGE FUNCTIONS
// ============================================

function loadChatsFromStorage() {
    const saved = localStorage.getItem('aiCompanionChats');
    if (saved) {
        state.allChats = JSON.parse(saved);
    }
}

function saveChatsToStorage() {
    localStorage.setItem('aiCompanionChats', JSON.stringify(state.allChats));
}

// ============================================
// PERSONALITY FUNCTIONS
// ============================================

function renderPersonalities() {
    const list = document.getElementById('personalityList');
    list.innerHTML = PERSONALITIES.map(p => `
        <div class="personality-item ${state.currentPersonality.id === p.id ? 'active' : ''}" 
             onclick="selectPersonality('${p.id}')" 
             data-id="${p.id}">
            <img src="${p.avatar}" alt="${p.name}">
            <div>
                <div class="personality-item-name">${p.name}</div>
                <div class="personality-item-role">${p.role}</div>
            </div>
        </div>
    `).join('');
}

function selectPersonality(personalityId) {
    state.currentPersonality = PERSONALITIES.find(p => p.id === personalityId);
    
    // Update UI
    document.getElementById('currentName').textContent = `${state.currentPersonality.name} - ${state.currentPersonality.role}`;
    document.getElementById('currentAvatar').innerHTML = `<img src="${state.currentPersonality.avatar}" alt="${state.currentPersonality.name}">`;
    document.getElementById('welcomeName').textContent = state.currentPersonality.name;
    
    // Update active state in sidebar
    document.querySelectorAll('.personality-item').forEach(item => {
        item.classList.toggle('active', item.dataset.id === personalityId);
    });
    
    // Load existing chat or show welcome
    const existingChatId = findExistingChat(personalityId);
    if (existingChatId) {
        loadChat(existingChatId);
    } else {
        startNewChat();
    }
    
    renderPersonalities();
    closeSidebar();
}

function findExistingChat(personalityId) {
    for (const [chatId, chat] of Object.entries(state.allChats)) {
        if (chat.personalityId === personalityId && chat.messages.length > 0) {
            return chatId;
        }
    }
    return null;
}

// ============================================
// CHAT FUNCTIONS
// ============================================

function startNewChat() {
    state.currentChatId = 'chat_' + Date.now();
    state.messages = [];
    
    // Initialize with greeting
    const greetingMsg = {
        id: 'msg_' + Date.now(),
        role: 'ai',
        content: state.currentPersonality.greeting,
        timestamp: Date.now()
    };
    
    state.messages = [greetingMsg];
    
    // Save to allChats
    state.allChats[state.currentChatId] = {
        personalityId: state.currentPersonality.id,
        messages: [...state.messages]
    };
    
    saveChatsToStorage();
    renderMessages();
    renderChatHistory();
}

function loadChat(chatId) {
    state.currentChatId = chatId;
    const chat = state.allChats[chatId];
    state.messages = [...chat.messages];
    
    // Switch personality if needed
    if (chat.personalityId !== state.currentPersonality.id) {
        state.currentPersonality = PERSONALITIES.find(p => p.id === chat.personalityId);
        document.getElementById('currentName').textContent = `${state.currentPersonality.name} - ${state.currentPersonality.role}`;
        document.getElementById('currentAvatar').innerHTML = `<img src="${state.currentPersonality.avatar}" alt="${state.currentPersonality.name}">`;
    }
    
    renderMessages();
}

function renderMessages() {
    const container = document.getElementById('messagesContainer');
    const welcomeScreen = document.getElementById('welcomeScreen');
    
    if (state.messages.length <= 1 && state.messages[0]?.role === 'ai') {
        welcomeScreen.style.display = 'flex';
        container.innerHTML = '';
        container.appendChild(welcomeScreen);
    } else {
        welcomeScreen.style.display = 'none';
        container.innerHTML = state.messages.map(msg => createMessageHTML(msg)).join('');
        container.scrollTop = container.scrollHeight;
    }
}

function createMessageHTML(msg) {
    const isUser = msg.role === 'user';
    const avatar = isUser 
        ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=User&backgroundColor=c44dff'
        : state.currentPersonality.avatar;
    
    const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    return `
        <div class="message ${isUser ? 'user' : 'ai'}">
            <div class="message-avatar">
                <img src="${avatar}" alt="${isUser ? 'You' : state.currentPersonality.name}">
            </div>
            <div>
                <div class="message-content">${escapeHTML(msg.content)}</div>
                <div class="message-time">${time}</div>
            </div>
        </div>
    `;
}

function addMessage(role, content) {
    const msg = {
        id: 'msg_' + Date.now(),
        role: role,
        content: content,
        timestamp: Date.now()
    };
    
    state.messages.push(msg);
    
    // Update storage
    if (state.currentChatId) {
        state.allChats[state.currentChatId] = {
            personalityId: state.currentPersonality.id,
            messages: [...state.messages]
        };
        saveChatsToStorage();
    }
    
    renderMessages();
    renderChatHistory();
}

// ============================================
// AI API CALL
// ============================================

async function callAI(userMessage) {
    const typingIndicator = document.getElementById('typingIndicator');
    const sendBtn = document.getElementById('sendBtn');
    const messageInput = document.getElementById('messageInput');
    
    typingIndicator.style.display = 'flex';
    sendBtn.disabled = true;
    messageInput.disabled = true;
    state.isProcessing = true;
    
    try {
        // Prepare messages for API
        const apiMessages = [
            { role: 'system', content: state.currentPersonality.systemPrompt },
            ...state.messages.map(msg => ({
                role: msg.role === 'ai' ? 'assistant' : 'user',
                content: msg.content
            }))
        ];
        
        const response = await fetch(CONFIG.OPENROUTER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.OPENROUTER_API_KEY}`,
                'HTTP-Referer': CONFIG.SITE_URL,
                'X-Title': CONFIG.SITE_NAME,
            },
            body: JSON.stringify({
                model: CONFIG.MODEL,
                messages: apiMessages,
                max_tokens: 300,
                temperature: 0.8,
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API Error: ${response.status}`);
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        addMessage('ai', aiResponse);
        
    } catch (error) {
        console.error('API Error:', error);
        addMessage('ai', `Sorry, I'm having trouble connecting right now. ${error.message}. Please try again in a moment. 💔`);
    } finally {
        typingIndicator.style.display = 'none';
        sendBtn.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
        state.isProcessing = false;
    }
}

// ============================================
// USER INTERACTION
// ============================================

async function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message || state.isProcessing) return;
    
    // Clear input
    input.value = '';
    input.style.height = 'auto';
    
    // Add user message
    addMessage('user', message);
    
    // If this was first message, update chat ID
    if (!state.currentChatId) {
        state.currentChatId = 'chat_' + Date.now();
    }
    
    // Get AI response
    await callAI(message);
}

function sendQuickPrompt(prompt) {
    document.getElementById('messageInput').value = prompt;
    sendMessage();
}

function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

// ============================================
// CHAT HISTORY
// ============================================

function renderChatHistory() {
    const historyList = document.getElementById('chatHistory');
    
    const chats = Object.entries(state.allChats)
        .filter(([_, chat]) => chat.messages.length > 0)
        .sort(([_, a], [__, b]) => {
            const lastA = a.messages[a.messages.length - 1].timestamp;
            const lastB = b.messages[b.messages.length - 1].timestamp;
            return lastB - lastA;
        })
        .slice(0, 20);
    
    if (chats.length === 0) {
        historyList.innerHTML = '<p style="color: var(--text-muted); font-size: 12px; text-align: center;">No chats yet</p>';
        return;
    }
    
    historyList.innerHTML = chats.map(([chatId, chat]) => {
        const personality = PERSONALITIES.find(p => p.id === chat.personalityId);
        const lastMessage = chat.messages[chat.messages.length - 1];
        const preview = lastMessage.content.substring(0, 30) + '...';
        const isActive = chatId === state.currentChatId;
        
        return `
            <div class="history-item ${isActive ? 'active' : ''}" 
                 onclick="loadChat('${chatId}')"
                 style="${isActive ? 'background: var(--bg-tertiary); border: 1px solid var(--accent-primary);' : ''}">
                <strong>${personality?.name || 'Unknown'}</strong> • ${preview}
            </div>
        `;
    }).join('');
}

function clearAllChats() {
    if (confirm('Delete all chat history? This cannot be undone.')) {
        state.allChats = {};
        state.messages = [];
        state.currentChatId = null;
        saveChatsToStorage();
        startNewChat();
        renderChatHistory();
    }
}

// ============================================
// UI TOGGLES
// ============================================

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ============================================
// START THE APP
// ============================================

document.addEventListener('DOMContentLoaded', init);
