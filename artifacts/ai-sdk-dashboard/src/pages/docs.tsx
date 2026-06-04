import { Button } from "@/components/ui/button";
import { Check, Copy, Code2, Terminal } from "lucide-react";
import { useState } from "react";

function CodeBlock({ code, language = "javascript" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-lg overflow-hidden border border-border my-4 bg-[#0d1117]">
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

export default function Docs() {
  return (
    <div className="flex-1 flex flex-col w-full p-4 sm:p-8 max-w-4xl mx-auto">
      <div className="mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mb-2 sm:mb-3">Documentation</h1>
        <p className="text-base sm:text-lg text-muted-foreground">
          Learn how to integrate the AI SDK into your application.
        </p>
      </div>

      <div className="space-y-10 sm:space-y-12 pb-16 sm:pb-20">
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
              <Terminal className="h-4 w-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">Installation</h2>
          </div>

          <h3 className="text-base sm:text-lg font-medium mt-6 mb-2">Option 1: Script Tag</h3>
          <p className="text-sm sm:text-base text-muted-foreground mb-2">The fastest way to add the widget to any website.</p>
          <CodeBlock
            language="html"
            code={`<script\n  src="https://cdn.jsdelivr.net/npm/aisdk-widget/dist/widget.js"\n  data-provider="gemini"\n  data-model="gemini-2.5-flash">\n</script>`}
          />

          <h3 className="text-base sm:text-lg font-medium mt-8 mb-2">Option 2: NPM Package</h3>
          <p className="text-sm sm:text-base text-muted-foreground mb-2">For React, Vue, or other bundler-based setups.</p>
          <CodeBlock language="bash" code={`npm install aisdk-widget`} />
          <CodeBlock
            language="javascript"
            code={`import { initWidget } from 'aisdk-widget';\n\ninitWidget({\n  provider: 'gemini',\n  model: 'gemini-2.5-flash',\n  theme: 'dark'\n});`}
          />
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
              <Code2 className="h-4 w-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">JavaScript API</h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground mb-4">
            If you want to build a custom UI, you can use the core SDK directly without the widget.
          </p>
          <CodeBlock
            language="javascript"
            code={`import { ChatClient } from 'aisdk-widget/core';\n\nconst chat = new ChatClient({\n  provider: 'openrouter',\n  model: 'meta-llama/llama-3.3-70b-instruct',\n});\n\n// Stream a response\nconst stream = await chat.sendMessageStream('Hello world!');\n\nfor await (const chunk of stream) {\n  console.log(chunk.content);\n}`}
          />
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold mb-4">Configuration Options</h2>
          {/* Mobile: card list. Desktop: table */}
          <div className="block sm:hidden space-y-3">
            {CONFIG_OPTIONS.map((opt) => (
              <div key={opt.option} className="border border-border rounded-lg p-4 bg-card">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-sm text-primary">{opt.option}</span>
                  <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{opt.type}</span>
                </div>
                <p className="text-sm text-muted-foreground">{opt.description}</p>
              </div>
            ))}
          </div>
          <div className="hidden sm:block border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground bg-card">
                  <tr>
                    <th className="px-4 py-3 font-medium border-b border-border">Option</th>
                    <th className="px-4 py-3 font-medium border-b border-border">Type</th>
                    <th className="px-4 py-3 font-medium border-b border-border">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-background">
                  {CONFIG_OPTIONS.map((opt) => (
                    <tr key={opt.option}>
                      <td className="px-4 py-3 font-mono text-primary">{opt.option}</td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">{opt.type}</td>
                      <td className="px-4 py-3 text-muted-foreground">{opt.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const CONFIG_OPTIONS = [
  { option: "provider", type: "string", description: '"gemini" or "openrouter"' },
  { option: "model", type: "string", description: "The specific model ID to use. See Models page." },
  { option: "systemPrompt", type: "string", description: "Instructions to guide the model's behavior." },
  { option: "apiKey", type: "string", description: "Optional. Override for premium models." },
  { option: "primaryColor", type: "string", description: "Hex color code for the widget branding." },
  { option: "widgetTitle", type: "string", description: "Header text displayed in the widget." },
];
