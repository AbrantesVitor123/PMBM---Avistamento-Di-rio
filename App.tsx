import React, { useState, useCallback } from 'react';
import { ExtractedData } from './types';
import { extractDataFromFile } from './services/geminiService';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import ResultsTable from './components/ResultsTable';
import Loader from './components/Loader';

interface FilePreview {
  name: string;
  preview: string | null;
}

const App: React.FC = () => {
  const [extractedData, setExtractedData] = useState<ExtractedData[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [filePreviews, setFilePreviews] = useState<FilePreview[]>([]);


  const processFiles = useCallback(async (files: File[]) => {
    if (!files || files.length === 0) return;

    setIsLoading(true);
    setError(null);
    setExtractedData(null);
    setFilePreviews([]);

    const fileProcessingPromises = files.map(file => {
      return new Promise<{ status: 'success'; data: ExtractedData[]; preview: FilePreview } | { status: 'error'; name: string; message: string }>((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = async () => {
          try {
            const base64String = (reader.result as string)?.split(',')[1];
            if (!base64String) {
              throw new Error("Failed to read the file content.");
            }

            const data = await extractDataFromFile(base64String, file.type);
            resolve({
              status: 'success',
              data,
              preview: {
                name: file.name,
                preview: file.type.startsWith('image/') ? (reader.result as string) : null
              }
            });
          } catch (err: any) {
            resolve({ status: 'error', name: file.name, message: err.message || "Unknown processing error." });
          }
        };
        reader.onerror = () => {
          resolve({ status: 'error', name: file.name, message: "Failed to read file." });
        };
      });
    });

    try {
        const results = await Promise.all(fileProcessingPromises);

        const successfulResults = results.filter(r => r.status === 'success') as { status: 'success'; data: ExtractedData[]; preview: FilePreview }[];
        const failedResults = results.filter(r => r.status === 'error') as { status: 'error'; name: string; message: string }[];

        if (successfulResults.length > 0) {
            const allData = successfulResults.flatMap(r => r.data);
            const allPreviews = successfulResults.map(r => r.preview);
            setExtractedData(allData);
            setFilePreviews(allPreviews);
        } else {
            // This handles the case where all files fail.
            // We set extractedData to an empty array to trigger the results view.
            setExtractedData([]);
            setFilePreviews([]);
        }

        if (failedResults.length > 0) {
            const errorMessages = failedResults.map(r => `- ${r.name}: ${r.message}`).join('\n');
            setError(`Ocorreram erros em ${failedResults.length} arquivo(s):\n${errorMessages}`);
        }
    } catch (err: any) {
        setError(err.message || "An unexpected error occurred during processing.");
        setExtractedData(null);
        setFilePreviews([]);
    } finally {
        setIsLoading(false);
    }
  }, []);
  
  const handleReset = () => {
    setExtractedData(null);
    setError(null);
    setFilePreviews([]);
  };

  const hasResults = extractedData !== null;
  const showUpload = !isLoading && !hasResults;

  return (
    <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-6 lg:p-8">
      <Header />
      <main className="max-w-7xl mx-auto mt-8">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-6 sm:p-8">
            {showUpload && (
              <FileUpload onFileSelect={processFiles} />
            )}
            
            {isLoading && (
              <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
                <Loader />
                <p className="mt-4 text-lg text-orange-500 animate-pulse">
                  Analisando documentos...
                </p>
                <p className="text-gray-500 mt-2">Isso pode levar alguns instantes.</p>
              </div>
            )}
            
            {error && !hasResults && (
              <div className="text-center min-h-[300px] flex flex-col justify-center items-center">
                 <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative max-w-md" role="alert">
                  <strong className="font-bold block mb-1">Ocorreu um erro!</strong>
                  <span className="block sm:inline whitespace-pre-wrap">{error}</span>
                </div>
                <button 
                  onClick={handleReset}
                  className="mt-6 bg-orange-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-orange-600 transition-colors duration-300 shadow-lg shadow-orange-500/20 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-opacity-75"
                >
                  Tentar Novamente
                </button>
              </div>
            )}

            {hasResults && (
              <div>
                 {error && (
                    <div className="mb-6 bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded-lg" role="alert">
                        <strong className="font-bold block mb-1">Aviso de Processamento</strong>
                        <p className="whitespace-pre-wrap">{error}</p>
                    </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  <div className="lg:col-span-2">
                    <h2 className="text-2xl font-bold text-orange-600 mb-4">Documentos Enviados ({filePreviews.length})</h2>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                      {filePreviews.map((file, index) => (
                         <div key={index} className="bg-gray-100 p-2 rounded-lg border border-gray-200">
                           {file.preview ? (
                             <img src={file.preview} alt={`Preview of ${file.name}`} className="rounded-md w-full h-auto object-contain max-h-[400px]" />
                           ) : (
                            <div className="p-4 h-full flex items-center justify-start text-left min-h-[80px]">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-orange-500 mr-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                 <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                               </svg>
                               <p className="text-md text-gray-700 break-all">{file.name}</p>
                             </div>
                           )}
                         </div>
                      ))}
                    </div>
                  </div>
                  <div className="lg:col-span-3">
                     <ResultsTable data={extractedData} onReset={handleReset} />
                  </div>
                </div>
              </div>
            )}
            
          </div>
        </div>
        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>Desenvolvido com IA para extração de dados.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;