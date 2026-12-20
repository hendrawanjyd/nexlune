import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Mulai seeding database Nexlune...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const memberPassword = await bcrypt.hash("member123", 10);

  await prisma.user.upsert({
    where: { email: "admin@nexlune.id" },
    update: {},
    create: {
      name: "Admin Nexlune",
      email: "admin@nexlune.id",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: "member@nexlune.id" },
    update: {},
    create: {
      name: "Hendra Gamer",
      email: "member@nexlune.id",
      password: memberPassword,
      role: "MEMBER",
    },
  });

  type SeedProduct = {
    name: string;
    amount: number;
    price: number;
    originalPrice?: number;
    badge?: string;
    category?: string;
    imageUrl?: string;
  };

  type SeedGame = {
    slug: string;
    name: string;
    publisher: string;
    category: string;
    imageUrl: string;
    bannerUrl: string;
    needsZoneId: boolean;
    isPopular: boolean;
    products: SeedProduct[];
  };

  const gamesData: SeedGame[] = [
    {
      slug: "free-fire",
      name: "Free Fire",
      publisher: "Garena",
      category: "Battle Royale",
      imageUrl: "/images/games/free_fire.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: false,
      isPopular: true,
      products: [
        {
          name: "5 Diamonds",
          amount: 5,
          price: 950,
          originalPrice: 1000,
          imageUrl: "/images/items/free-fire/dm-small.webp",
        },
        {
          name: "12 Diamonds",
          amount: 12,
          price: 1950,
          originalPrice: 2000,
          imageUrl: "/images/items/free-fire/dm-small.webp",
        },
        {
          name: "50 Diamonds",
          amount: 50,
          price: 7600,
          originalPrice: 8000,
          imageUrl: "/images/items/free-fire/dm-small.webp",
        },
        {
          name: "70 Diamonds",
          amount: 70,
          price: 9500,
          originalPrice: 10000,
          imageUrl: "/images/items/free-fire/dm-medium.webp",
        },
        {
          name: "140 Diamonds",
          amount: 140,
          price: 19000,
          originalPrice: 20000,
          imageUrl: "/images/items/free-fire/dm-medium.webp",
        },
        {
          name: "355 Diamonds",
          amount: 355,
          price: 47500,
          originalPrice: 50000,
          imageUrl: "/images/items/free-fire/dm-large.webp",
        },
        {
          name: "720 Diamonds",
          amount: 720,
          price: 95000,
          originalPrice: 100000,
          imageUrl: "/images/items/free-fire/dm-large.webp",
        },
        {
          name: "1450 Diamonds",
          amount: 1450,
          price: 190000,
          originalPrice: 200000,
          imageUrl: "/images/items/free-fire/dm-chest.webp",
        },
        {
          name: "2180 Diamonds",
          amount: 2180,
          price: 285000,
          originalPrice: 300000,
          imageUrl: "/images/items/free-fire/dm-chest.webp",
        },
      ],
    },
    {
      slug: "genshin-impact",
      name: "Genshin Impact",
      publisher: "HoYoverse",
      category: "RPG",
      imageUrl: "/images/games/genshin_impact.webp",
      bannerUrl: "/images/banner_3.webp",
      needsZoneId: true,
      isPopular: true,
      products: [
        {
          name: "Blessing of the Welkin Moon",
          amount: 1,
          price: 72973,
          badge: "TERLARIS",
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/welkin-moon.png",
        },
        {
          name: "60 Genesis Crystals",
          amount: 60,
          price: 14865,
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/gc-60.png",
        },
        {
          name: "330 Genesis Crystals (300+30)",
          amount: 330,
          price: 72973,
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/gc-330.png",
        },
        {
          name: "1090 Genesis Crystals (980+110)",
          amount: 1090,
          price: 229730,
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/gc-1090.png",
        },
        {
          name: "2240 Genesis Crystals (1980+260)",
          amount: 2240,
          price: 440541,
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/gc-2240.png",
        },
        {
          name: "3880 Genesis Crystals (3280+600)",
          amount: 3880,
          price: 734234,
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/gc-3880.png",
        },
        {
          name: "8080 Genesis Crystals (6480+1600)",
          amount: 8080,
          price: 1467568,
          category: "Genesis Crystals",
          imageUrl: "/images/items/genshin-impact/gc-8080.png",
        },
        {
          name: "60 Chronal Nexus",
          amount: 60,
          price: 14865,
          category: "Chronal Nexus",
          imageUrl: "/images/items/genshin-impact/cn-60.png",
        },
        {
          name: "300 Chronal Nexus",
          amount: 300,
          price: 72973,
          category: "Chronal Nexus",
          imageUrl: "/images/items/genshin-impact/cn-300.png",
        },
        {
          name: "980 Chronal Nexus",
          amount: 980,
          price: 229730,
          category: "Chronal Nexus",
          imageUrl: "/images/items/genshin-impact/cn-980.png",
        },
        {
          name: "1980 Chronal Nexus",
          amount: 1980,
          price: 440541,
          category: "Chronal Nexus",
          imageUrl: "/images/items/genshin-impact/cn-1980.png",
        },
        {
          name: "3280 Chronal Nexus",
          amount: 3280,
          price: 734234,
          category: "Chronal Nexus",
          imageUrl: "/images/items/genshin-impact/cn-3280.png",
        },
        {
          name: "6480 Chronal Nexus",
          amount: 6480,
          price: 1467568,
          category: "Chronal Nexus",
          imageUrl: "/images/items/genshin-impact/cn-6480.png",
        },
      ],
    },
    {
      slug: "honor-of-kings",
      name: "Honor of Kings",
      publisher: "Level Infinite",
      category: "MOBA",
      imageUrl: "/images/games/honor_of_kings.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: false,
      isPopular: true,
      products: [
        {
          name: "80 Tokens",
          amount: 80,
          price: 15932,
          originalPrice: 18556,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "240 Tokens",
          amount: 240,
          price: 47606,
          originalPrice: 56040,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "400 Tokens",
          amount: 400,
          price: 79281,
          originalPrice: 93525,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "560 Tokens",
          amount: 560,
          price: 111143,
          originalPrice: 131010,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "800+30 Tokens",
          amount: 830,
          price: 158562,
          originalPrice: 187238,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "1200+45 Tokens",
          amount: 1245,
          price: 237842,
          originalPrice: 280950,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "2400+108 Tokens",
          amount: 2508,
          price: 475684,
          originalPrice: 562087,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "4000+180 Tokens",
          amount: 4180,
          price: 792807,
          originalPrice: 936936,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
        {
          name: "8000+360 Tokens",
          amount: 8360,
          price: 1585613,
          originalPrice: 1874059,
          imageUrl: "/images/items/honor-of-kings/tokens.webp",
        },
      ],
    },
    {
      slug: "mobile-legends",
      name: "Mobile Legends Bang Bang",
      publisher: "Moonton",
      category: "MOBA",
      imageUrl: "/images/games/mobile_legends.webp",
      bannerUrl: "/images/banner_1.webp",
      needsZoneId: true,
      isPopular: true,
      products: [
        {
          name: "Weekly Diamond Pass",
          amount: 1,
          price: 32561,
          originalPrice: 37239,
          imageUrl: "/images/items/mobile-legends/wdp_ml.jpeg",
        },
        {
          name: "53+6 Diamonds",
          amount: 59,
          price: 18526,
          originalPrice: 22082,
          imageUrl: "/images/items/mobile-legends/dm-pile.webp",
        },
        {
          name: "77+8 Diamonds",
          amount: 85,
          price: 26573,
          originalPrice: 31813,
          imageUrl: "/images/items/mobile-legends/dm-pile.webp",
        },
        {
          name: "154+16 Diamonds",
          amount: 170,
          price: 52958,
          originalPrice: 63625,
          imageUrl: "/images/items/mobile-legends/dm-pouch.webp",
        },
        {
          name: "217+23 Diamonds",
          amount: 240,
          price: 74853,
          originalPrice: 89823,
          imageUrl: "/images/items/mobile-legends/dm-case.webp",
        },
        {
          name: "256+40 Diamonds",
          amount: 296,
          price: 92443,
          originalPrice: 110782,
          imageUrl: "/images/items/mobile-legends/dm-case.webp",
        },
        {
          name: "367+41 Diamonds",
          amount: 408,
          price: 126688,
          originalPrice: 152699,
          imageUrl: "/images/items/mobile-legends/dm-vault.webp",
        },
        {
          name: "503+65 Diamonds",
          amount: 568,
          price: 172535,
          originalPrice: 212581,
          imageUrl: "/images/items/mobile-legends/dm-vault.webp",
        },
        {
          name: "774+101 Diamonds",
          amount: 875,
          price: 264603,
          originalPrice: 327479,
          imageUrl: "/images/items/mobile-legends/dm-barrel.webp",
        },
        {
          name: "1335+172 Diamonds",
          amount: 1507,
          price: 447617,
          originalPrice: 564012,
          imageUrl: "/images/items/mobile-legends/dm-barrel.webp",
        },
      ],
    },
    {
      slug: "pubg-mobile",
      name: "PUBG Mobile",
      publisher: "Tencent Games",
      category: "Battle Royale",
      imageUrl: "/images/games/pubg_mobile.webp",
      bannerUrl: "/images/banner_3.webp",
      needsZoneId: false,
      isPopular: true,
      products: [
        {
          name: "60 UC",
          amount: 60,
          price: 15932,
          originalPrice: 18556,
          imageUrl: "/images/items/pubg-mobile/uc-60.webp",
        },
        {
          name: "300+25 UC",
          amount: 325,
          price: 80031,
          originalPrice: 93525,
          imageUrl: "/images/items/pubg-mobile/uc-325.webp",
        },
        {
          name: "600+60 UC",
          amount: 660,
          price: 160249,
          originalPrice: 187238,
          imageUrl: "/images/items/pubg-mobile/uc-660.webp",
        },
        {
          name: "1500+300 UC",
          amount: 1800,
          price: 400527,
          originalPrice: 468375,
          imageUrl: "/images/items/pubg-mobile/uc-1800.webp",
        },
        {
          name: "3000+850 UC",
          amount: 3850,
          price: 801241,
          originalPrice: 936936,
          imageUrl: "/images/items/pubg-mobile/uc-3850.webp",
        },
        {
          name: "6000+2100 UC",
          amount: 8100,
          price: 1602481,
          originalPrice: 1874059,
          imageUrl: "/images/items/pubg-mobile/uc-8100.webp",
        },
      ],
    },
    {
      slug: "roblox",
      name: "Roblox",
      publisher: "Roblox Corporation",
      category: "Sandbox",
      imageUrl: "/images/games/roblox.webp",
      bannerUrl: "/images/banner_1.webp",
      needsZoneId: false,
      isPopular: true,
      products: [
        {
          name: "50 Robux",
          amount: 50,
          price: 8916,
          originalPrice: 9385,
          imageUrl: "/images/items/roblox/robux.webp",
        },
        {
          name: "100 Robux",
          amount: 100,
          price: 17831,
          originalPrice: 18768,
          imageUrl: "/images/items/roblox/robux.webp",
        },
        {
          name: "150 Robux",
          amount: 150,
          price: 26746,
          originalPrice: 28153,
          imageUrl: "/images/items/roblox/robux.webp",
        },
        {
          name: "500 Robux",
          amount: 500,
          price: 77027,
          originalPrice: 81081,
          imageUrl: "/images/items/roblox/robux.webp",
        },
        {
          name: "1000 Robux",
          amount: 1000,
          price: 154054,
          originalPrice: 162162,
          imageUrl: "/images/items/roblox/robux.webp",
        },
        {
          name: "1500 Robux",
          amount: 1500,
          price: 213108,
          originalPrice: 224324,
          imageUrl: "/images/items/roblox/robux.webp",
        },
        {
          name: "2000 Robux",
          amount: 2000,
          price: 308108,
          originalPrice: 324324,
          imageUrl: "/images/items/roblox/robux.webp",
        },
      ],
    },
    {
      slug: "clash-of-clans",
      name: "Clash of Clans",
      publisher: "Supercell",
      category: "Strategy",
      imageUrl: "/images/games/clash_of_clans.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "Gold Pass",
          amount: 1,
          price: 126000,
          imageUrl: "/images/items/clash-of-clans/gold_pass.webp",
        },
        {
          name: "500 Gems",
          amount: 500,
          price: 91287,
          imageUrl: "/images/items/clash-of-clans/gems.webp",
        },
        {
          name: "1200 Gems",
          amount: 1200,
          price: 182575,
          imageUrl: "/images/items/clash-of-clans/gems.webp",
        },
        {
          name: "2500 Gems",
          amount: 2500,
          price: 365150,
          imageUrl: "/images/items/clash-of-clans/gems.webp",
        },
        {
          name: "6500 Gems",
          amount: 6500,
          price: 912875,
          imageUrl: "/images/items/clash-of-clans/gems.webp",
        },
        {
          name: "14000 Gems",
          amount: 14000,
          price: 1825750,
          imageUrl: "/images/items/clash-of-clans/gems.webp",
        },
      ],
    },
    {
      slug: "clash-royale",
      name: "Clash Royale",
      publisher: "Supercell",
      category: "Strategy",
      imageUrl: "/images/games/clash_royale.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "Diamond Pass",
          amount: 1,
          price: 219090,
          imageUrl: "/images/items/clash-royale/gems.webp",
        },
        {
          name: "500 Gems",
          amount: 500,
          price: 91287,
          imageUrl: "/images/items/clash-royale/gems.webp",
        },
        {
          name: "1200 Gems",
          amount: 1200,
          price: 182575,
          imageUrl: "/images/items/clash-royale/gems.webp",
        },
        {
          name: "2500 Gems",
          amount: 2500,
          price: 365150,
          imageUrl: "/images/items/clash-royale/gems.webp",
        },
        {
          name: "6500 Gems",
          amount: 6500,
          price: 912875,
          imageUrl: "/images/items/clash-royale/gems.webp",
        },
        {
          name: "14000 Gems",
          amount: 14000,
          price: 1825750,
          imageUrl: "/images/items/clash-royale/gems.webp",
        },
      ],
    },
    {
      slug: "hay-day",
      name: "Hay Day",
      publisher: "Supercell",
      category: "Casual",
      imageUrl: "/images/games/hay_day.webp",
      bannerUrl: "/images/banner_1.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "Package Coins ($3)",
          amount: 3,
          price: 54772,
          category: "Coins",
          imageUrl: "/images/items/hay-day/coins.webp",
        },
        {
          name: "Package Coins ($8)",
          amount: 8,
          price: 146060,
          category: "Coins",
          imageUrl: "/images/items/hay-day/coins.webp",
        },
        {
          name: "Package Coins ($15)",
          amount: 15,
          price: 273862,
          category: "Coins",
          imageUrl: "/images/items/hay-day/coins.webp",
        },
        {
          name: "Package Coins ($30)",
          amount: 30,
          price: 547725,
          category: "Coins",
          imageUrl: "/images/items/hay-day/coins.webp",
        },
        {
          name: "Package Coins ($80)",
          amount: 80,
          price: 1460600,
          category: "Coins",
          imageUrl: "/images/items/hay-day/coins.webp",
        },
        {
          name: "130 Diamonds",
          amount: 130,
          price: 91287,
          category: "Diamonds",
          imageUrl: "/images/items/hay-day/diamonds.webp",
        },
        {
          name: "275 Diamonds",
          amount: 275,
          price: 182575,
          category: "Diamonds",
          imageUrl: "/images/items/hay-day/diamonds.webp",
        },
        {
          name: "570 Diamonds",
          amount: 570,
          price: 365150,
          category: "Diamonds",
          imageUrl: "/images/items/hay-day/diamonds.webp",
        },
        {
          name: "1500 Diamonds",
          amount: 1500,
          price: 730300,
          category: "Diamonds",
          imageUrl: "/images/items/hay-day/diamonds.webp",
        },
        {
          name: "4000 Diamonds",
          amount: 4000,
          price: 1825750,
          category: "Diamonds",
          imageUrl: "/images/items/hay-day/diamonds.webp",
        },
        {
          name: "Farm Pass",
          amount: 1,
          price: 91287,
          category: "Farm Pass",
          imageUrl: "/images/items/hay-day/farm_pass.webp",
        },
        {
          name: "Farm Pass Bundle",
          amount: 2,
          price: 219090,
          category: "Farm Pass",
          imageUrl: "/images/items/hay-day/farm_pass.webp",
        },
      ],
    },
    {
      slug: "brawl-stars",
      name: "Brawl Stars",
      publisher: "Supercell",
      category: "Action",
      imageUrl: "/images/games/brawl_stars.webp",
      bannerUrl: "/images/banner_3.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "Brawl Pass Plus",
          amount: 1,
          price: 237347,
          imageUrl: "/images/items/brawl-stars/brawl_pass.webp",
        },
        {
          name: "80 Gems",
          amount: 80,
          price: 91287,
          imageUrl: "/images/items/brawl-stars/gems.webp",
        },
        {
          name: "170 Gems",
          amount: 170,
          price: 182575,
          imageUrl: "/images/items/brawl-stars/gems.webp",
        },
        {
          name: "360 Gems",
          amount: 360,
          price: 365150,
          imageUrl: "/images/items/brawl-stars/gems.webp",
        },
        {
          name: "950 Gems",
          amount: 950,
          price: 912875,
          imageUrl: "/images/items/brawl-stars/gems.webp",
        },
        {
          name: "2000 Gems",
          amount: 2000,
          price: 1825750,
          imageUrl: "/images/items/brawl-stars/gems.webp",
        },
      ],
    },
    {
      slug: "sausage-man",
      name: "Sausage Man",
      publisher: "XD Entertainment",
      category: "Battle Royale",
      imageUrl: "/images/games/sausage_man.webp",
      bannerUrl: "/images/banner_1.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "61 Candies",
          amount: 61,
          price: 14414,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "186 Candies",
          amount: 186,
          price: 44144,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "318 Candies",
          amount: 318,
          price: 71171,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "686 Candies",
          amount: 686,
          price: 143243,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "1378 Candies",
          amount: 1378,
          price: 296396,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "2118 Candies",
          amount: 2118,
          price: 431532,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "3548 Candies",
          amount: 3548,
          price: 719820,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
        {
          name: "7108 Candies",
          amount: 7108,
          price: 1440541,
          imageUrl: "/images/items/sausage-man/candies.webp",
        },
      ],
    },
    {
      slug: "monopoly-go",
      name: "Monopoly GO",
      publisher: "Scopely",
      category: "Casual",
      imageUrl: "/images/games/monopoly_go.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "30 Dice Rolls",
          amount: 30,
          price: 30949,
          originalPrice: 37326,
          imageUrl: "/images/items/monopoly-go/dice.webp",
        },
        {
          name: "80 Dice Rolls",
          amount: 80,
          price: 77653,
          originalPrice: 93597,
          imageUrl: "/images/items/monopoly-go/dice.webp",
        },
        {
          name: "180 Dice Rolls",
          amount: 180,
          price: 155306,
          originalPrice: 187381,
          imageUrl: "/images/items/monopoly-go/dice.webp",
        },
        {
          name: "425 Dice Rolls",
          amount: 425,
          price: 310612,
          originalPrice: 374948,
          imageUrl: "/images/items/monopoly-go/dice.webp",
        },
        {
          name: "1400 Dice Rolls",
          amount: 1400,
          price: 776530,
          originalPrice: 937651,
          imageUrl: "/images/items/monopoly-go/dice.webp",
        },
        {
          name: "3200 Dice Rolls",
          amount: 3200,
          price: 1553060,
          originalPrice: 1875489,
          imageUrl: "/images/items/monopoly-go/dice.webp",
        },
      ],
    },
    {
      slug: "valorant",
      name: "Valorant",
      publisher: "Riot Games",
      category: "FPS",
      imageUrl: "/images/games/valorant.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "475 Points",
          amount: 475,
          price: 54775,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "1000 Points",
          amount: 1000,
          price: 109549,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "1475 Points",
          amount: 1475,
          price: 164325,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "2050 Points",
          amount: 2050,
          price: 219099,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "2525 Points",
          amount: 2525,
          price: 273875,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "3050 Points",
          amount: 3050,
          price: 328649,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "3650 Points",
          amount: 3650,
          price: 380491,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "4125 Points",
          amount: 4125,
          price: 435265,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "4650 Points",
          amount: 4650,
          price: 490041,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "5350 Points",
          amount: 5350,
          price: 546772,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "5700 Points",
          amount: 5700,
          price: 599591,
          imageUrl: "/images/items/valorant/points.webp",
        },
        {
          name: "5825 Points",
          amount: 5825,
          price: 601546,
          imageUrl: "/images/items/valorant/points.webp",
        },
      ],
    },
    {
      slug: "call-of-duty-mobile",
      name: "Call of Duty Mobile",
      publisher: "Garena",
      category: "FPS",
      imageUrl: "/images/games/call_of_duty.webp",
      bannerUrl: "/images/banner_3.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "31 CP",
          amount: 31,
          price: 4615,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "63 CP",
          amount: 63,
          price: 9231,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "128 CP",
          amount: 128,
          price: 18462,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "321 CP",
          amount: 321,
          price: 46154,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "645 CP",
          amount: 645,
          price: 92309,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "800 CP",
          amount: 800,
          price: 110771,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "1373 CP",
          amount: 1373,
          price: 184618,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "2060 CP",
          amount: 2060,
          price: 276928,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "2750 CP",
          amount: 2750,
          price: 350775,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "3564 CP",
          amount: 3564,
          price: 461546,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "5619 CP",
          amount: 5619,
          price: 673857,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
        {
          name: "7656 CP",
          amount: 7656,
          price: 923092,
          imageUrl: "/images/items/call-of-duty/cp.webp",
        },
      ],
    },
    {
      slug: "delta-force",
      name: "Delta Force",
      publisher: "Garena",
      category: "FPS",
      imageUrl: "/images/games/delta_force.webp",
      bannerUrl: "/images/banner_3.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "18 Delta Coins",
          amount: 18,
          price: 4830,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "30 Delta Coins",
          amount: 30,
          price: 8280,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "60 Delta Coins",
          amount: 60,
          price: 16445,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "300+20 Delta Coins",
          amount: 320,
          price: 82685,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "420+40 Delta Coins",
          amount: 460,
          price: 119715,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "680+70 Delta Coins",
          amount: 750,
          price: 165255,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "1280+200 Delta Coins",
          amount: 1480,
          price: 330510,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "1680+300 Delta Coins",
          amount: 1980,
          price: 413080,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
        {
          name: "3280+670 Delta Coins",
          amount: 3950,
          price: 826275,
          imageUrl: "/images/items/delta-force/delta_coins.webp",
        },
      ],
    },
    {
      slug: "blood-strike",
      name: "Blood Strike",
      publisher: "NetEase Games",
      category: "FPS",
      imageUrl: "/images/games/blood_strike.webp",
      bannerUrl: "/images/banner_2.webp",
      needsZoneId: true,
      isPopular: false,
      products: [
        {
          name: "50+6 Golds",
          amount: 56,
          price: 7429,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "100+5 Golds",
          amount: 105,
          price: 13677,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "300+20 Golds",
          amount: 320,
          price: 41123,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "500+40 Golds",
          amount: 540,
          price: 68531,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "600+45 Golds",
          amount: 645,
          price: 82208,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "800+60 Golds",
          amount: 860,
          price: 109655,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "1000+100 Golds",
          amount: 1100,
          price: 137048,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "1200+110 Golds",
          amount: 1310,
          price: 164401,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "1500+140 Golds",
          amount: 1640,
          price: 205580,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "2000+260 Golds",
          amount: 2260,
          price: 276192,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "2500+300 Golds",
          amount: 2800,
          price: 344725,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "3000+360 Golds",
          amount: 3360,
          price: 413241,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "4000+520 Golds",
          amount: 4520,
          price: 552386,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
        {
          name: "5000+800 Golds",
          amount: 5800,
          price: 687751,
          imageUrl: "/images/items/blood-strike/gold.webp",
        },
      ],
    },
    {
      slug: "efootball",
      name: "eFootball",
      publisher: "Konami",
      category: "Sports",
      imageUrl: "/images/games/efootball.webp",
      bannerUrl: "/images/banner_1.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "100 Koin",
          amount: 100,
          price: 13889,
          originalPrice: 16705,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "300 Koin",
          amount: 300,
          price: 39978,
          originalPrice: 48611,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "500 Koin",
          amount: 500,
          price: 66254,
          originalPrice: 80518,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "1000 Koin",
          amount: 1000,
          price: 130818,
          originalPrice: 159346,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "2000 Koin",
          amount: 2000,
          price: 253753,
          originalPrice: 309496,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "3000 Koin",
          amount: 3000,
          price: 368992,
          originalPrice: 450260,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "5000 Koin",
          amount: 5000,
          price: 599471,
          originalPrice: 731790,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "10000 Koin",
          amount: 10000,
          price: 1137381,
          originalPrice: 1388693,
          imageUrl: "/images/items/efootball/koin.webp",
        },
        {
          name: "15000 Koin",
          amount: 15000,
          price: 1690493,
          originalPrice: 2064365,
          imageUrl: "/images/items/efootball/koin.webp",
        },
      ],
    },
    {
      slug: "fc-mobile",
      name: "FC Mobile",
      publisher: "EA Sports",
      category: "Sports",
      imageUrl: "/images/games/fc_mobile.webp",
      bannerUrl: "/images/banner_1.webp",
      needsZoneId: false,
      isPopular: false,
      products: [
        {
          name: "520 Poin FC",
          amount: 520,
          price: 90200,
          imageUrl: "/images/items/fc-mobile/poin_fc.webp",
        },
        {
          name: "1070 Poin FC",
          amount: 1070,
          price: 180400,
          imageUrl: "/images/items/fc-mobile/poin_fc.webp",
        },
        {
          name: "2200 Poin FC",
          amount: 2200,
          price: 360800,
          imageUrl: "/images/items/fc-mobile/poin_fc.webp",
        },
        {
          name: "5750 Poin FC",
          amount: 5750,
          price: 902000,
          imageUrl: "/images/items/fc-mobile/poin_fc.webp",
        },
        {
          name: "12000 Poin FC",
          amount: 12000,
          price: 1804000,
          imageUrl: "/images/items/fc-mobile/poin_fc.webp",
        },
      ],
    },
  ];

  for (const item of gamesData) {
    const { products, ...gameInfo } = item;
    const game = await prisma.game.upsert({
      where: { slug: gameInfo.slug },
      update: gameInfo,
      create: gameInfo,
    });

    const targetNames = products.map((p) => p.name);

    for (const product of products) {
      const existing = await prisma.product.findFirst({
        where: { gameId: game.id, name: product.name },
      });

      const productPayload = {
        name: product.name,
        amount: product.amount,
        price: product.price,
        originalPrice: product.originalPrice ?? null,
        badge: product.badge ?? null,
        category: product.category ?? null,
        imageUrl: product.imageUrl ?? null,
      };

      if (existing) {
        await prisma.product.update({
          where: { id: existing.id },
          data: productPayload,
        });
      } else {
        await prisma.product.create({
          data: {
            ...productPayload,
            gameId: game.id,
          },
        });
      }
    }

    await prisma.product.deleteMany({
      where: {
        gameId: game.id,
        name: { notIn: targetNames },
        orders: { none: {} },
      },
    });
  }

  const targetGameSlugs = gamesData.map((g) => g.slug);
  const obsoleteGames = await prisma.game.findMany({
    where: {
      slug: { notIn: targetGameSlugs },
      orders: { none: {} },
    },
    select: { id: true },
  });

  if (obsoleteGames.length > 0) {
    const obsoleteIds = obsoleteGames.map((g) => g.id);
    await prisma.product.deleteMany({
      where: { gameId: { in: obsoleteIds } },
    });
    await prisma.game.deleteMany({
      where: { id: { in: obsoleteIds } },
    });
  }

  await prisma.promoCode.upsert({
    where: { code: "NEXLUNE10" },
    update: {},
    create: {
      code: "NEXLUNE10",
      discountType: "PERCENT",
      discountValue: 10,
      minPurchase: 20000,
      maxDiscount: 15000,
      quota: 100,
      expiresAt: new Date("2027-12-31T23:59:59Z"),
      isActive: true,
    },
  });

  await prisma.promoCode.upsert({
    where: { code: "HEMAT5K" },
    update: {},
    create: {
      code: "HEMAT5K",
      discountType: "FIXED",
      discountValue: 5000,
      minPurchase: 30000,
      quota: 50,
      expiresAt: new Date("2027-12-31T23:59:59Z"),
      isActive: true,
    },
  });

  await prisma.promoCode.upsert({
    where: { code: "EXPIRED20" },
    update: {},
    create: {
      code: "EXPIRED20",
      discountType: "PERCENT",
      discountValue: 20,
      minPurchase: 10000,
      quota: 10,
      expiresAt: new Date("2025-01-01T00:00:00Z"),
      isActive: true,
    },
  });

  const mlGame = await prisma.game.findUnique({
    where: { slug: "mobile-legends" },
    include: { products: true },
  });

  if (mlGame && mlGame.products.length > 0) {
    const firstProduct = mlGame.products[0];

    await prisma.order.upsert({
      where: { invoiceNumber: "INV-NX-261208-0001" },
      update: {},
      create: {
        invoiceNumber: "INV-NX-261208-0001",
        userId: memberUser.id,
        gameId: mlGame.id,
        productId: firstProduct.id,
        gameUserId: "123456789",
        gameZoneId: "2045",
        gameNickname: "NexlunePro",
        customerEmail: "member@nexlune.id",
        paymentMethod: "qris",
        amount: firstProduct.price,
        discount: 0,
        totalAmount: firstProduct.price,
        status: "SUCCESS",
        paidAt: new Date(),
      },
    });
  }

  console.log("Seeding database Nexlune selesai!");
}

main()
  .catch((e) => {
    console.error("Error saat seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });