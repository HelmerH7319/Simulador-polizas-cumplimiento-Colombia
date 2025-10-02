import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import type { ContractInfo, Coverage, QuoteResult } from './types';
import { INITIAL_COVERAGES, BASE_RATE, EXPEDITION_FEE, IVA_RATE, SMMLV_VALUE, SERIEDAD_OFERTA_RATE } from './constants';

import ContractInfoForm from './components/ContractInfoForm';
import CoverageSelection from './components/CoverageSelection';
import QuoteResults from './components/QuoteResults';
import AdditionalAnalysis from './components/AdditionalAnalysis';
import Header from './components/Header';
import PrintableQuote from './components/PrintableQuote';

// TypeScript declarations for window-injected libraries
declare global {
    interface Window {
        jspdf: any;
        html2canvas: any;
    }
}

const parseInsuredValue = (input: string): number => {
    if (!input) return 0;
    const cleanedInput = input.toLowerCase().trim();
    if (cleanedInput.includes('smmlv')) {
        const numericPart = parseFloat(cleanedInput.replace(/smmlv/g, '').trim());
        return isNaN(numericPart) ? 0 : numericPart * SMMLV_VALUE;
    }
    const numericValue = parseFloat(cleanedInput.replace(/[^0-9.]/g, ''));
    return isNaN(numericValue) ? 0 : numericValue;
};


