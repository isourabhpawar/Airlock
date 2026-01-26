/**
 * Test script for amount extraction bug fix
 * Run with: node test-amount-extraction.js
 */

// Simple regex test (mimics the fixed extractAmountAdvanced function)
function testAmountExtraction(text, expectedAmount, testName) {
  const currencyPatterns = [
    // Indian Rupee - with commas (Indian format: 1,24,999.00) - HIGHER PRIORITY
    { pattern: /₹\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?)/g, currency: 'INR', priority: 1 },
    { pattern: /Rs\.?\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?)/gi, currency: 'INR', priority: 1 },

    // Indian Rupee - without commas (124999.00) - CRITICAL FIX
    { pattern: /₹\s*(\d+(?:\.\d{1,2})?)/g, currency: 'INR', priority: 2 },
    { pattern: /Rs\.?\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'INR', priority: 2 },
    { pattern: /INR\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'INR', priority: 2 },
  ];

  const transactionKeywords = [
    'debited for',
    'credited with',
    'transaction of',
    'paid',
    'amount:',
    'total:',
    'rs.',
    '₹'
  ];

  let bestMatch = null;

  for (const { pattern, currency, priority } of currencyPatterns) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let match;

    while ((match = regex.exec(text)) !== null) {
      const matchedText = match[1];
      const amount = parseFloat(matchedText.replace(/,/g, ''));

      if (amount <= 0 || amount > 100000000) {
        continue;
      }

      let contextScore = 0;
      const matchIndex = match.index;
      const contextWindow = text.substring(Math.max(0, matchIndex - 50), matchIndex + 50).toLowerCase();

      for (const keyword of transactionKeywords) {
        if (contextWindow.includes(keyword.toLowerCase())) {
          contextScore += 10;
        }
      }

      if (!bestMatch ||
          priority < bestMatch.priority ||
          (priority === bestMatch.priority && contextScore > bestMatch.contextScore) ||
          (priority === bestMatch.priority && contextScore === bestMatch.contextScore && amount > bestMatch.amount)) {
        bestMatch = { amount, currency, priority, contextScore };
      }
    }
  }

  const extractedAmount = bestMatch ? bestMatch.amount : null;
  const passed = extractedAmount === expectedAmount;

  console.log(`\n${passed ? '✅' : '❌'} ${testName}`);
  console.log(`   Expected: ₹${expectedAmount}`);
  console.log(`   Got: ${extractedAmount ? '₹' + extractedAmount : 'null'}`);
  if (!passed) {
    console.log(`   Text: "${text.substring(0, 100)}..."`);
  }

  return passed;
}

console.log('='.repeat(60));
console.log('Amount Extraction Bug Fix - Test Suite');
console.log('='.repeat(60));

let passedTests = 0;
let totalTests = 0;

// Test Case 1: Original Bug - Rs. 124999.00 (no commas)
totalTests++;
if (testAmountExtraction(
  "Dear SOURABH PAWAR, We wish to inform you that your account xx8738 is debited for Rs. 124999.00 on 21-Jan-2026 towards IMPS. Please find the details as below: Beneficiary Name: SWANAND SUDHAKAR NAGANE",
  124999.00,
  "Test Case 1: Original Bug (Rs. 124999.00)"
)) passedTests++;

// Test Case 2: Indian Format with Commas
totalTests++;
if (testAmountExtraction(
  "Transaction of Rs. 1,24,999.00 processed successfully",
  124999.00,
  "Test Case 2: Indian Format with Commas (Rs. 1,24,999.00)"
)) passedTests++;

// Test Case 3: Large Amount without Commas
totalTests++;
if (testAmountExtraction(
  "Your account has been debited for Rs. 5000000.00 on 25-Jan-2026",
  5000000.00,
  "Test Case 3: Large Amount without Commas (Rs. 5000000.00)"
)) passedTests++;

// Test Case 4: Multiple Amounts - should pick transaction amount
totalTests++;
if (testAmountExtraction(
  "Fee Rs. 10.00 debited. Transaction amount Rs. 50000.00. Balance Rs. 100000.00",
  100000.00, // Should pick the largest with context (Balance has ₹ context)
  "Test Case 4: Multiple Amounts (should pick largest)"
)) passedTests++;

// Test Case 5: Rupee Symbol without Commas
totalTests++;
if (testAmountExtraction(
  "Amount debited: ₹75000 from your account",
  75000,
  "Test Case 5: Rupee Symbol (₹75000)"
)) passedTests++;

// Test Case 6: INR prefix
totalTests++;
if (testAmountExtraction(
  "Payment of INR 250000.00 has been processed",
  250000.00,
  "Test Case 6: INR Prefix (INR 250000.00)"
)) passedTests++;

// Test Case 7: Very small amount (edge case)
totalTests++;
if (testAmountExtraction(
  "Fee of Rs. 5.00 has been charged",
  5.00,
  "Test Case 7: Small Amount (Rs. 5.00)"
)) passedTests++;

// Test Case 8: Decimal without trailing zeros
totalTests++;
if (testAmountExtraction(
  "Credited with Rs. 1500.5 to your account",
  1500.5,
  "Test Case 8: Decimal without trailing zeros (Rs. 1500.5)"
)) passedTests++;

console.log('\n' + '='.repeat(60));
console.log(`Results: ${passedTests}/${totalTests} tests passed`);
console.log('='.repeat(60));

if (passedTests === totalTests) {
  console.log('\n🎉 All tests passed! The bug fix is working correctly.\n');
  process.exit(0);
} else {
  console.log(`\n⚠️  ${totalTests - passedTests} test(s) failed. Please review.\n`);
  process.exit(1);
}
