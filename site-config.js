// Public runtime configuration for ohmyshop.
// Never place secret/service-role keys or API tokens in this file.
// In production, Cloudflare Worker overrides /site-config.js with runtime vars.
window.OHMYSHOP_CONFIG = Object.freeze({
  brandName: 'ohmyshop',
  whatsappNumber: '',
  businessEmail: 'hello@ohmyshop.in',
  supabaseUrl: '',
  supabasePublishableKey: '',
  catalogSource: 'local', // 'local' | 'supabase'
  catalogEndpoint: '/api/catalog',
  requestsEndpoint: '/api/requests',
  reviewsEndpoint: '/api/reviews',
  feedbackEndpoint: '/api/feedback'
});
