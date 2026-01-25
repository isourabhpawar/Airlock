import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { seedAllPatterns } from '@/lib/seed/seedPatterns';
import logger from '@/lib/logger';

/**
 * POST /api/seed/patterns
 * Seeds the database with initial extraction patterns
 * Should be run once during setup or to refresh patterns
 */
export async function POST(req: NextRequest) {
  const endTimer = logger.startTimer('POST /api/seed/patterns');

  try {
    logger.info('Starting pattern seed request', 'SeedPatterns:API');

    // Optional: Add authentication check
    const session: any = await getServerSession(authOptions);
    if (!session?.user?.email) {
      logger.warn('Unauthorized seed attempt', 'SeedPatterns:API');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Run seed function
    await seedAllPatterns();

    endTimer();
    return NextResponse.json({
      success: true,
      message: 'Patterns seeded successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    logger.error(`Pattern seeding failed: ${error.message}`, 'SeedPatterns:API', {
      stack: error.stack
    });
    endTimer();
    return NextResponse.json({
      error: 'Failed to seed patterns',
      details: error.message
    }, { status: 500 });
  }
}

/**
 * GET /api/seed/patterns
 * Returns current pattern counts
 */
export async function GET(req: NextRequest) {
  try {
    const BankPatternModel = (await import('@/models/BankPattern')).default;
    const UPIProviderModel = (await import('@/models/UPIProvider')).default;
    const ExtractionPatternModel = (await import('@/models/ExtractionPattern')).default;
    const MerchantMappingModel = (await import('@/models/MerchantMapping')).default;

    const counts = {
      banks: await BankPatternModel.countDocuments({ enabled: true }),
      upiProviders: await UPIProviderModel.countDocuments({ enabled: true }),
      extractionPatterns: await ExtractionPatternModel.countDocuments({ enabled: true }),
      merchantMappings: await MerchantMappingModel.countDocuments({ enabled: true }),
    };

    return NextResponse.json({
      success: true,
      counts,
      message: counts.banks > 0 ? 'Patterns already seeded' : 'No patterns found. Run POST to seed.'
    });

  } catch (error: any) {
    return NextResponse.json({
      error: 'Failed to get pattern counts',
      details: error.message
    }, { status: 500 });
  }
}
