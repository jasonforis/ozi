const axios = require('axios');

// Test OpenRouter Image Generation API
async function testImageGeneration() {
    console.log('🧪 Testing OpenRouter Image Generation API...\n');
    
    const apiKey = 'YOUR_OPENROUTER_API_KEY_HERE'; // Replace with actual key
    const prompt = 'A beautiful sunset over mountains with a lake reflection';
    
    try {
        console.log(`📝 Prompt: ${prompt}`);
        console.log('🔄 Sending request to OpenRouter...\n');
        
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
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://your-app.com',
                'X-Title': 'OZI Image Bot'
            }
        });
        
        console.log('✅ Response received!');
        console.log('📊 Response status:', response.status);
        
        if (response.data && response.data.choices && response.data.choices[0]) {
            const message = response.data.choices[0].message;
            
            if (message.images && message.images.length > 0) {
                console.log('🖼️  Images generated:', message.images.length);
                message.images.forEach((image, index) => {
                    console.log(`   Image ${index + 1}: ${image.url}`);
                });
            }
            
            if (message.content) {
                console.log('📝 Text response:', message.content);
            }
            
            console.log('\n✅ Image generation test successful!');
            return true;
        } else {
            console.log('❌ No valid response data received');
            return false;
        }
        
    } catch (error) {
        console.log('❌ Error during image generation:');
        if (error.response) {
            console.log('   Status:', error.response.status);
            console.log('   Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.log('   Error:', error.message);
        }
        return false;
    }
}

// Test Telegram Bot Token validation
async function testTelegramToken() {
    console.log('\n🤖 Testing Telegram Bot Token...\n');
    
    const botToken = 'YOUR_TELEGRAM_BOT_TOKEN_HERE'; // Replace with actual token
    
    try {
        const response = await axios.get(`https://api.telegram.org/bot${botToken}/getMe`);
        
        if (response.data.ok) {
            const botInfo = response.data.result;
            console.log('✅ Telegram bot token is valid!');
            console.log(`   Bot name: ${botInfo.first_name}`);
            console.log(`   Username: @${botInfo.username}`);
            console.log(`   Bot ID: ${botInfo.id}`);
            return true;
        } else {
            console.log('❌ Invalid Telegram bot token');
            return false;
        }
        
    } catch (error) {
        console.log('❌ Error validating Telegram token:');
        console.log('   Error:', error.message);
        return false;
    }
}

// Main test function
async function runTests() {
    console.log('🚀 Starting OZI Image Bot Tests\n');
    console.log('=' .repeat(50));
    
    // Test 1: Telegram Bot Token
    const telegramValid = await testTelegramToken();
    
    console.log('\n' + '=' .repeat(50));
    
    // Test 2: OpenRouter Image Generation
    const imageGenValid = await testImageGeneration();
    
    console.log('\n' + '=' .repeat(50));
    console.log('\n📋 Test Summary:');
    console.log(`   Telegram Bot Token: ${telegramValid ? '✅ Valid' : '❌ Invalid'}`);
    console.log(`   Image Generation: ${imageGenValid ? '✅ Working' : '❌ Failed'}`);
    
    if (telegramValid && imageGenValid) {
        console.log('\n🎉 All tests passed! Your bot is ready for deployment.');
    } else {
        console.log('\n⚠️  Some tests failed. Please check your API keys and try again.');
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = { testImageGeneration, testTelegramToken, runTests };
