import { useState, useCallback } from 'react';
import { FileDown, Sparkles } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { ReceiptUpload } from './components/receipt-upload';
import { ReceiptList, Receipt } from './components/receipt-list';
import { ExpenseReport } from './components/expense-report';

function App() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Mock OCR 함수 - 실제로는 OCR API를 호출해야 합니다
  const extractReceiptData = (fileName: string) => {
    const vendors = ['스타벅스', '이마트', 'GS25', '올리브영', '맥도날드', '카페베네'];
    const categories = ['식비', '교통비', '사무용품', '회의비', '복지후생비'];
    
    return {
      date: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toLocaleDateString('ko-KR'),
      vendor: vendors[Math.floor(Math.random() * vendors.length)],
      amount: Math.floor(Math.random() * 50000) + 5000,
      category: categories[Math.floor(Math.random() * categories.length)]
    };
  };

  const handleFilesAdded = useCallback(async (files: File[]) => {
    setIsProcessing(true);

    const newReceipts: Receipt[] = await Promise.all(
      files.map(async (file) => {
        const preview = file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : '';

        // Mock delay for OCR processing
        await new Promise((resolve) => setTimeout(resolve, 500));

        return {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview,
          timestamp: file.lastModified,
          extractedData: extractReceiptData(file.name)
        };
      })
    );

    setReceipts((prev) => {
      const combined = [...prev, ...newReceipts];
      // 시간순으로 정렬
      return combined.sort((a, b) => a.timestamp - b.timestamp);
    });

    setIsProcessing(false);
  }, []);

  const handleRemoveReceipt = useCallback((id: string) => {
    setReceipts((prev) => {
      const receipt = prev.find((r) => r.id === id);
      if (receipt?.preview) {
        URL.revokeObjectURL(receipt.preview);
      }
      return prev.filter((r) => r.id !== id);
    });
  }, []);

  const generatePDF = useCallback(async () => {
    const doc = new jsPDF();
    let yPosition = 20;

    // 제목
    doc.setFontSize(20);
    doc.text('지출결의서', 105, yPosition, { align: 'center' });
    yPosition += 15;

    // 작성일
    doc.setFontSize(12);
    doc.text(`작성일: ${new Date().toLocaleDateString('ko-KR')}`, 20, yPosition);
    yPosition += 10;

    // 총 금액
    const totalAmount = receipts
      .filter((r) => r.extractedData)
      .reduce((sum, r) => sum + (r.extractedData?.amount || 0), 0);
    
    doc.text(`총 금액: ${totalAmount.toLocaleString()}원`, 20, yPosition);
    yPosition += 15;

    // 영수증 목록
    doc.setFontSize(14);
    doc.text('영수증 목록 (시간순)', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    receipts
      .filter((r) => r.extractedData)
      .forEach((receipt, index) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }

        const data = receipt.extractedData!;
        const line = `${index + 1}. ${data.vendor} - ${data.date} - ${data.amount.toLocaleString()}원 (${data.category})`;
        doc.text(line, 20, yPosition);
        yPosition += 7;
      });

    // 영수증 이미지 추가
    for (const receipt of receipts) {
      if (receipt.file.type.startsWith('image/')) {
        doc.addPage();
        
        try {
          const imgData = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string);
            reader.readAsDataURL(receipt.file);
          });

          const img = new Image();
          await new Promise((resolve) => {
            img.onload = resolve;
            img.src = imgData;
          });

          const pageWidth = doc.internal.pageSize.getWidth();
          const pageHeight = doc.internal.pageSize.getHeight();
          const imgWidth = img.width;
          const imgHeight = img.height;
          
          let width = pageWidth - 40;
          let height = (imgHeight * width) / imgWidth;
          
          if (height > pageHeight - 40) {
            height = pageHeight - 40;
            width = (imgWidth * height) / imgHeight;
          }

          const x = (pageWidth - width) / 2;
          const y = 20;

          doc.addImage(imgData, 'JPEG', x, y, width, height);
        } catch (error) {
          console.error('이미지 추가 실패:', error);
        }
      }
    }

    doc.save(`지출결의서_${new Date().toISOString().split('T')[0]}.pdf`);
  }, [receipts]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8">
          <h1 className="text-4xl mb-2">영수증 분석 & 지출결의서 작성</h1>
          <p className="text-gray-600">
            영수증을 업로드하면 자동으로 정보를 추출하여 지출결의서를 작성합니다
          </p>
        </header>

        <ReceiptUpload onFilesAdded={handleFilesAdded} />

        {isProcessing && (
          <div className="mt-4 flex items-center justify-center gap-2 text-blue-600">
            <Sparkles className="w-5 h-5 animate-spin" />
            <span>영수증 분석 중...</span>
          </div>
        )}

        <ReceiptList receipts={receipts} onRemove={handleRemoveReceipt} />

        {receipts.length > 0 && (
          <div className="mt-8 flex justify-end">
            <button
              onClick={generatePDF}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
            >
              <FileDown className="w-5 h-5" />
              PDF로 다운로드
            </button>
          </div>
        )}

        <ExpenseReport receipts={receipts} />
      </div>
    </div>
  );
}

export default App;
