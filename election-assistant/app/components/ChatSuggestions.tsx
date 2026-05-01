"use client";
import { Sparkles } from "lucide-react";

const SUGGESTIONS = [
    "How do I register to vote?",
    "When is the next election?",
    "What are the ID requirements?",
    "Find my polling station"
];

export default function ChatSuggestions({ onSelect }: { onSelect: (text: string) => void }) {
    return (
        <div className="flex flex-wrap gap-2 mb-4">
            {SUGGESTIONS.map((suggestion) => (
                <button
                    key={suggestion}
                    onClick={() => onSelect(suggestion)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 transition-colors border border-blue-100"
                    aria-label={`Suggestion: ${suggestion}`}
                >
                    <Sparkles size={12} />
                    {suggestion}
                </button>
            ))}
        </div>
    );
}
