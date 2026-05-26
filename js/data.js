// ═══════════════════════════════════════════════
// AFFIRM — data.js
// All categories and affirmations
// ═══════════════════════════════════════════════

const CATEGORIES = [
  {
    id: 'confidence',
    name: 'Confidence',
    emoji: '🦁',
    desc: 'Own your power',
  },
  {
    id: 'gratitude',
    name: 'Gratitude',
    emoji: '🌿',
    desc: 'Find beauty in today',
  },
  {
    id: 'love',
    name: 'Love',
    emoji: '🌸',
    desc: 'Open your heart',
  },
  {
    id: 'health',
    name: 'Health',
    emoji: '✨',
    desc: 'Honor your body',
  },
  {
    id: 'calm',
    name: 'Calm',
    emoji: '🌊',
    desc: 'Find your stillness',
  },
  {
    id: 'success',
    name: 'Success',
    emoji: '🌱',
    desc: 'Grow into greatness',
  },
];

const AFFIRMATIONS = {
  confidence: [
    "I am enough, exactly as I am right now.",
    "My voice matters and deserves to be heard.",
    "I trust myself to handle whatever comes my way.",
    "I walk into every room knowing I belong there.",
    "I release the need for others' approval.",
    "My confidence grows stronger with every breath.",
    "I am becoming the most powerful version of myself.",
    "I face challenges with courage and grace.",
    "I believe in my ability to figure things out.",
    "I radiate quiet confidence in everything I do.",
    "My worth is not determined by anyone's opinion of me.",
    "I am proud of how far I have come.",
    "I stand firmly in who I am.",
    "Every day I choose myself.",
    "I am exactly where I am meant to be.",
  ],

  gratitude: [
    "I am grateful for the miracle of this present moment.",
    "There is beauty around me waiting to be noticed.",
    "I choose to see the gifts woven into ordinary days.",
    "My life is filled with blessings, seen and unseen.",
    "I am thankful for the lessons hidden in hard times.",
    "Gratitude transforms what I have into abundance.",
    "I notice and appreciate the small joys of life.",
    "Today I am thankful for the simple act of breathing.",
    "My heart overflows with appreciation for this life.",
    "I find meaning in the quiet, everyday moments.",
    "Every experience I have had has shaped who I am.",
    "I am grateful for the people who believe in me.",
    "The world is richer because I am in it.",
    "I honor this day as the unique gift that it is.",
    "Gratitude is the foundation of my contentment.",
  ],

  love: [
    "I am worthy of deep and unconditional love.",
    "I love myself fully, including the parts I am still healing.",
    "Love flows freely to me and from me.",
    "I attract relationships that honor and uplift me.",
    "My heart is open to giving and receiving love.",
    "I am deserving of kindness, especially from myself.",
    "I choose to nurture the love that already lives inside me.",
    "I release relationships that no longer serve my growth.",
    "I am patient and gentle with my own heart.",
    "The love I give to myself sets the standard for all love.",
    "I forgive myself for the times I did not love myself enough.",
    "I am a magnet for warm, loving, honest connections.",
    "My capacity for love is infinite and ever-growing.",
    "I hold myself with tenderness on the hard days.",
    "I am love, and love is all I need to begin.",
  ],

  health: [
    "My body is a temple and I treat it accordingly.",
    "I nourish myself with food, rest, and kindness.",
    "Every cell in my body is moving toward wholeness.",
    "I listen to what my body needs and I honor it.",
    "I am grateful for all the ways my body shows up for me.",
    "I choose habits that make me feel alive and strong.",
    "My energy is renewing itself with every breath.",
    "I deserve rest as much as I deserve to work hard.",
    "I am getting healthier and stronger every single day.",
    "I release stress and invite calm into my body.",
    "I trust my body's innate wisdom to heal and thrive.",
    "Movement is how I celebrate what my body can do.",
    "Sleep is sacred and I protect it without guilt.",
    "I am in harmony with my body, mind, and spirit.",
    "I make choices today that my future self will thank me for.",
  ],

  calm: [
    "I breathe in peace and breathe out everything that doesn't serve me.",
    "In this moment, I am safe and all is well.",
    "I release what I cannot control and find ease.",
    "Stillness is available to me at any moment.",
    "I am the calm in any storm that surrounds me.",
    "My mind is a quiet place I can always return to.",
    "I choose peace over anxiety, again and again.",
    "Right now, in this breath, there is nothing to fear.",
    "I move through my day with patience and presence.",
    "Serenity is not a destination — it lives within me now.",
    "I let go of urgency and trust in perfect timing.",
    "My nervous system is safe, settled, and at ease.",
    "I respond to life thoughtfully, not reactively.",
    "The present moment is always enough.",
    "I am anchored in this moment, and it is enough.",
  ],

  success: [
    "I am capable of achieving everything I set my mind to.",
    "My dreams are valid and they are within my reach.",
    "I take one brave step forward, every single day.",
    "Success is not luck — it is the result of who I am becoming.",
    "I turn obstacles into stepping stones.",
    "I am building something remarkable, one day at a time.",
    "My hard work is creating a life I am proud of.",
    "I am open to abundance flowing into my life in unexpected ways.",
    "I have everything I need to begin right now.",
    "Every failure I have faced has made me more capable.",
    "I am worthy of the success I am working toward.",
    "I think big and take actions that match my vision.",
    "Opportunities seek me out because I am ready for them.",
    "I create my own luck through consistent, intentional effort.",
    "I am building momentum every time I show up.",
  ],
};

// Flatten all into a single array with category attached
// (useful for shuffle and search features)
function getAllAffirmations() {
  return Object.entries(AFFIRMATIONS).flatMap(([cat, list]) =>
    list.map((text, i) => ({ id: `${cat}-${i}`, text, category: cat }))
  );
}

function getAffirmationsByCategory(categoryId) {
  const list = AFFIRMATIONS[categoryId] || [];
  return list.map((text, i) => ({ id: `${categoryId}-${i}`, text, category: categoryId }));
}