"use client";
import { useState } from "react";

export default function ChatBox() {
    const [msg, setMsg] = useState("");
    const [response, setResponse] = useState("");

    const send = async () => {
        const res = await fetch("/api/chat", {
            method: "POST",
            body: JSON.stringify({ message: msg }),
        });

        const data = await res.json();
        setResponse(data?.candidates?.[0]?.content?.parts?.[0]?.text);
    };

    return (
        <div>
            <input value={msg} onChange={(e) => setMsg(e.target.value)} />
            <button onClick={send}>Ask</button>

            <p>{response}</p>
        </div>
    );
}