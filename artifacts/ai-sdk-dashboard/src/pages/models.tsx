import { useListModels, getListModelsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Check, Server, Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function Models() {
  const { data: models, isLoading } = useListModels({ query: { queryKey: getListModelsQueryKey() } });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredModels = models?.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.id.toLowerCase().includes(search.toLowerCase()) ||
    m.provider.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col w-full h-full p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Models Catalog</h1>
          <p className="text-muted-foreground">Browse all available AI models supported by the SDK.</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search models..." 
            className="pl-9 bg-background" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-48 rounded-xl border border-border bg-card animate-pulse" />
          ))}
        </div>
      ) : filteredModels?.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-xl bg-card/50 text-center">
          <Server className="h-10 w-10 text-muted-foreground mb-4 opacity-50" />
          <h3 className="font-medium text-lg mb-1">No models found</h3>
          <p className="text-muted-foreground">Try adjusting your search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModels?.map((model) => (
            <div key={model.id} className="flex flex-col p-5 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors group">
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-2 items-center">
                  <Badge variant={model.provider === "gemini" ? "default" : "secondary"} className="capitalize">
                    {model.provider}
                  </Badge>
                  {model.free && (
                    <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10">Free</Badge>
                  )}
                </div>
              </div>
              
              <h3 className="font-semibold text-lg mb-1">{model.name}</h3>
              <p className="text-sm font-mono text-muted-foreground mb-4 bg-muted/50 p-1.5 rounded inline-block truncate w-fit max-w-full">
                {model.id}
              </p>
              
              <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-1">
                {model.description}
              </p>

              <Button 
                variant="outline" 
                className="w-full mt-auto" 
                onClick={() => handleCopy(model.id)}
              >
                {copiedId === model.id ? (
                  <>
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Model ID
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
