import { Receipt } from './receipt-list';

interface ExpenseReportProps {
  receipts: Receipt[];
}

export function ExpenseReport({ receipts }: ExpenseReportProps) {
  const receiptsWithData = receipts.filter((r) => r.extractedData);

  if (receiptsWithData.length === 0) {
    return null;
  }

  const totalAmount = receiptsWithData.reduce(
    (sum, receipt) => sum + (receipt.extractedData?.amount || 0),
    0
  );

  const groupedByCategory = receiptsWithData.reduce((acc, receipt) => {
    const category = receipt.extractedData?.category || '기타';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(receipt);
    return acc;
  }, {} as Record<string, Receipt[]>);

  return (
    <div className="mt-8 border rounded-lg p-6 bg-white shadow-sm">
      <h2 className="text-2xl mb-6">지출결의서</h2>

      <div className="mb-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm mb-1 text-gray-600">작성일</label>
            <p className="p-2 bg-gray-50 rounded">
              {new Date().toLocaleDateString('ko-KR')}
            </p>
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-600">총 금액</label>
            <p className="p-2 bg-gray-50 rounded text-lg">
              {totalAmount.toLocaleString()}원
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg mb-3">카테고리별 내역</h3>
        <div className="space-y-3">
          {Object.entries(groupedByCategory).map(([category, categoryReceipts]) => {
            const categoryTotal = categoryReceipts.reduce(
              (sum, r) => sum + (r.extractedData?.amount || 0),
              0
            );
            return (
              <div key={category} className="border rounded p-3">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold">{category}</h4>
                  <span className="text-blue-600">
                    {categoryTotal.toLocaleString()}원
                  </span>
                </div>
                <div className="space-y-1">
                  {categoryReceipts.map((receipt) => (
                    <div
                      key={receipt.id}
                      className="text-sm text-gray-600 flex justify-between"
                    >
                      <span>{receipt.extractedData?.vendor}</span>
                      <span>
                        {receipt.extractedData?.amount.toLocaleString()}원
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-lg mb-3">영수증 목록 (시간순)</h3>
        <div className="space-y-2">
          {receiptsWithData.map((receipt, index) => (
            <div
              key={receipt.id}
              className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm"
            >
              <span className="text-gray-500 w-8">{index + 1}.</span>
              <span className="flex-1">{receipt.extractedData?.vendor}</span>
              <span className="w-32 text-gray-600">
                {receipt.extractedData?.date}
              </span>
              <span className="w-24 text-right">
                {receipt.extractedData?.amount.toLocaleString()}원
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
