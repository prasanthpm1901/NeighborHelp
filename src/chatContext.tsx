import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './authContext';
import { Message } from './types';
import { toast } from 'react-hot-toast';

interface ChatContextType {
  messages: Message[];
  sendMessage: (receiverId: number, content: string) => void;
  fetchMessages: (otherUserId: number) => Promise<void>;
  loading: boolean;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const ws = useRef<WebSocket | null>(null);
  const currentChatUserId = useRef<number | null>(null);

  useEffect(() => {
    if (!token || !user) {
      if (ws.current) {
        ws.current.close();
        ws.current = null;
      }
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);
    ws.current = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: 'auth', token }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'chat') {
          const newMessage: Message = {
            id: Date.now(),
            sender_id: data.senderId,
            receiver_id: user.id,
            content: data.content,
            timestamp: data.timestamp
          };

          setMessages(prev => [...prev, newMessage]);

          // Show notification if not in current chat
          if (currentChatUserId.current !== data.senderId) {
            toast((t) => (
              <div className="flex items-center gap-3">
                <img 
                  src={`https://picsum.photos/seed/${data.senderId}/40/40`} 
                  className="w-10 h-10 rounded-full" 
                  referrerPolicy="no-referrer"
                />
                <div onClick={() => toast.dismiss(t.id)} className="cursor-pointer">
                  <p className="font-bold text-sm text-gray-900">{data.senderName}</p>
                  <p className="text-xs text-gray-500 line-clamp-1">{data.content}</p>
                </div>
              </div>
            ), {
              duration: 4000,
              position: 'top-right',
            });
          }
        }
      } catch (err) {
        console.error("WS Receive Error:", err);
      }
    };

    return () => {
      socket.close();
      ws.current = null;
    };
  }, [token, user]);

  const fetchMessages = useCallback(async (otherUserId: number) => {
    if (!token) return;
    setLoading(true);
    currentChatUserId.current = otherUserId;
    try {
      const res = await fetch(`/api/messages/${otherUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const sendMessage = useCallback((receiverId: number, content: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN && user) {
      ws.current.send(JSON.stringify({
        type: 'chat',
        receiverId,
        content
      }));
      
      const newMessage: Message = {
        id: Date.now(),
        sender_id: user.id,
        receiver_id: receiverId,
        content,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, newMessage]);
    }
  }, [user]);

  return (
    <ChatContext.Provider value={{ messages, sendMessage, fetchMessages, loading }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChatContext must be used within ChatProvider');
  return context;
}
