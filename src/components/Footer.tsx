import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
    return (
        <footer className="bg-background border-t border-card-border pt-16 pb-8">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <ShieldCheck className="h-6 w-6 text-emerald-500" />
                            <span className="text-lg font-bold text-foreground">Airlock AI</span>
                        </Link>
                        <p className="text-sm text-muted-foreground mb-4">
                            Your inbox already knows where your money went. FinSight shows you.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-4">Products</h3>
                        <ul className="space-y-3">
                            {['FinSight Dashboard', 'Gmail Sync', 'Spending Analytics'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-sm text-muted-foreground hover:text-emerald-500 transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-4">Company</h3>
                        <ul className="space-y-3">
                            {['About Us', 'Careers', 'Blog', 'Contact'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-sm text-muted-foreground hover:text-emerald-500 transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-4">Legal</h3>
                        <ul className="space-y-3">
                            {['Privacy Policy', 'Terms of Service', 'Security', 'GDPR'].map((item) => (
                                <li key={item}>
                                    <Link href="#" className="text-sm text-muted-foreground hover:text-emerald-500 transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="border-t border-card-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                        © 2025 Airlock AI Inc. All rights reserved.
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                        Made with strict privacy in <span role="img" aria-label="India">🇮🇳</span> India
                    </p>
                </div>
            </div>
        </footer>
    );
}
