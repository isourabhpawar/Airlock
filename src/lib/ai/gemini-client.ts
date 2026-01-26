import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import logger from '@/lib/logger';

/**
 * Gemini AI Service Client
 * Handles all AI operations including email classification, PDF extraction, and insights generation
 */
class GeminiService {
  private client: GoogleGenerativeAI;
  private model: GenerativeModel;
  private visionModel: GenerativeModel;

  constructor() {
    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!apiKey) {
      logger.warn('GOOGLE_AI_API_KEY not found in environment variables. AI features will be disabled.', 'GeminiService');
      // Don't throw error to allow fallback to rule-based classification
    }

    this.client = new GoogleGenerativeAI(apiKey || '');

    // Use Gemini 2.0 Flash for fast, cost-effective text processing
    const modelName = process.env.AI_MODEL_NAME || 'gemini-2.0-flash-exp';
    const visionModelName = process.env.AI_VISION_MODEL || 'gemini-2.0-flash-exp';

    this.model = this.client.getGenerativeModel({ model: modelName });
    this.visionModel = this.client.getGenerativeModel({ model: visionModelName });

    logger.info(`GeminiService initialized with model: ${modelName}`, 'GeminiService');
  }

  /**
   * Check if AI is available (API key is configured)
   */
  isAvailable(): boolean {
    return !!process.env.GOOGLE_AI_API_KEY;
  }

  /**
   * Generate content with retry logic and error handling
   */
  private async generateWithRetry(
    prompt: string,
    maxRetries: number = 3,
    timeoutMs: number = 10000
  ): Promise<string> {
    const retries = parseInt(process.env.AI_MAX_RETRIES || '3');
    const timeout = parseInt(process.env.AI_TIMEOUT_MS || '10000');

    for (let attempt = 1; attempt <= Math.min(maxRetries, retries); attempt++) {
      try {
        logger.debug(`AI generation attempt ${attempt}/${maxRetries}`, 'GeminiService');

        // Create a timeout promise
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('AI request timeout')), Math.min(timeoutMs, timeout));
        });

        // Race between AI generation and timeout
        const resultPromise = this.model.generateContent(prompt);
        const result = await Promise.race([resultPromise, timeoutPromise]);

        const response = result.response;
        const text = response.text();

        logger.debug('AI generation successful', 'GeminiService', {
          responseLength: text.length,
          attempt
        });

        return text;

      } catch (error: any) {
        // Handle Rate Limit (429) specifically
        if (error.message.includes('429') && error.message.includes('Too Many Requests')) {
          logger.warn(`Gemini Rate Limit Exceeded (Attempt ${attempt}/${maxRetries}).`, 'GeminiService');

          if (attempt === maxRetries) {
            // If we hit rate limit on last try, don't crash, return empty/error to trigger fallback
            logger.warn('Rate limit hit on final attempt, falling back to regex.', 'GeminiService');
            throw new Error('TERM_RATE_LIMIT');
          }

          // Wait longer for rate limits (e.g., 20s)
          const waitMs = 20000;
          logger.debug(`Waiting ${waitMs}ms before retry...`, 'GeminiService');
          await new Promise(resolve => setTimeout(resolve, waitMs));
          continue;
        }

        logger.warn(`AI generation attempt ${attempt} failed: ${error.message}`, 'GeminiService');

        // If this was the last attempt, throw the error
        if (attempt === maxRetries) {
          throw error;
        }

        // Exponential backoff: wait 2^attempt seconds
        const backoffMs = Math.pow(2, attempt) * 1000;
        logger.debug(`Retrying in ${backoffMs}ms...`, 'GeminiService');
        await new Promise(resolve => setTimeout(resolve, backoffMs));
      }
    }

    throw new Error('AI generation failed after all retries');
  }

  /**
   * Classify transaction email
   * Returns detailed classification including type, category, merchant, etc.
   */
  async classifyTransaction(params: {
    subject: string;
    snippet: string;
    sender: string;
    emailBody?: string;
  }): Promise<EmailClassificationResult> {
    const startTime = Date.now();
    logger.info('Starting email classification', 'GeminiService:classifyTransaction', {
      subject: params.subject.substring(0, 50)
    });

    if (!this.isAvailable()) {
      throw new Error('Gemini AI is not available. Please configure GOOGLE_AI_API_KEY.');
    }

    const prompt = this.buildClassificationPrompt(params);

    try {
      const responseText = await this.generateWithRetry(prompt);

      // Parse JSON response
      const result = this.parseClassificationResponse(responseText);

      const duration = Date.now() - startTime;
      logger.info('Email classification completed', 'GeminiService:classifyTransaction', {
        duration: `${duration}ms`,
        primaryType: result.primaryType,
        category: result.suggestedCategory,
        confidence: result.confidence
      });

      return result;

    } catch (error: any) {
      logger.error(`Email classification failed: ${error.message}`, 'GeminiService:classifyTransaction', {
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Build the classification prompt with few-shot examples
   */
  private buildClassificationPrompt(params: {
    subject: string;
    snippet: string;
    sender: string;
    emailBody?: string;
  }): string {
    return `You are an expert financial transaction classifier. Analyze the following email and classify it.

**Email Details:**
- Subject: ${params.subject}
- From: ${params.sender}
- Snippet: ${params.snippet}
${params.emailBody ? `- Body: ${params.emailBody.substring(0, 2500)}` : ''}

**Your Task:**
Classify this email and extract ALL transaction information. Return ONLY a valid JSON object with this exact structure:

{
  "primaryType": "one of: invoice, receipt, payment_confirmation, refund, subscription_renewal, bank_statement, credit_card_statement, order_confirmation, shipping_notification, bill, tax_document, other",
  "subTypes": ["array of relevant subtypes"],
  "confidence": 0.95,
  "suggestedCategory": "one of: Food & Drink, Transport, Travel, Shopping, Subscription, Payment, Groceries, Healthcare, Utilities, Entertainment, Education, Fitness, Insurance, Investments, Gifts, Home & Garden, Pet Care, Personal Care, Uncategorized",
  "merchantNormalized": "standardized merchant name (e.g., 'Amazon' not 'Amazon.in Order #123')",
  "extractedAmount": 123.45,
  "extractedCurrency": "INR",
  "extractedDate": "2025-01-19",
  "transactionRef": "UTR/RRN/Order ID (e.g., '402993768751')",
  "accountNumber": "masked account number (e.g., 'xx8738')",
  "cardNumber": "last 4 digits of card (e.g., '1234')",
  "upiId": "UPI ID if present (e.g., 'user@paytm')",
  "availableBalance": 50000.00,
  "paymentMedium": "one of: UPI, NEFT, RTGS, IMPS, Credit Card, Debit Card, Net Banking, Wallet",
  "transactionType": "debit or credit",
  "beneficiaryName": "recipient name if present"
}

**CRITICAL - Amount Extraction:**
⚠️ EXTRACT THE FULL TRANSACTION AMOUNT WITH ALL DIGITS. DO NOT TRUNCATE OR ROUND.
- Look for keywords: "debited for", "credited with", "Total:", "Amount:", "paid", "transaction of"
- The number IMMEDIATELY after Rs./₹/INR is the transaction amount
- Remove commas from Indian format but keep all digits
- Common patterns:
  * "debited for Rs. 124999.00" → extractedAmount: 124999.00 (NOT 124)
  * "credited with Rs. 1,24,999.00" → extractedAmount: 124999.00 (remove commas)
  * "Total: ₹5000000" → extractedAmount: 5000000 (NOT 5000 or 500)
  * "Amount: INR 50000.00" → extractedAmount: 50000.00
- If multiple amounts present, choose the MAIN transaction amount (not fees or balance)

**Classification Guidelines:**

1. **Primary Type**: Identify the main purpose of the email
   - invoice: Bill requesting payment
   - receipt: Proof of completed payment
   - payment_confirmation: Payment processed successfully
   - refund: Money being returned
   - subscription_renewal: Recurring charge notification
   - order_confirmation: Purchase confirmation
   - shipping_notification: Delivery update
   - bill: Utility or service bill
   - other: Doesn't fit above categories

2. **Category**: Choose the most specific category based on content
   - Food & Drink: Restaurants, food delivery (Swiggy, Zomato, Uber Eats, Dominos)
   - Transport: Ride-sharing (Uber, Ola, Lyft, Rapido)
   - Travel: Flights, hotels, bookings (MakeMyTrip, Booking.com, airlines)
   - Shopping: E-commerce (Amazon, Flipkart, Myntra)
   - Groceries: Supermarkets, grocery delivery (BigBasket, Blinkit)
   - Subscription: Streaming, SaaS (Netflix, Spotify, Prime)
   - Payment: Payment processors (PhonePe, PayTM, GPay)
   - Healthcare: Medical, pharmacy, health insurance
   - Utilities: Electricity, water, gas, internet, phone
   - Entertainment: Movies, events, gaming
   - Education: Courses, books, tuition
   - Fitness: Gym, sports, wellness
   - Insurance: Life, health, vehicle insurance
   - Investments: Stocks, mutual funds, crypto
   - Gifts: Gift purchases, greeting cards
   - Home & Garden: Furniture, home improvement
   - Pet Care: Pet supplies, veterinary
   - Personal Care: Salon, spa, cosmetics

3. **Merchant Normalization**: Clean up merchant names
   - "Amazon.in Order #123" → "Amazon"
   - "Uber Technologies Inc." → "Uber"
   - "SWIGGY*ORDER" → "Swiggy"
   - "noreply@netflix.com" → "Netflix"

4. **Amount & Currency**: Extract from text
   - Look for patterns like ₹500, $50, €30, £20
   - Check for "Total:", "Amount:", "Paid:"
   - Return null if not found

5. **Confidence**: Your confidence in classification (0.0 to 1.0)
   - >0.9: Very confident
   - 0.7-0.9: Confident
   - 0.5-0.7: Moderate confidence
   - <0.5: Low confidence

**Few-Shot Examples:**

Example 1 (Ride-sharing):
Email: "Your Uber trip receipt - ₹345.50"
From: "Uber <uber@uber.com>"
Body: "Thanks for riding with Uber. Your trip from Koramangala to Indiranagar cost ₹345.50. Paid via UPI. Transaction ID: UPI123456789"
→ {"primaryType":"receipt","subTypes":["transport","ride-sharing"],"confidence":0.98,"suggestedCategory":"Transport","merchantNormalized":"Uber","extractedAmount":345.50,"extractedCurrency":"INR","extractedDate":"2025-01-19","transactionRef":"UPI123456789","paymentMedium":"UPI","transactionType":"debit"}

Example 2 (E-commerce):
Email: "Order Confirmed - Amazon.in"
From: "Amazon <auto-confirm@amazon.in>"
Body: "Your order of 'Logitech Mouse' for ₹1299 has been confirmed. Order ID: 402-1234567-8901234. Paid via Credit Card ending 5678"
→ {"primaryType":"order_confirmation","subTypes":["shopping","electronics"],"confidence":0.95,"suggestedCategory":"Shopping","merchantNormalized":"Amazon","extractedAmount":1299,"extractedCurrency":"INR","extractedDate":"2025-01-19","transactionRef":"402-1234567-8901234","cardNumber":"5678","paymentMedium":"Credit Card","transactionType":"debit"}

Example 3 (Bank Transaction - CRITICAL for amount extraction):
Email: "IMPS Transaction - Success"
From: "HDFC Bank <alerts@hdfcbank.com>"
Body: "Dear SOURABH PAWAR, We wish to inform you that your account xx8738 is debited for Rs. 124999.00 on 21-Jan-2026 towards IMPS. Please find the details as below: Beneficiary Name: SWANAND SUDHAKAR NAGANE. UTR: 402993768751. Available Balance: Rs. 50000.00"
→ {"primaryType":"payment_confirmation","subTypes":["payment","imps"],"confidence":0.99,"suggestedCategory":"Payment","merchantNormalized":"Net Banking","extractedAmount":124999.00,"extractedCurrency":"INR","extractedDate":"2026-01-21","transactionRef":"402993768751","accountNumber":"xx8738","paymentMedium":"IMPS","transactionType":"debit","beneficiaryName":"SWANAND SUDHAKAR NAGANE","availableBalance":50000.00}

Example 4 (Subscription):
Email: "Netflix Subscription Renewed"
From: "Netflix <info@netflix.com>"
Body: "Your Netflix Premium subscription has been renewed for $15.99/month. Next billing date: Feb 19, 2025"
→ {"primaryType":"subscription_renewal","subTypes":["entertainment","streaming"],"confidence":0.99,"suggestedCategory":"Subscription","merchantNormalized":"Netflix","extractedAmount":15.99,"extractedCurrency":"USD","extractedDate":"2025-01-19","paymentMedium":"Credit Card","transactionType":"debit"}

Now classify the email provided above. Return ONLY the JSON object, no additional text.`;
  }

  /**
   * Parse and validate the classification response
   */
  private parseClassificationResponse(responseText: string): EmailClassificationResult {
    try {
      // Extract JSON from response (handle cases where AI adds markdown code blocks)
      let jsonText = responseText.trim();

      // Remove markdown code blocks if present
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/```\n?/g, '');
      }

      const parsed = JSON.parse(jsonText);

      // Validate required fields
      if (!parsed.primaryType || !parsed.suggestedCategory) {
        throw new Error('Missing required fields in AI response');
      }

      // Ensure confidence is between 0 and 1
      if (typeof parsed.confidence !== 'number' || parsed.confidence < 0 || parsed.confidence > 1) {
        parsed.confidence = 0.7; // Default to moderate confidence
      }

      // Ensure subTypes is an array
      if (!Array.isArray(parsed.subTypes)) {
        parsed.subTypes = [];
      }

      return {
        primaryType: parsed.primaryType,
        subTypes: parsed.subTypes,
        confidence: parsed.confidence,
        suggestedCategory: parsed.suggestedCategory,
        merchantNormalized: parsed.merchantNormalized || 'Unknown',
        extractedAmount: parsed.extractedAmount || null,
        extractedCurrency: parsed.extractedCurrency || null,
        extractedDate: parsed.extractedDate || null,
        // Enhanced fields
        transactionRef: parsed.transactionRef || null,
        accountNumber: parsed.accountNumber || null,
        cardNumber: parsed.cardNumber || null,
        upiId: parsed.upiId || null,
        availableBalance: parsed.availableBalance || null,
        paymentMedium: parsed.paymentMedium || null,
        transactionType: parsed.transactionType || null,
        beneficiaryName: parsed.beneficiaryName || null
      };

    } catch (error: any) {
      logger.error(`Failed to parse AI response: ${error.message}`, 'GeminiService:parseClassificationResponse', {
        responseText: responseText.substring(0, 200)
      });
      throw new Error(`Invalid AI response format: ${error.message}`);
    }
  }

  /**
   * Normalize merchant name using AI
   * Uses caching to avoid repeated API calls for same merchant
   */
  async normalizeMerchant(rawName: string): Promise<string> {
    // TODO: Implement caching in future iteration
    logger.debug(`Normalizing merchant: ${rawName}`, 'GeminiService:normalizeMerchant');

    if (!this.isAvailable()) {
      // Fallback to simple normalization
      return rawName.split('<')[0].replace(/"/g, '').trim();
    }

    const prompt = `Normalize this merchant name to a clean, standard format:
"${rawName}"

Return ONLY the normalized name, nothing else.
Examples:
- "Amazon.in Order #123" → "Amazon"
- "Uber Technologies Inc." → "Uber"
- "SWIGGY*ORDER" → "Swiggy"
- "noreply@zomato.com" → "Zomato"`;

    try {
      const result = await this.generateWithRetry(prompt, 2, 5000);
      return result.trim().replace(/"/g, '');
    } catch (error) {
      logger.warn('Merchant normalization failed, using fallback', 'GeminiService:normalizeMerchant');
      return rawName.split('<')[0].replace(/"/g, '').trim();
    }
  }
}

// Export types
export interface EmailClassificationResult {
  primaryType: string;
  subTypes: string[];
  confidence: number;
  suggestedCategory: string;
  merchantNormalized: string;
  extractedAmount?: number | null;
  extractedCurrency?: string | null;
  extractedDate?: string | null;
  // Enhanced fields for comprehensive extraction
  transactionRef?: string | null;
  accountNumber?: string | null;
  cardNumber?: string | null;
  upiId?: string | null;
  availableBalance?: number | null;
  paymentMedium?: string | null;
  transactionType?: 'debit' | 'credit' | null;
  beneficiaryName?: string | null;
}

// Singleton instance
export const geminiService = new GeminiService();
