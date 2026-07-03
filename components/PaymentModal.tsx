import React, { useState, useEffect } from 'react';
import { Invoice, CompanySettings } from '../types';
import { XMarkIcon, CreditCardIcon, QrCodeIcon, DocumentTextIcon, CheckCircleIcon, ArrowPathIcon, LockClosedIcon, ArrowDownTrayIcon, BeakerIcon } from '@heroicons/react/24/outline';

interface PaymentModalProps {
  invoice: Invoice;
  companySettings?: CompanySettings;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

type PaymentMethod = 'pix' | 'boleto' | 'card';

const PaymentModal: React.FC<PaymentModalProps> = ({ invoice, companySettings, onClose, onPaymentSuccess }) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('pix');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  
  // Credit Card State
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Mock Pix Data
  const pixKey = companySettings?.paymentSettings?.bankAccount?.pixKey || 'chave-aleatoria-pix-12345';
  const pixPayload = `00020126360014BR.GOV.BCB.PIX0114${pixKey}520400005303986540${invoice.amount.toFixed(2).replace('.','')}5802BR5913WebcelSeguros Ltda6008Sao Paulo62070503***6304EA3F`;

  // Mock Boleto Data
  const boletoBarcode = `34191.79001 01043.510047 91020.150008 1 ${Math.floor(Math.random() * 8999 + 1000)}00000${(invoice.amount * 100).toString().padStart(10, '0')}`;

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate network request to gateway
    setTimeout(() => {
        setIsProcessing(false);
        setPaymentComplete(true);
        setTimeout(() => {
            onPaymentSuccess();
        }, 2000);
    }, 3000);
  };

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      alert("Copiado para a área de transferência!");
  }

  if (paymentComplete) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
             <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 flex flex-col items-center animate-fade-in-up max-w-sm w-full">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
                    <CheckCircleIcon className="h-10 w-10 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Pagamento Aprovado!</h3>
                <p className="text-gray-600 dark:text-gray-300 text-center">Sua fatura foi paga com sucesso. Você será redirecionado em instantes.</p>
                <p className="text-xs text-gray-400 mt-4 uppercase tracking-widest">(Simulação)</p>
             </div>
        </div>
      )
  }

  const methods = companySettings?.paymentSettings?.enabledMethods || { pix: true, boleto: true, creditCard: true, debitCard: true };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col md:flex-row overflow-hidden" onClick={e => e.stopPropagation()}>
        
        {/* Simulation Banner */}
        <div className="absolute top-0 left-0 w-full bg-orange-600 text-white text-xs font-bold text-center py-1.5 z-10 shadow-sm">
            Ambiente de Teste - Simulação
        </div>

        {/* Left Side: Summary */}
        <div className="w-full md:w-1/3 bg-gray-50 dark:bg-gray-900 p-6 flex flex-col border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 pt-10">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-6 flex items-center">
                <LockClosedIcon className="h-5 w-5 mr-2 text-green-500"/> Checkout Seguro
            </h3>
            <div className="mb-6">
                <p className="text-sm text-gray-500 dark:text-gray-400">Valor a Pagar</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{invoice.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            </div>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300 mb-auto">
                <div className="flex justify-between"><span>Fatura:</span> <span className="font-medium">#{invoice.id}</span></div>
                <div className="flex justify-between"><span>Vencimento:</span> <span className="font-medium">{new Date(invoice.dueDate).toLocaleDateString('pt-BR')}</span></div>
                <div className="flex justify-between"><span>Apólice:</span> <span className="font-medium">{invoice.policyNumber}</span></div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                 <div className="flex items-center justify-center text-orange-600 dark:text-orange-400 text-xs bg-orange-100 dark:bg-orange-900/30 p-2 rounded">
                    <BeakerIcon className="h-4 w-4 mr-1"/>
                    Gateway Simulado
                 </div>
            </div>
        </div>

        {/* Right Side: Methods */}
        <div className="w-full md:w-2/3 p-6 pt-10">
            <div className="flex justify-between items-center mb-6">
                <h4 className="text-lg font-medium text-gray-800 dark:text-white">Escolha a forma de pagamento</h4>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><XMarkIcon className="h-6 w-6"/></button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
                {methods.pix && (
                    <button 
                        onClick={() => setSelectedMethod('pix')}
                        className={`flex-1 min-w-[80px] py-2 px-3 rounded-lg border text-sm font-medium flex flex-col items-center justify-center transition-all ${selectedMethod === 'pix' ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                    >
                        <QrCodeIcon className="h-6 w-6 mb-1"/> Pix
                    </button>
                )}
                {methods.boleto && (
                    <button 
                        onClick={() => setSelectedMethod('boleto')}
                        className={`flex-1 min-w-[80px] py-2 px-3 rounded-lg border text-sm font-medium flex flex-col items-center justify-center transition-all ${selectedMethod === 'boleto' ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                    >
                        <DocumentTextIcon className="h-6 w-6 mb-1"/> Boleto
                    </button>
                )}
                {(methods.creditCard || methods.debitCard) && (
                    <button 
                        onClick={() => setSelectedMethod('card')}
                        className={`flex-1 min-w-[80px] py-2 px-3 rounded-lg border text-sm font-medium flex flex-col items-center justify-center transition-all ${selectedMethod === 'card' ? 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                    >
                        <CreditCardIcon className="h-6 w-6 mb-1"/> Cartão
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="min-h-[250px]">
                {selectedMethod === 'pix' && (
                    <div className="text-center space-y-4 animate-fade-in-up">
                        <div className="bg-white p-4 inline-block rounded-lg border border-gray-200 shadow-sm">
                             {/* Fake QR Code */}
                             <div className="w-48 h-48 bg-gray-800 flex items-center justify-center text-white text-xs flex-col">
                                <QrCodeIcon className="h-16 w-16 mb-2 opacity-50"/>
                                QR Code de Teste
                             </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Escaneie o QR Code acima ou copie o código abaixo:</p>
                        <div className="flex items-center space-x-2">
                            <input type="text" value={pixPayload} readOnly className="w-full p-2 text-xs bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-600 dark:text-gray-300 truncate" />
                            <button onClick={() => copyToClipboard(pixPayload)} className="p-2 text-green-600 hover:bg-green-50 rounded font-medium text-sm border border-green-200">Copiar</button>
                        </div>
                        <button onClick={handlePayment} className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 flex justify-center items-center transition-colors">
                            {isProcessing ? <ArrowPathIcon className="h-5 w-5 animate-spin mr-2"/> : null}
                            {isProcessing ? 'Processando...' : 'Pagar com Pix (Simulação)'}
                        </button>
                    </div>
                )}

                {selectedMethod === 'boleto' && (
                    <div className="space-y-6 animate-fade-in-up">
                        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700">
                            <p className="text-sm text-yellow-800 dark:text-yellow-200">Modo de Teste: O pagamento será confirmado automaticamente após clicar no botão abaixo.</p>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Linha Digitável (Fictícia)</label>
                             <div className="flex items-center space-x-2">
                                <input type="text" value={boletoBarcode} readOnly className="w-full p-3 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-800 dark:text-gray-200 font-mono text-sm" />
                                <button onClick={() => copyToClipboard(boletoBarcode)} className="p-3 text-blue-600 hover:bg-blue-50 rounded font-medium text-sm border border-blue-200">Copiar</button>
                            </div>
                        </div>
                        <button onClick={handlePayment} className="w-full py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 flex justify-center items-center transition-colors">
                             {isProcessing ? <ArrowPathIcon className="h-5 w-5 animate-spin mr-2"/> : <ArrowDownTrayIcon className="h-5 w-5 mr-2"/>}
                             {isProcessing ? 'Processando...' : 'Pagar com Boleto (Simulação)'}
                        </button>
                    </div>
                )}

                {selectedMethod === 'card' && (
                    <div className="space-y-4 animate-fade-in-up">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Número do Cartão (Qualquer número)</label>
                            <input 
                                type="text" 
                                placeholder="0000 0000 0000 0000" 
                                value={cardNumber}
                                onChange={e => setCardNumber(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome no Cartão</label>
                            <input 
                                type="text" 
                                placeholder="Como impresso no cartão" 
                                value={cardName}
                                onChange={e => setCardName(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                            />
                        </div>
                        <div className="flex space-x-4">
                             <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Validade</label>
                                <input 
                                    type="text" 
                                    placeholder="MM/AA" 
                                    value={cardExpiry}
                                    onChange={e => setCardExpiry(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                                />
                            </div>
                            <div className="w-1/3">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CVV</label>
                                <input 
                                    type="text" 
                                    placeholder="123" 
                                    value={cardCvv}
                                    onChange={e => setCardCvv(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                                />
                            </div>
                        </div>
                        <button 
                            onClick={handlePayment} 
                            disabled={isProcessing || !cardNumber || !cardName || !cardExpiry || !cardCvv}
                            className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 flex justify-center items-center disabled:bg-purple-400 disabled:cursor-not-allowed mt-4 transition-colors"
                        >
                            {isProcessing ? <ArrowPathIcon className="h-5 w-5 animate-spin mr-2"/> : <LockClosedIcon className="h-5 w-5 mr-2" />}
                            {isProcessing ? 'Processando...' : 'Pagar com Cartão (Simulação)'}
                        </button>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;