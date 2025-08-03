import { useState } from "react";
import { Share2, Download } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import FileUpload from "@/components/FileUpload";
import MindMap from "@/components/MindMap";
import ConversationSummary from "@/components/ConversationSummary";
import ConversationFlow from "@/components/ConversationFlow";
import ExportOptions from "@/components/ExportOptions";

interface AnalysisResult {
  id: string;
  fileName: string;
  messageCount: number;
  wordCount: number;
  mindMapData: any;
  summary: any;
  parsedMessages: any[];
}

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
  };

  const handleShare = () => {
    if (navigator.share && analysisResult) {
      navigator.share({
        title: 'ConversationMapper - Analisi Conversazione',
        text: `Analisi di ${analysisResult.fileName} - ${analysisResult.messageCount} messaggi`,
        url: window.location.href,
      });
    }
  };

  const handleExport = () => {
    // Handled by ExportOptions component
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-neutral">Analizza Conversazione ChatGPT</h2>
              <p className="text-gray-500 mt-1">Carica la tua chat per generare una mappa mentale e riassunto</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={handleShare}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Share2 className="w-4 h-4 inline mr-2" />
                Condividi
              </button>
              <button 
                onClick={handleExport}
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90"
              >
                <Download className="w-4 h-4 inline mr-2" />
                Esporta
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* File Upload Section */}
            <FileUpload onAnalysisComplete={handleAnalysisComplete} />

            {/* Results Section */}
            {analysisResult && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <MindMap data={analysisResult.mindMapData || { nodes: [], edges: [] }} />
                  <ConversationSummary summary={analysisResult.summary} />
                </div>

                <ConversationFlow messages={analysisResult.parsedMessages || []} />

                <ExportOptions conversationId={analysisResult.id} />
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
