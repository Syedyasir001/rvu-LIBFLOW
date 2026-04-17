'use strict';
const BorrowRecord = require('../models/BorrowRecord');

const FINE_PER_DAY = parseInt(process.env.FINE_PER_DAY, 10) || 5;

/**
 * Service to manage library fine calculations and overdue statuses.
 */
class FineService {
  /**
   * Identifies completely overdue records and natively updates their internal fineAmount status.
   * This is explicitly safe to run sequentially without blocking GET processes.
   */
  static async updateOverdueRecords() {
    console.log('🔄 Running scheduled CRON Job: Overdue Books & Fines Recalculation');
    try {
      const now = new Date();
      
      // Update any active records that have passed their due date
      const result = await BorrowRecord.updateMany(
        { status: 'active', dueDate: { $lt: now } },
        [
          {
            $set: {
              status: 'overdue',
              fineAmount: {
                $multiply: [
                  {
                    $ceil: {
                      $divide: [
                        { $subtract: [now, '$dueDate'] },
                        1000 * 60 * 60 * 24,
                      ],
                    },
                  },
                  FINE_PER_DAY,
                ],
              },
            },
          },
        ]
      );
      
      console.log(`✅ Job finished. Active records set to overdue: ${result.modifiedCount}`);

      // Now address books heavily overdue already and just increase their fineAmount native states without modifying finePaid explicitly yet unless it crossed a fresh timezone.
      await BorrowRecord.updateMany(
        { status: 'overdue' },
        [
          {
            $set: {
              fineAmount: {
                $multiply: [
                  {
                    $ceil: {
                      $divide: [
                        { $subtract: [now, '$dueDate'] },
                        1000 * 60 * 60 * 24,
                      ],
                    },
                  },
                  FINE_PER_DAY,
                ],
              },
            },
          },
          {
            $set: {
               finePaid: {
                $cond: {
                    if: { $gt: [ 
                        {
                            $multiply: [
                            {
                                $ceil: {
                                $divide: [
                                    { $subtract: [now, '$dueDate'] },
                                    1000 * 60 * 60 * 24,
                                ],
                                },
                            },
                            FINE_PER_DAY,
                            ]
                        }, 
                        "$fineAmount" 
                    ] },
                    then: false,
                    else: "$finePaid"
                }
               }
            }
          }
        ]
      );

      console.log(`✅ Job finished. Fine amounts recalculated for existing overdue records.`);
      
    } catch (err) {
      console.error('❌ CRON Job Error (updateOverdueRecords):', err);
    }
  }
}

module.exports = FineService;