const App: React.FC = () => {
    const [contractInfo, setContractInfo] = useState<ContractInfo>({
        parties: '',
        object: '',
        value: 0,
        duration: 0,
        startDate: '',
        clauses: '',
    });

    const [coverages, setCoverages] = useState<Coverage[]>(INITIAL_COVERAGES);
    const [quoteResult, setQuoteResult] = useState<QuoteResult>({
        subtotal: 0,
        expeditionFee: 0,
        iva: 0,
        total: 0,
    });
    
    const [showResults, setShowResults] = useState(false);
    const [validationMessage, setValidationMessage] = useState<string>('');

    const calculateQuote = useCallback(() => {
        const updatedCoverages = coverages.map(coverage => {
            if (coverage.selected) {
                let insuredValue = 0;
                if (coverage.calculationMode === 'manual') {
                    insuredValue = parseInsuredValue(coverage.insuredValueInput);
                } else { // 'percentage'
                    insuredValue = contractInfo.value * (coverage.percentage / 100);
                }

                const rate = coverage.id === 'seriedad_oferta' ? SERIEDAD_OFERTA_RATE : BASE_RATE;
                const annualPremium = insuredValue * rate;
                
                let premium;
                if (coverage.id === 'seriedad_oferta') {
                    // This coverage is not prorated; it's a flat rate for the term.
                    premium = annualPremium;
                } else {
                    const dailyPremium = annualPremium / 365;
                    premium = dailyPremium * coverage.validityDays;
                }

                return { ...coverage, premium, insuredValue };
            }
            return { ...coverage, premium: 0, insuredValue: 0 };
        });

        const subtotal = updatedCoverages.reduce((acc, curr) => acc + curr.premium, 0);
        
        if (subtotal > 0) {
            const totalBeforeIVA = subtotal + EXPEDITION_FEE;
            const iva = totalBeforeIVA * IVA_RATE;
            const total = totalBeforeIVA + iva;

            setQuoteResult({
                subtotal,
                expeditionFee: EXPEDITION_FEE,
                iva,
                total,
            });
            setShowResults(true);
            setValidationMessage('');
        } else {
             setQuoteResult({ subtotal: 0, expeditionFee: 0, iva: 0, total: 0 });
             setShowResults(false);
             const anyCoverageSelected = coverages.some(c => c.selected);
             if (anyCoverageSelected) {
                setValidationMessage('Por favor, ingrese un valor asegurado válido o un valor de contrato para calcular la prima.');
             } else {
                setValidationMessage('Por favor, seleccione al menos una garantía para poder cotizar.');
             }
        }

        setCoverages(updatedCoverages);
    }, [contractInfo.value, coverages]);
    
    const handleGeneratePdf = async () => {
        // This function waits for the external PDF libraries to load, preventing a race condition.
        const waitForLibraries = (): Promise<void> => {
            return new Promise((resolve, reject) => {
                const timeout = 7000; // Wait up to 7 seconds
                const interval = 200; // Check every 200ms
                let elapsedTime = 0;

                const intervalId = setInterval(() => {
                    if (window.jspdf && window.jspdf.jsPDF && window.html2canvas) {
                        clearInterval(intervalId);
                        resolve();
                    } else {
                        elapsedTime += interval;
                        if (elapsedTime >= timeout) {
                            clearInterval(intervalId);
                            reject(new Error("PDF generation libraries failed to load in time."));
                        }
                    }
                }, interval);
            });
        };

        try {
            await waitForLibraries();
        } catch (error) {
            console.error("PDF generation libraries not loaded or initialized correctly.", error);
            alert("No se pudieron cargar las librerías para generar el PDF. Por favor, refresque la página e inténtelo de nuevo.");
            return;
        }

        const { jsPDF } = window.jspdf;
        const html2canvas = window.html2canvas;

        const printContainer = document.createElement('div');
        printContainer.style.position = 'absolute';
        printContainer.style.left = '-9999px';
        printContainer.style.width = '210mm'; // A4 width
        printContainer.style.background = 'white';
        document.body.appendChild(printContainer);

        const root = ReactDOM.createRoot(printContainer);

        try {
            root.render(
                <PrintableQuote
                    contractInfo={contractInfo}
                    coverages={coverages.filter(c => c.selected)}
                    quote={quoteResult}
                />
            );
            
            await new Promise(resolve => setTimeout(resolve, 500));

            const canvas = await html2canvas(printContainer, { scale: 3 });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            pdf.save(`Cotizacion-Poliza-${new Date().toISOString().split('T')[0]}.pdf`);
        } catch(e) {
            console.error("Error during PDF generation process:", e);
            alert("Ocurrió un error inesperado al crear el archivo PDF.");
        } finally {
             // Ensure the temporary container is always removed from the DOM
            root.unmount();
            document.body.removeChild(printContainer);
        }
    };

    // FIX: `depsString` was defined inside the useEffect, causing a scope error for the dependency array.
    // It is now defined before the hook so it can be correctly referenced in the dependency array.
    const depsString = coverages.map(c => `${c.selected}|${c.calculationMode}|${c.percentage}|${c.insuredValueInput}|${c.validityDays}`).join(',');
    
    useEffect(() => {
        calculateQuote();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [contractInfo.value, depsString]);


    const handleCoverageChange = (id: string, field: keyof Coverage, value: string | number | boolean) => {
        setCoverages(prevCoverages =>
            prevCoverages.map(coverage =>
                coverage.id === id ? { ...coverage, [field]: value } : coverage
            )
        );
    };

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800">
            <Header />
            <main className="container mx-auto p-4 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="flex flex-col gap-8">
                       <ContractInfoForm contractInfo={contractInfo} setContractInfo={setContractInfo} />
                       <CoverageSelection coverages={coverages} onCoverageChange={handleCoverageChange} />
                    </div>
                    <div className="flex flex-col gap-8">
                        {showResults && <QuoteResults quote={quoteResult} coverages={coverages.filter(c => c.selected)} onGeneratePdf={handleGeneratePdf} />}
                        {validationMessage && !showResults && (
                            <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-800 p-4 rounded-lg shadow-lg" role="alert">
                                <div className="flex">
                                    <div className="py-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="font-bold">Acción Requerida</p>
                                        <p>{validationMessage}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                        <AdditionalAnalysis />
                    </div>
                </div>
            </main>
             <footer className="text-center p-4 mt-8 text-sm text-slate-500">
                <p>&copy; {new Date().getFullYear()} Simulador de Pólizas. Herramienta de análisis para contratistas.</p>
            </footer>
        </div>
    );
};

export default App;