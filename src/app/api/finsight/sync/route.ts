import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { google } from 'googleapis';
import { authOptions } from '@/lib/authOptions';
import TransactionModel from '@/models/Transaction';
import dbConnect from '@/lib/db';
import logger from '@/lib/logger';
import { parseTransactionEmail } from '@/lib/ai/transaction-parser';

/**
 * Extract full email body from Gmail API payload
 * Handles multipart messages and nested structures
 */
function extractEmailBody(payload: any): { plain: string; html: string } {
    let plainText = '';
    let htmlText = '';

    // Recursive function to handle nested parts
    function extractParts(parts: any[]): void {
        for (const part of parts) {
            if (part.mimeType === 'text/plain' && part.body?.data) {
                plainText = Buffer.from(part.body.data, 'base64').toString('utf-8');
            } else if (part.mimeType === 'text/html' && part.body?.data) {
                htmlText = Buffer.from(part.body.data, 'base64').toString('utf-8');
            }

            // Recursively process nested parts
            if (part.parts && Array.isArray(part.parts)) {
                extractParts(part.parts);
            }
        }
    }

    // Handle multipart messages
    if (payload.parts && Array.isArray(payload.parts)) {
        extractParts(payload.parts);
    } else if (payload.body?.data) {
        // Single part message
        const text = Buffer.from(payload.body.data, 'base64').toString('utf-8');
        if (payload.mimeType === 'text/html') {
            htmlText = text;
        } else {
            plainText = text;
        }
    }

    return { plain: plainText, html: htmlText };
}

/**
 * Strip HTML tags to get plain text (simple version)
 */
