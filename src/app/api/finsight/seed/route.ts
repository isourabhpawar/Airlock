import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { seedAllPatterns } from '@/lib/seed/seedPatterns';
import logger from '@/lib/logger';

/**
 * POST: Seed the extraction patterns database
 * This should be called once to initialize the patterns
 * Can be safely called multiple times (idempotent - uses upsert)
 */
export async function POST(req: NextRequest) {
    try {
        logger.info('Starting pattern seeding request', 'SeedAPI:POST');

        // Verify user is authenticated (basic security)
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            logger.warn('Unauthorized seed attempt', 'SeedAPI:POST');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        logger.info(`Seed initiated by: ${session.user.email}`, 'SeedAPI:POST');

        // Run the seed function
        await seedAllPatterns();

        logger.info('Pattern seeding completed successfully', 'SeedAPI:POST');

        return NextResponse.json({
            success: true,
            message: 'Extraction patterns seeded successfully',
            seeded: {
                banks: 8,
                upiProviders: 5,
                extractionPatterns: 18,
                merchantMappings: 15
            }
        });

    } catch (error: any) {
        logger.error(`Pattern seeding failed: ${error.message}`, 'SeedAPI:POST', {
            stack: error.stack
        });
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

/**
 * GET: Check if patterns are seeded
 */
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Quick check for pattern counts
        const dbConnect = (await import('@/lib/db')).default;
        await dbConnect();

        const BankPatternModel = (await import('@/models/BankPattern')).default;
        const UPIProviderModel = (await import('@/models/UPIProvider')).default;
        const ExtractionPatternModel = (await import('@/models/ExtractionPattern')).default;
        const MerchantMappingModel = (await import('@/models/MerchantMapping')).default;

        const [banks, upi, patterns, merchants] = await Promise.all([
            BankPatternModel.countDocuments(),
            UPIProviderModel.countDocuments(),
            ExtractionPatternModel.countDocuments(),
            MerchantMappingModel.countDocuments()
        ]);

        const isSeeded = banks > 0 && patterns > 0;

        return NextResponse.json({
            isSeeded,
            counts: {
                banks,
                upiProviders: upi,
                extractionPatterns: patterns,
                merchantMappings: merchants
            },
            message: isSeeded
                ? 'Patterns are seeded and ready'
                : 'Patterns not seeded. Call POST /api/finsight/seed to initialize.'
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
