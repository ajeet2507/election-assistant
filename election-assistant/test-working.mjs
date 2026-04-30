import fs from 'fs';

async function testWorking() {
    let apiKey = '';
    try {
        const env = fs.readFileSync('.env.local', 'utf8');
        apiKey = env.split('\n').find(l => l.startsWith('GEMINI_API_KEY=')).split('=')[1].trim();
    } catch (e) {
        console.error("Could not read .env.local or find GEMINI_API_KEY");
        return;
    }

    console.log("Testing Working Setup with API Key starting with:", apiKey.substring(0, 4));
    
    try {
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Hello" }] }]
            })
        });
        const data = await res.json();
        
        if (data.error) {
            console.error("API Error:", JSON.stringify(data.error, null, 2));
        } else {
            console.log("Success! Response:", data.candidates[0].content.parts[0].text);
        }
    } catch (e) {
        console.error("Error during fetch:", e.message);
    }
}

testWorking();
