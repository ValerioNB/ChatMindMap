import { MessageCircle, Bot } from "lucide-react";

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

interface ConversationFlowProps {
  messages: Message[];
}

export default function ConversationFlow({ messages }: ConversationFlowProps) {
  const displayMessages = messages.slice(0, 6); // Show first 6 messages
  const remainingCount = Math.max(0, messages.length - 6);

  if (!messages || messages.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-neutral">Flusso Conversazione</h3>
        </div>
        <div className="p-6 flex items-center justify-center h-48">
          <p className="text-gray-500">Nessuna conversazione caricata</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral">Flusso Conversazione</h3>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">
              Visualizza Timeline
            </button>
            <button className="px-3 py-1 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">
              Esporta PDF
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {displayMessages.map((message, index) => (
            <div key={message.id} className="flex space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'user' 
                  ? 'bg-blue-500' 
                  : 'bg-green-500'
              }`}>
                {message.sender === 'user' ? (
                  <span className="text-white text-xs font-medium">U</span>
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className={`rounded-lg p-3 ${
                  message.sender === 'user' 
                    ? 'bg-blue-50' 
                    : 'bg-gray-50'
                }`}>
                  <p className="text-sm text-gray-800">
                    {message.content.length > 200 
                      ? `${message.content.substring(0, 200)}...`
                      : message.content
                    }
                  </p>
                </div>
                {message.timestamp && (
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(message.timestamp).toLocaleTimeString('it-IT', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                )}
              </div>
            </div>
          ))}

          {remainingCount > 0 && (
            <div className="text-center py-4">
              <button className="text-sm text-primary hover:text-primary/80 font-medium">
                Mostra altri messaggi ({remainingCount} rimanenti)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
