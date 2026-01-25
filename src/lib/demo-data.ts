export const TERMSHEET_MOCK = {
    "document_type": "financial_termsheet",
    "issuer": "Barclays Bank PLC",
    "series_number": "XS296",
    "nominal_amount": {
        "currency": "USD",
        "value": 10000000
    },
    "trade_date": "2025-10-29",
    "maturity_date": "2028-10-29",
    "isin": "XS296458123",
    "coupon_rate": "5.25%",
    "payment_frequency": "Semi-Annually",
    "governing_law": "English Law",
    "confidence_score": 0.98,
    "extraction_time_ms": 450
};

export const INVOICE_MOCK = {
    "document_type": "invoice",
    "invoice_number": "INV-2025-001",
    "date": "2025-09-12",
    "vendor": {
        "name": "TechSolutions Inc.",
        "address": "456 Innovation Drive, Silicon Valley, CA 94025",
        "tax_id": "US-987654321"
    },
    "customer": {
        "name": "Airlock AI Corp",
        "address": "123 Secure Lane, New York, NY 10001"
    },
    "line_items": [
        {
            "description": "Enterprise Server Maintenance - Q3",
            "quantity": 1,
            "unit_price": 5000.00,
            "amount": 5000.00
        },
        {
            "description": "Cloud Storage Allocation (10TB)",
            "quantity": 3,
            "unit_price": 150.00,
            "amount": 450.00
        }
    ],
    "subtotal": 5450.00,
    "tax_amount": 436.00,
    "total_amount": 5886.00,
    "currency": "USD",
    "confidence_score": 0.89,
    "low_confidence_fields": [
        {
            "field": "vendor.tax_id",
            "value": "US-987654321",
            "confidence": 0.65,
            "reason": "Blurred text region"
        }
    ],
    "extraction_time_ms": 320
};

export const DEMO_SCENARIOS = [
    {
        id: 'termsheet',
        name: 'Financial Termsheet',
        filename: 'BARC2_XS296.pdf',
        type: 'PDF',
        size: '174 KB',
        mockData: TERMSHEET_MOCK
    },
    {
        id: 'invoice',
        name: 'Vendor Invoice',
        filename: 'ITC_Sample_Inv.pdf',
        type: 'PDF',
        size: '1.4 MB',
        mockData: INVOICE_MOCK
    }
];
