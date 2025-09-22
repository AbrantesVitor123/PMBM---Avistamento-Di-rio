import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
}

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-4 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);


const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(Array.from(e.target.files));
    }
  };

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(Array.from(e.dataTransfer.files));
    }
  }, [onFileSelect]);

  const baseClasses = "flex flex-col items-center justify-center w-full min-h-[350px] rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out cursor-pointer";
  const inactiveClasses = "border-gray-300 bg-white hover:bg-orange-50/50 hover:border-orange-400";
  const activeClasses = "border-orange-500 bg-orange-100/50 scale-105";

  return (
    <div
      className={`${baseClasses} ${isDragging ? activeClasses : inactiveClasses}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => document.getElementById('file-input')?.click()}
    >
      <input 
        type="file" 
        id="file-input" 
        className="hidden" 
        accept="image/png, image/jpeg, image/webp, .doc, .docx, .pdf, application/pdf"
        onChange={handleFileChange}
        multiple
      />
      <UploadIcon />
      <p className="text-xl font-semibold text-gray-700">
        <span className="text-orange-500 font-bold">Clique para enviar</span> ou arraste e solte os arquivos
      </p>
      <p className="text-gray-500 mt-1">PNG, JPG, WEBP, PDF, DOC ou DOCX</p>
    </div>
  );
};

export default FileUpload;