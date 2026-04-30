import fs from 'fs';

async function testFirebaseKey() {
    let apiKey = 'AIzaSyCgVtQnE133h3iEU4f26EYhi7I1uJh7qaI';
    
    console.log("Testing Firebase API Key (AIza...) for Gemini access...");
    
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Hello" }] }]
            })
        });
        const data = await res.json();
        
        if (data.error) {
            console.error("API Error:", data.error.message);
        } else {
            console.log("Success! Gemini access confirmed with Firebase Key.");
            console.log("Response:", data.candidates[0].content.parts[0].text);
        }
    } catch (e) {
        console.error("Error during fetch:", e.message);
    }
}

testFirebaseKey();
