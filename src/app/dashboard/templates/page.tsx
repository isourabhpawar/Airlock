'use client';

import { FileText, Receipt, CreditCard, Plane, FileCheck, Truck, Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const TEMPLATES = [
  { id: 'invoice', name: 'Invoice', icon: Receipt, category: 'Finance', description: 'Extracts total, date, vendor, tax, and line items.' },
  { id: 'po', name: 'Purchase Order', icon: FileCheck, category: 'Finance', description: 'Extracts PO number, vendor, items, and shipping address.' },
  { id: 'receipt', name: 'Receipt', icon: FileText, category: 'Expenses', description: 'Process expense receipts for travel and procurement.' },
  { id: 'id_card', name: 'Identity Card', icon: CreditCard, category: 'KYC', description: 'Extracts name, DOB, ID number from Passports/IDs.' },
  { id: 'bol', name: 'Bill of Lading', icon: Truck, category: 'Logistics', description: 'Extracts shipper, consignee, and cargo details.' },
  { id: 'boarding', name: 'Boarding Pass', icon: Plane, category: 'Travel', description: 'Extracts passenger name, flight number, and seat.' },
];

export default function TemplatesPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
         <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Template Library</h1>
            <p className="text-muted-foreground">Jumpstart your automation with pre-trained models.</p>
         </div>
         <Button variant="primary" glow>
            <Plus className="h-4 w-4 mr-2" />
            Create Custom Model
         </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
         {TEMPLATES.map((template) => (
            <div key={template.id} className="group p-6 rounded-2xl bg-card-bg border border-card-border hover:border-emerald-500/20 transition-all">
               <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-background border border-card-border group-hover:border-emerald-500/20 transition-colors">
                     <template.icon className="h-6 w-6 text-emerald-500" />
                  </div>
                  <span className="px-2 py-1 rounded-md bg-muted text-xs text-muted-foreground font-medium">
                     {template.category}
                  </span>
               </div>
               
               <h3 className="text-lg font-bold text-foreground mb-2">{template.name}</h3>
               <p className="text-sm text-muted-foreground mb-6 min-h-[40px]">
                  {template.description}
               </p>

               <Button variant="outline" className="w-full justify-between group/btn">
                  Use Template
                  <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all text-emerald-500" />
               </Button>
            </div>
         ))}
      </div>
    </div>
  );
}
