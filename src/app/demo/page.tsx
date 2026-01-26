'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { DEMO_SCENARIOS } from '@/lib/demo-data';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, CheckCircle2, AlertTriangle, Loader2, ArrowRight, RefreshCw } from 'lucide-react';

export default function DemoPage() {
    const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [showReview, setShowReview] = useState(false);

    const handleScenarioSelect = (id: string) => {
        setSelectedScenario(id);
        setResult(null);
        setShowReview(false);
    };

    const handleProcess = () => {
        if (!selectedScenario) return;
        setIsProcessing(true);

        // Simulate processing delay
        setTimeout(() => {
            const scenario = DEMO_SCENARIOS.find(s => s.id === selectedScenario);
            setResult(scenario?.mockData);
            setIsProcessing(false);

            // Auto-show review for invoice scenario as it has low confidence fields
            if (selectedScenario === 'invoice') {
                setTimeout(() => setShowReview(true), 500);
            }
        }, 2000);
    };

    const handleReset = () => {
        setSelectedScenario(null);
        setResult(null);
        setShowReview(false);
    };

    return (
        <main className="min-h-screen bg-background selection:bg-emerald-500/30 pt-20">
            <Navbar />

            <div className="mx-auto max-w-7xl px-6 lg:px-8 py-12">
                <div className="mb-12 text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl mb-4">
                        Experience <span className="text-emerald-500">Intelligent Parsing</span> Live
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Select a document type below to see how Airlock AI extracts structured data from complex unstructured files in real-time.
                    </p>
                </div>

                {/* Scenario Selection */}
                {!result && !isProcessing && (
                    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
                        {DEMO_SCENARIOS.map((scenario) => (
                            <motion.div
                                key={scenario.id}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleScenarioSelect(scenario.id)}
                                className={`cursor-pointer p-8 rounded-2xl border transition-all duration-200 ${selectedScenario === scenario.id
                                        ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500/50'
                                        : 'bg-card-bg border-card-border hover:border-foreground/20'
                                    }`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-3 rounded-lg bg-background border border-card-border">
                                        <FileText className="h-8 w-8 text-emerald-500" />
                                    </div>
                                    {selectedScenario === scenario.id && (
                                        <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                                    )}
                                </div>
                                <h3 className="text-xl font-semibold text-foreground mb-2">{scenario.name}</h3>
                                <p className="text-muted-foreground text-sm mb-4">
                                    Example file: <span className="font-mono text-muted-foreground/80">{scenario.filename}</span>
                                </p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
                                    <span className="px-2 py-1 rounded bg-muted">{scenario.type}</span>
                                    <span className="px-2 py-1 rounded bg-muted">{scenario.size}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Action Area */}
                <div className="flex justify-center mb-12">
                    {!result && !isProcessing && (
                        <Button
                            size="lg"
                            glow
                            disabled={!selectedScenario}
                            onClick={handleProcess}
                            className="w-full md:w-auto min-w-[200px]"
                        >
                            Start Processing
                        </Button>
                    )}

                    {isProcessing && (
                        <div className="flex flex-col items-center gap-4">
                            <Loader2 className="h-12 w-12 text-emerald-500 animate-spin" />
                            <p className="text-emerald-400 font-medium animate-pulse">AI is analyzing document structure...</p>
                        </div>
                    )}
                </div>

                {/* Results View */}
                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid lg:grid-cols-2 gap-8 h-[600px]"
                        >
                            {/* Left: Document Preview (Mock) */}
                            <div className="rounded-xl border border-card-border bg-card-bg/50 overflow-hidden flex flex-col">
                                <div className="p-4 border-b border-card-border bg-background flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">Document Preview</span>
                                    <span className="text-xs text-muted-foreground/60 font-mono">
                                        {DEMO_SCENARIOS.find(s => s.id === selectedScenario)?.filename}
                                    </span>
                                </div>
                                <div className="flex-1 flex items-center justify-center p-8 bg-background relative">
                                    <FileText className="h-32 w-32 text-muted-foreground/20" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <p className="text-muted-foreground/50 text-sm">Preview not available in demo mode</p>
                                    </div>

                                    {/* Overlay for "Scanning" effect */}
                                    <motion.div
                                        initial={{ top: 0 }}
                                        animate={{ top: "100%" }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                        className="absolute left-0 right-0 h-1 bg-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                                    />
                                </div>
                            </div>

                            {/* Right: JSON Output */}
                            <div className="rounded-xl border border-card-border bg-zinc-950 dark:bg-[#0d1117] overflow-hidden flex flex-col relative">
                                <div className="p-4 border-b border-white/10 bg-white/5 dark:bg-slate-900 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-emerald-400">JSON Output</span>
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-[10px] font-bold text-emerald-500 border border-emerald-500/20">
                                            {(result.confidence_score * 100).toFixed(0)}% CONFIDENCE
                                        </span>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={handleReset} className="h-8 text-xs">
                                        <RefreshCw className="h-3 w-3 mr-2" />
                                        Reset
                                    </Button>
                                </div>

                                <div className="flex-1 overflow-auto p-6 font-mono text-sm">
                                    <pre className="text-zinc-300 dark:text-slate-300">
                                        {JSON.stringify(result, null, 2)}
                                    </pre>
                                </div>

                                {/* Review Station Overlay */}
                                <AnimatePresence>
                                    {showReview && result.low_confidence_fields && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 100 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 100 }}
                                            className="absolute bottom-0 left-0 right-0 bg-card-bg border-t border-yellow-500/30 p-6 shadow-2xl"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="p-2 rounded-lg bg-yellow-500/10">
                                                    <AlertTriangle className="h-6 w-6 text-yellow-500" />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="text-sm font-bold text-foreground mb-1">Review Required</h4>
                                                    <p className="text-xs text-muted-foreground mb-4">
                                                        The field <span className="text-yellow-500 font-mono">{result.low_confidence_fields[0].field}</span> has low confidence ({result.low_confidence_fields[0].confidence * 100}%). Please verify.
                                                    </p>

                                                    <div className="flex items-center gap-4">
                                                        <div className="flex-1">
                                                            <label className="block text-xs text-muted-foreground mb-1">Extracted Value</label>
                                                            <input
                                                                type="text"
                                                                defaultValue={result.low_confidence_fields[0].value}
                                                                className="w-full bg-background border border-card-border rounded px-3 py-2 text-sm text-foreground focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                                                            />
                                                        </div>
                                                        <div className="pt-5">
                                                            <Button size="sm" variant="primary" onClick={() => setShowReview(false)}>
                                                                Confirm & Save
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <Footer />
        </main>
    );
}
