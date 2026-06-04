import { useState, useRef, useEffect } from "react";
import { useListModels, getListModelsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, Settings2, Info, X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
  provider?: string;
  model?: string;
};

function SettingsPanel({
  provider,
  setProvider,
  modelId,
  setModelId,
  systemPrompt,
  setSystemPrompt,
  apiKey,
  setApiKey,
  models,
}: {
  provider: string;
  setProvider: (v: string) => void;
  modelId: string;
  setModelId: (v: string) => void;
  systemPrompt: string;
  setSystemPrompt: (v: string) => void;
  apiKey: string;
  setApiKey: (v: string) => void;
  models: any[] | undefined;
}) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const providerModels = models?.filter((m) => m.provider === provider) || [];

  return (
    <div className="p-5 space-y-5 overflow-y-auto flex-1">
      <div className="space-y-2">
        <Label>Provider</Label>
        <Select value={provider} onValueChange={setProvider}>
          <SelectTrigger data-testid="select-provider">
            <SelectValue placeholder="Select provider" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gemini">Google Gemini</SelectItem>
            <SelectItem value="openrouter">OpenRouter</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Model</Label>
        <Select value={modelId} onValueChange={setModelId} disabled={!models}>
          <SelectTrigger data-testid="select-model">
            <SelectValue placeholder="Select model" />
          </SelectTrigger>
          <SelectContent>
            {providerModels.map((model) => (
              <SelectItem key={model.id} value={model.id}>
                <div className="flex items-center gap-2">
                  <span>{model.name}</span>
                  {model.free && (
                    <Badge variant="outline" className="text-[10px] py-0 h-4">
                      Free
                    </Badge>
                  )}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto hover:bg-transparent font-medium text-sm"
          >
            Advanced Settings
            <span className={cn("transition-transform duration-200 text-muted-foreground", isAdvancedOpen && "rotate-180")}>
              ↓
            </span>
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>System Prompt</Label>
            <Textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Instructions for the AI..."
              className="min-h-[90px] text-sm resize-y"
              data-testid="textarea-system-prompt"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>API Key Override</Label>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs text-xs">
                    Optional. Free models work without a key. Provide your own key to use paid models or increase rate
                    limits.
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="font-mono text-sm"
              data-testid="input-api-key"
            />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export default function Playground() {
  const { data: models } = useListModels({ query: { queryKey: getListModelsQueryKey() } });

  const [provider, setProvider] = useState("gemini");
  const [modelId, setModelId] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful AI assistant.");
  const [apiKey, setApiKey] = useState("");

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (models && models.length > 0) {
      const providerModels = models.filter((m) => m.provider === provider);
      if (providerModels.length > 0 && !providerModels.find((m) => m.id === modelId)) {
        setModelId(providerModels[0].id);
      }
    }
  }, [provider, models]);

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
      const history = newMessages.map((m) => ({ role: m.role, content: m.content }));
      const payload = {
        message: userMessage,
        provider,
        model: modelId,
        systemPrompt: systemPrompt || undefined,
        apiKey: apiKey || undefined,
        history: history.slice(0, -1),
      };

      const res = await fetch(`${import.meta.env.BASE_URL}api/sdk/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      if (!res.body) throw new Error("No response body");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", provider, model: modelId },
      ]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunkStr = decoder.decode(value, { stream: true });
          const lines = chunkStr.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.replace("data: ", "").trim();
              if (!dataStr || dataStr === "[DONE]") continue;
              try {
                const data = JSON.parse(dataStr);
                if (data.content) {
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastMsg = newMsgs[newMsgs.length - 1];
                    if (lastMsg.role === "assistant") {
                      lastMsg.content += data.content;
                    }
                    return newMsgs;
                  });
                }
              } catch {
                // ignore parse errors on incomplete chunks
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error: Failed to fetch response. Check console for details." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full relative">
      {/* Mobile Settings Drawer Overlay */}
      {mobileSettingsOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMobileSettingsOpen(false)}
        />
      )}

      {/* Mobile Settings Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-80 max-w-[90vw] bg-card border-l border-border flex flex-col transition-transform duration-300 md:hidden ${
          mobileSettingsOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <h2 className="font-semibold flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            Configuration
          </h2>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setMobileSettingsOpen(false)}
            data-testid="button-close-settings"
          >
            <X size={18} />
          </Button>
        </div>
        <SettingsPanel
          provider={provider}
          setProvider={setProvider}
          modelId={modelId}
          setModelId={setModelId}
          systemPrompt={systemPrompt}
          setSystemPrompt={setSystemPrompt}
          apiKey={apiKey}
          setApiKey={setApiKey}
          models={models}
        />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar Settings */}
        <div className="hidden md:flex w-80 border-r border-border bg-card flex-col flex-shrink-0">
          <div className="px-5 py-4 border-b border-border flex-shrink-0">
            <h2 className="font-semibold flex items-center gap-2">
              <Settings2 className="h-4 w-4" />
              Configuration
            </h2>
          </div>
          <SettingsPanel
            provider={provider}
            setProvider={setProvider}
            modelId={modelId}
            setModelId={setModelId}
            systemPrompt={systemPrompt}
            setSystemPrompt={setSystemPrompt}
            apiKey={apiKey}
            setApiKey={setApiKey}
            models={models}
          />
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background min-w-0 overflow-hidden">
          {/* Mobile chat header */}
          <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-card flex-shrink-0">
            <span className="text-sm font-medium text-muted-foreground">
              {modelId ? (
                <span className="font-mono text-xs">{modelId}</span>
              ) : (
                "Select a model"
              )}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 h-8 text-xs"
              onClick={() => setMobileSettingsOpen(true)}
              data-testid="button-open-settings"
            >
              <Settings2 className="h-3.5 w-3.5" />
              Configure
            </Button>
          </div>

          <div ref={scrollAreaRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-12">
                <div className="h-14 w-14 sm:h-16 sm:w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-5">
                  <Bot className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold mb-2">SDK Playground</h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Test the chat functionality live. Adjust models and prompts in the settings to see how they affect the
                  output.
                </p>
                <p className="text-xs text-muted-foreground mt-2 md:hidden opacity-60">
                  Tap "Configure" above to change the model.
                </p>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8 pb-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
                  >
                    <div
                      className={cn(
                        "flex-shrink-0 h-7 w-7 sm:h-8 sm:w-8 rounded-full flex items-center justify-center",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground border border-border"
                      )}
                    >
                      {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                    </div>

                    <div
                      className={cn(
                        "flex flex-col gap-1 max-w-[85%] sm:max-w-[80%]",
                        msg.role === "user" ? "items-end" : "items-start"
                      )}
                    >
                      {msg.role === "assistant" && msg.provider && (
                        <div className="flex gap-2 text-xs text-muted-foreground mb-1">
                          <span className="capitalize">{msg.provider}</span>
                          <span>•</span>
                          <span className="font-mono truncate max-w-[160px] sm:max-w-none">{msg.model}</span>
                        </div>
                      )}

                      <div
                        className={cn(
                          "px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl whitespace-pre-wrap text-sm leading-relaxed",
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : "bg-muted border border-border rounded-tl-sm"
                        )}
                      >
                        {msg.content ||
                          (isLoading && i === messages.length - 1 ? (
                            <span className="animate-pulse">...</span>
                          ) : (
                            ""
                          ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 sm:p-4 bg-background border-t border-border flex-shrink-0">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSubmit} className="flex gap-2 relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  placeholder="Type a message..."
                  className="min-h-[52px] max-h-28 pr-12 py-3 resize-none bg-muted focus-visible:ring-primary/50 text-sm"
                  disabled={isLoading}
                  data-testid="textarea-chat-input"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 bottom-2 h-9 w-9 rounded-xl"
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
              <p className="text-center mt-1.5 text-[10px] text-muted-foreground hidden sm:block">
                Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
