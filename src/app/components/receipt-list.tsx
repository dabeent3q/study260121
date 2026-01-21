import { X, FileText, Calendar } from 'lucide-react';

export interface Receipt {
  id: string;
  file: File;
  preview: string;
  timestamp: number;
  extractedData?: {
    date: string;
    vendor: string;
    amount: number;
    category: string;
  };
}

interface ReceiptListProps {
  receipts: Receipt[];
  onRemove: (id: string) => void;
}

export function ReceiptList({ receipts, onRemove }: ReceiptListProps) {
  if (receipts.length === 0) {
    return null;
  }

  return (
    <div className="mt-8">
      <h2 className="text-2xl mb-4">업로드된 영수증 ({receipts.length}개)</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="border rounded-lg p-4 relative hover:shadow-lg transition-shadow"
          >
            <button
              onClick={() => onRemove(receipt.id)}
              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
              aria-label="삭제"
            >
              <X className="w-4 h-4" />
            </button>

            {receipt.file.type.startsWith('image/') ? (
              <img
                src={receipt.preview}
                alt={receipt.file.name}
                className="w-full h-48 object-cover rounded mb-3"
              />
            ) : (
              <div className="w-full h-48 bg-gray-100 rounded mb-3 flex items-center justify-center">
                <FileText className="w-16 h-16 text-gray-400" />
              </div>
            )}

            <div className="space-y-2">
              <p className="truncate text-sm">
                {receipt.file.name}
              </p>
              <div className="flex items-center text-xs text-gray-500">
                <Calendar className="w-3 h-3 mr-1" />
                {new Date(receipt.timestamp).toLocaleString('ko-KR')}
              </div>
              
              {receipt.extractedData && (
                <div className="mt-2 pt-2 border-t text-sm space-y-1">
                  <p><span className="font-semibold">업체:</span> {receipt.extractedData.vendor}</p>
                  <p><span className="font-semibold">금액:</span> {receipt.extractedData.amount.toLocaleString()}원</p>
                  <p><span className="font-semibold">카테고리:</span> {receipt.extractedData.category}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
