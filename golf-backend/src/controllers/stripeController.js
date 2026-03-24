const stripe = require('../config/stripe');
const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const handleWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    throw new ApiError(400, `Webhook Signature Error securely isolated: ${err.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      
      if (session.mode === 'subscription') {
        const userId = session.client_reference_id || session.metadata?.user_id;
        if (userId) {
          await supabaseAdmin.from('subscriptions').upsert({
            user_id: userId,
            stripe_customer_id: session.customer,
            stripe_subscription_id: session.subscription,
            status: session.payment_status === 'paid' ? 'active' : 'incomplete', 
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id' });
        }
      } 
      else if (session.mode === 'payment' && session.metadata?.type === 'independent_donation') {
           const userId = session.metadata?.user_id || null;
           const charityId = session.metadata?.charity_id;
           if (charityId) {
              await supabaseAdmin.from('charity_ledger').insert({
                  charity_id: charityId,
                  user_id: userId,
                  amount: (session.amount_total / 100).toFixed(2),
                  type: 'independent_donation',
                  stripe_payment_intent_id: session.payment_intent
              });
           }
      }
      break;
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object;
      const { data: subData } = await supabaseAdmin
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_customer_id', subscription.customer)
        .single();

      if (subData) {
        await supabaseAdmin.from('subscriptions').update({
          stripe_subscription_id: subscription.id,
          plan_interval: subscription.items.data[0].plan.interval,
          status: subscription.status,
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          updated_at: new Date().toISOString()
        }).eq('user_id', subData.user_id);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      const { data: subData } = await supabaseAdmin
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_customer_id', subscription.customer)
        .single();

      if (subData) {
        await supabaseAdmin.from('subscriptions').update({
          status: 'canceled', 
          updated_at: new Date().toISOString()
        }).eq('user_id', subData.user_id);
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      if (invoice.subscription) {
        const { data: subData } = await supabaseAdmin
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', invoice.customer)
          .single();

        if (subData) {
          await supabaseAdmin.from('subscriptions').update({
            status: 'past_due',
            updated_at: new Date().toISOString()
          }).eq('user_id', subData.user_id);
        }
      }
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object;
      if (invoice.subscription) {
         const { data: subData } = await supabaseAdmin
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', invoice.customer)
          .single();
          
         if (subData) {
            const { data: profile } = await supabaseAdmin
              .from('profiles')
              .select('selected_charity_id, charity_percentage')
              .eq('id', subData.user_id)
              .single();
              
            if (profile && profile.selected_charity_id) {
               const charityCut = Math.floor(invoice.amount_paid * (profile.charity_percentage / 100));
               
               if (charityCut > 0) {
                   await supabaseAdmin.from('charity_ledger').insert({
                       charity_id: profile.selected_charity_id,
                       user_id: subData.user_id,
                       amount: (charityCut / 100).toFixed(2),
                       type: 'subscription_split'
                   });
               }
            }
         }
      }
      break;
    }
  }

  res.status(200).json({ received: true });
});

module.exports = { handleWebhook };
