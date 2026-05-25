import type { ExtractedProduct } from "@/lib/types";

/**
 * Realistic earbuds fixture data.
 * Sources, specs, and prices reflect publicly reported information from 2026
 * review outlets (Tom's Guide, PCMag, RTINGS, SoundGuys, The Verge).
 * In production these are produced by ProductExtractionAgent from real pages.
 */
export const earbudsFixtures: ExtractedProduct[] = [
  {
    name: "Apple AirPods Pro 3",
    brand: "Apple",
    category: "wireless-earbuds",
    priceRange: "$249 / £229",
    imageUrl:
      "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&w=600",
    productUrl: "https://www.apple.com/airpods-pro/",
    keySpecs: {
      ANC: "Yes (improved over Pro 2)",
      Drivers: "Custom Apple driver",
      Battery: "6h (buds) / 30h (case)",
      Charging: "USB-C, MagSafe, Qi",
      "Water Resistance": "IP54",
      Codecs: "AAC, Apple Lossless (with Vision Pro)",
      Weight: "5.3g per bud",
    },
    pros: [
      "Best-in-class iPhone integration and pairing",
      "Strong active noise cancellation",
      "Hearing-aid and conversation features",
      "Comfortable fit with multiple tip sizes",
    ],
    cons: [
      "Limited Android support",
      "No high-bitrate codec for Android users",
      "Price has crept up vs. Pro 2",
    ],
    bestFor: ["Best for iPhone", "Editor's Pick"],
    sources: [
      {
        title: "AirPods Pro 3 review — Tom's Guide",
        url: "https://www.tomsguide.com/us/best-wireless-earbuds,review-6160.html",
        type: "review",
        extractedClaim:
          "Tom's Guide names the AirPods Pro 3 their favorite wireless earbuds in 2026.",
      },
      {
        title: "PCMag — Best Wireless Earbuds 2026",
        url: "https://www.pcmag.com/picks/airpod-alternatives-the-best-true-wireless-earbuds",
        type: "review",
        extractedClaim:
          "PCMag awards the AirPods Pro 3 Editors' Choice for iPhone users.",
      },
      {
        title: "Apple — AirPods Pro",
        url: "https://www.apple.com/airpods-pro/",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and pricing.",
      },
    ],
  },
  {
    name: "Bose QuietComfort Ultra Earbuds (2nd Gen)",
    brand: "Bose",
    category: "wireless-earbuds",
    priceRange: "$299 / £299",
    imageUrl:
      "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&w=600",
    productUrl:
      "https://www.bose.com/c/earbuds/quietcomfort-ultra-earbuds",
    keySpecs: {
      ANC: "Class-leading",
      Battery: "6h (buds) / 24h (case)",
      Charging: "USB-C, Qi wireless",
      "Water Resistance": "IPX4",
      Codecs: "SBC, AAC, aptX Adaptive (Snapdragon Sound)",
      "Spatial Audio": "Bose Immersive Audio",
      Weight: "6.2g per bud",
    },
    pros: [
      "Best active noise cancellation in any earbud",
      "Excellent call clarity",
      "aptX Adaptive for Android",
      "Customisable EQ in app",
    ],
    cons: [
      "Bulkier than rivals",
      "Battery life trails the leaders",
      "Premium price",
    ],
    bestFor: ["Best Noise Cancellation", "Best for Android"],
    sources: [
      {
        title: "SoundGuys — Best Noise Cancelling Earbuds 2026",
        url: "https://www.soundguys.com/best-noise-cancelling-wireless-earbuds-27207/",
        type: "review",
        extractedClaim:
          "SoundGuys lists the Bose QuietComfort Ultra 2 as the best ANC pick for Android.",
      },
      {
        title: "PCMag — Best Wireless Earbuds 2026",
        url: "https://www.pcmag.com/picks/airpod-alternatives-the-best-true-wireless-earbuds",
        type: "review",
        extractedClaim:
          "PCMag highlights its top-notch noise cancellation across platforms.",
      },
      {
        title: "Bose — QuietComfort Ultra Earbuds",
        url: "https://www.bose.com/c/earbuds/quietcomfort-ultra-earbuds",
        type: "manufacturer",
        extractedClaim: "Official specifications and price from Bose.",
      },
    ],
  },
  {
    name: "Sony WF-1000XM6",
    brand: "Sony",
    category: "wireless-earbuds",
    priceRange: "$299 / £279",
    imageUrl:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&w=600",
    productUrl:
      "https://electronics.sony.com/audio/headphones/all-headphones/p/wf1000xm6",
    keySpecs: {
      ANC: "Excellent",
      Battery: "8h ANC / 24h with case",
      Charging: "USB-C, Qi wireless",
      "Water Resistance": "IPX4",
      Codecs: "SBC, AAC, LDAC, LC3",
      "Multipoint": "Yes",
      Weight: "5.4g per bud",
    },
    pros: [
      "Audiophile-grade tuning with LDAC support",
      "Strong ANC, only beaten by Bose",
      "Excellent app with parametric EQ",
      "Great call quality",
    ],
    cons: [
      "Touch controls can be fussy",
      "Stems missing — no in-ear pinch like AirPods",
      "Premium price",
    ],
    bestFor: ["Best Sound Quality", "Best Overall"],
    sources: [
      {
        title: "Mashable — 9 best earbuds of 2026",
        url: "https://mashable.com/article/best-earbuds",
        type: "review",
        extractedClaim:
          "Mashable selects the Sony WF-1000XM6 among the top earbuds in 2026.",
      },
      {
        title: "PCMag — Best Wireless Earbuds 2026",
        url: "https://www.pcmag.com/picks/airpod-alternatives-the-best-true-wireless-earbuds",
        type: "review",
        extractedClaim:
          "PCMag praises the WF-1000XM6 for audiophile-friendly sound.",
      },
      {
        title: "Sony — WF-1000XM6",
        url: "https://electronics.sony.com/audio/headphones/all-headphones/p/wf1000xm6",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Technics EAH-AZ100",
    brand: "Technics",
    category: "wireless-earbuds",
    priceRange: "$299 / £259",
    imageUrl:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&w=600",
    productUrl: "https://www.technics.com/global/headphones.html",
    keySpecs: {
      ANC: "Very good",
      Battery: "10h ANC / 28h with case",
      Charging: "USB-C, Qi wireless",
      "Water Resistance": "IPX4",
      Codecs: "SBC, AAC, LDAC, aptX Lossless",
      "Spatial Audio": "Yes",
      Weight: "5.9g per bud",
    },
    pros: [
      "Reference-grade sound — magnetic-fluid driver",
      "Excellent multipoint with three devices",
      "Best-in-class call clarity",
      "Long battery life",
    ],
    cons: [
      "Less recognised brand than Apple/Sony/Bose",
      "App could be more polished",
      "Eartip selection is conservative",
    ],
    bestFor: ["Best for Audiophiles", "Best Battery"],
    sources: [
      {
        title: "Rolling Stone — Best Earbuds 2026",
        url: "https://www.rollingstone.com/product-recommendations/electronics/best-earbuds-2026-rolling-stone-audio-awards-1235516164/",
        type: "review",
        extractedClaim:
          "Rolling Stone names the Technics EAH-AZ100 the earbuds to beat for sound quality.",
      },
      {
        title: "Technics — EAH-AZ100",
        url: "https://www.technics.com/global/headphones.html",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Google Pixel Buds 2a",
    brand: "Google",
    category: "wireless-earbuds",
    priceRange: "$129 / £119",
    imageUrl:
      "https://images.unsplash.com/photo-1626274925761-c5fef5d39e7d?auto=format&w=600",
    productUrl: "https://store.google.com/product/pixel_buds_2a",
    keySpecs: {
      ANC: "Yes (entry-level)",
      Battery: "7h ANC / 24h with case",
      Charging: "USB-C",
      "Water Resistance": "IP54",
      Codecs: "SBC, AAC",
      "Multipoint": "Yes",
      Weight: "4.7g per bud",
    },
    pros: [
      "Excellent value with ANC",
      "Tight Android/Pixel integration",
      "Lightweight and comfortable",
      "Find My Device and fast pairing",
    ],
    cons: [
      "Sound is good not great",
      "ANC weaker than flagships",
      "No wireless charging case",
    ],
    bestFor: ["Best Budget", "Best for Android value"],
    sources: [
      {
        title: "Wired — Best Wireless Earbuds 2026",
        url: "https://www.wired.com/gallery/best-wirefree-earbuds/",
        type: "review",
        extractedClaim:
          "Wired adds the Pixel Buds 2a as a strong Android-ecosystem pick.",
      },
      {
        title: "Google Store — Pixel Buds 2a",
        url: "https://store.google.com/product/pixel_buds_2a",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "EarFun Air Pro 4+",
    brand: "EarFun",
    category: "wireless-earbuds",
    priceRange: "$99 / £89",
    imageUrl:
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&w=600",
    productUrl: "https://www.myearfun.com/",
    keySpecs: {
      ANC: "Yes (good for the price)",
      Battery: "9h ANC / 30h with case",
      Charging: "USB-C, Qi wireless",
      "Water Resistance": "IPX5",
      Codecs: "SBC, AAC, LDAC, aptX Lossless",
      "Multipoint": "Yes",
      Weight: "4.8g per bud",
    },
    pros: [
      "Outpaces every rival around $100",
      "Surprisingly capable ANC",
      "LDAC + aptX Lossless support",
      "Long battery life",
    ],
    cons: [
      "App less refined than big brands",
      "Build feels plasticky",
      "Mic quality is just OK",
    ],
    bestFor: ["Best Value", "Best Budget"],
    sources: [
      {
        title: "PCMag — Best Wireless Earbuds 2026",
        url: "https://www.pcmag.com/picks/the-best-noise-cancelling-headphones",
        type: "review",
        extractedClaim:
          "PCMag highlights the EarFun Air Pro 4+ as the best around $100.",
      },
      {
        title: "EarFun — Air Pro 4+",
        url: "https://www.myearfun.com/",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Shokz OpenRun Pro 2",
    brand: "Shokz",
    category: "open-ear",
    priceRange: "$179 / £159",
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&w=600",
    productUrl: "https://shokz.com/products/openrunpro2",
    keySpecs: {
      Type: "Bone conduction / open-ear",
      Battery: "12h",
      Charging: "USB-C magnetic",
      "Water Resistance": "IP55",
      Codecs: "SBC",
      Weight: "30g (whole headset)",
    },
    pros: [
      "Full situational awareness — safe for road running",
      "Secure fit doesn't move during workouts",
      "Long battery life",
      "Comfortable for long sessions",
    ],
    cons: [
      "Sound quality can't match in-ear",
      "Sound leaks in quiet rooms",
      "Pricey for an open-ear design",
    ],
    bestFor: ["Best for Running", "Best for Workouts"],
    sources: [
      {
        title: "PCMag — Best Wireless Earbuds 2026",
        url: "https://www.pcmag.com/picks/airpod-alternatives-the-best-true-wireless-earbuds",
        type: "review",
        extractedClaim:
          "PCMag picks the OpenRun Pro 2 for users who need environmental awareness.",
      },
      {
        title: "Shokz — OpenRun Pro 2",
        url: "https://shokz.com/products/openrunpro2",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
];
