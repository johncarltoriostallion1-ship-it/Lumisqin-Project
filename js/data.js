/* =====================================================================
   LUMISQIN — product & bundle data (edit prices here only)
   After Jan 31, 2027: set each `price` back to its `srp`.
   ===================================================================== */
const LUMI = {
  contact: {
    phone: "0998-543-1942",
    phoneRaw: "09985431942",
    phoneIntl: "+639985431942",
    email: "lumisqin@gmail.com",
    facebook: "https://www.facebook.com/profile.php?id=61596970002006",
    messenger: "https://m.me/61596970002006"
  },
  gcash: { qr: "assets/gcash-qr.png", name: "KA******E J* A.", number: "0998-543-1942" },
  promoEnds: "2027-01-31T23:59:59+08:00",

  products: [
    {
      id: "cleansing-milk", specs: [["100 mL","Size"],["Oat","Care"],["AM + PM","Use"],["Milk","Texture"]], cat: "skincare", badge: "Gentle",
      name: "Hypoallergenic Cleansing Milk", short: "Cleansing Milk",
      size: "100 mL", price: 149, srp: 179,
      img: "assets/cleansing-bestseller.jpg", imgs: ["assets/cleansing-bestseller.jpg", "assets/promo-cleansing.jpg", "assets/cleansing-milk.jpg"],
      tags: "Gently Cleanses · Deep Comfort · Oat Care",
      desc: "Gently purifies, deeply comforts. This ultra-gentle wash clears away daily impurities to leave skin beautifully soft and smooth.",
      benefits: ["Gently cleanses and removes impurities", "Deep comfort for everyday use", "Oat care + hydration", "Leaves skin healthy-looking, never tight"],
      how: "Massage a small amount onto damp skin in circular motions for 30–60 seconds. Rinse with lukewarm water and pat dry. Use morning and night.",
      good: "Everyday cleansing, dry or sensitive-feeling skin, makeup removal."
    },
    {
      id: "niacinamide", specs: [["15 mL","Size"],["10%","Niacinamide"],["AM + PM","Use"],["2–3","Drops"]], cat: "skincare", badge: "10% Niacinamide",
      name: "Niacinamide Serum", short: "Niacinamide Serum",
      size: "15 mL", price: 149, srp: 179,
      img: "assets/promo-niacinamide.jpg", imgs: ["assets/promo-niacinamide.jpg", "assets/niacinamide.jpg"],
      tags: "Renew · Hydrate · Even Tone · Pore-Refining",
      desc: "Give dull, uneven-looking skin a fresh glow. Formulated with 10% niacinamide, it helps brighten and even out skin tone while minimizing the appearance of pores for a smoother complexion.",
      benefits: ["Brightens skin tone", "Refines the look of pores", "Deep hydration", "Helps even out skin texture"],
      how: "After cleansing, apply 2–3 drops to face and neck. Pat gently until absorbed. Follow with Glass Skin Serum, and sunscreen in the morning.",
      good: "Dull skin, uneven tone, visible pores, oily T-zone."
    },
    {
      id: "glass-skin", specs: [["15 mL","Size"],["Glow","Finish"],["AM + PM","Use"],["Pump","Bottle"]], cat: "skincare", badge: "Glass Skin Effect",
      name: "Glass Skin Serum", short: "Glass Skin Serum",
      size: "15 mL", price: 229, srp: 249,
      img: "assets/promo-glass.jpg", imgs: ["assets/promo-glass.jpg", "assets/glass-skin.jpg"],
      tags: "Brighten · Hydrate · Glow · Skin Clarity",
      desc: "Reveal your natural, dewy glow. This hydrating serum improves skin smoothness and clarity for a brighter, healthier-looking face.",
      benefits: ["Enhances radiance", "Deep hydration", "Improves skin clarity", "Smoother, healthier-looking skin"],
      how: "After cleansing (and Niacinamide Serum, if layering), pump a small amount and press gently into skin. Use morning and night.",
      good: "Dehydrated skin, lack of glow, that dewy finish before events."
    },
    {
      id: "slimming-coffee", specs: [["210 g","Pouch"],["10 × 21 g","Sachets"],["Stevia","Sweetener"],["30 min","Before meal"]], cat: "wellness", badge: "With Stevia",
      name: "Slimming Coffee", short: "Slimming Coffee",
      size: "210 g (21 g × 10 sachets)", price: 269, srp: 299,
      img: "assets/coffee-promo.jpg", imgs: ["assets/coffee-promo.jpg", "assets/slimming-coffee.jpg", "assets/coffee-ad.jpg"],
      tags: "Coffee Blend · With Stevia · Body Wellness",
      desc: "Savor a rich, aromatic coffee blend naturally sweetened with stevia. Each pouch comes with 10 individual sachets for an easy, perfect morning cup.",
      benefits: ["Body wellness support", "Sweetened with stevia (natural sweetener)", "Premium coffee blend", "10 individual sachets per pouch"],
      how: "Mix one sachet with a cup of hot water and stir well. Best enjoyed 30 minutes before your first meal. Stay well-hydrated throughout the day.",
      good: "Coffee lovers who want a lighter, stevia-sweetened daily cup.",
      note: "Not intended to diagnose, treat, cure or prevent any disease. Consult your doctor if pregnant, nursing, or with a medical condition."
    }
  ],

  bundles: [
    {
      id: "ultimate-glow-slim", cat: "bundle", badge: "Best Value",
      name: "Ultimate Glow & Slim Set", short: "Ultimate Glow & Slim Set",
      price: 999, srp: 1205, img: "assets/bundle-ultimate-glow-slim.jpg",
      contains: [["cleansing-milk", 1], ["niacinamide", 1], ["glass-skin", 1], ["slimming-coffee", 2]],
      tags: "Complete Beauty & Wellness Bundle",
      desc: "Everything LUMISQIN in one set — your full 3-step skincare routine plus two pouches of Slimming Coffee for your daily wellness ritual.",
      best: "The complete beauty + wellness routine"
    },
    {
      id: "complete-glow", cat: "bundle", badge: "Full Routine",
      name: "Complete Glow Set", short: "Complete Glow Set",
      price: 499, srp: 607, img: "assets/bundle-complete-glow.jpg",
      contains: [["cleansing-milk", 1], ["niacinamide", 1], ["glass-skin", 1]],
      tags: "Cleansing + Brightening + Glass Skin",
      desc: "Our full 3-step skincare routine: cleanse, brighten and glow. Three products made to work together, morning and night.",
      best: "A full 3-step skincare routine"
    },
    {
      id: "slimming-starter", cat: "bundle",
      name: "Slimming Starter Bundle", short: "Slimming Starter Bundle",
      price: 519, srp: 598, img: "assets/bundle-slimming-starter.jpg",
      contains: [["slimming-coffee", 2]],
      tags: "2 Pouches Slimming Coffee",
      desc: "Two pouches of Slimming Coffee with stevia to keep your daily coffee ritual going.",
      best: "Daily coffee drinkers"
    },
    {
      id: "ultimate-glow-duo", cat: "bundle",
      name: "Ultimate Glow Duo", short: "Ultimate Glow Duo",
      price: 369, srp: 428, img: "assets/bundle-ultimate-glow-duo.jpg",
      contains: [["niacinamide", 1], ["glass-skin", 1]],
      tags: "Niacinamide + Glass Skin Serum",
      desc: "Our two serums together — Niacinamide Serum to brighten and refine, Glass Skin Serum to hydrate and glow.",
      best: "Serum lovers who want maximum glow"
    },
    {
      id: "radiance-duo", cat: "bundle",
      name: "Radiance Duo", short: "Radiance Duo",
      price: 369, srp: 428, img: "assets/bundle-radiance-duo.jpg",
      contains: [["cleansing-milk", 1], ["glass-skin", 1]],
      tags: "Cleansing + Glow Essentials",
      desc: "Cleansing Milk and Glass Skin Serum for clean, clear and radiant skin.",
      best: "Clear, radiant skin"
    },
    {
      id: "daily-glow-duo", cat: "bundle",
      name: "Daily Glow Duo", short: "Daily Glow Duo",
      price: 289, srp: 358, img: "assets/bundle-daily-glow-duo.jpg",
      contains: [["cleansing-milk", 1], ["niacinamide", 1]],
      tags: "Cleansing + Brightening Essentials",
      desc: "Cleansing Milk and Niacinamide Serum — the easiest way to start your LUMISQIN routine.",
      best: "First-timers — the easiest start"
    }
  ]
};
LUMI.all = [...LUMI.products, ...LUMI.bundles];
LUMI.find = id => LUMI.all.find(p => p.id === id);
LUMI.peso = n => "₱" + Number(n).toLocaleString("en-PH");
