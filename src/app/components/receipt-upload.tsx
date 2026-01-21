import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';

interface ReceiptUploadProps {
  onFilesAdded: (files: File[]) => void;
}

export function ReceiptUpload({ onFilesAdded }: ReceiptUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesAdded(acceptedFiles);
  }, [onFilesAdded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'application/pdf': ['.pdf']
    },
    multiple: true
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
        isDragActive
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input {...getInputProps()} />
      <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
      {isDragActive ? (
        <p className="text-lg text-blue-600">파일을 여기에 놓으세요...</p>
      ) : (
        <div>
          <p className="text-lg mb-2">
            영수증 파일을 드래그 앤 드롭하거나 클릭하여 업로드하세요
          </p>
          <p className="text-sm text-gray-500">
            (지원 형식: PNG, JPG, PDF)
          </p>
        </div>
      )}
    </div>
  );
}
