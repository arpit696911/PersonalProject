const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const verifyWinner = asyncHandler(async (req, res) => {
  const { winnerId } = req.params;
  const { action } = req.body;

  if (!['approve', 'reject'].includes(action)) {
    throw new ApiError(400, "Verification action must strictly be 'approve' or 'reject'");
  }

  const targetStatus = action === 'approve' ? 'approved' : 'rejected';

  const { data: updatedWinner, error } = await supabaseAdmin
    .from('draw_winners')
    .update({ status: targetStatus, updated_at: new Date().toISOString() })
    .eq('id', winnerId)
    .in('status', ['pending_proof', 'pending_review']) 
    .select()
    .single();

  if (error || !updatedWinner) {
    throw new ApiError(400, 'Failed to strictly verify. Winner not found or not currently in a verifiable pending state.');
  }

  res.json({ message: `Winner functionally ${action}d successfully.`, winner: updatedWinner });
});

const payoutWinner = asyncHandler(async (req, res) => {
  const { winnerId } = req.params;

  const { data: updatedWinner, error } = await supabaseAdmin
    .from('draw_winners')
    .update({ status: 'paid', updated_at: new Date().toISOString() })
    .eq('id', winnerId)
    .eq('status', 'approved') 
    .select()
    .single();

  if (error || !updatedWinner) {
    throw new ApiError(400, 'Failed to strictly process payout. Security lock implies winner must physically be in an "approved" state first.');
  }

  res.json({ message: 'Winner mathematically marked as paid securely.', winner: updatedWinner });
});

module.exports = { verifyWinner, payoutWinner };
