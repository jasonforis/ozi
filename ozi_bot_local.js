const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

// Configuration
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_TELEGRAM_BOT_TOKEN_HERE';
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || 'YOUR_OPENROUTER_API_KEY_HERE';

// Create bot instance
const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });

console.log('🤖 OZI Image Bot starting...');

// Function to generate image using OpenRouter
async function generateImage(prompt) {
    try {
        console.log(`🎨 Generating image for prompt: "${prompt}"`);
        
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'google/gemini-2.0-flash-exp:image',
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            modalities: ['image', 'text'],
            max_tokens: 1000
        }, {
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://ozi-bot.com',
                'X-Title': 'OZI Image Bot'
            },
            timeout: 60000 // 60 seconds timeout
        });
        
        if (response.data && response.data.choices && response.data.choices[0]) {
            const message = response.data.choices[0].message;
            
            if (message.images && message.images.length > 0) {
                console.log(`✅ Generated ${message.images.length} image(s)`);
                return {
                    success: true,
                    images: message.images,
                    text: message.content || ''
                };
            }
        }
        
        throw new Error('No images generated in response');
        
    } catch (error) {
        console.error('❌ Image generation error:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', JSON.stringify(error.response.data, null, 2));
        }
        
        return {
            success: false,
            error: error.message
        };
    }
}

// Start command
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const welcomeMessage = `
🎨 Добро пожаловать в OZI Image Bot!

Я могу создавать изображения по вашему описанию с помощью AI.

📝 Просто отправьте мне текстовое описание того, что вы хотите увидеть, и я создам для вас изображение!

Примеры:
• "Красивый закат над морем"
• "Кот в космическом шлеме"
• "Футуристический город"

🔧 Команды:
/start - Показать это сообщение
/help - Помощь
/test - Проверить работу бота

Готов создавать изображения! 🚀
    `;
    
    bot.sendMessage(chatId, welcomeMessage);
});

// Help command
bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    const helpMessage = `
🆘 Помощь - OZI Image Bot

📝 Как использовать:
1. Отправьте мне описание изображения
2. Подождите, пока я создам изображение
3. Получите готовое изображение!

💡 Советы для лучших результатов:
• Будьте конкретными в описании
• Указывайте стиль (реалистичный, мультяшный, и т.д.)
• Описывайте детали (цвета, освещение, настроение)

⚡ Примеры хороших запросов:
• "Реалистичный портрет кота с голубыми глазами"
• "Абстрактная картина в стиле Пикассо"
• "Космический корабль летящий к звездам"

🔧 Команды:
/start - Главное меню
/help - Эта справка
/test - Тест подключения

Стоимость: $0.03 за 1000 изображений 💰
    `;
    
    bot.sendMessage(chatId, helpMessage);
});

// Test command
bot.onText(/\/test/, async (msg) => {
    const chatId = msg.chat.id;
    
    bot.sendMessage(chatId, '🧪 Тестирую подключение к сервисам...');
    
    try {
        // Test bot info
        const botInfo = await bot.getMe();
        
        // Test image generation with simple prompt
        const testResult = await generateImage('A simple red circle');
        
        if (testResult.success) {
            bot.sendMessage(chatId, `✅ Тест успешен!
            
🤖 Бот: ${botInfo.first_name} (@${botInfo.username})
🎨 Генерация изображений: Работает
💰 Стоимость: $0.03 за 1000 изображений

Готов к работе! 🚀`);
        } else {
            bot.sendMessage(chatId, `⚠️ Тест частично успешен:
            
🤖 Бот: ${botInfo.first_name} (@${botInfo.username})
🎨 Генерация изображений: Ошибка
❌ Причина: ${testResult.error}

Проверьте настройки API ключей.`);
        }
        
    } catch (error) {
        bot.sendMessage(chatId, `❌ Тест не пройден:
        
Ошибка: ${error.message}
        
Проверьте настройки бота.`);
    }
});

// Handle text messages (image generation requests)
bot.on('message', async (msg) => {
    // Skip commands
    if (msg.text && msg.text.startsWith('/')) {
        return;
    }
    
    // Only handle text messages
    if (!msg.text) {
        return;
    }
    
    const chatId = msg.chat.id;
    const prompt = msg.text;
    
    console.log(`📨 New request from ${msg.from.first_name}: "${prompt}"`);
    
    // Send "generating" message
    const processingMsg = await bot.sendMessage(chatId, '🎨 Создаю изображение... Это может занять несколько секунд.');
    
    try {
        // Generate image
        const result = await generateImage(prompt);
        
        if (result.success && result.images && result.images.length > 0) {
            // Delete processing message
            await bot.deleteMessage(chatId, processingMsg.message_id);
            
            // Send each generated image
            for (let i = 0; i < result.images.length; i++) {
                const image = result.images[i];
                
                try {
                    await bot.sendPhoto(chatId, image.url, {
                        caption: `🎨 Изображение ${i + 1}/${result.images.length}\n📝 Запрос: "${prompt}"\n\n${result.text || ''}`.trim()
                    });
                    
                    console.log(`✅ Sent image ${i + 1} to ${msg.from.first_name}`);
                    
                } catch (sendError) {
                    console.error(`❌ Error sending image ${i + 1}:`, sendError.message);
                    await bot.sendMessage(chatId, `❌ Ошибка отправки изображения ${i + 1}: ${sendError.message}`);
                }
            }
            
        } else {
            // Delete processing message and send error
            await bot.deleteMessage(chatId, processingMsg.message_id);
            
            const errorMessage = `❌ Не удалось создать изображение.
            
🔍 Причина: ${result.error || 'Неизвестная ошибка'}

💡 Попробуйте:
• Изменить описание
• Сделать запрос более конкретным
• Повторить попытку через минуту

Или используйте /help для получения советов.`;
            
            await bot.sendMessage(chatId, errorMessage);
        }
        
    } catch (error) {
        console.error('❌ Unexpected error:', error);
        
        // Delete processing message and send error
        try {
            await bot.deleteMessage(chatId, processingMsg.message_id);
        } catch (deleteError) {
            // Ignore delete errors
        }
        
        await bot.sendMessage(chatId, `❌ Произошла неожиданная ошибка: ${error.message}`);
    }
});

// Error handling
bot.on('error', (error) => {
    console.error('🚨 Bot error:', error);
});

bot.on('polling_error', (error) => {
    console.error('🚨 Polling error:', error);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down bot...');
    bot.stopPolling();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down bot...');
    bot.stopPolling();
    process.exit(0);
});

console.log('✅ OZI Image Bot is running!');
console.log('📱 Send /start to the bot to begin');
console.log('🔧 Use Ctrl+C to stop the bot');
