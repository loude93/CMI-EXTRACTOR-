
import React, { useState, useCallback } from 'react';
import { extractTransactionsFromPDF } from '../../services/geminiService';
import { Transaction } from '../../types';
import Spinner from '../common/Spinner';

interface UploadViewProps {
  onDataExtracted: (data: Transaction[], fileName: string) => void;
  setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
}

const PDFUploader: React.FC<UploadViewProps> = ({ onDataExtracted, setToast }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    if (file && file.type === 'application/pdf') {
      setIsLoading(true);
      setFileName(file.name);
      setToast(null);

      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onloadend = async () => {
        try {
          const base64String = (reader.result as string).split(',')[1];
          const extractedData = await extractTransactionsFromPDF(base64String, file.type);
          // onDataExtracted will handle the case of an empty array.
          onDataExtracted(extractedData, file.name);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
          console.error('Extraction failed:', error);
          setToast({ message: `Extraction Failed: ${errorMessage}`, type: 'error' });
          setFileName(null);
        } finally {
          setIsLoading(false);
        }
      };

      reader.onerror = () => {
        setIsLoading(false);
        setFileName(null);
        setToast({ message: "An error occurred while reading the file.", type: 'error' });
      }
    } else {
      setToast({ message: "Invalid file type. Please upload a PDF.", type: 'error' });
    }
  }, [onDataExtracted, setToast]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
      <div className="w-full max-w-lg text-center">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">Upload CMI Statement</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-8">Drag and drop your PDF file or click to select a file to begin the data extraction.</p>
        
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative border-4 border-dashed rounded-lg p-10 transition-colors duration-300
            ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-gray-700' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'}`}
        >
          <input
            type="file"
            id="file-upload"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".pdf"
            onChange={handleFileChange}
            disabled={isLoading}
          />
          {isLoading ? (
            <div className="flex flex-col items-center justify-center">
              <Spinner />
              <p className="mt-4 text-lg font-semibold text-primary-600 dark:text-primary-400">Extracting Data...</p>
              <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
                MAISSINE IS ANALYSING YOUR DOCUMENT<br />This can take up to a minute for complex files.
              </p>
            </div>
          ) : (
            <label htmlFor="file-upload" className="flex flex-col items-center justify-center cursor-pointer">
              <svg className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-xl font-semibold text-gray-700 dark:text-gray-200">
                {isDragging ? "Drop the file here" : "Drag & drop or click to upload"}
              </p>
              <p className="text-gray-500 dark:text-gray-400 mt-1">PDF files only</p>
              {fileName && <p className="text-sm text-green-600 dark:text-green-400 mt-2">Selected: {fileName}</p>}
            </label>
          )}
        </div>
      </div>
    </div>
  );
};

export default PDFUploader;