import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Mulai seeding database Nexlune...");

  // 1. Seed Demo Users (Admin & Member)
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

  // 2. Seed Games & Products
  const gamesData = [
    {
      slug: "mobile-legends",
      name: "Mobile Legends: Bang Bang",
      publisher: "Moonton",
      category: "MOBA",
      imageUrl: "https://placehold.co/600x800/1e1b4b/c084fc.png?text=Mobile+Legends",
      bannerUrl: "https://placehold.co/1200x400/0f172a/a855f7.png?text=Mobile+Legends+Top+Up",
      needsZoneId: true,
      isPopular: true,
      products: [
        { name: "Weekly Diamond Pass", amount: 1, price: 28000, originalPrice: 32000, badge: "TERLARIS" },
        { name: "86 Diamonds (78+8)", amount: 86, price: 22500 },
        { name: "172 Diamonds (156+16)", amount: 172, price: 44500 },
        { name: "257 Diamonds (234+23)", amount: 257, price: 66000, badge: "POPULER" },
        { name: "514 Diamonds (468+46)", amount: 514, price: 131000 },
        { name: "1050 Diamonds", amount: 1050, price: 265000, originalPrice: 280000, badge: "HEMAT" },
      ],
    },
    {
      slug: "valorant",
      name: "Valorant",
      publisher: "Riot Games",
      category: "FPS",
      imageUrl: "https://placehold.co/600x800/3b0764/f43f5e.png?text=VALORANT",
      bannerUrl: "https://placehold.co/1200x400/18181b/f43f5e.png?text=Valorant+Points",
      needsZoneId: false,
      isPopular: true,
      products: [
        { name: "475 Valorant Points", amount: 475, price: 54000 },
        { name: "1000 Valorant Points", amount: 1000, price: 108000, badge: "POPULER" },
        { name: "2050 Valorant Points", amount: 2050, price: 215000, originalPrice: 225000, badge: "HEMAT" },
        { name: "3650 Valorant Points", amount: 3650, price: 375000 },
      ],
    },
    {
      slug: "genshin-impact",
      name: "Genshin Impact",
      publisher: "HoYoverse",
      category: "RPG",
      imageUrl: "https://placehold.co/600x800/172554/60a5fa.png?text=Genshin+Impact",
      bannerUrl: "https://placehold.co/1200x400/0f172a/60a5fa.png?text=Genshin+Impact+Crystals",
      needsZoneId: true,
      isPopular: true,
      products: [
        { name: "Blessing of the Welkin Moon", amount: 1, price: 62000, originalPrice: 75000, badge: "TERLARIS" },
        { name: "300+30 Genesis Crystals", amount: 330, price: 63000 },
        { name: "980+110 Genesis Crystals", amount: 1090, price: 195000 },
        { name: "1980+260 Genesis Crystals", amount: 2240, price: 395000, badge: "POPULER" },
      ],
    },
    {
      slug: "free-fire",
      name: "Free Fire",
      publisher: "Garena",
      category: "Battle Royale",
      imageUrl: "https://placehold.co/600x800/431407/fb923c.png?text=Free+Fire",
      bannerUrl: "https://placehold.co/1200x400/1c1917/fb923c.png?text=Free+Fire+Diamonds",
      needsZoneId: false,
      isPopular: true,
      products: [
        { name: "70 Diamonds", amount: 70, price: 10000 },
        { name: "140 Diamonds", amount: 140, price: 19500 },
        { name: "355 Diamonds", amount: 355, price: 48000, badge: "POPULER" },
        { name: "720 Diamonds", amount: 720, price: 95000, originalPrice: 102000, badge: "HEMAT" },
      ],
    },
    {
      slug: "honor-of-kings",
      name: "Honor of Kings",
      publisher: "Level Infinite",
      category: "MOBA",
      imageUrl: "https://placehold.co/600x800/312e81/fbbf24.png?text=Honor+of+Kings",
      bannerUrl: "https://placehold.co/1200x400/1e1b4b/fbbf24.png?text=Honor+of+Kings+Tokens",
      needsZoneId: false,
      isPopular: true,
      products: [
        { name: "Weekly Card Plus", amount: 1, price: 42000, badge: "TERLARIS" },
        { name: "80 Tokens", amount: 80, price: 15000 },
        { name: "240 Tokens", amount: 240, price: 44000 },
        { name: "800 Tokens", amount: 800, price: 145000, badge: "POPULER" },
      ],
    },
    {
      slug: "pubg-mobile",
      name: "PUBG Mobile",
      publisher: "Krafton",
      category: "Battle Royale",
      imageUrl: "https://placehold.co/600x800/1f2937/facc15.png?text=PUBG+Mobile",
      bannerUrl: "https://placehold.co/1200x400/111827/facc15.png?text=PUBG+Mobile+UC",
      needsZoneId: false,
      isPopular: false,
      products: [
        { name: "60 UC", amount: 60, price: 14500 },
        { name: "325 UC", amount: 325, price: 72000, badge: "POPULER" },
        { name: "660 UC", amount: 660, price: 142000 },
        { name: "1800 UC", amount: 1800, price: 355000, originalPrice: 380000, badge: "HEMAT" },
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

    const existingCount = await prisma.product.count({
      where: { gameId: game.id },
    });

    if (existingCount === 0) {
      await prisma.product.createMany({
        data: products.map((p) => ({
          ...p,
          gameId: game.id,
        })),
      });
    }
  }

  // 3. Seed Promo Codes (termasuk 1 promo kedaluwarsa untuk uji validasi)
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

  // 4. Seed 2 Sampel Transaksi untuk demo Cek Invoice & Admin Dashboard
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