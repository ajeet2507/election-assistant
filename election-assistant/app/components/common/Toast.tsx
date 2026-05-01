"use client";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertCircle, CheckCircle } from "lucide-react";
import { useEffect } from "react";

type ToastProps = {
    message: string;
    type: "success" | "error";
    onClose: () => void;
};

export default function Toast({ message, type, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className={`fixed bottom-4 right-4 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg z-50 ${
                    type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                }`}
            >
                {type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                <span className="text-sm font-medium">{message}</span>
                <button 
                    onClick={onClose} 
                    className="ml-2 hover:opacity-80 p-1"
                    aria-label="Close notification"
                >
                    <X size={16} />
                </button>
            </motion.div>
        </AnimatePresence>
    );
}
