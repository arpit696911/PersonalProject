const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const requireActiveSubscription = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Missing or invalid authorization header');
  }

  const token = authHeader.split(' ')[1];
  
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const { data: subscription, error: subError } = await supabaseAdmin
    .from('subscriptions')
    .select('status, current_period_end')
    .eq('user_id', user.id)
    .single();

  if (subError || !subscription || subscription.status !== 'active') {
    throw new ApiError(403, 'Active subscription physically required to access this feature');
  }

  if (subscription.current_period_end) {
    const periodEnd = new Date(subscription.current_period_end);
    periodEnd.setHours(periodEnd.getHours() + 24);
    if (new Date() > periodEnd) {
      throw new ApiError(403, 'Subscription billing computationally expired.');
    }
  }

  req.user = user;
  next();
});

const requireAdmin = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) throw new ApiError(401, 'Unauthorized');

  const token = authHeader.split(' ')[1];
  
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) throw new ApiError(401, 'Invalid token context');

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    throw new ApiError(403, 'Admin privileges strictly required');
  }
  
  req.admin = user;
  next();
});

module.exports = { requireActiveSubscription, requireAdmin };
