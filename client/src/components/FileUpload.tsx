import { useState, useCallback } from "react";
import { Upload, Check, AlertCircle, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
  onAnalysisComplete: (result: any) => void;
}

interface UploadResult {
  id: string;
  fileName: string;
  messageCount: number;
  wordCount: number;
  mindMapData: any;
  summary: any;
  parsedMessages: any[];
}

export default function FileUpload({ onAnalysisComplete }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File): Promise<UploadResult> => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiRequest('POST', '/api/conversations/analyze', formData);
      return response.json();
    },
    onSuccess: (result) => {
      onAnalysisComplete(result);
      toast({
        title: "Analisi completata",
        description: `${result.messageCount} messaggi analizzati con successo`,
      });
    },
    onError: (error) => {
      toast({
        title: "Errore nell'analisi",
        description: error.message,
        variant: "destructive",
      });
      setUploadedFile(null);
    },
  });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileUpload = (file: File) => {
    const validTypes = ['text/plain', 'application/json', 'text/csv'];
    const validExtensions = ['.txt', '.json', '.csv'];
    
    const hasValidType = validTypes.includes(file.type);
    const hasValidExtension = validExtensions.some(ext => 
      file.name.toLowerCase().endsWith(ext)
    );

    if (!hasValidType && !hasValidExtension) {
      toast({
        title: "Formato file non supportato",
        description: "Sono supportati solo file .txt, .json e .csv",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File troppo grande",
        description: "Il file deve essere inferiore a 10MB",
        variant: "destructive",
      });
      return;
    }

    setUploadedFile(file);
    uploadMutation.mutate(file);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-neutral mb-4">Carica Conversazione</h3>
      
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? "border-primary bg-primary/5"
            : uploadMutation.isSuccess
            ? "border-accent bg-accent/5"
            : "border-gray-300 hover:border-primary/50"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
          {uploadMutation.isPending ? (
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          ) : uploadMutation.isSuccess ? (
            <Check className="w-6 h-6 text-accent" />
          ) : (
            <Upload className="w-6 h-6 text-primary" />
          )}
        </div>
        
        {uploadMutation.isPending ? (
          <div>
            <h4 className="text-lg font-medium text-neutral mb-2">Analizzando conversazione...</h4>
            <p className="text-gray-500 mb-4">Questo potrebbe richiedere alcuni minuti</p>
          </div>
        ) : uploadMutation.isSuccess ? (
          <div>
            <h4 className="text-lg font-medium text-accent mb-2">Analisi completata!</h4>
            <p className="text-gray-500 mb-4">La conversazione è stata analizzata con successo</p>
          </div>
        ) : (
          <div>
            <h4 className="text-lg font-medium text-neutral mb-2">Trascina qui il file della conversazione</h4>
            <p className="text-gray-500 mb-4">Supportiamo file .txt, .json, .csv fino a 10MB</p>
          </div>
        )}
        
        <button
          className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50"
          onClick={() => document.getElementById('file-input')?.click()}
          disabled={uploadMutation.isPending}
        >
          {uploadMutation.isPending ? "Analizzando..." : "Seleziona File"}
        </button>
        
        <input
          id="file-input"
          type="file"
          className="hidden"
          accept=".txt,.json,.csv"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        />
      </div>

      {uploadMutation.isPending && (
        <div className="mt-4">
          <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-5 h-5 text-warning animate-spin" />
              <div>
                <p className="font-medium text-warning">Analizzando conversazione...</p>
                <p className="text-sm text-gray-600">Questo potrebbe richiedere alcuni minuti</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadedFile && uploadMutation.isSuccess && (
        <div className="mt-4">
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Check className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium text-accent">{uploadedFile.name}</p>
                  <p className="text-sm text-gray-600">
                    {uploadMutation.data?.messageCount} messaggi • {uploadMutation.data?.wordCount} parole • Caricato ora
                  </p>
                </div>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={() => {
                  setUploadedFile(null);
                  uploadMutation.reset();
                }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {uploadMutation.isError && (
        <div className="mt-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">Errore nell'analisi</p>
                <p className="text-sm text-gray-600">{uploadMutation.error?.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
