import fs from 'fs';
import { GoogleGenerativeAI } from "@google/generative-ai";

async function testSDKV1() {
    let apiKey = '';
    try {
        const env = fs.readFileSync('.env.local', 'utf8');
        apiKey = env.split('\n').find(l => l.startsWith('GEMINI_API_KEY=')).split('=')[1].trim();
    } catch (e) {
        console.error("Could not read .env.local or find GEMINI_API_KEY");
        return;
    }

    console.log("Testing SDK V1 with API Key starting with:", apiKey.substring(0, 4));
    
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        // Explicitly use v1
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }, { apiVersion: 'v1' });
        const result = await model.generateContent("Hello");
        const response = await result.response;
        console.log("SDK V1 Response:", response.text());
    } catch (e) {
        console.error("SDK V1 Error:", e.message);
    }
}

testSDKV1();
