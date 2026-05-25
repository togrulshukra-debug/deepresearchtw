import type { ExtractedProduct } from "@/lib/types";

/**
 * Realistic laptops fixture data, mid-2026.
 * Mix of student/productivity, creator, and gaming/creator hybrid.
 */
export const laptopsFixtures: ExtractedProduct[] = [
  {
    name: "Apple MacBook Air 13 (M4)",
    brand: "Apple",
    category: "laptop",
    priceRange: "$1,099 / £1,099",
    imageUrl:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&w=600",
    productUrl: "https://www.apple.com/macbook-air/",
    keySpecs: {
      CPU: "Apple M4 (10-core)",
      GPU: "10-core integrated",
      RAM: "16 GB unified (base)",
      Storage: "256 GB SSD (base)",
      Display: "13.6\" Liquid Retina, 500 nits",
      Battery: "Up to 18h video playback",
      Weight: "1.24 kg",
      Ports: "2× Thunderbolt 4, MagSafe, headphone",
    },
    pros: [
      "Outstanding battery life",
      "Silent fanless design",
      "Excellent build and trackpad",
      "Strong CPU for the price",
    ],
    cons: [
      "Only 2 USB-C ports",
      "Pricey storage upgrades",
      "Limited gaming library",
    ],
    bestFor: ["Best for Students", "Best Battery Life"],
    sources: [
      {
        title: "The Verge — MacBook Air M4 review",
        url: "https://www.theverge.com/24149521/apple-macbook-air-m4-review",
        type: "review",
        extractedClaim:
          "The Verge calls the M4 Air the best mainstream laptop you can buy.",
      },
      {
        title: "Apple — MacBook Air",
        url: "https://www.apple.com/macbook-air/",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Apple MacBook Pro 14 (M4 Pro)",
    brand: "Apple",
    category: "laptop",
    priceRange: "$1,999 / £1,999",
    imageUrl:
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&w=600",
    productUrl: "https://www.apple.com/macbook-pro/",
    keySpecs: {
      CPU: "Apple M4 Pro (12-core)",
      GPU: "16-core integrated",
      RAM: "24 GB unified (base)",
      Storage: "512 GB SSD (base)",
      Display: "14.2\" Liquid Retina XDR, mini-LED, 120 Hz",
      Battery: "Up to 22h video playback",
      Weight: "1.55 kg",
      Ports: "3× Thunderbolt 5, HDMI, SDXC, MagSafe",
    },
    pros: [
      "Class-leading display",
      "Massive battery life under load",
      "Excellent for video editing and code",
      "Great speakers and webcam",
    ],
    cons: [
      "Expensive, especially with upgrades",
      "Heavier than the Air",
      "Limited gaming",
    ],
    bestFor: ["Best for Video Editing", "Best Premium Pick"],
    sources: [
      {
        title: "Tom's Guide — MacBook Pro M4 review",
        url: "https://www.tomsguide.com/reviews/macbook-pro-m4-review",
        type: "review",
        extractedClaim:
          "Tom's Guide rates the MacBook Pro 14 M4 the best premium laptop.",
      },
      {
        title: "Apple — MacBook Pro",
        url: "https://www.apple.com/macbook-pro/",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Dell XPS 13 (2026)",
    brand: "Dell",
    category: "laptop",
    priceRange: "$1,299 / £1,299",
    imageUrl:
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&w=600",
    productUrl: "https://www.dell.com/en-us/shop/dell-laptops/xps-13",
    keySpecs: {
      CPU: "Intel Core Ultra 7 (Series 2)",
      GPU: "Intel Arc integrated",
      RAM: "16 GB LPDDR5X",
      Storage: "512 GB SSD",
      Display: "13.4\" OLED touch, 3K, 120 Hz",
      Battery: "Up to 13h",
      Weight: "1.18 kg",
      Ports: "2× Thunderbolt 4",
    },
    pros: [
      "Stunning OLED display",
      "Premium build, very portable",
      "Excellent keyboard",
      "AI features via NPU",
    ],
    cons: [
      "Battery life trails MacBook Air",
      "Hidden function row is divisive",
      "Limited port selection",
    ],
    bestFor: ["Best Windows Ultrabook", "Best Display"],
    sources: [
      {
        title: "PCMag — Dell XPS 13 review",
        url: "https://www.pcmag.com/reviews/dell-xps-13-2026",
        type: "review",
        extractedClaim:
          "PCMag awards the XPS 13 Editors' Choice for Windows ultrabooks.",
      },
      {
        title: "Dell — XPS 13",
        url: "https://www.dell.com/en-us/shop/dell-laptops/xps-13",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Lenovo ThinkPad X1 Carbon Gen 13",
    brand: "Lenovo",
    category: "laptop",
    priceRange: "$1,599 / £1,499",
    imageUrl:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&w=600",
    productUrl: "https://www.lenovo.com/us/en/p/laptops/thinkpad/thinkpadx1/x1-carbon-gen-13",
    keySpecs: {
      CPU: "Intel Core Ultra 7 (Series 2) vPro",
      GPU: "Intel Arc integrated",
      RAM: "32 GB LPDDR5X",
      Storage: "1 TB SSD",
      Display: "14\" 2.8K OLED, 120 Hz",
      Battery: "Up to 16h",
      Weight: "1.09 kg",
      Ports: "2× Thunderbolt 4, 2× USB-A, HDMI",
    },
    pros: [
      "Best-in-class keyboard",
      "Surprisingly light at 1.09 kg",
      "Robust port selection",
      "Strong business security features",
    ],
    cons: [
      "Pricey at higher configs",
      "Webcam is good but not class-leading",
      "Speakers are average",
    ],
    bestFor: ["Best for Business", "Best Keyboard"],
    sources: [
      {
        title: "Tom's Hardware — ThinkPad X1 Carbon Gen 13 review",
        url: "https://www.tomshardware.com/reviews/lenovo-thinkpad-x1-carbon-gen-13",
        type: "review",
        extractedClaim:
          "Tom's Hardware highlights its industry-best keyboard and light chassis.",
      },
      {
        title: "Lenovo — ThinkPad X1 Carbon",
        url: "https://www.lenovo.com/us/en/p/laptops/thinkpad/thinkpadx1/x1-carbon-gen-13",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "ASUS ROG Zephyrus G14 (2026)",
    brand: "ASUS",
    category: "laptop",
    priceRange: "$1,799 / £1,799",
    imageUrl:
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&w=600",
    productUrl: "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14/",
    keySpecs: {
      CPU: "AMD Ryzen AI 9 HX 370",
      GPU: "NVIDIA RTX 5070 (laptop)",
      RAM: "32 GB LPDDR5X",
      Storage: "1 TB SSD",
      Display: "14\" 3K OLED, 120 Hz",
      Battery: "Up to 10h productivity",
      Weight: "1.5 kg",
      Ports: "USB-C × 2, USB-A × 2, HDMI 2.1, microSD",
    },
    pros: [
      "Real gaming GPU in a 1.5 kg chassis",
      "Stunning OLED display",
      "Strong creator + gaming hybrid",
      "Quiet under productivity workloads",
    ],
    cons: [
      "Battery drops fast under gaming load",
      "Fan noise under sustained load",
      "Premium price",
    ],
    bestFor: ["Best for Gaming + Creator", "Best Compact Powerhouse"],
    sources: [
      {
        title: "Engadget — ROG Zephyrus G14 2026 review",
        url: "https://www.engadget.com/asus-rog-zephyrus-g14-2026-review",
        type: "review",
        extractedClaim:
          "Engadget calls it the best 14-inch gaming laptop on the market.",
      },
      {
        title: "ASUS ROG — Zephyrus G14",
        url: "https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14/",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "Framework Laptop 13 (Ryzen AI 300)",
    brand: "Framework",
    category: "laptop",
    priceRange: "$1,099 / £999",
    imageUrl:
      "https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&w=600",
    productUrl: "https://frame.work/laptop13",
    keySpecs: {
      CPU: "AMD Ryzen AI 7 350",
      GPU: "Radeon 860M integrated",
      RAM: "16 GB DDR5 (user-upgradable)",
      Storage: "512 GB NVMe (user-upgradable)",
      Display: "13.5\" 2256x1504 IPS, 120 Hz",
      Battery: "Up to 11h",
      Weight: "1.3 kg",
      Ports: "4× expansion-card slots (user-configurable)",
    },
    pros: [
      "Fully repairable and upgradable",
      "Modular ports — pick what you need",
      "Strong Linux support",
      "Sustainable choice",
    ],
    cons: [
      "Battery life behind MacBook Air",
      "Speakers are average",
      "Not the lightest in class",
    ],
    bestFor: ["Best for Tinkerers", "Most Repairable"],
    sources: [
      {
        title: "Ars Technica — Framework 13 Ryzen AI review",
        url: "https://arstechnica.com/gadgets/framework-13-ryzen-ai-review",
        type: "review",
        extractedClaim:
          "Ars Technica highlights the Framework 13 as the most upgradable laptop.",
      },
      {
        title: "Framework — Laptop 13",
        url: "https://frame.work/laptop13",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
  {
    name: "HP Spectre x360 14 (2026)",
    brand: "HP",
    category: "laptop",
    priceRange: "$1,449 / £1,399",
    imageUrl:
      "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&w=600",
    productUrl: "https://www.hp.com/us-en/shop/cat/laptops/spectre",
    keySpecs: {
      CPU: "Intel Core Ultra 7 (Series 2)",
      GPU: "Intel Arc integrated",
      RAM: "16 GB LPDDR5X",
      Storage: "1 TB SSD",
      Display: "14\" 2.8K OLED touch, 120 Hz",
      Battery: "Up to 14h",
      Weight: "1.4 kg",
      Ports: "2× Thunderbolt 4, USB-A, headphone",
    },
    pros: [
      "Premium 2-in-1 form factor",
      "Excellent OLED display",
      "Active pen included",
      "Solid speakers",
    ],
    cons: [
      "Heavier than non-convertibles",
      "Battery life lags MacBook Air",
      "Glossy finish attracts fingerprints",
    ],
    bestFor: ["Best 2-in-1", "Best for Note-taking"],
    sources: [
      {
        title: "Laptop Mag — HP Spectre x360 14 review",
        url: "https://www.laptopmag.com/reviews/hp-spectre-x360-14-2026",
        type: "review",
        extractedClaim:
          "Laptop Mag calls it the best convertible Windows laptop.",
      },
      {
        title: "HP — Spectre x360",
        url: "https://www.hp.com/us-en/shop/cat/laptops/spectre",
        type: "manufacturer",
        extractedClaim: "Manufacturer specifications and price.",
      },
    ],
  },
];
