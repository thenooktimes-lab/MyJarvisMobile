import { useQuery } from "@tanstack/react-query";
import { MessageCircle, User, Bot } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ConversationDisplay() {
  const { data: conversations = [] } = useQuery({
    queryKey: ['/api/conversations'],
    staleTime: 30000, // 30 seconds
  });

  return (
    <div className="px-4 mb-6" data-testid="conversation-display">
      <div className="holographic rounded-xl p-4">
        <h3 className="font-orbitron text-md font-semibold mb-3 flex items-center">
          <MessageCircle className="text-accent mr-2 w-4 h-4" />
          Conversation
        </h3>
        
        <ScrollArea className="max-h-48" data-testid="conversation-list">
          <div className="space-y-3">
            {conversations.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                <p className="text-sm">No conversations yet</p>
                <p className="text-xs">Say "Hey JARVIS" to start chatting</p>
              </div>
            ) : (
              conversations.map((conversation: any) => (
                <div
                  key={conversation.id}
                  className={`rounded-lg p-3 ${
                    conversation.type === 'user' 
                      ? 'bg-muted/20' 
                      : 'bg-primary/20'
                  }`}
                  data-testid={`conversation-${conversation.type}-${conversation.id}`}
                >
                  <div className="flex items-start space-x-2">
                    {conversation.type === 'user' ? (
                      <User className="text-secondary mt-1 w-4 h-4" />
                    ) : (
                      <Bot className="text-accent mt-1 w-4 h-4" />
                    )}
                    <p className="text-sm">{conversation.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
