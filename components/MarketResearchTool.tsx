import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { MarketQuote } from '../types';
import { MagnifyingGlassIcon, ArrowPathIcon, DocumentPlusIcon, EyeIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import MarketQuoteDetailModal from './MarketQuoteDetailModal'; 

interface MarketResearchToolProps {
  onInitiateImport: (quote: MarketQuote) => void;
}

const MarketResearchTool: React.FC<MarketResearchToolProps> = ({ onInitiateImport }) => {
  const [query, setQuery] = useState('Seguro de automóvel para um Toyota Corolla 2023 em São Paulo, SP para um homem de 35 anos.');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<MarketQuote[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [quoteToView, setQuoteToView] = useState<MarketQuote | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullQuery = `${query} ${details}`.trim();
    if (!fullQuery) {
        setError("Por favor, insira uma consulta de pesquisa.");
        return;
    };
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            insurerName: { type: Type.STRING, description: "Nome da companhia de seguros." },
            productName: { type: Type.STRING, description: "Nome do produto de seguro." },
            productType: { type: Type.STRING, enum: ['Automóvel', 'Residencial', 'Vida', 'Empresarial'], description: "Tipo de seguro." },
            coverage: { type: Type.NUMBER, description: "Valor da cobertura em BRL." },
            price: { type: Type.NUMBER, description: "Preço anual (prêmio) em BRL." },
            features: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de principais características ou benefícios." },
          },
          required: ['insurerName', 'productName', 'productType', 'coverage', 'price', 'features'],
        },
      };

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Realize uma pesquisa de mercado simulada para cotações de seguro com base na seguinte consulta: "${fullQuery}". Retorne uma lista de pelo menos 3 cotações de diferentes seguradoras fictícias.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
      });

      const jsonString = response.text.trim();
      const parsedResults = JSON.parse(jsonString);

      const resultsWithId = parsedResults.map((r: Omit<MarketQuote, 'id'>, index: number) => ({
        ...r,
        id: `mq-${Date.now()}-${index}`,
      }));
      
      setResults(resultsWithId);
    } catch (e) {
      console.error("Gemini API error:", e);
      setError("Falha ao buscar dados da IA. Verifique sua consulta e a chave de API, e tente novamente.");
    } finally {
      setLoading(false);
    }
  };
  
  const handleOpenInsurer = (quote: MarketQuote) => {
    const searchQuery = encodeURIComponent(`${quote.insurerName} ${quote.productName}`);
    window.open(`https://www.google.com/search?q=${searchQuery}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div>
        <h4 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Ferramenta de Pesquisa de Mercado com IA</h4>
        <form onSubmit={handleSearch} className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg space-y-4">
            <div>
              <label htmlFor="search-query" className="block text-sm font-medium text-gray-800 dark:text-gray-200 mb-2">
                  Descreva o seguro que você deseja pesquisar
              </label>
              <textarea
                  id="search-query"
                  rows={2}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                  placeholder="Ex: Seguro residencial para um apartamento de 100m² em Curitiba, PR com cobertura contra incêndio e roubo."
              />
            </div>
             <div>
                <label htmlFor="search-details" className="block text-sm font-medium text-gray-800 dark:text-gray-200 mb-2">
                    Refinar pesquisa (opcional)
                </label>
                <textarea
                    id="search-details"
                    rows={2}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    placeholder="Ex: Incluir cobertura para danos elétricos, franquia máxima de R$1000, e assistência 24h."
                />
            </div>
            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                    {loading ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : <MagnifyingGlassIcon className="h-5 w-5" />}
                    <span className="ml-2">{loading ? 'Pesquisando...' : 'Pesquisar'}</span>
                </button>
            </div>
        </form>

        <div className="mt-6">
            {error && <div className="text-center p-4 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg">{error}</div>}
            
            {results.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.map(quote => (
                        <div key={quote.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-5 flex flex-col justify-between transition-shadow hover:shadow-lg">
                            <div>
                                <h5 className="font-bold text-lg text-gray-800 dark:text-gray-100">{quote.insurerName}</h5>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{quote.productName}</p>
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">{quote.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}<span className="text-sm font-normal text-gray-500 dark:text-gray-400">/ano</span></p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Cobertura: {quote.coverage.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-2">
                                <button onClick={() => setQuoteToView(quote)} className="flex items-center justify-center px-3 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600">
                                    <EyeIcon className="h-4 w-4 mr-1"/> Detalhes
                                </button>
                                <button onClick={() => onInitiateImport(quote)} className="col-span-2 flex items-center justify-center px-3 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                                    <DocumentPlusIcon className="h-4 w-4 mr-1"/> Importar
                                </button>
                                 <button onClick={() => handleOpenInsurer(quote)} className="col-span-3 flex items-center justify-center px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600/50 border dark:border-gray-600">
                                    <ArrowTopRightOnSquareIcon className="h-4 w-4 mr-1"/> Pesquisar Seguradora
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && results.length === 0 && !error && (
                <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                    <p>Os resultados da pesquisa aparecerão aqui.</p>
                </div>
            )}
        </div>
        
        {quoteToView && <MarketQuoteDetailModal quote={quoteToView} onClose={() => setQuoteToView(null)} />}

    </div>
  );
};

export default MarketResearchTool;