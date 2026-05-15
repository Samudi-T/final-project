import { useState, useRef, useEffect } from 'react';

/**
 * Chatbot Component
 * Floating AI assistant chat interface with predefined quick questions
 */
const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your AI assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const quickQuestions = [
    'What are your check-in times?',
    'Do you have parking?',
    'What amenities are available?',
    'How do I make a reservation?',
  ];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isOpen]);

  // Dummy responses for demo
  const getBotResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('check-in') || lowerMessage.includes('checkin')) {
      return "Our check-in time is from 2:00 PM onwards. You can use our self check-in service for a quick and convenient arrival experience!";
    } else if (lowerMessage.includes('parking')) {
      return "Yes, we offer complimentary parking for all our guests. The parking area is located right next to the hotel entrance.";
    } else if (lowerMessage.includes('amenities') || lowerMessage.includes('amenity')) {
      return "We offer a wide range of amenities including free WiFi, swimming pool, fitness center, spa, restaurant, beach access, and 24/7 concierge service.";
    } else if (lowerMessage.includes('reservation') || lowerMessage.includes('book')) {
      return "You can make a reservation through our website by visiting the Rooms page, or contact us directly at +94 41 123 4567. We also accept walk-in bookings!";
    } else if (lowerMessage.includes('check-out') || lowerMessage.includes('checkout')) {
      return "Check-out time is 11:00 AM. You can use our convenient self check-out service available 24/7 through our website.";
    } else if (lowerMessage.includes('restaurant')) {
      return "Our restaurant serves delicious local and international cuisine. You can make a table reservation through our Restaurant page. We're open from 7:00 AM to 11:00 PM.";
    } else if (lowerMessage.includes('wifi') || lowerMessage.includes('internet')) {
      return "Free high-speed WiFi is available throughout the hotel. The network name is 'SunWave_Guest' and the password is provided at check-in.";
    } else {
      return "Thank you for your question! For more detailed information, please contact our front desk at +94 41 123 4567 or visit our Contact page. How else can I assist you?";
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');

    // Simulate bot response delay
    setTimeout(() => {
      const botMessage = {
        id: messages.length + 2,
        text: getBotResponse(inputValue),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 800);
  };

  const handleQuickQuestion = (question) => {
    setInputValue(question);
    // Trigger send after a brief delay
    setTimeout(() => {
      const userMessage = {
        id: messages.length + 1,
        text: question,
        sender: 'user',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);

      setTimeout(() => {
        const botMessage = {
          id: messages.length + 2,
          text: getBotResponse(question),
          sender: 'bot',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMessage]);
      }, 800);
    }, 100);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 w-16 h-16 bg-teal text-white rounded-full shadow-2xl flex items-center justify-center z-50 hover:bg-aqua transition-all duration-300 transform hover:scale-110 ${
          isOpen ? 'rotate-45' : ''
        }`}
        aria-label="Open chat"
      >
        <span className="text-2xl">{isOpen ? '✕' : '💬'}</span>
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-24 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl z-40 transition-all duration-300 ${
          isOpen
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Chat Header */}
        <div className="bg-teal text-white p-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-aqua rounded-full flex items-center justify-center">
              <span className="text-xl">🤖</span>
            </div>
            <div>
              <h3 className="font-semibold">AI Assistant</h3>
              <p className="text-xs text-aqua">24/7 Available</p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="h-[400px] overflow-y-auto p-4 space-y-4 bg-light-bg">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  message.sender === 'user'
                    ? 'bg-teal text-white'
                    : 'bg-white text-dark-blue shadow-md'
                }`}
              >
                <p className="text-sm">{message.text}</p>
                <p
                  className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-aqua' : 'text-gray-500'
                  }`}
                >
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        <div className="px-4 py-2 bg-light-bg border-t border-gray-200">
          <p className="text-xs text-gray-600 mb-2 font-semibold">Quick Questions:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => handleQuickQuestion(question)}
                className="text-xs bg-white text-teal px-3 py-1 rounded-full hover:bg-aqua hover:text-white transition-colors duration-300 border border-aqua"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="p-4 bg-white rounded-b-2xl border-t border-gray-200">
          <div className="flex space-x-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua focus:border-transparent"
            />
            <button
              type="submit"
              className="bg-teal text-white px-4 py-2 rounded-lg hover:bg-aqua transition-colors duration-300"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Chatbot;

