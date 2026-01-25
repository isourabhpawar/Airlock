import { FileText, Receipt, UserCheck, ScrollText, Building2 } from 'lucide-react';

export const DASHBOARD_STATS = [
    { label: 'Total Documents', value: '1,248', change: '+12%', trend: 'up' },
    { label: 'Hours Saved', value: '420h', change: '+8%', trend: 'up' },
    { label: 'Avg. Accuracy', value: '98.5%', change: '+1.2%', trend: 'up' },
    { label: 'Active Agents', value: '4', change: '0%', trend: 'neutral' },
];

export const WORKFLOWS = [
    {
        id: 'invoice-agent',
        name: 'Invoice Agent',
        description: 'Extracts header fields and line items from invoices in any format/language.',
        category: 'Finance',
        icon: Receipt,
        status: 'active',
        stats: { processed: 850, accuracy: 99.1 }
    },
    {
        id: 'termsheet-agent',
        name: 'Termsheet Analyzer',
        description: 'Analyzes financial termsheets to extract key dates, rates, and covenants.',
        category: 'Legal',
        icon: ScrollText,
        status: 'active',
        stats: { processed: 142, accuracy: 96.5 }
    },
    {
        id: 'kyc-agent',
        name: 'KYC Validator',
        description: 'Verifies identity documents (Passport, ID Cards) against global databases.',
        category: 'Compliance',
        icon: UserCheck,
        status: 'inactive',
        stats: { processed: 0, accuracy: 0 }
    },
    {
        id: 'contract-agent',
        name: 'Contract Reader',
        description: 'Identifies clauses, liabilities, and renewal dates from legal contracts.',
        category: 'Legal',
        icon: FileText,
        status: 'active',
        stats: { processed: 256, accuracy: 94.2 }
    },
    {
        id: 'company-agent',
        name: 'Entity Extractor',
        description: 'Extracts company information and hierarchy from unstructured reports.',
        category: 'Research',
        icon: Building2,
        status: 'active',
        stats: { processed: 56, accuracy: 92.8 }
    }
];

export const RECENT_DOCUMENTS = [
    {
        id: 'doc-001',
        name: 'BARC2_XS296.pdf',
        type: 'Termsheet',
        status: 'processed',
        date: '10 mins ago',
        confidence: 0.98,
        workflowId: 'termsheet-agent',
        summary: 'A 5-year USD 10M Note issued by Barclays Bank PLC, maturing in 2028 with a floating coupon linked to SOFR.'
    },
    {
        id: 'doc-002',
        name: 'ITC_Sample_Inv.pdf',
        type: 'Invoice',
        status: 'review_required',
        date: '2 hours ago',
        confidence: 0.75,
        workflowId: 'invoice-agent',
        summary: 'Vendor Invoice #INV-2024-001 from TechCorp Solutions for IT Services, totaling $12,500. Due on Feb 28, 2024. Tax ID extraction confidence low.'
    },
    {
        id: 'doc-003',
        name: 'MSA_Acme_Corp_2024.pdf',
        type: 'Contract',
        status: 'processed',
        date: '1 day ago',
        confidence: 0.95,
        workflowId: 'contract-agent',
        summary: 'Master Services Agreement with Acme Corp. 3-year term. Auto-renewal clause active. Liability capped at $1M.'
    },
    {
        id: 'doc-004',
        name: 'Passport_JohnDoe.jpg',
        type: 'ID Document',
        status: 'processed',
        date: '1 day ago',
        confidence: 0.99,
        workflowId: 'kyc-agent',
        summary: 'US Passport for John Doe. Expires 2030. Matches global watchlist cache (Clean).'
    },
    {
        id: 'doc-005',
        name: 'Q3_Financial_Review.pdf',
        type: 'Report',
        status: 'error',
        date: '2 days ago',
        confidence: 0.0,
        workflowId: 'company-agent',
        summary: 'Failed to process: File format corrupted or password protected.'
    }
];

export const INTEGRATIONS = [
    {
        id: 'zapier',
        name: 'Zapier',
        description: 'Connect Airlock AI to 5,000+ apps. Automate your post-processing workflows.',
        category: 'Automation',
        status: 'connected',
        icon: ' zapier.svg ' // Placeholder, using text in UI
    },
    {
        id: 'gdrive',
        name: 'Google Drive',
        description: 'Automatically import new files from specific folders and save extracted JSON.',
        category: 'Storage',
        status: 'connected',
        icon: ' drive.svg '
    },
    {
        id: 'dropbox',
        name: 'Dropbox',
        description: 'Sync processed documents and structured data directly to your Dropbox.',
        category: 'Storage',
        status: 'available',
        icon: ' dropbox.svg '
    },
    {
        id: 'quickbooks',
        name: 'QuickBooks Online',
        description: 'Push extracted invoice data directly into your accounting ledger as Bills.',
        category: 'Accounting',
        status: 'available',
        icon: ' qbo.svg '
    },
    {
        id: 'salesforce',
        name: 'Salesforce',
        description: 'Create records or update opportunities based on extracted contract data.',
        category: 'CRM',
        status: 'available',
        icon: ' sfdc.svg '
    },
    {
        id: 'slack',
        name: 'Slack',
        description: 'Get real-time notifications for low-confidence documents or processing errors.',
        category: 'Communication',
        status: 'available',
        icon: ' slack.svg '
    }
];
