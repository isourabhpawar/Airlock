import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import dbConnect from '@/lib/db';
import DocumentModel from '@/models/Document';
import logger from '@/lib/logger';

export async function GET(req: NextRequest) {
    const endTimer = logger.startTimer('GET /api/documents');

    try {
        logger.info('Fetching documents', 'Documents:GET');

        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            logger.warn('Unauthorized access attempt', 'Documents:GET');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        logger.debug(`User authenticated: ${session.user.email}`, 'Documents:GET');

        await dbConnect();

        const docs = await DocumentModel.find({ userId: session.user.email }).sort({ createdAt: -1 });

        logger.info(`Retrieved ${docs.length} documents`, 'Documents:GET', {
            userId: session.user.email,
            count: docs.length
        });

        endTimer();
        return NextResponse.json(docs);
    } catch (error: any) {
        logger.error(`Failed to fetch documents: ${error.message}`, 'Documents:GET', {
            stack: error.stack
        });
        endTimer();
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const endTimer = logger.startTimer('POST /api/documents');

    try {
        logger.info('Creating new document', 'Documents:POST');

        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            logger.warn('Unauthorized access attempt', 'Documents:POST');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { name, source, workflowId, type } = body;

        logger.debug('Document creation request', 'Documents:POST', {
            name,
            source,
            workflowId,
            type,
            userId: session.user.email
        });

        await dbConnect();

        // Create a new document with "Processing" status
        const newDoc = await DocumentModel.create({
            name,
            source: source || 'upload',
            workflowId: workflowId || 'invoice-agent',
            type: type || 'Invoice',
            status: 'processing',
            userId: session.user.email,
            confidence: 0,
        });

        logger.info(`Document created: ${newDoc._id}`, 'Documents:POST', {
            documentId: newDoc._id,
            name: newDoc.name,
            status: newDoc.status
        });

        // Simulate async processing finishing in 5 seconds
        setTimeout(async () => {
            try {
                logger.debug(`Starting background processing for document: ${newDoc._id}`, 'Documents:Background');

                await DocumentModel.findByIdAndUpdate(newDoc._id, {
                    status: 'processed',
                    confidence: 0.95 + Math.random() * 0.04,
                    summary: `Automatically processed via ${source}. Extracted key fields successfully.`,
                    metadata: { total: "$1,250.00", vendor: "Acme Corp", date: new Date().toISOString() }
                });

                logger.info(`Document processing complete: ${newDoc._id}`, 'Documents:Background');
            } catch (e: any) {
                logger.error(`Background processing failed for document ${newDoc._id}: ${e.message}`, 'Documents:Background');
            }
        }, 5000);

        endTimer();
        return NextResponse.json(newDoc);
    } catch (error: any) {
        logger.error(`Failed to create document: ${error.message}`, 'Documents:POST', {
            stack: error.stack
        });
        endTimer();
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
