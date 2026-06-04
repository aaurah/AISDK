import { useState, useRef, useEffect } from "react";
import { useListModels, getListModelsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, Settings2, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
  provider?: string;
  model?: string;
};

export default function Playground() {
  const { data: models } = useListModels({ query: { queryKey: getListModelsQueryKey() } });
  
  const [provider, setProvider] = useState("gemini");
  const [modelId, setModelId] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful AI assistant.");
  const [apiKey, setApiKey] = useState("");
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Update default model when provider changes or models load
  useEffect(() => {
    if (models && models.length > 0) {
      const providerModels = models.filter(m => m.provider === provider);
      if (providerModels.length > 0 && !providerModels.find(m => m.id === modelId)) {
        setModelId(providerModels[0].id);
      }
    }
  }, [provider, models]);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Create conversation context for the API
      const history = newMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      // Set up streaming fetch
      // For a real integration we'd use the backend, but since we need SSE we use fetch directly
      // Note: we're using a simplified chat payload format based on SdkChatInput
      const payload = {
        message: userMessage,
        provider,
        model: modelId,
        systemPrompt: systemPrompt || undefined,
        apiKey: apiKey || undefined,
        history: history.slice(0, -1) // Exclude current message from history
      };

      const res = await fetch(`${import.meta.env.BASE_URL}api/sdk/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      if (!res.body) throw new Error("No response body");

      // Initialize the assistant message
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "",
        provider: provider,
        model: modelId
      }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunkStr = decoder.decode(value, { stream: true });
          // SSE formats chunk as "data: {json}\n\n"
          const lines = chunkStr.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.replace("data: ", "").trim();
              if (!dataStr || dataStr === "[DONE]") continue;
              
              try {
                const data = JSON.parse(dataStr);
                if (data.content) {
                  setMessages(prev => {
                    const newMsgs = [...prev];
                    const lastMsg = newMsgs[newMsgs.length - 1];
                    if (lastMsg.role === "assistant") {
                      lastMsg.content += data.content;
                    }
                    return newMsgs;
                  });
                }
              } catch (e) {
                // Ignore parse errors on incomplete chunks
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Error: Failed to fetch response. Check console for details." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const providerModels = models?.filter(m => m.provider === provider) || [];

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden h-full">
      {/* Sidebar Settings */}
      <div className="w-full md:w-80 border-r border-border bg-card flex flex-col flex-shrink-0 overflow-y-auto">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Configuration
          </h2>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <Label>Provider</Label>
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger>
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini">Google Gemini</SelectItem>
                <SelectItem value="openrouter">OpenRouter</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Model</Label>
            <Select value={modelId} onValueChange={setModelId} disabled={!models}>
              <SelectTrigger>
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                {providerModels.map(model => (
                  <SelectItem key={model.id} value={model.id}>
                    <div className="flex items-center justify-between w-full">
                      <span>{model.name}</span>
                      {model.free && <Badge variant="outline" className="ml-2 text-[10px] py-0 h-4">Free</Badge>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Collapsible open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between p-0 h-auto hover:bg-transparent font-medium">
                Advanced Settings
                <span className={cn("transition-transform duration-200", isSettingsOpen && "rotate-180")}>
                  ↓
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-6 mt-4">
              <div className="space-y-3">
                <Label>System Prompt</Label>
                <Textarea 
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="Instructions for the AI..."
                  className="min-h-[100px] text-sm resize-y"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>API Key Override</Label>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs text-xs">Optional. Free models work without a key. Provide your own key to use paid models or increase rate limits.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input 
                  type="password" 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="font-mono text-sm"
                />
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-background min-w-0">
        <div ref={scrollAreaRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">SDK Playground</h2>
              <p className="text-muted-foreground">
                Test the chat functionality live. Adjust models and prompts in the sidebar to see how they affect the output.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-8 pb-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex gap-4", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <div className={cn(
                    "flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center",
                    msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground border border-border"
                  )}>
                    {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  
                  <div className={cn(
                    "flex flex-col gap-1 max-w-[80%]",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}>
                    {msg.role === "assistant" && msg.provider && (
                      <div className="flex gap-2 text-xs text-muted-foreground mb-1">
                        <span className="capitalize">{msg.provider}</span>
                        <span>•</span>
                        <span className="font-mono">{msg.model}</span>
                      </div>
                    )}
                    
                    <div className={cn(
                      "px-4 py-3 rounded-2xl whitespace-pre-wrap text-sm leading-relaxed",
                      msg.role === "user" 
                        ? "bg-primary text-primary-foreground rounded-tr-sm" 
                        : "bg-muted border border-border rounded-tl-sm"
                    )}>
                      {msg.content || (isLoading && i === messages.length - 1 ? <span className="animate-pulse">...</span> : "")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 bg-background border-t border-border">
          <div className="max-w-3xl mx-auto relative">
            <form onSubmit={handleSubmit} className="flex gap-2 relative">
              <Textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Type a message..."
                className="min-h-[56px] max-h-32 pr-14 py-3 resize-none bg-muted focus-visible:ring-primary/50"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon"
                disabled={!input.trim() || isLoading}
                className="absolute right-2 bottom-2 h-10 w-10 rounded-xl"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
            <div className="text-center mt-2">
              <span className="text-[10px] text-muted-foreground">Press Enter to send, Shift+Enter for new line</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
