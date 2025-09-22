import React from 'react';
import { ExtractedData } from '../types';

interface ResultsTableProps {
  data: ExtractedData[];
  onReset: () => void;
}

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);


const ResultsTable: React.FC<ResultsTableProps> = ({ data, onReset }) => {
  const convertToCSV = (dataToConvert: ExtractedData[]) => {
    const headers = ["Data", "Hora Inicial", "Hora Final", "Tempo Monitoramento", "Latitude", "Longitude"];
    const rows = dataToConvert.map(row => 
      [row.data, row.horaInicial, row.horaFinal, row.tempoMonitoramento, row.latitude, row.longitude].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  };

  const handleExport = () => {
    const csvData = convertToCSV(data);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'extracao_relatorio.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h2 className="text-2xl font-bold text-orange-600 mb-2 sm:mb-0">Resultados da Extração</h2>
        <div className="flex items-center space-x-2">
            <button 
              onClick={handleExport}
              className="flex items-center bg-orange-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors duration-300 shadow-md shadow-orange-500/20 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-opacity-75 text-sm"
            >
              <DownloadIcon/>
              Exportar CSV
            </button>
            <button
              onClick={onReset}
              className="flex items-center bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 text-sm"
            >
              <TrashIcon />
              Novo
            </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 font-semibold text-sm text-gray-500 uppercase tracking-wider border-b border-gray-200">Data</th>
              <th className="p-3 font-semibold text-sm text-gray-500 uppercase tracking-wider border-b border-gray-200">Início</th>
              <th className="p-3 font-semibold text-sm text-gray-500 uppercase tracking-wider border-b border-gray-200">Final</th>
              <th className="p-3 font-semibold text-sm text-gray-500 uppercase tracking-wider border-b border-gray-200">Tempo Total</th>
              <th className="p-3 font-semibold text-sm text-gray-500 uppercase tracking-wider border-b border-gray-200">Latitude</th>
              <th className="p-3 font-semibold text-sm text-gray-500 uppercase tracking-wider border-b border-gray-200">Longitude</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className="hover:bg-gray-50 transition-colors duration-200">
                <td className="p-3 border-b border-gray-200 whitespace-nowrap text-gray-700">{row.data}</td>
                <td className="p-3 border-b border-gray-200 whitespace-nowrap text-gray-700">{row.horaInicial}</td>
                <td className="p-3 border-b border-gray-200 whitespace-nowrap text-gray-700">{row.horaFinal}</td>
                <td className="p-3 border-b border-gray-200 whitespace-nowrap text-gray-700">{row.tempoMonitoramento}</td>
                <td className="p-3 border-b border-gray-200 whitespace-nowrap text-gray-700">{row.latitude}</td>
                <td className="p-3 border-b border-gray-200 whitespace-nowrap text-gray-700">{row.longitude}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsTable;