import { Link } from "wouter";
import { ArrowRight, Box, CloudLightning, KeyRound, Blocks } from "lucide-react";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="border-b border-border bg-card/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-14 sm:py-24">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-5">
            The developer-first{" "}
            <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-500">
              AI Chat SDK
            </span>
          </h1>
          <p className="text-base sm:text-xl text-muted-foreground mb-8 max-w-2xl leading-relaxed">
            Add powerful, multi-provider AI chat to your application in minutes.
            Zero configuration required, fully customizable when you need it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/playground"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground h-11 px-8 hover:bg-primary/90 transition-colors"
              data-testid="link-playground"
            >
              Try Playground
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 transition-colors"
              data-testid="link-docs"
            >
              Read Docs
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12 sm:py-20 w-full">
        <h2 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8">Everything you need</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <FeatureCard
            icon={Box}
            title="Multi-provider"
            description="Switch between Gemini and OpenRouter models instantly."
          />
          <FeatureCard
            icon={CloudLightning}
            title="Streaming Responses"
            description="Real-time text generation for a fast, responsive feel."
          />
          <FeatureCard
            icon={Blocks}
            title="Easy Embed"
            description="Drop in a script tag or install via npm. Works everywhere."
          />
          <FeatureCard
            icon={KeyRound}
            title="Bring Your Own Key"
            description="Use free models to start, supply your key for premium access."
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="p-5 sm:p-6 rounded-xl border border-border bg-card">
      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-medium mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
