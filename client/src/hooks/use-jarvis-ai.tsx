import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { JarvisResponse } from '@/types/jarvis';

interface UseJarvisAIProps {
  language?: string;
}

export const useJarvisAI = ({ language = 'en' }: UseJarvisAIProps = {}) => {
  const [conversationHistory, setConversationHistory] = useState<Array<{role: 'user' | 'assistant', content: string}>>([]);

  const aiMutation = useMutation({
    mutationFn: async ({ message }: { message: string }) => {
      const response = await apiRequest('POST', '/api/jarvis/chat', {
        message,
        language,
        history: conversationHistory.slice(-10) // Keep last 10 messages for context
      });
      return response.json() as Promise<JarvisResponse>;
    },
    onSuccess: (data, variables) => {
      // Update conversation history
      setConversationHistory(prev => [
        ...prev,
        { role: 'user', content: variables.message },
        { role: 'assistant', content: data.text }
      ]);
    }
  });

  const sendMessage = useCallback((message: string) => {
    aiMutation.mutate({ message });
  }, [aiMutation]);

  const clearHistory = useCallback(() => {
    setConversationHistory([]);
  }, []);

  return {
    sendMessage,
    clearHistory,
    isProcessing: aiMutation.isPending,
    response: aiMutation.data,
    error: aiMutation.error?.message,
    conversationHistory
  };
};
