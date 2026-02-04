import { useState, useRef, useEffect, useCallback } from 'react';
import { CHAT_WIDGET_CONFIG, GREETING_MESSAGE } from '../constants/chatWidget';
import { Message } from '../components/ChatWidget';

export const useChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState(CHAT_WIDGET_CONFIG.DEFAULT_SIZE);
  const [messages, setMessages] = useState<Message[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWidgetRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);

  // Load saved size from localStorage
  useEffect(() => {
    try {
      const savedSize = localStorage.getItem(
        CHAT_WIDGET_CONFIG.STORAGE_KEYS.SIZE
      );
      if (savedSize) {
        setSize(JSON.parse(savedSize));
      }
    } catch (error) {
      console.error('Error loading saved chat widget size:', error);
    }
  }, []);

  // Initialize greeting message
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = {
        ...GREETING_MESSAGE,
        id: Date.now().toString(),
      };
      setMessages([greeting]);
    }
  }, [messages.length]);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle open/close state changes
  useEffect(() => {
    isOpenRef.current = isOpen;

    if (isOpen) {
      document.body.classList.add('chat-widget-open');

      // Position calculation with safe bounds
      const safeMargin = 24; // Margin from screen edges
      const headerHeight = 80; // Account for potential headers
      const bottomOffset = 100; // Space for toggle button
      
      // Calculate safe position that ensures widget is fully visible
      const maxWidth = window.innerWidth - (safeMargin * 2);
      const maxHeight = window.innerHeight - headerHeight - bottomOffset;
      
      // Adjust size if it exceeds safe boundaries
      const adjustedWidth = Math.min(size.width, maxWidth);
      const adjustedHeight = Math.min(size.height, maxHeight);
      
      // Position from bottom-right with safe margins
      const posX = Math.max(safeMargin, window.innerWidth - adjustedWidth - safeMargin);
      const posY = Math.max(headerHeight, window.innerHeight - adjustedHeight - bottomOffset);
      
      setPosition({ x: posX, y: posY });

      // Prevent outside clicks from closing
      const preventClose = (e: MouseEvent) => {
        if (
          chatWidgetRef.current &&
          !chatWidgetRef.current.contains(e.target as Node)
        ) {
          e.stopPropagation();
        }
      };

      const preventEscapeClose = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          e.preventDefault();
        }
      };

      document.addEventListener('click', preventClose, true);
      document.addEventListener('mousedown', preventClose, true);
      document.addEventListener('keydown', preventEscapeClose, true);

      return () => {
        document.removeEventListener('click', preventClose, true);
        document.removeEventListener('mousedown', preventClose, true);
        document.removeEventListener('keydown', preventEscapeClose, true);
        document.body.classList.remove('chat-widget-open');
      };
    } else {
      document.body.classList.remove('chat-widget-open');
    }
  }, [isOpen, size.width, size.height]);

  // Handle window resize
  useEffect(() => {
    if (isOpen) {
      const handleWindowResize = () => {
        // Recalculate position with safe bounds on window resize
        const safeMargin = 24;
        const headerHeight = 80;
        const bottomOffset = 100;
        
        const maxWidth = window.innerWidth - (safeMargin * 2);
        const maxHeight = window.innerHeight - headerHeight - bottomOffset;
        
        const adjustedWidth = Math.min(size.width, maxWidth);
        const adjustedHeight = Math.min(size.height, maxHeight);
        
        const posX = Math.max(safeMargin, window.innerWidth - adjustedWidth - safeMargin);
        const posY = Math.max(headerHeight, window.innerHeight - adjustedHeight - bottomOffset);
        
        setPosition({ x: posX, y: posY });
      };

      window.addEventListener('resize', handleWindowResize);
      return () => window.removeEventListener('resize', handleWindowResize);
    }
  }, [isOpen, size.width, size.height]);

  const toggleChat = useCallback(
    (event?: React.MouseEvent) => {
      if (event) {
        event.stopPropagation();
        event.preventDefault();
      }

      if (isOpen) return; // Only allow opening, not closing

      setIsOpen(true);
      isOpenRef.current = true;
    },
    [isOpen]
  );

  const closeChat = useCallback((event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }
    setIsOpen(false);
    isOpenRef.current = false;
    document.body.classList.remove('chat-widget-open');
  }, []);

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const removeMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, []);

  const updateMessage = useCallback(
    (messageId: string, updates: Partial<Message>) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === messageId ? { ...msg, ...updates } : msg))
      );
    },
    []
  );

  const clearChat = useCallback(() => {
    // Reset to only greeting message
    const greeting = {
      ...GREETING_MESSAGE,
      id: Date.now().toString(),
    };
    setMessages([greeting]);
  }, []);

  const applyChanges = useCallback(() => {
    localStorage.setItem(
      CHAT_WIDGET_CONFIG.STORAGE_KEYS.SIZE,
      JSON.stringify(size)
    );

    const confirmMessage: Message = {
      id: Date.now().toString(),
      text: 'Đã áp dụng thay đổi! Kích thước cửa sổ chat đã được lưu.',
      sender: 'ai',
      suggestions: ['Cảm ơn', 'Tùy chỉnh thêm'],
    };

    addMessage(confirmMessage);
  }, [size, addMessage]);

  return {
    // State
    isOpen,
    position,
    size,
    messages,

    // Refs
    messagesEndRef,
    chatWidgetRef,
    isOpenRef,

    // Actions
    toggleChat,
    closeChat,
    addMessage,
    removeMessage,
    updateMessage,
    clearChat,
    applyChanges,
    setSize,
    setPosition,
    setMessages,
  };
};