function stripHtml(html: string): string {
    return html
        .replace(/<style[^>]*>.*?<\/style>/gi, '')
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// GET: Fetch all transactions for the current user with optional date filter
export async function GET(req: NextRequest) {
    const endTimer = logger.startTimer('GET /api/finsight/sync');

    try {
        logger.info('Fetching transactions for user', 'FinSight:GET');

        const session: any = await getServerSession(authOptions);

        if (!session?.user?.email) {
            logger.warn('Unauthorized access attempt - no session', 'FinSight:GET');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        logger.debug(`User authenticated: ${session.user.email}`, 'FinSight:GET');

        // Get date filters from query params
        const { searchParams } = new URL(req.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        await dbConnect();
        logger.debug('Database connected', 'FinSight:GET');

        // Build query with optional date filter
        const query: any = { userId: session.user.email };
        if (startDate && endDate) {
            query.date = { $gte: startDate, $lte: endDate };
            logger.debug(`Filtering by date range: ${startDate} to ${endDate}`, 'FinSight:GET');
        }

        const transactions = await TransactionModel.find(query)
            .sort({ date: -1 })
            .limit(500) // Increased limit
            .lean();

        logger.info(`Retrieved ${transactions.length} transactions`, 'FinSight:GET', {
            userId: session.user.email,
            count: transactions.length,
            dateFilter: startDate && endDate ? `${startDate} to ${endDate}` : 'none'
        });

        endTimer();
        return NextResponse.json({ transactions });

    } catch (error: any) {
        logger.error(`Failed to fetch transactions: ${error.message}`, 'FinSight:GET', {
            stack: error.stack
        });
        endTimer();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST: Sync new transactions from Gmail
export async function POST(req: NextRequest) {
    const endTimer = logger.startTimer('POST /api/finsight/sync');

    try {
        logger.info('Starting Gmail sync', 'FinSight:POST');

        const session: any = await getServerSession(authOptions);

        if (!session || !session.accessToken) {
            logger.warn('Unauthorized - missing access token', 'FinSight:POST', {
                hasSession: !!session,
                hasAccessToken: !!session?.accessToken
            });
            return NextResponse.json({ error: 'Unauthorized - No Access Token' }, { status: 401 });
        }

        logger.info(`User authenticated: ${session.user?.email}`, 'FinSight:POST');
        logger.debug('Setting up Gmail API client', 'FinSight:POST');

        const oauth2Client = new google.auth.OAuth2();
        oauth2Client.setCredentials({ access_token: session.accessToken });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        // Get date range from request body if provided
        let body: any = {};
        try {
            body = await req.json();
        } catch {
            // No body provided, use defaults
        }

        const maxResults = body.maxResults || 50; // Increased default
        let query = 'subject:(receipt OR invoice OR transaction OR payment OR bill OR order OR confirmation) -category:social -category:promotions';

        // Add date filter to Gmail query if provided
        if (body.afterDate) {
            query += ` after:${body.afterDate}`;
        }
        if (body.beforeDate) {
            query += ` before:${body.beforeDate}`;
        }

        logger.debug(`Gmail query: ${query}`, 'FinSight:POST');

        const listRes = await gmail.users.messages.list({
            userId: 'me',
            q: query,
            maxResults: maxResults,
        });

        const messages = listRes.data.messages || [];
        logger.info(`Found ${messages.length} potential transaction emails`, 'FinSight:POST');

        const transactions = [];

        logger.debug('Connecting to database', 'FinSight:POST');
        await dbConnect();
        logger.debug('Database connected successfully', 'FinSight:POST');

        // Fetch details for each message
        for (const msg of messages) {
            logger.debug(`Processing message: ${msg.id}`, 'FinSight:POST');

            // Check if already synced
            const existing = await TransactionModel.findOne({ emailId: msg.id });
            if (existing) {
                logger.debug(`Message ${msg.id} already synced, skipping`, 'FinSight:POST');
                continue;
            }

            try {
                const details = await gmail.users.messages.get({
                    userId: 'me',
                    id: msg.id!,
                    format: 'full',
                });

                const payload = details.data.payload;
                const headers = payload?.headers;

                const subject = headers?.find(h => h.name === 'Subject')?.value || 'Unknown Subject';
                const from = headers?.find(h => h.name === 'From')?.value || 'Unknown Sender';
                const dateStr = headers?.find(h => h.name === 'Date')?.value;
                const date = dateStr ? new Date(dateStr).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

                logger.debug(`Extracted email details`, 'FinSight:POST', {
                    messageId: msg.id,
                    subject: subject.substring(0, 50),
                    from: from.substring(0, 50),
                    date
                });

                const snippet = details.data.snippet || '';

                // Extract full email body for better parsing
                logger.debug('Extracting full email body', 'FinSight:POST');
                const { plain, html } = extractEmailBody(payload);
                const bodyText = plain || stripHtml(html);

                logger.debug(`Email body extracted`, 'FinSight:POST', {
                    plainLength: plain.length,
                    htmlLength: html.length
                });

                // Use advanced pattern-based parser with database-driven extraction
                logger.debug('Starting transaction parsing', 'FinSight:POST');
                const startTime = Date.now();

                const parsedTransaction = await parseTransactionEmail(
                    subject,
                    bodyText,
                    from,
                    snippet
                );

                const processingTime = Date.now() - startTime;

                logger.debug(`Transaction parsing complete`, 'FinSight:POST', {
                    merchant: parsedTransaction.merchant,
                    amount: parsedTransaction.amount,
                    currency: parsedTransaction.currency,
                    category: parsedTransaction.category,
                    transactionType: parsedTransaction.transactionType,
                    paymentMedium: parsedTransaction.paymentMedium,
                    confidence: parsedTransaction.confidence,
                    extractionMethod: parsedTransaction.extractionMethod,
                    processingTime: `${processingTime}ms`
                });

                // Use extracted amount or skip if null
                const finalAmount = parsedTransaction.amount;
                if (finalAmount === null) {
                    logger.debug(`No amount found in email ${msg.id}, skipping`, 'FinSight:POST');
                    continue;
                }

                // Create Transaction with enhanced parsed data
                const newTx = await TransactionModel.create({
                    userId: session.user.email,
                    emailId: msg.id,
                    date: date,
                    merchant: parsedTransaction.merchant,
                    category: parsedTransaction.category,
                    amount: parsedTransaction.transactionType === 'credit'
                        ? Math.abs(Number(finalAmount))
                        : -Math.abs(Number(finalAmount)),
                    currency: parsedTransaction.currency,

                    // New enhanced fields
                    transactionType: parsedTransaction.transactionType,
                    paymentMedium: parsedTransaction.paymentMedium,
                    accountNumber: parsedTransaction.accountNumber,
                    cardType: parsedTransaction.cardType,
                    transactionRef: parsedTransaction.transactionRef,
                    upiId: parsedTransaction.upiId,
                    merchantCategory: parsedTransaction.merchantCategory,
                    availableBalance: parsedTransaction.availableBalance,

                    // Full email content for future reprocessing
                    emailContent: {
                        subject,
                        from,
                        to: headers?.find(h => h.name === 'To')?.value,
                        date: dateStr ? new Date(dateStr) : new Date(),
                        snippet,
                        bodyPlain: plain,
                        bodyHtml: html,
                    },

                    // Extraction audit trail
                    extractionData: {
                        method: parsedTransaction.extractionMethod,
                        confidence: parsedTransaction.confidence,
                        fieldConfidence: parsedTransaction.fieldConfidence,
                        patternsMatched: parsedTransaction.patternsMatched,
                        alternativeValues: parsedTransaction.alternativeValues,
                        processingTime: processingTime,
                    },

                    // Existing fields
                    source: 'Gmail',
                    status: 'verified',
                    metadata: {
                        subject,
                        snippet: snippet.substring(0, 500)
                    },
                    emailType: parsedTransaction.emailType,
                    subTypes: parsedTransaction.subTypes || [],
                });

                logger.info(`Transaction created: ${newTx._id}`, 'FinSight:POST', {
                    merchant: newTx.merchant,
                    amount: newTx.amount,
                    currency: newTx.currency,
                    category: newTx.category
                });

                transactions.push(newTx);
            } catch (msgError: any) {
                logger.error(`Failed to process message ${msg.id}: ${msgError.message}`, 'FinSight:POST');
                // Continue processing other messages
            }
        }

        // Also fetch all existing transactions to return
        const allTransactions = await TransactionModel.find({ userId: session.user.email })
            .sort({ date: -1 })
            .limit(500)
            .lean();

        logger.info(`Sync complete: ${transactions.length} new, ${allTransactions.length} total`, 'FinSight:POST', {
            newTransactions: transactions.length,
            totalTransactions: allTransactions.length,
            userId: session.user.email
        });

        endTimer();
        return NextResponse.json({
            synced: transactions.length,
            transactions: allTransactions,
            message: `Synced ${transactions.length} new transactions`
        });

    } catch (error: any) {
        logger.error(`Gmail sync failed: ${error.message}`, 'FinSight:POST', {
            stack: error.stack,
            code: error.code
        });
        endTimer();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
