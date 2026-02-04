"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, Phone, Mail, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message {
  id: string;
  type: "user" | "agent" | "system";
  content: string;
  timestamp: Date;
}

const quickReplies = [
  "How do I book a tour?",
  "What's included in the price?",
  "Can I get a refund?",
  "Do you offer group discounts?",
];

// Generate or retrieve session ID
const getSessionId = (): string => {
  if (typeof window === "undefined") return "";
  let sessionId = localStorage.getItem("chat_session_id");
  if (!sessionId) {
    sessionId = `visitor_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem("chat_session_id", sessionId);
  }
  return sessionId;
};

export function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize session ID on client
  useEffect(() => {
    setSessionId(getSessionId());
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fetch messages from API
  const fetchMessages = useCallback(async () => {
    if (!sessionId) return;
    
    try {
      const res = await fetch(`/api/chat?sessionId=${sessionId}`);
      const data = await res.json();
      
      if (data.success) {
        // If we got a conversationId from the response, store it
        if (data.conversationId) {
          setConversationId(data.conversationId);
        }
        
        // Map API messages to our format
        if (data.data && data.data.length > 0) {
          const mappedMessages: Message[] = data.data.map((msg: {
            id: number;
            senderType: string;
            content: string;
            createdAt: string;
          }) => ({
            id: msg.id.toString(),
            type: msg.senderType === "user" ? "user" : msg.senderType === "system" ? "system" : "agent",
            content: msg.content,
            timestamp: new Date(msg.createdAt),
          }));
          setMessages(mappedMessages);
        }
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  }, [sessionId]);

  // Initial load of messages
  useEffect(() => {
    if (isOpen && sessionId) {
      fetchMessages();
    }
  }, [isOpen, sessionId, fetchMessages]);

  // Polling for new messages when chat is open
  useEffect(() => {
    if (isOpen && sessionId) {
      // Start polling every 5 seconds
      pollIntervalRef.current = setInterval(fetchMessages, 5000);
      return () => {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
        }
      };
    }
  }, [isOpen, sessionId, fetchMessages]);

  // Add welcome message if no messages
  useEffect(() => {
    if (isOpen && messages.length === 0 && !conversationId) {
      setMessages([
        {
          id: "welcome",
          type: "agent",
          content: "👋 Hi there! I'm your Explore Cambodia assistant. How can I help you plan your adventure today?",
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, messages.length, conversationId]);

  const sendMessage = async () => {
    if (!input.trim() || !sessionId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageContent = input;
    setInput("");
    setIsTyping(true);

    try {
      // Send to API
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          conversationId,
          content: messageContent,
          senderType: "user",
          senderName: "Visitor",
        }),
      });

      const data = await res.json();

      if (data.success) {
        // Store conversation ID for future messages
        if (data.conversationId) {
          setConversationId(data.conversationId);
        }

        // If there's an auto-response, add it
        if (data.autoResponse) {
          setTimeout(() => {
            setMessages((prev) => [
              ...prev,
              {
                id: Date.now().toString() + "_auto",
                type: "system",
                content: data.autoResponse,
                timestamp: new Date(),
              },
            ]);
            setIsTyping(false);
          }, 800 + Math.random() * 500);
        } else {
          // Default response if no auto-response matched
          setTimeout(() => {
            setMessages((prev) => [
              ...prev,
              {
                id: Date.now().toString() + "_default",
                type: "system",
                content: "Thanks for your message! Our team will get back to you shortly. In the meantime, feel free to browse our tours or check our FAQ section.",
                timestamp: new Date(),
              },
            ]);
            setIsTyping(false);
          }, 1000 + Math.random() * 500);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setIsTyping(false);
      // Show error message
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString() + "_error",
          type: "system",
          content: "Sorry, there was an error sending your message. Please try again.",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const handleQuickReply = (reply: string) => {
    setInput(reply);
    // Small delay to ensure input is set before sending
    setTimeout(() => {
      sendMessage();
    }, 50);
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-all duration-300 ${
          isOpen ? "scale-0" : "scale-100"
        } bg-cambodia-600 hover:bg-cambodia-700 text-white`}
        title="Open chat"
        aria-label="Open chat"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl transition-all duration-300 overflow-hidden ${
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="bg-cambodia-600 p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">Explore Cambodia Support</h3>
                <div className="flex items-center gap-1 text-xs text-white/80">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Online now
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/20 rounded-full transition-colors"
              title="Close chat"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="h-80 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  message.type === "user"
                    ? "bg-cambodia-600 text-white rounded-br-md"
                    : "bg-white text-gray-800 rounded-bl-md shadow-sm"
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p className={`text-xs mt-1 ${message.type === "user" ? "text-white/70" : "text-gray-400"}`}>
                  {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        <div className="px-4 py-2 border-t border-gray-100 bg-white">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {quickReplies.map((reply) => (
              <button
                key={reply}
                onClick={() => handleQuickReply(reply)}
                className="px-3 py-1.5 text-xs font-medium text-cambodia-600 bg-cambodia-50 rounded-full whitespace-nowrap hover:bg-cambodia-100 transition-colors"
              >
                {reply}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type your message..."
              className="flex-1"
            />
            <Button
              onClick={sendMessage}
              disabled={!input.trim()}
              className="bg-cambodia-600 hover:bg-cambodia-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>

          {/* Contact Options */}
          <div className="flex items-center justify-center gap-4 mt-3 text-xs text-gray-500">
            <a href="tel:+85512345678" className="flex items-center gap-1 hover:text-cambodia-600">
              <Phone className="w-3 h-3" />
              Call Us
            </a>
            <span>•</span>
            <a href="mailto:support@explorecambodia.com" className="flex items-center gap-1 hover:text-cambodia-600">
              <Mail className="w-3 h-3" />
              Email
            </a>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              24/7 Support
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
