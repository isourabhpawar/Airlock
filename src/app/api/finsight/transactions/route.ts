import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import TransactionModel from '@/models/Transaction';
import dbConnect from '@/lib/db';
import logger from '@/lib/logger';

// POST: Create a new manual transaction
export async function POST(req: NextRequest) {
    const endTimer = logger.startTimer('POST /api/finsight/transactions');
    try {
        const session: any = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { date, merchant, amount, category, description, currency } = body;

        if (!date || !merchant || !amount || !category) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        await dbConnect();

        const newTx = await TransactionModel.create({
            userId: session.user.email,
            date, // YYYY-MM-DD
            merchant,
            amount: -Math.abs(Number(amount)), // Assume expense by default for now, can be adjusted
            category,
            currency: currency || 'INR',
            source: 'Manual',
            status: 'verified',
            metadata: {
                subject: description || 'Manual Entry',
                snippet: description || ''
            },
            emailId: `manual-${Date.now()}-${Math.random().toString(36).substring(7)}`, // Generate fake ID
            classificationMethod: 'manual'
        });

        logger.info(`Manual transaction created: ${newTx._id}`, 'FinSight:TransPOST');
        endTimer();

        return NextResponse.json({ success: true, transaction: newTx });

    } catch (error: any) {
        logger.error(`Failed to create transaction: ${error.message}`, 'FinSight:TransPOST');
        endTimer();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE: Remove a transaction
export async function DELETE(req: NextRequest) {
    const endTimer = logger.startTimer('DELETE /api/finsight/transactions');
    try {
        const session: any = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
        }

        await dbConnect();
        
        // Ensure user owns the transaction
        const result = await TransactionModel.findOneAndDelete({
            _id: id,
            userId: session.user.email
        });

        if (!result) {
            return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
        }

        logger.info(`Transaction deleted: ${id}`, 'FinSight:TransDEL');
        endTimer();

        return NextResponse.json({ success: true });

    } catch (error: any) {
        logger.error(`Failed to delete transaction: ${error.message}`, 'FinSight:TransDEL');
        endTimer();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
