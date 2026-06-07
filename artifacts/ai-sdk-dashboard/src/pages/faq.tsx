import { useState } from "react";
import { ChevronDown, HelpCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FaqItem = {
  q: string;
  a: string | React.ReactNode;
  category: string;
};

const FAQS: FaqItem[] = [
  // Getting Started
  {
    category: "Getting Started",
    q: "Do I need an API key to get started?",
    a: "No. Free models (Google Gemini 2.5 Flash, Llama 3.3 70B, Mistral 7B, DeepSeek Chat, and others) work out of the box with zero configuration. Just paste the script tag or install the npm package and you're live.",
  },
  {
    category: "Getting Started",
    q: "How long does it take to add the widget to my site?",
    a: "Under 2 minutes for the script-tag method — copy one line of HTML and paste it before </body>. No account, no sign-up, no build step required.",
  },
  {
    category: "Getting Started",
    q: "What websites and frameworks does the SDK support?",
    a: "Any website that can run JavaScript: WordPress, Webflow, Squarespace, plain HTML, React, Next.js, Vue, Svelte, Astro, Remix, Angular, and more. Use the script tag for no-build sites and the npm package for bundler-based projects.",
  },
  {
    category: "Getting Started",
    q: "Is there a free tier? What are the limits?",
    a: "Yes. Free models are provided via Replit AI Integrations (Gemini and OpenRouter) and are billed to Replit credits — no separate API key needed. Usage limits apply per the Replit platform. For higher throughput or private models, bring your own API key.",
  },

  // Models & Providers
  {
    category: "Models & Providers",
    q: "Which AI providers are supported?",
    a: "Google Gemini (2.5 Flash, 2.5 Pro, 3 Flash Preview, 3.1 Pro Preview) and OpenRouter, which gives access to Llama, Mistral, DeepSeek, Phi, Qwen, Grok, and dozens more. Browse the full list on the Models page.",
  },
  {
    category: "Models & Providers",
    q: "Can I switch models without changing my code?",
    a: 'Yes. Pass a different model ID in your config or data-model attribute. For the script-tag version it\'s one attribute change: data-model="gemini-3-flash-preview". No redeploy needed.',
  },
  {
    category: "Models & Providers",
    q: "Can I use my own OpenAI or Anthropic key?",
    a: "OpenRouter provides access to many models via a single API, including ones hosted on different backends. For direct OpenAI or Anthropic integration (gpt-4o, Claude 3.5, etc.) pass your key via the apiKey option — support for these providers is on the roadmap.",
  },
  {
    category: "Models & Providers",
    q: "What's the difference between Gemini and OpenRouter?",
    a: "Gemini is Google's own model family — great for reasoning, coding, and multimodal tasks. OpenRouter is an aggregator that routes to models from Meta, Mistral, xAI, DeepSeek, Microsoft, and more, all via one API. Both are supported free through the SDK.",
  },

  // Customisation
  {
    category: "Customisation",
    q: "Can I change the widget's appearance?",
    a: "Yes. Set primaryColor (hex) to match your brand, widgetTitle for the header text, and systemPrompt to give the AI a persona. Full CSS overrides and headless mode (build your own UI with useChat) are also available.",
  },
  {
    category: "Customisation",
    q: "Can I give the AI a custom persona or instructions?",
    a: 'Absolutely. Use the systemPrompt option (or data-prompt attribute) to set any instructions: "You are a customer support agent for Acme Corp. Only answer questions about our products." The model will follow these instructions for every conversation.',
  },
  {
    category: "Customisation",
    q: "Can I embed the chat inline instead of as a floating widget?",
    a: "Yes. Use the <ChatWidget inline /> prop in the React component, or pass mode: 'inline' in the JS config, along with a selector for the container element where the chat should render.",
  },
  {
    category: "Customisation",
    q: "Can I pre-populate a conversation or add a greeting message?",
    a: 'Pass an initialMessages array in the config:\ninitWidget({ initialMessages: [{ role: "assistant", content: "Hi! How can I help you today?" }] })',
  },

  // Privacy & Security
  {
    category: "Privacy & Security",
    q: "Are conversations stored anywhere?",
    a: "Conversation history is kept in the user's browser session only. Nothing is persisted to a database by default. If you use the Gemini or OpenRouter conversation endpoints (via the backend API), messages are stored in your own Postgres database.",
  },
  {
    category: "Privacy & Security",
    q: "Is it safe to put my API key in a script tag?",
    a: "No — never expose API keys in client-side HTML. For production with a private key, route requests through your own backend endpoint and set endpoint: '/api/your-proxy' in the widget config. Free models need no key at all.",
  },
  {
    category: "Privacy & Security",
    q: "Does the widget collect any analytics or telemetry?",
    a: "No. The SDK does not send any analytics, usage metrics, or telemetry to third parties. All AI traffic goes directly from the user's browser to the configured AI provider (or your backend proxy).",
  },
  {
    category: "Privacy & Security",
    q: "Can I restrict which domains can use the SDK?",
    a: "Yes. When routing through your own backend, add a domain allowlist check in your proxy route. For the script-tag version with free models, the SDK is open by design — restrict access at the backend level if needed.",
  },

  // Troubleshooting
  {
    category: "Troubleshooting",
    q: "The widget isn't showing up on my page. What should I check?",
    a: `1. Make sure the <script> tag is placed before </body>, not in <head>.\n2. Check the browser console for JavaScript errors.\n3. Confirm the CDN URL is correct and the file loaded (Network tab → look for widget.js returning 200).\n4. If your site has a Content Security Policy (CSP), ensure cdn.jsdelivr.net is in your script-src allowlist.`,
  },
  {
    category: "Troubleshooting",
    q: "I'm getting a CORS error. How do I fix it?",
    a: "CORS errors happen when your frontend calls a backend that doesn't allow the request origin. If you're using your own backend proxy, add your site's domain to the CORS allowed origins. Free-model requests go directly to the AI provider's API which handles CORS automatically.",
  },
  {
    category: "Troubleshooting",
    q: "The AI responses are slow or timing out. What's wrong?",
    a: "Slow responses are usually a model or network issue: (1) Try a faster model like gemini-2.5-flash or mistral-7b-instruct. (2) Check your internet connection. (3) If using a backend proxy, ensure it isn't timing out before the stream completes — set a timeout of at least 60 seconds.",
  },
  {
    category: "Troubleshooting",
    q: "How do I debug streaming issues?",
    a: 'Open DevTools → Network tab, filter by "Fetch/XHR", and find the chat/stream request. Click on it and watch the response stream in real-time. Each chunk should arrive as "data: {content:...}". If you see a single response with no chunks, SSE may be buffered by a proxy — disable buffering or switch to the non-streaming endpoint.',
  },
];

const CATEGORIES = Array.from(new Set(FAQS.map((f) => f.category)));

function FaqAccordion({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card">
      <button
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-4 text-left hover:bg-muted/30 transition-colors"
        onClick={() => setOpen((o) => !o)}
        data-testid={`faq-toggle-${item.q.slice(0, 20).replace(/\s/g, "-").toLowerCase()}`}
      >
        <span className="font-medium text-sm sm:text-base leading-snug">{item.q}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="px-4 sm:px-5 pb-4 pt-0 text-sm text-muted-foreground leading-relaxed border-t border-border/60 bg-background/40">
          <div className="pt-3 whitespace-pre-line">{item.a}</div>
        </div>
      )}
    </div>
  );
}

export default function Faq() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = FAQS.filter((f) => {
    const matchesSearch =
      !search ||
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      (typeof f.a === "string" && f.a.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = activeCategory === "All" || f.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedByCategory = CATEGORIES.map((cat) => ({
    category: cat,
    items: filtered.filter((f) => f.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <HelpCircle className="h-5 w-5" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">FAQ</h1>
        </div>
        <p className="text-base sm:text-lg text-muted-foreground">
          Answers to the most common questions about the AI SDK.
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search questions..."
          className="pl-9 bg-background"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-faq-search"
        />
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap mb-8">
        {["All", ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            data-testid={`filter-${cat.toLowerCase().replace(/\s/g, "-")}`}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
              activeCategory === cat
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results */}
      {groupedByCategory.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <HelpCircle className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No results found</p>
          <p className="text-sm mt-1">Try a different search term or category.</p>
        </div>
      ) : (
        <div className="space-y-8 pb-12">
          {groupedByCategory.map(({ category, items }) => (
            <div key={category}>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 px-1">
                {category}
              </h2>
              <div className="space-y-2">
                {items.map((item) => (
                  <FaqAccordion key={item.q} item={item} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
