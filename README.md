# Airlock AI - Intelligent Data Processing Platform

A modern, full-stack **Next.js 14** application for automated document processing and expense tracking. Built with a premium dark-themed UI, Google OAuth authentication, and MongoDB persistence.

![Airlock AI](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green)

---

## 🚀 Features

### Landing Page

- **Hero Section**: Animated headline with gradient effects
- **Product Trio**: Showcases GO!, PRO, and AGENTS.LAB tiers
- **Stats Section**: Real-time metrics display
- **Architecture Diagram**: Visual representation of the platform
- **Security Section**: Data sovereignty messaging

### Dashboard

- **Overview**: Stats cards, activity feed, quick actions
- **Agents Lab**: Toggle AI agents (Invoice, Termsheet, ID verification)
- **Documents**: Upload, process, and view extracted data
- **Templates**: Pre-trained model gallery
- **Training**: Annotation workbench for custom models
- **Integrations**: Connect Zapier, Quickbooks, Salesforce
- **Team**: User & role management
- **Settings**: API keys, preferences

### FinSight (Expense Tracker) 🆕

- **Gmail Integration**: OAuth-based inbox scanning
- **Auto-Extraction**: Parses receipts, invoices, and transaction emails
- **Smart Categorization**: Auto-detects Food, Transport, Travel, Shopping, Subscriptions
- **Blotter UI**: Interactive transaction table with search & filter
- **Stats Dashboard**: Real-time income vs. expense breakdown

---

## 🛠️ Tech Stack

| Layer              | Technology                                    |
| ------------------ | --------------------------------------------- |
| **Frontend**       | Next.js 14 (App Router), React 19, TypeScript |
| **Styling**        | Tailwind CSS 4, Framer Motion                 |
| **Authentication** | NextAuth.js with Google OAuth                 |
| **Database**       | MongoDB with Mongoose                         |
| **APIs**           | Gmail API (googleapis)                        |
| **Icons**          | Lucide React                                  |

---

## 📁 Project Structure

```
airlock-web/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/   # NextAuth configuration
│   │   │   ├── documents/            # Document CRUD API
│   │   │   └── finsight/sync/        # Gmail sync API
│   │   ├── dashboard/
│   │   │   ├── page.tsx              # Overview
│   │   │   ├── documents/            # Document management
│   │   │   ├── finsight/             # Expense tracker
│   │   │   ├── workflows/            # Agents Lab
│   │   │   ├── templates/            # Template gallery
│   │   │   ├── training/             # Annotation workbench
│   │   │   ├── integrations/         # Third-party connections
│   │   │   ├── team/                 # User management
│   │   │   └── settings/             # Configuration
│   │   ├── login/                    # Login page
│   │   ├── signup/                   # Signup page
│   │   └── page.tsx                  # Landing page
│   ├── components/
│   │   ├── ui/                       # Reusable UI components
│   │   ├── dashboard/                # Dashboard-specific components
│   │   ├── Hero.tsx                  # Landing hero section
│   │   ├── ProductTrio.tsx           # Product tiers
│   │   ├── Navbar.tsx                # Navigation bar
│   │   └── ...                       # Other sections
│   ├── lib/
│   │   ├── authOptions.ts            # NextAuth configuration
│   │   ├── db.ts                     # MongoDB connection
│   │   ├── logger.ts                 # Logging utility
│   │   └── utils.ts                  # Helper functions
│   └── models/
│       ├── Document.ts               # Document schema
│       └── Transaction.ts            # Transaction schema
├── logs/                             # Log files (if enabled)
├── .env.local                        # Environment variables
├── .env.example                      # Environment template
└── package.json
```

---

## 🔧 Installation

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Google Cloud Project with OAuth credentials

### Setup

1. **Clone and install:**

   ```bash
   cd airlock-web
   npm install
   ```

2. **Configure environment:**

   ```bash
   cp .env.example .env.local
   # Edit .env.local with your credentials
   ```

3. **Start MongoDB** (if local):

   ```bash
   # Windows: MongoDB should run as a service
   # Or run: mongod
   ```

4. **Start development server:**

   ```bash
   npm run dev
   ```

5. **Open browser:**
   ```
   http://localhost:3000
   ```

---

## 🔑 Environment Variables

