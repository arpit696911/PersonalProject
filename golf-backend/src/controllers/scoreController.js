const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const getScores = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  
  // PRD: "Scores are displayed in reverse chronological order (most recent first)"
  const { data: scores, error } = await supabaseAdmin
    .from('scores')
    .select('*')
    .eq('user_id', userId)
    .order('date_played', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw new ApiError(500, error.message);
  
  res.json({ scores });
});

const submitScore = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { score_value, date_played } = req.body; // Validation guaranteed by upstream middleware

  // Insert new score. The PostgreSQL trigger 'enforce_score_limit' 
  // guarantees that the total never exceeds 5 at the DB level seamlessly.
  const { error: insertError } = await supabaseAdmin
    .from('scores')
    .insert([{ user_id: userId, score_value, date_played }]);

  if (insertError) throw new ApiError(500, insertError.message);

  res.status(201).json({ message: 'Score added successfully. Database trigger enforced rolling window.' });
});

module.exports = { getScores, submitScore };
