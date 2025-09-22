import React from 'react';

const FileTextIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);


const Header: React.FC = () => {
  return (
    <header className="text-center">
        <div className="flex items-center justify-center gap-4 mb-2">
            <FileTextIcon />
            <h1 className="text-4xl sm:text-5xl font-extrabold text-orange-600">
              Esforço Diário de Avistagem
            </h1>
        </div>
      <p className="text-gray-600 max-w-2xl mx-auto text-lg">
        Faça o upload de um documento (imagem, PDF, DOC, DOCX) do seu relatório diário de avistagem para extrair automaticamente os dados de monitoramento.
      </p>
    </header>
  );
};

export default Header;