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
        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground" onClick={handleCopy}>
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-sm font-mono text-gray-300">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

export default function Docs() {
  return (
    <div className="flex-1 flex flex-col w-full h-full p-8 max-w-4xl mx-auto overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight mb-3">Documentation</h1>
        <p className="text-lg text-muted-foreground">
          Learn how to integrate the AI SDK into your application.
        </p>
      </div>

      <div className="space-y-12 pb-20">
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Terminal className="h-4 w-4" />
            </div>
            <h2 className="text-2xl font-semibold">Installation</h2>
          </div>
          
          <h3 className="text-lg font-medium mt-6 mb-2">Option 1: Script Tag</h3>
          <p className="text-muted-foreground mb-2">The fastest way to add the widget to any website.</p>
          <CodeBlock 
            language="html" 
            code={`<script src="https://cdn.jsdelivr.net/npm/aisdk-widget/dist/widget.js" 
        data-provider="gemini" 
        data-model="gemini-2.5-flash">
</script>`} 
          />

          <h3 className="text-lg font-medium mt-8 mb-2">Option 2: NPM Package</h3>
          <p className="text-muted-foreground mb-2">For React, Vue, or other bundler-based setups.</p>
          <CodeBlock language="bash" code={`npm install aisdk-widget`} />
          <CodeBlock 
            language="javascript" 
            code={`import { initWidget } from 'aisdk-widget';

initWidget({
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  theme: 'dark'
});`} 
          />
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Code2 className="h-4 w-4" />
            </div>
            <h2 className="text-2xl font-semibold">JavaScript API</h2>
          </div>
          <p className="text-muted-foreground mb-4">
            If you want to build a custom UI, you can use the core SDK directly without the widget.
          </p>
          <CodeBlock 
            language="javascript" 
            code={`import { ChatClient } from 'aisdk-widget/core';

const chat = new ChatClient({
  provider: 'openrouter',
  model: 'google/gemini-2.5-flash-pro',
});

// Stream a response
const stream = await chat.sendMessageStream('Hello world!');

for await (const chunk of stream) {
  console.log(chunk.content);
}`} 
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Configuration Options</h2>
          <div className="border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground bg-card">
                <tr>
                  <th className="px-4 py-3 font-medium border-b border-border">Option</th>
                  <th className="px-4 py-3 font-medium border-b border-border">Type</th>
                  <th className="px-4 py-3 font-medium border-b border-border">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-background">
                <tr>
                  <td className="px-4 py-3 font-mono text-primary">provider</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">string</td>
                  <td className="px-4 py-3 text-muted-foreground">"gemini" or "openrouter"</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-primary">model</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">string</td>
                  <td className="px-4 py-3 text-muted-foreground">The specific model ID to use. See Models page.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-primary">systemPrompt</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">string</td>
                  <td className="px-4 py-3 text-muted-foreground">Instructions to guide the model's behavior.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-primary">apiKey</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">string</td>
                  <td className="px-4 py-3 text-muted-foreground">Optional. Override for premium models.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-primary">primaryColor</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">string</td>
                  <td className="px-4 py-3 text-muted-foreground">Hex color code for the widget branding.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-primary">widgetTitle</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">string</td>
                  <td className="px-4 py-3 text-muted-foreground">Header text displayed in the widget.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
