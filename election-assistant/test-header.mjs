import fs from 'fs';

async function testHeader() {
    let apiKey = '';
    try {
        const env = fs.readFileSync('.env.local', 'utf8');
        apiKey = env.split('\n').find(l => l.startsWith('GEMINI_API_KEY=')).split('=')[1].trim();
    } catch (e) {
        console.error("Could not read .env.local or find GEMINI_API_KEY");
        return;
    }

    console.log("Testing x-goog-api-key header with AQ. key...");
    
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`;
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Hello" }] }]
            })
        });
        const data = await res.json();
        
        if (data.error) {
            console.error("API Error:", data.error.message);
        } else {
            console.log("Success! Header auth worked.");
            console.log("Response:", data.candidates[0].content.parts[0].text);
        }
    } catch (e) {
        console.error("Error during fetch:", e.message);
    }
}

testHeader();
