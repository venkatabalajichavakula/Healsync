import React, { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import ProcessingSteps from './ProcessingSteps';

interface SecureUploadProps {
  onUploadSuccess: (data: any) => void;
  selectedLanguage: string;
}

const STEP_TIMING = [600, 1200, 1800, 2400]; // ms delays between steps during processing

const SecureUpload: React.FC<SecureUploadProps> = ({ onUploadSuccess, selectedLanguage }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [consentSecure, setConsentSecure] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentRetention, setConsentRetention] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-advance processing steps for UI feedback
  useEffect(() => {
    if (!isUploading) return;
    setProcessingStep(1);

    const timers = STEP_TIMING.map((delay, i) =>
      setTimeout(() => setProcessingStep(i + 2), delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [isUploading]);

  const handleFile = (f: File) => {
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!allowed.includes(f.type)) {
      setError('Please upload a PDF, PNG, or JPG file.');
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      setError('File size must be under 50MB.');
      return;
    }
    setFile(f);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    if (!consentSecure || !consentPrivacy || !consentRetention) {
      setError('Please check all consent boxes to proceed.');
      return;
    }

    setIsUploading(true);
    setError(null);
    setProcessingStep(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', selectedLanguage);
    
    const token = localStorage.getItem('healsync_token');
    if (token) {
      formData.append('authorization', `Bearer ${token}`);
    }

    try {
      const response = await axios.post('/api/reports/upload', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
      });

      if (response.data) {
        setTimeout(() => {
          setProcessingStep(5);
          setTimeout(() => onUploadSuccess(response.data), 600);
        }, 300);
      }
    } catch (err: any) {
      console.error('Upload failed (details omitted for security)');
      setError('Failed to process the document. Please ensure the backend is running and the file is a valid medical report.');
      setIsUploading(false);
      setProcessingStep(0);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const allConsented = consentSecure && consentPrivacy && consentRetention;

  return (
    <div className="w-full max-w-3xl mx-auto animate-slide-up">
      {/* Page Header */}
      <header className="mb-8 text-left">
        <h1 className="text-3xl md:text-4xl font-headline font-bold text-onSurface mb-2">Secure Document Upload</h1>
        <p className="text-onSurfaceVariant text-sm md:text-base max-w-2xl leading-relaxed">
          Upload your medical reports, test results, or referral documents. Our secure, HIPAA-compliant system ensures your data remains strictly confidential.
        </p>
      </header>

      {/* Drag and Drop Zone */}
      <div
        onClick={() => !isUploading && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`bg-surfaceContainerLowest border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-all duration-300 ease-in-out mb-8 shadow-sm group cursor-pointer ${
          isDragOver 
            ? 'border-primary bg-primaryContainer/15 scale-[1.01]' 
            : file 
            ? 'border-emerald-500/50 bg-emerald-50/20' 
            : 'border-outlineVariant hover:border-primary'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg"
          disabled={isUploading}
        />

        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors duration-300 ${
          file 
            ? 'bg-emerald-100 text-emerald-700' 
            : 'bg-secondaryContainer text-onSecondaryContainer group-hover:bg-primaryContainer group-hover:text-primary'
        }`}>
          <span className="material-symbols-outlined text-4xl">
            {file ? 'description' : 'cloud_upload'}
          </span>
        </div>

        {file ? (
          <div className="w-full max-w-md flex flex-col items-center animate-fade-in">
            <h3 className="text-xl font-headline font-semibold text-onSurface mb-1 truncate w-full px-4">
              {file.name}
            </h3>
            <p className="text-onSurfaceVariant text-sm mb-4">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
            {!isUploading && (
              <button
                onClick={clearFile}
                className="bg-surface text-error border border-error hover:bg-errorContainer/40 px-4 py-1.5 rounded-full font-label font-medium text-xs transition-colors flex items-center gap-1 mb-2"
              >
                <span className="material-symbols-outlined text-sm">close</span> Remove File
              </button>
            )}
          </div>
        ) : (
          <>
            <h3 className="text-xl font-headline font-semibold text-onSurface mb-2">Drag &amp; Drop files here</h3>
            <p className="text-onSurfaceVariant text-sm mb-6">or click to browse your files</p>
            <button 
              className="bg-surface text-primary border border-outline hover:bg-surfaceContainerLow px-6 py-2 rounded-full font-label font-medium transition-colors mb-8 cursor-pointer"
              disabled={isUploading}
            >
              Browse Files
            </button>
          </>
        )}

        <div className="flex items-center justify-center gap-6 text-onSurfaceVariant">
          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined">picture_as_pdf</span>
            <span className="text-xs font-medium font-label">PDF</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined">image</span>
            <span className="text-xs font-medium font-label">PNG / JPG</span>
          </div>
        </div>
        <p className="text-xs text-outline mt-4">Maximum file size: 50MB per document.</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 mb-8 p-4 rounded-xl flex items-start gap-3 bg-errorContainer/20 border border-error/30 animate-fade-in">
          <span className="material-symbols-outlined text-error shrink-0">warning</span>
          <p className="text-sm text-onErrorContainer font-body text-left">{error}</p>
        </div>
      )}

      {/* Processing Steps */}
      {isUploading && (
        <div className="mt-4 mb-8 p-6 bg-surfaceContainerLowest rounded-2xl border border-outlineVariant/30 shadow-sm animate-fade-in">
          <ProcessingSteps currentStep={processingStep} />
        </div>
      )}

      {/* Consent Section */}
      {!isUploading && (
        <section className="bg-surfaceContainerLowest rounded-2xl p-6 md:p-8 shadow-sm border border-outlineVariant/30 mb-8 text-left">
          <h3 className="text-lg font-headline font-semibold text-onSurface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">security</span>
            Consent &amp; Privacy
          </h3>
          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="flex items-center h-5">
                <input
                  checked={consentSecure}
                  onChange={(e) => setConsentSecure(e.target.checked)}
                  className="w-5 h-5 text-primary border-outlineVariant rounded focus:ring-primary focus:ring-offset-surfaceContainerLowest cursor-pointer"
                  type="checkbox"
                />
              </div>
              <div className="text-sm font-body text-onSurface group-hover:text-primary transition-colors">
                I opt-in to secure data usage for analysis
              </div>
            </label>
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="flex items-center h-5">
                <input
                  checked={consentPrivacy}
                  onChange={(e) => setConsentPrivacy(e.target.checked)}
                  className="w-5 h-5 text-primary border-outlineVariant rounded focus:ring-primary focus:ring-offset-surfaceContainerLowest cursor-pointer"
                  type="checkbox"
                />
              </div>
              <div className="text-sm font-body text-onSurface group-hover:text-primary transition-colors">
                I agree to the <a className="text-primary hover:underline font-semibold" href="#" onClick={e => e.preventDefault()}>Privacy Policy</a>
              </div>
            </label>
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="flex items-center h-5">
                <input
                  checked={consentRetention}
                  onChange={(e) => setConsentRetention(e.target.checked)}
                  className="w-5 h-5 text-primary border-outlineVariant rounded focus:ring-primary focus:ring-offset-surfaceContainerLowest cursor-pointer"
                  type="checkbox"
                />
              </div>
              <div className="text-sm font-body text-onSurface group-hover:text-primary transition-colors">
                I acknowledge the data retention policy
              </div>
            </label>
          </div>
        </section>
      )}

      {/* Primary Action */}
      {!isUploading && (
        <div className="flex justify-end">
          <button
            onClick={handleUpload}
            disabled={!file || !allConsented}
            className={`font-headline font-semibold py-4 px-10 rounded-full shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center gap-2 transform ${
              file && allConsented
                ? 'bg-primary hover:bg-primaryContainer text-white cursor-pointer'
                : 'bg-surfaceContainerHigh text-onSurfaceVariant/40 cursor-not-allowed border border-outlineVariant/50'
            }`}
          >
            <span className="material-symbols-outlined">upload_file</span>
            Upload &amp; Analyze
          </button>
        </div>
      )}
    </div>
  );
};

export default SecureUpload;
