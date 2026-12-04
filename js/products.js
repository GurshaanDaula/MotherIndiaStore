// Product catalog — a mix of real-world staples and invented house items.
// "tone" is the tile background colour used in place of photography.
window.CATEGORIES = [
  { id: "puja",      name: "Puja Essentials",     icon: "🪔" },
  { id: "deities",   name: "Deities & Murtis",    icon: "🕉️" },
  { id: "incense",   name: "Incense & Fragrance", icon: "🌸" },
  { id: "herbal",    name: "Herbal & Care",       icon: "🌿" },
  { id: "grocery",   name: "Groceries & Spices",  icon: "🌶️" },
  { id: "festive",   name: "Festive & Wedding",   icon: "🎉" },
];

window.PRODUCTS = [
  // Puja Essentials
  { id: "p01", cat: "puja", name: "Brass Panchmukhi Diya", price: 24.99, emoji: "🪔", tone: "#f6d38a", featured: true, badge: "Bestseller",
    desc: "Five-wick hand-polished brass oil lamp for daily aarti and Diwali. 4.5\" tall, heavy base." },
  { id: "p02", cat: "puja", name: "Complete Puja Thali Set (7 pc)", price: 39.99, was: 49.99, emoji: "🍽️", tone: "#f2c98f", featured: true, badge: "Sale",
    desc: "Engraved brass thali with diya, kalash, incense holder, bell, kumkum bowl and spoon. Ready for any ceremony." },
  { id: "p03", cat: "puja", name: "Brass Temple Bell (Ghanti)", price: 18.50, emoji: "🔔", tone: "#efd9a4",
    desc: "Clear, long-ringing bell with Nandi handle. Used to invite divine presence during worship." },
  { id: "p04", cat: "puja", name: "Pure Desi Ghee Cotton Wicks (100)", price: 6.99, emoji: "🕯️", tone: "#fbe7c2",
    desc: "Pre-soaked round cotton batti for diyas. Smokeless, long burning." },
  { id: "p05", cat: "puja", name: "Kumkum & Haldi Twin Pack", price: 5.49, emoji: "🔴", tone: "#f4c3a8",
    desc: "Vermilion kumkum and turmeric haldi powder for tilak, rangoli and ceremonies. 100g each." },
  { id: "p06", cat: "puja", name: "Rudraksha Mala (108 + 1)", price: 32.00, emoji: "📿", tone: "#e6c7a3", badge: "Handpicked",
    desc: "Five-mukhi Nepali rudraksha beads strung on red thread for japa meditation." },

  // Deities
  { id: "d01", cat: "deities", name: "Ganesha Murti — Marble Finish", price: 59.99, emoji: "🐘", tone: "#f3e3cf", featured: true, badge: "New",
    desc: "8\" polyresin Ganesha with hand-painted gold accents. Remover of obstacles, ideal for entrances and new beginnings." },
  { id: "d02", cat: "deities", name: "Lakshmi Ji Brass Idol", price: 74.99, emoji: "🪷", tone: "#f2cf9a",
    desc: "Goddess of prosperity seated on lotus. Solid brass, 6\". A Diwali puja centrepiece." },
  { id: "d03", cat: "deities", name: "Radha Krishna Framed Art", price: 44.00, emoji: "🦚", tone: "#cfe0d4",
    desc: "Gold-foil print in carved wooden frame, 12\" × 16\". Ready to hang." },
  { id: "d04", cat: "deities", name: "Shiva Lingam with Yoni Base", price: 36.50, emoji: "🔱", tone: "#d9d4cf",
    desc: "Black stone lingam on brass yoni. 4\" — suitable for home abhishekam." },
  { id: "d05", cat: "deities", name: "Hanuman Ji Wall Hanging", price: 28.99, emoji: "🙏", tone: "#f4c49b",
    desc: "Lightweight metal wall plaque in antique finish. Protection and strength for the home." },

  // Incense & Fragrance
  { id: "i01", cat: "incense", name: "Cycle Three-in-One Agarbatti", price: 7.99, emoji: "🌸", tone: "#f1d5e0", featured: true, badge: "Bestseller",
    desc: "The classic household incense — three fragrances in one box. 120 sticks." },
  { id: "i02", cat: "incense", name: "Hem Sandalwood Incense (6 pack)", price: 9.99, emoji: "🪵", tone: "#ead2b6",
    desc: "Warm sandal-scented hexagonal packs, 20 sticks each." },
  { id: "i03", cat: "incense", name: "Pure Camphor Tablets (Kapoor)", price: 8.49, emoji: "🤍", tone: "#eef0f2",
    desc: "Bhimseni-style camphor for aarti. Burns clean with no residue. 200g jar." },
  { id: "i04", cat: "incense", name: "Mysore Sandal Attar — 10ml", price: 22.00, emoji: "🧴", tone: "#e7d3b5",
    desc: "Alcohol-free roll-on perfume oil of pure sandalwood. Traditional, long-lasting." },
  { id: "i05", cat: "incense", name: "Main Street Rose Dhoop Cones", price: 6.49, emoji: "🌹", tone: "#f3c6c6",
    desc: "Our house-blend rose and guggul dhoop cones, hand-rolled for Mother India. 40 cones." },

  // Herbal & Personal Care
  { id: "h01", cat: "herbal", name: "Mysore Sandal Soap (3 pack)", price: 8.99, emoji: "🧼", tone: "#f3e2b8", featured: true,
    desc: "Made with pure sandalwood oil since 1916. A Punjabi Market favourite." },
  { id: "h02", cat: "herbal", name: "Dabur Chyawanprash — 1kg", price: 16.99, emoji: "🍯", tone: "#d6b48f",
    desc: "Ayurvedic amla-based herbal jam for immunity and energy." },
  { id: "h03", cat: "herbal", name: "Parachute Coconut Oil — 500ml", price: 9.49, emoji: "🥥", tone: "#e8efe5",
    desc: "100% pure coconut oil for hair, skin and cooking." },
  { id: "h04", cat: "herbal", name: "Vicco Turmeric Cream", price: 7.49, emoji: "✨", tone: "#f7dd8f",
    desc: "Ayurvedic turmeric skin cream with sandalwood oil. 70g." },
  { id: "h05", cat: "herbal", name: "Neem & Tulsi Herbal Datun (Pack of 12)", price: 5.99, emoji: "🌿", tone: "#d4e6c6",
    desc: "Natural neem twig toothbrushes, harvested and dried. A traditional oral-care ritual." },
  { id: "h06", cat: "herbal", name: "Amla Reetha Shikakai Hair Wash", price: 11.99, emoji: "🫧", tone: "#dfe7cf",
    desc: "Our house-label herbal powder shampoo, blended in small batches. 250g." },

  // Groceries & Spices
  { id: "g01", cat: "grocery", name: "MDH Garam Masala — 100g", price: 4.99, emoji: "🌶️", tone: "#e9b18e",
    desc: "Aromatic North Indian spice blend for curries and dals." },
  { id: "g02", cat: "grocery", name: "Kashmiri Saffron (Kesar) — 1g", price: 14.99, emoji: "🌼", tone: "#f8cf8a", featured: true, badge: "Premium",
    desc: "Grade-A Mongra saffron threads for kheer, biryani and prasad." },
  { id: "g03", cat: "grocery", name: "Haldiram's Soan Papdi — 500g", price: 7.99, emoji: "🍬", tone: "#f4e1b5",
    desc: "Flaky cardamom sweet — the classic festive gift box." },
  { id: "g04", cat: "grocery", name: "Organic Jaggery (Gur) Block", price: 5.49, emoji: "🟫", tone: "#d6a874",
    desc: "Unrefined sugarcane jaggery from Punjab. 1kg." },
  { id: "g05", cat: "grocery", name: "Wagh Bakri Masala Chai — 250g", price: 8.49, emoji: "☕", tone: "#d9b99a",
    desc: "Strong CTC tea blended with cardamom, ginger and spices." },

  // Festive & Wedding
  { id: "f01", cat: "festive", name: "Marigold Toran Garland (5 ft)", price: 19.99, emoji: "🌼", tone: "#fbd68a", featured: true, badge: "Diwali",
    desc: "Reusable artificial genda phool door hanging with bells. Brightens any entrance." },
  { id: "f02", cat: "festive", name: "Rangoli Colour Kit (10 shades)", price: 15.99, emoji: "🎨", tone: "#e9cdf0",
    desc: "Vibrant powder colours with stencils and funnel tools." },
  { id: "f03", cat: "festive", name: "Clay Diyas — Hand-Painted (12)", price: 13.99, emoji: "🪔", tone: "#f2b893", badge: "Diwali",
    desc: "Terracotta diyas painted with mirror and dot work. Festival-ready." },
  { id: "f04", cat: "festive", name: "Wedding Kalire Pair", price: 64.99, emoji: "💛", tone: "#f8e3a8",
    desc: "Gold-tone umbrella kalire for the Punjabi bride's chooda ceremony." },
  { id: "f05", cat: "festive", name: "Red & White Bridal Chooda", price: 49.99, emoji: "❤️", tone: "#f2b8b8", featured: true,
    desc: "Traditional ivory and red bangle set, 21 pieces. Sizes 2.4–2.8 available in store." },
  { id: "f06", cat: "festive", name: "Navratri Garba Dandiya Sticks (Pair)", price: 9.99, emoji: "🥢", tone: "#cfe2f2",
    desc: "Lacquered wooden dandiya with mirror and tassel work." },
];

window.findProduct = (id) => window.PRODUCTS.find((p) => p.id === id);
window.categoryName = (id) => (window.CATEGORIES.find((c) => c.id === id) || {}).name || id;
