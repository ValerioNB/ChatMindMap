import { Image, FileText, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExportOptionsProps {
  conversationId: string | null;
}

export default function ExportOptions({ conversationId }: ExportOptionsProps) {
  const { toast } = useToast();

  const handleExport = async (format: string) => {
    if (!conversationId) {
      toast({
        title: "Nessuna conversazione",
        description: "Carica prima una conversazione per esportarla",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/conversations/${conversationId}/export/${format}`);
      
      if (!response.ok) {
        throw new Error('Errore durante l\'esportazione');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      switch (format) {
        case 'mindmap':
          a.download = `mindmap-${conversationId}.json`;
          break;
        case 'summary':
          a.download = `summary-${conversationId}.txt`;
          break;
        case 'pdf':
          a.download = `report-${conversationId}.json`;
          break;
      }
      
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Esportazione completata",
        description: "Il file è stato scaricato con successo",
      });
    } catch (error) {
      toast({
        title: "Errore nell'esportazione",
        description: "Non è stato possibile esportare il file",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-neutral">Opzioni di Esportazione</h3>
        <p className="text-gray-500 text-sm mt-1">Esporta i risultati dell'analisi in diversi formati</p>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => handleExport('mindmap')}
            disabled={!conversationId}
            className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Image className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="font-medium text-neutral">Mappa Mentale</h4>
                <p className="text-sm text-gray-500">Esporta come JSON</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleExport('summary')}
            disabled={!conversationId}
            className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="font-medium text-neutral">Riassunto</h4>
                <p className="text-sm text-gray-500">Formato NotebookLM</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleExport('pdf')}
            disabled={!conversationId}
            className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Download className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1 text-left">
                <h4 className="font-medium text-neutral">Report Completo</h4>
                <p className="text-sm text-gray-500">Dati completi</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
