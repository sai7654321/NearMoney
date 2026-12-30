export const SAFE_SPOTS = [
  'Indiranagar Metro Gate 2',
  'Third Wave Coffee, 12th Main',
  'CMH Road HDFC ATM Plaza',
  'BDA Complex Main Entrance',
  'Defence Colony Park Gate 1',
  '100ft Rd Signal Book Store',
  'Campus Canteen Counter',
  'Metro Entry A Security Desk',
];

// Do not seed sample profiles; requests should come only from real user activity.
export const INITIAL_REQUESTS = [];
export const INITIAL_HISTORY = [];

// Remove demo profiles previously saved in this browser's local storage.
export const LEGACY_DEMO_REQUEST_IDS = [
  'req-ananya',
  'req-rohan',
  'req-karthik',
  'req-meera',
  'req-vikram',
  'req-siddharth',
  'req-priya',
  'req-arjun',
  'req-divya',
];

export const QUICK_CHAT_CHIPS = [
  "I'm on my way!",
  'Reached the spot',
  'Wearing a blue shirt',
  'Ready with exact amount',
];

export function getSimulatedReply(text, match) {
  const lower = text.toLowerCase();
  if (lower.includes('way') || lower.includes('coming') || lower.includes('eta')) {
    return `Awesome, I'm heading to ${match.spot} too — should be there in 2 mins!`;
  }
  if (lower.includes('reached') || lower.includes('here') || lower.includes('arrived')) {
    return `Perfect! I can see ${match.spot}, waving near the entrance. Ready when you are.`;
  }
  if (lower.includes('shirt') || lower.includes('wear') || lower.includes('look')) {
    return "Got it! I'm wearing a grey hoodie and carrying a black backpack.";
  }
  if (lower.includes('otp') || lower.includes('code')) {
    return `I'll share the handover OTP once we verify the ₹${match.amount.toLocaleString('en-IN')} exchange!`;
  }
  if (lower.includes('ready') || lower.includes('exact') || lower.includes('cash') || lower.includes('upi')) {
    return 'Great, same here! Let’s meet right under the bright light / CCTV area.';
  }
  return `Sounds good! See you at ${match.spot}. Verify the amount before sharing the OTP.`;
}

export const RATING_TAGS = [
  'Super punctual',
  'Smooth handover',
  'Polite & friendly',
  'Exact notes',
  'Safe spot',
];