| Variable               | Description                           | Required |
| ---------------------- | ------------------------------------- | -------- |
| `GOOGLE_CLIENT_ID`     | Google OAuth Client ID                | ✅       |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Secret                   | ✅       |
| `NEXTAUTH_SECRET`      | Random string for JWT encryption      | ✅       |
| `NEXTAUTH_URL`         | Base URL of the app                   | ✅       |
| `MONGODB_URI`          | MongoDB connection string             | ✅       |
| `LOG_LEVEL`            | Logging level (debug/info/warn/error) | ❌       |
| `LOG_TO_FILE`          | Enable file logging (true/false)      | ❌       |
| `LOG_PATH`             | Directory for log files               | ❌       |
| `LOG_FILE_NAME`        | Name of log file                      | ❌       |

---

## 📡 API Reference

### Documents API

#### `GET /api/documents`

Fetch all documents for the authenticated user.

**Response:**

```json
[
  {
    "_id": "...",
    "name": "Invoice_001.pdf",
    "type": "Invoice",
    "status": "processed",
    "confidence": 0.97,
    "createdAt": "2025-01-19T..."
  }
]
```

#### `POST /api/documents`

Create a new document for processing.

**Body:**

```json
{
  "name": "Invoice_002.pdf",
  "source": "upload",
  "type": "Invoice",
  "workflowId": "invoice-agent"
}
```

---

### FinSight API

#### `GET /api/finsight/sync`

Fetch all transactions for the authenticated user.

**Response:**

```json
{
  "transactions": [
    {
      "_id": "...",
      "date": "2025-01-18",
      "merchant": "Uber",
      "category": "Transport",
      "amount": -24.5,
      "source": "Gmail"
    }
  ]
}
```

#### `POST /api/finsight/sync`

Sync new transactions from Gmail.

**Response:**

```json
{
  "synced": 5,
  "transactions": [...],
  "message": "Synced 5 new transactions"
}
```

---

## 🔒 Authentication Flow

1. User clicks "Sign in with Google"
2. Redirected to Google OAuth with scopes:
   - `openid`, `email`, `profile`
   - `gmail.readonly` (for FinSight)
3. Google returns authorization code
4. NextAuth exchanges for access token
5. Token stored in JWT session
6. User redirected to `/dashboard`

---

## 📊 Database Schemas

### Document

```typescript
{
  userId: string,       // Owner's email
  name: string,         // File name
  type: string,         // "Invoice", "Receipt", etc.
  status: string,       // "processing" | "processed" | "error"
  confidence: number,   // 0-1 extraction confidence
  source: string,       // "upload" | "google_drive" | "dropbox"
  workflowId: string,   // AI agent used
  summary: string,      // AI-generated summary
  metadata: object,     // Extracted fields
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction

```typescript
{
  userId: string,       // Owner's email
  emailId: string,      // Gmail message ID (unique)
  date: string,         // YYYY-MM-DD
  merchant: string,     // Extracted from email
  amount: number,       // Negative for expenses
  category: string,     // Auto-categorized
  source: string,       // "Gmail" | "Manual"
  status: string,       // "verified" | "pending"
  metadata: {
    subject: string,
    snippet: string
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 📝 Logging

The application includes a comprehensive logging system:

```typescript
import logger from "@/lib/logger";

// Log levels
logger.debug("Detailed info", "Context");
logger.info("General info", "Context", { data: "value" });
logger.warn("Warning message", "Context");
logger.error("Error occurred", "Context", { stack: error.stack });

// Performance timing
const endTimer = logger.startTimer("Operation Name");
// ... do work ...
endTimer(); // Logs duration
```

**Console Output:**

```
[2025-01-19T02:00:00.000Z] [INFO] [FinSight:POST] Starting Gmail sync
[2025-01-19T02:00:01.500Z] [INFO] [Performance] Timer ended: POST /api/finsight/sync - 1500ms
```

---

## 🎨 Design System

### Colors

| Name          | Value     | Usage            |
| ------------- | --------- | ---------------- |
| Deepest Slate | `#0a0f1a` | Background       |
| Emerald       | `#10b981` | Primary accent   |
| Violet        | `#8b5cf6` | Secondary accent |
| Slate 400     | `#94a3b8` | Muted text       |

### Components

- **Buttons**: Primary (emerald glow), Outline, Ghost
- **Cards**: Glassmorphism with border-white/5
- **Tables**: Dark headers, hover states
- **Inputs**: Slate backgrounds with ring focus

---

## 🚧 Roadmap

- [ ] PDF attachment parsing in FinSight
- [ ] AI-powered categorization via Gemini
- [ ] Spending charts and analytics
- [ ] Mobile app (React Native)
- [ ] Email gateway forwarding
- [ ] Multi-language support

---

## 📄 License

MIT License - See LICENSE file for details.

---

Built with ❤️ using Next.js, TypeScript, and MongoDB
