'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Copy, Check, Code2, Layers, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const CODE_EXAMPLES = {
    curl: `curl -X POST https://api.airlock.ai/v1/parse \\
  -H "Authorization: Bearer sk_live_..." \\
  -F "file=@invoice.pdf" \\
  -F "schema_id=sch_12345"`,

    python: `import airlock

client = airlock.Client('sk_live_...')

document = client.documents.create(
    file=open('invoice.pdf', 'rb'),
    schema_id='sch_12345'
)

print(document.extracted_data)`,

    node: `import { Airlock } from 'airlock-node';

const client = new Airlock('sk_live_...');

const { data } = await client.documents.create({
  file: fs.createReadStream('invoice.pdf'),
  schemaId: 'sch_12345'
});

console.log(data);`
};

export function ApiIntegration() {
    const [activeLang, setActiveLang] = useState<'curl' | 'python' | 'node'>('curl');
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(CODE_EXAMPLES[activeLang]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="py-24 bg-background relative border-t border-card-border">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <div className="inline-flex items-center justify-center p-3 rounded-full bg-muted mb-6 ring-1 ring-card-border">
                        <Terminal className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-4">
                        Built for Developers. <br />
                        <span className="text-emerald-500">Ready for Enterprise.</span>
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Integrate intelligent document processing into your app in minutes. Webhooks, detailed logs, and a schema builder that just works.
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12">
                    {/* Left: Features */}
                    <div className="space-y-8">
                        <div className="flex gap-4">
                            <div className="flex-none">
                                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <Layers className="h-5 w-5 text-emerald-500" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-foreground mb-2">Visual Schema Builder</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Define your data structure visually. We handle the prompt engineering and LLM fine-tuning to match your schema perfectly.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-none">
                                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Code2 className="h-5 w-5 text-blue-500" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-foreground mb-2">Type-Safe SDKs</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    First-class support for Python, Node.js, and Go. Fully typed responses so you never have to guess the shape of your data.
                                </p>
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button variant="outline" className="gap-2">
                                View Documentation <ArrowRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Right: Code Block */}
                    <div className="rounded-xl overflow-hidden bg-[#0d1117] ring-1 ring-card-border shadow-2xl">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-card-border bg-muted/50">
                            <div className="flex gap-2">
                                {(['curl', 'python', 'node'] as const).map((lang) => (
                                    <button
                                        key={lang}
                                        onClick={() => setActiveLang(lang)}
                                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${activeLang === lang
                                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                            : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                    >
                                        {lang.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={handleCopy}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                            </button>
                        </div>

                        <div className="p-6 overflow-x-auto">
                            <pre className="font-mono text-sm leading-relaxed text-slate-300 dark:text-slate-300">
                                <code>{CODE_EXAMPLES[activeLang]}</code>
                            </pre>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
