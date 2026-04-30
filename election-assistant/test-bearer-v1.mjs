import fs from 'fs';

async function testBearerV1() {
    let apiKey = '';
    try {
        const env = fs.readFileSync('.env.local', 'utf8');
        apiKey = env.split('\n').find(l => l.startsWith('GEMINI_API_KEY=')).split('=')[1].trim();
    } catch (e) {
        console.error("Could not read .env.local or find GEMINI_API_KEY");
        return;
    }

    console.log("Testing Bearer Auth V1 with API Key starting with:", apiKey.substring(0, 4));
    
    try {
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent`;
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Hello" }] }]
            })
        });
        const data = await res.json();
        
        if (data.error) {
            console.error("API Error:", data.error.message);
        } else {
            console.log("Success! Response:", JSON.stringify(data));
        }
    } catch (e) {
        console.error("Error during fetch:", e.message);
    }
}

testBearerV1();
