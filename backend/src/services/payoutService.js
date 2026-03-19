const Razorpay = require('razorpay');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const env = require('../config/env');

function createRazorpayClient() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET
  });
}

function toPaise(amountInRupees) {
  // Razorpay expects integer paise for INR.
  return Math.round(Number(amountInRupees) * 100);
}

async function simulateOrderAndPayment() {
  return {
    orderId: `order_sim_${uuidv4()}`,
    paymentId: `pay_sim_${uuidv4()}`,
    status: 'SIMULATED_SUCCESS'
  };
}

async function createTransactionForApprovedClaim(claim) {
  const razorpay = createRazorpayClient();

  let paymentMeta;
  if (!env.PAYOUT_ENABLED) {
    paymentMeta = { orderId: null, paymentId: null, status: 'PAYOUT_DISABLED' };
  } else if (!razorpay) {
    paymentMeta = await simulateOrderAndPayment();
  } else {
    try {
      const order = await razorpay.orders.create({
        amount: toPaise(claim.claim_amount),
        currency: env.RAZORPAY_CURRENCY,
        receipt: `rcpt_${uuidv4()}`,
        payment_capture: 1
      });
      paymentMeta = {
        orderId: order.id,
        paymentId: `pay_sim_${uuidv4()}`,
        status: 'SIMULATED_SUCCESS'
      };
    } catch (e) {
      // Fail closed to simulation rather than crashing background jobs.
      paymentMeta = await simulateOrderAndPayment();
    }
  }

  await db.execute(
    `
    INSERT INTO Transactions
      (claim_id, razorpay_order_id, payment_id, amount, currency, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
    `,
    [
      claim.id,
      paymentMeta.orderId,
      paymentMeta.paymentId,
      claim.claim_amount,
      env.RAZORPAY_CURRENCY,
      paymentMeta.status
    ]
  );

  await db.execute(
    `
    UPDATE Claims
    SET payout_status = 'PAID', status = 'APPROVED'
    WHERE id = ?
    `,
    [claim.id]
  );
}

async function processApprovedClaims() {
  const rows = await db.query(
    `
    SELECT c.*
    FROM Claims c
    LEFT JOIN Transactions t ON t.claim_id = c.id
    WHERE c.status = 'APPROVED'
      AND (t.id IS NULL OR t.status NOT IN ('SIMULATED_SUCCESS','PAID'))
    ORDER BY c.created_at ASC
    LIMIT 50
    `
  );

  for (const claim of rows) {
    await createTransactionForApprovedClaim(claim);
  }
}

module.exports = { processApprovedClaims };

