import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ConversationSummaryProps {
  summary: {
    mainObjective: string;
    themes: string[];
    keyPoints: string[];
    nextSteps: string[];
    notebookLMFormat: string;
  } | null;
}

export default function ConversationSummary({ summary }: ConversationSummaryProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopyToClipboard = async () => {
    if (!summary?.notebookLMFormat) return;
    
    try {
      await navigator.clipboard.writeText(summary.notebookLMFormat);
      setCopied(true);
      toast({
        title: "Copiato negli appunti",
        description: "Il riassunto è stato copiato per NotebookLM",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Errore nella copia",
        description: "Non è stato possibile copiare il testo",
        variant: "destructive",
      });
    }
  };

  if (!summary) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-neutral">Riassunto Conversazione</h3>
        </div>
        <div className="p-6 flex items-center justify-center h-96">
          <p className="text-gray-500">Carica una conversazione per generare il riassunto</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral">Riassunto Conversazione</h3>
          <button
            onClick={handleCopyToClipboard}
            className="flex items-center space-x-2 px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copiato!" : "Copia per NotebookLM"}</span>
          </button>
        </div>
      </div>
      
      <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
        {/* Main Objective */}
        <div>
          <h4 className="font-medium text-neutral mb-2">Obiettivo Principale</h4>
          <p className="text-gray-600 text-sm leading-relaxed">
            {summary.mainObjective}
          </p>
        </div>

        {/* Themes */}
        <div>
          <h4 className="font-medium text-neutral mb-2">Temi Discussi</h4>
          <div className="space-y-2">
            {summary.themes.map((theme, index) => (
              <div key={index} className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-gray-600 text-sm">{theme}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Points */}
        {summary.keyPoints.length > 0 && (
          <div>
            <h4 className="font-medium text-neutral mb-2">Punti Chiave</h4>
            <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
              <div className="space-y-1">
                {summary.keyPoints.map((point, index) => (
                  <p key={index}>• {point}</p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Next Steps */}
        {summary.nextSteps.length > 0 && (
          <div>
            <h4 className="font-medium text-neutral mb-2">Prossimi Passi</h4>
            <div className="space-y-1">
              {summary.nextSteps.map((step, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    readOnly
                  />
                  <span className="text-sm text-gray-600">{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
