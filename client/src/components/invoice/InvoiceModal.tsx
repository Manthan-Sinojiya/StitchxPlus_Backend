import React, { useState, useEffect } from 'react';
import { Printer, X, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { orderService } from '../../services/orderService';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderIdOrNumber: string;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, orderIdOrNumber }) => {
  const [invoice, setInvoice] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !orderIdOrNumber) return;

    const fetchInvoice = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await orderService.getOrderInvoice(orderIdOrNumber);
        if (data) {
          setInvoice(data);
        } else {
          setError('Failed to load invoice details.');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch invoice. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [isOpen, orderIdOrNumber]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white text-navy-950 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:w-full print:rounded-none">
        {/* Modal Top Bar - Hidden when printing */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50 print:hidden">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-accent-gold" />
            <h2 className="text-lg font-serif font-bold text-navy-900">Tax Invoice & Breakdown</h2>
            {invoice?.invoice?.invoiceNumber && (
              <span className="text-xs font-mono bg-gray-200 px-2 py-0.5 rounded text-gray-700">
                {invoice.invoice.invoiceNumber}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              disabled={loading || !invoice}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-50 rounded-lg transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4 text-accent-gold" />
              <span>Print / Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-10 text-sm print:p-0 print:overflow-visible">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-accent-gold/20 border-t-accent-gold rounded-full animate-spin mb-4" />
              <p className="text-gray-500 font-medium">Generating Tax Invoice...</p>
            </div>
          )}

          {error && (
            <div className="p-6 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 my-6">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm">Invoice Error</h4>
                <p className="text-xs mt-1">{error}</p>
              </div>
            </div>
          )}

          {!loading && invoice && (
            <div id="invoice-printable" className="space-y-6">
              {/* Header section */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-gray-200 pb-6">
                <div>
                  <h1 className="text-2xl font-serif font-black tracking-widest text-navy-950 uppercase">
                    {invoice.company?.name || 'STITCHX PLUS LLC'}
                  </h1>
                  <p className="text-xs uppercase tracking-wider text-accent-gold font-bold mt-0.5">
                    {invoice.company?.tagline || 'Bespoke Sartorial & Tailoring House'}
                  </p>
                  <p className="text-xs text-gray-600 mt-2 max-w-sm">
                    {invoice.company?.street}, {invoice.company?.city}, {invoice.company?.state} -{' '}
                    {invoice.company?.pincode}, {invoice.company?.country}
                  </p>
                  <div className="text-xs text-gray-700 mt-1.5 space-y-0.5">
                    <p>
                      <span className="font-semibold text-navy-900">GSTIN:</span>{' '}
                      {invoice.company?.gstin || '24AAACS1234F1Z5'}
                    </p>
                    <p>
                      <span className="font-semibold text-navy-900">PAN:</span>{' '}
                      {invoice.company?.pan || 'AAACS1234F'}
                    </p>
                    <p>
                      <span className="font-semibold text-navy-900">Email:</span>{' '}
                      {invoice.company?.email || 'billing@stitchxplus.com'}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right space-y-1 sm:w-64">
                  <span className="inline-block bg-navy-900 text-accent-gold text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded">
                    Tax Invoice
                  </span>
                  <div className="pt-2">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Invoice No</p>
                    <p className="text-sm font-mono font-bold text-navy-900">
                      {invoice.invoice?.invoiceNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Invoice Date</p>
                    <p className="text-xs text-navy-900">
                      {new Date(invoice.invoice?.invoiceDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Order Reference</p>
                    <p className="text-xs font-mono text-navy-900">
                      #{invoice.invoice?.orderNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Payment Status</p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {String(invoice.invoice?.paymentStatus).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Billed To & Shipped To */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 border-b border-gray-200 pb-1.5 mb-2">
                    Billed To
                  </h3>
                  <p className="font-bold text-navy-900 text-sm">{invoice.customer?.name}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {invoice.customer?.billingAddress?.street}
                    {invoice.customer?.billingAddress?.apartment &&
                      `, ${invoice.customer?.billingAddress?.apartment}`}
                  </p>
                  <p className="text-xs text-gray-600">
                    {invoice.customer?.billingAddress?.city},{' '}
                    {invoice.customer?.billingAddress?.state} -{' '}
                    {invoice.customer?.billingAddress?.zipCode}
                  </p>
                  <p className="text-xs text-gray-600">
                    {invoice.customer?.billingAddress?.country}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    <strong>Phone:</strong> {invoice.customer?.phone || 'N/A'}
                  </p>
                  <p className="text-xs text-gray-600">
                    <strong>Email:</strong> {invoice.customer?.email}
                  </p>
                  {invoice.customer?.gstin && (
                    <p className="text-xs font-semibold text-navy-900 mt-1 bg-amber-50 px-2 py-0.5 rounded inline-block border border-amber-200">
                      Buyer GSTIN: {invoice.customer.gstin}
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 border-b border-gray-200 pb-1.5 mb-2">
                    Shipped To
                  </h3>
                  <p className="font-bold text-navy-900 text-sm">
                    {invoice.customer?.shippingAddress?.firstName}{' '}
                    {invoice.customer?.shippingAddress?.lastName}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {invoice.customer?.shippingAddress?.street}
                    {invoice.customer?.shippingAddress?.apartment &&
                      `, ${invoice.customer?.shippingAddress?.apartment}`}
                  </p>
                  <p className="text-xs text-gray-600">
                    {invoice.customer?.shippingAddress?.city},{' '}
                    {invoice.customer?.shippingAddress?.state} -{' '}
                    {invoice.customer?.shippingAddress?.zipCode}
                  </p>
                  <p className="text-xs text-gray-600">
                    {invoice.customer?.shippingAddress?.country}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    <strong>Place of Supply:</strong> {invoice.customer?.shippingAddress?.state}
                  </p>
                  <p className="text-xs text-gray-600">
                    <strong>Tax Classification:</strong>{' '}
                    {invoice.taxType === 'INTRA_STATE'
                      ? 'Intrastate (CGST + SGST)'
                      : 'Interstate (IGST)'}
                  </p>
                </div>
              </div>

              {/* Itemized Table with HSN & GST */}
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-navy-900 text-white uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3 text-center w-10">#</th>
                      <th className="p-3">Item Description</th>
                      <th className="p-3 text-center">HSN</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Rate</th>
                      <th className="p-3 text-right">Taxable Val</th>
                      <th className="p-3 text-center">GST %</th>
                      {invoice.taxType === 'INTRA_STATE' ? (
                        <>
                          <th className="p-3 text-right">CGST</th>
                          <th className="p-3 text-right">SGST</th>
                        </>
                      ) : (
                        <th className="p-3 text-right">IGST</th>
                      )}
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {invoice.items?.map((item: any) => (
                      <tr key={item.itemNumber} className="hover:bg-gray-50/80 transition-colors">
                        <td className="p-3 text-center text-gray-400 font-mono">
                          {item.itemNumber}
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-navy-900">{item.name}</p>
                          {item.details && (
                            <p className="text-[11px] text-gray-500 mt-0.5">{item.details}</p>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono text-gray-600">{item.hsnCode}</td>
                        <td className="p-3 text-center font-semibold text-navy-900">
                          {item.quantity}
                        </td>
                        <td className="p-3 text-right text-gray-700">
                          ₹{item.unitPrice.toFixed(2)}
                        </td>
                        <td className="p-3 text-right font-medium text-navy-900">
                          ₹{item.taxableAmount.toFixed(2)}
                        </td>
                        <td className="p-3 text-center text-gray-600">{item.gstRate}%</td>
                        {invoice.taxType === 'INTRA_STATE' ? (
                          <>
                            <td className="p-3 text-right text-gray-700">
                              ₹{item.cgstAmount.toFixed(2)}
                            </td>
                            <td className="p-3 text-right text-gray-700">
                              ₹{item.sgstAmount.toFixed(2)}
                            </td>
                          </>
                        ) : (
                          <td className="p-3 text-right text-gray-700">
                            ₹{item.igstAmount.toFixed(2)}
                          </td>
                        )}
                        <td className="p-3 text-right font-bold text-navy-900">
                          ₹{item.totalAmount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Calculation Summary */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
                <div className="text-xs text-gray-500 max-w-sm space-y-2">
                  <p className="font-semibold text-navy-900 uppercase tracking-wider text-[11px]">
                    Declarations & Terms:
                  </p>
                  <p>
                    1. We declare that this invoice shows the actual price of the goods described
                    and that all particulars are true and correct.
                  </p>
                  <p>
                    2. Certified that the garments described above are custom tailored to precision
                    specifications.
                  </p>
                  <p>
                    3. Electronic invoice generated under the Central Goods and Services Tax (CGST)
                    Act, 2017.
                  </p>
                </div>

                <div className="w-full sm:w-80 bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Taxable Amount:</span>
                    <span className="font-medium font-mono text-navy-900">
                      ₹{invoice.summary?.taxableAmount?.toFixed(2)}
                    </span>
                  </div>

                  {invoice.taxType === 'INTRA_STATE' ? (
                    <>
                      <div className="flex justify-between text-gray-600">
                        <span>CGST Total:</span>
                        <span className="font-medium font-mono text-navy-900">
                          ₹{invoice.summary?.cgstAmount?.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>SGST Total:</span>
                        <span className="font-medium font-mono text-navy-900">
                          ₹{invoice.summary?.sgstAmount?.toFixed(2)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-gray-600">
                      <span>IGST Total:</span>
                      <span className="font-medium font-mono text-navy-900">
                        ₹{invoice.summary?.igstAmount?.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600 font-semibold border-t border-gray-200 pt-1.5">
                    <span>Total GST Included:</span>
                    <span className="font-mono text-navy-900">
                      ₹{invoice.summary?.totalGstAmount?.toFixed(2)}
                    </span>
                  </div>

                  {invoice.summary?.shipping > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping / Logistics:</span>
                      <span className="font-medium font-mono text-navy-900">
                        ₹{invoice.summary?.shipping?.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {invoice.summary?.discount > 0 && (
                    <div className="flex justify-between text-green-700">
                      <span>Discount Applied:</span>
                      <span className="font-medium font-mono">
                        -₹{invoice.summary?.discount?.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm font-bold text-navy-950 border-t-2 border-navy-900 pt-2">
                    <span>Grand Total:</span>
                    <span className="font-mono text-base text-accent-gold">
                      ₹{invoice.summary?.grandTotal?.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Signatory */}
              <div className="pt-6 border-t border-gray-200 flex justify-between items-end">
                <div className="text-[11px] text-gray-400">
                  <p>Computer-generated invoice. No physical signature required.</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase text-navy-900">For Stitchx Plus LLC</p>
                  <div className="h-10 flex items-center justify-end">
                    <span className="font-serif italic text-accent-gold text-lg tracking-wider">
                      Stitchx Plus
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">
                    Authorized Signatory
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
