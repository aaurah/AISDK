import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Copy, Terminal, Package, Code2, Zap, Globe, Settings } from "lucide-react";

function CodeBlock({ code, language = "bash" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="rounded-lg overflow-hidden border border-border bg-[#0d1117] my-3">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/50 bg-[#161b22]">
        <span className="text-xs font-mono text-muted-foreground lowercase">{language}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
          onClick={handleCopy}
          data-testid="button-copy-code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-xs sm:text-sm font-mono text-gray-300 whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 sm:gap-5">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mt-0.5">
        {number}
      </div>
      <div className="flex-1 min-w-0 pb-8 border-b border-border last:border-0 last:pb-0">
        <h3 className="font-semibold text-base sm:text-lg mb-3">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="flex gap-3 items-start mb-6">
      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
      </div>
    </div>
  );
}

export default function Install() {
  const [activeTab, setActiveTab] = useState<"script" | "npm" | "react">("script");

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">Installation Guide</h1>
          <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10 text-xs">
            Free to start
          </Badge>
        </div>
        <p className="text-base sm:text-lg text-muted-foreground">
          Add the AI SDK to any website or app in under 2 minutes. No account required for free models.
        </p>
      </div>

      {/* Method Tabs */}
      <div className="space-y-10 sm:space-y-12">
        <section>
          <SectionHeader
            icon={Globe}
            title="Choose your installation method"
            description="Pick the approach that fits your project."
          />

          <div className="flex gap-2 p-1 bg-muted rounded-lg mb-6 flex-wrap sm:flex-nowrap">
            {(["script", "npm", "react"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                data-testid={`tab-${tab}`}
                className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === "script" ? "Script Tag" : tab === "npm" ? "NPM Package" : "React / Next.js"}
              </button>
            ))}
          </div>

          {activeTab === "script" && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-border bg-card text-sm text-muted-foreground">
                Best for: WordPress, Webflow, Squarespace, static HTML — any site where you can paste a snippet.
              </div>
              <Step number={1} title="Paste the script before </body>">
                <p className="text-sm text-muted-foreground mb-2">
                  Add this tag to your HTML. The widget loads asynchronously and won't slow your page.
                </p>
                <CodeBlock
                  language="html"
                  code={`<script\n  src="https://cdn.jsdelivr.net/npm/aisdk-widget/dist/widget.js"\n  data-provider="gemini"\n  data-model="gemini-2.5-flash"\n  data-title="AI Assistant"\n  data-color="#6366f1">\n</script>`}
                />
              </Step>
              <Step number={2} title="That's it — the widget appears automatically">
                <p className="text-sm text-muted-foreground">
                  A floating chat button appears in the bottom-right corner. No JavaScript setup needed. Free Gemini
                  models work out of the box.
                </p>
              </Step>
              <Step number={3} title="Customise with data attributes">
                <div className="space-y-2">
                  {[
                    { attr: "data-provider", value: '"gemini" | "openrouter"', desc: "AI provider to use" },
                    { attr: "data-model", value: "string", desc: "Model ID from the Models page" },
                    { attr: "data-title", value: "string", desc: "Widget header title" },
                    { attr: "data-color", value: "#hex", desc: "Primary brand colour" },
                    { attr: "data-prompt", value: "string", desc: "System prompt / AI persona" },
                    { attr: "data-api-key", value: "string", desc: "Optional — for paid/custom models" },
                  ].map((row) => (
                    <div key={row.attr} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm py-2 border-b border-border/50 last:border-0">
                      <code className="font-mono text-primary bg-muted px-1.5 py-0.5 rounded text-xs w-fit">{row.attr}</code>
                      <code className="font-mono text-muted-foreground text-xs">{row.value}</code>
                      <span className="text-muted-foreground sm:ml-auto">{row.desc}</span>
                    </div>
                  ))}
                </div>
              </Step>
            </div>
          )}

          {activeTab === "npm" && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-border bg-card text-sm text-muted-foreground">
                Best for: Vite, Webpack, Astro, SvelteKit, or any bundler-based project without a UI framework.
              </div>
              <Step number={1} title="Install the package">
                <CodeBlock language="bash" code={`npm install aisdk-widget\n# or\npnpm add aisdk-widget\n# or\nyarn add aisdk-widget`} />
              </Step>
              <Step number={2} title="Initialise in your entry file">
                <p className="text-sm text-muted-foreground mb-2">
                  Call <code className="font-mono text-xs bg-muted px-1 rounded">initWidget()</code> once when your app
                  loads. The widget mounts itself into the document body.
                </p>
                <CodeBlock
                  language="javascript"
                  code={`import { initWidget } from 'aisdk-widget';\n\ninitWidget({\n  provider: 'gemini',\n  model: 'gemini-2.5-flash',\n  title: 'AI Assistant',\n  primaryColor: '#6366f1',\n  systemPrompt: 'You are a helpful assistant for this website.',\n});`}
                />
              </Step>
              <Step number={3} title="Use the JS API directly (optional)">
                <p className="text-sm text-muted-foreground mb-2">
                  Skip the widget entirely and call the AI from your own code.
                </p>
                <CodeBlock
                  language="javascript"
                  code={`import { ChatClient } from 'aisdk-widget/core';\n\nconst client = new ChatClient({\n  provider: 'openrouter',\n  model: 'meta-llama/llama-3.3-70b-instruct',\n});\n\n// Non-streaming\nconst reply = await client.sendMessage('What is the capital of France?');\nconsole.log(reply.content);\n\n// Streaming\nconst stream = await client.sendMessageStream('Explain quantum computing.');\nfor await (const chunk of stream) {\n  process.stdout.write(chunk.content);\n}`}
                />
              </Step>
            </div>
          )}

          {activeTab === "react" && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-border bg-card text-sm text-muted-foreground">
                Best for: React, Next.js, Remix — full component control with hooks.
              </div>
              <Step number={1} title="Install the package">
                <CodeBlock language="bash" code={`npm install aisdk-widget`} />
              </Step>
              <Step number={2} title="Use the pre-built ChatWidget component">
                <CodeBlock
                  language="tsx"
                  code={`import { ChatWidget } from 'aisdk-widget/react';\n\nexport default function App() {\n  return (\n    <>\n      <YourApp />\n      <ChatWidget\n        provider="gemini"\n        model="gemini-2.5-flash"\n        title="AI Assistant"\n        primaryColor="#6366f1"\n        systemPrompt="You are a helpful assistant."\n      />\n    </>\n  );\n}`}
                />
              </Step>
              <Step number={2} title="Or build your own UI with the useChat hook">
                <CodeBlock
                  language="tsx"
                  code={`import { useChat } from 'aisdk-widget/react';\n\nexport function MyChat() {\n  const { messages, sendMessage, isLoading } = useChat({\n    provider: 'gemini',\n    model: 'gemini-2.5-flash',\n  });\n\n  return (\n    <div>\n      {messages.map((msg, i) => (\n        <div key={i} className={msg.role}>\n          {msg.content}\n        </div>\n      ))}\n      <button\n        onClick={() => sendMessage('Hello!')}\n        disabled={isLoading}\n      >\n        Send\n      </button>\n    </div>\n  );\n}`}
                />
              </Step>
              <Step number={3} title="Next.js: avoid SSR issues">
                <CodeBlock
                  language="tsx"
                  code={`import dynamic from 'next/dynamic';\n\n// Widget uses browser APIs — load client-side only\nconst ChatWidget = dynamic(\n  () => import('aisdk-widget/react').then(m => m.ChatWidget),\n  { ssr: false }\n);`}
                />
              </Step>
            </div>
          )}
        </section>

        {/* Environment Variables */}
        <section>
          <SectionHeader
            icon={Settings}
            title="Server-side / Environment Variables"
            description="Keep your API keys out of the browser by routing through your own backend."
          />
          <CodeBlock
            language="bash"
            code={`# .env\nAI_PROVIDER=gemini\nAI_MODEL=gemini-2.5-flash\nAI_API_KEY=your-api-key-here  # optional for free models`}
          />
          <p className="text-sm text-muted-foreground mt-3">
            When using your own backend, point the SDK at your server endpoint instead of the default CDN proxy:
          </p>
          <CodeBlock
            language="javascript"
            code={`initWidget({\n  provider: 'gemini',\n  model: 'gemini-2.5-flash',\n  endpoint: '/api/my-ai-proxy',  // your own route\n});`}
          />
        </section>

        {/* Quick Verify */}
        <section>
          <SectionHeader
            icon={Zap}
            title="Verify it's working"
            description="Test your integration is live in seconds."
          />
          <Step number={1} title="Open your site and look for the chat button">
            <p className="text-sm text-muted-foreground">
              A floating button should appear in the bottom-right corner. Click it to open the chat window.
            </p>
          </Step>
          <Step number={2} title="Send a test message">
            <p className="text-sm text-muted-foreground">
              Type "Hello" and press Enter. You should see a streaming response within a few seconds.
            </p>
          </Step>
          <Step number={3} title="Check the browser console for errors">
            <p className="text-sm text-muted-foreground mb-2">
              If nothing appears, open DevTools → Console. Common issues:
            </p>
            <div className="space-y-2">
              {[
                { error: "CORS error", fix: "Ensure your domain is allowed in the SDK config or your backend." },
                { error: "401 Unauthorized", fix: "Your API key is invalid or missing. Check data-api-key / apiKey." },
                { error: "Widget not appearing", fix: "Confirm the <script> tag is before </body>, not inside <head>." },
              ].map((item) => (
                <div key={item.error} className="flex gap-3 text-sm p-3 rounded-lg border border-border bg-card">
                  <code className="font-mono text-red-400 text-xs shrink-0 mt-0.5">{item.error}</code>
                  <span className="text-muted-foreground">{item.fix}</span>
                </div>
              ))}
            </div>
          </Step>
        </section>

        {/* What's Next */}
        <section className="pb-6">
          <SectionHeader icon={Package} title="What's next" description="" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { href: "/playground", icon: Terminal, label: "Try the Playground", desc: "Test models live in your browser" },
              { href: "/models", icon: Code2, label: "Browse Models", desc: "See all free and paid models" },
              { href: "/docs", icon: Settings, label: "Full API Reference", desc: "All config options and hooks" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-testid={`link-next-${item.label.toLowerCase().replace(/\s/g, "-")}`}
                className="flex flex-col gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-sm">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
