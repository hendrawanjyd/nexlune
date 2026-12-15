export type SecondaryFieldType = "none" | "input" | "select";

export type GameAccountConfig = {
  primaryLabel: string;
  primaryPlaceholderId: string;
  primaryPlaceholderEn: string;
  secondaryType: SecondaryFieldType;
  secondaryLabel?: string;
  secondaryPlaceholderId?: string;
  secondaryPlaceholderEn?: string;
  serverOptions?: string[];
  helperId: string;
  helperEn: string;
  primaryPattern: RegExp;
  primaryErrorId: string;
  primaryErrorEn: string;
  secondaryPattern?: RegExp;
  secondaryErrorId?: string;
  secondaryErrorEn?: string;
  normalizeTag?: boolean;
};

const DEFAULT_CONFIG: GameAccountConfig = {
  primaryLabel: "User ID",
  primaryPlaceholderId: "Masukkan User ID kamu...",
  primaryPlaceholderEn: "Enter your User ID...",
  secondaryType: "none",
  helperId:
    "Silakan masukkan User ID akun game Anda dengan benar sebelum melanjutkan transaksi.",
  helperEn:
    "Please enter your game account User ID accurately before continuing.",
  primaryPattern: /^[A-Za-z0-9#_-]{4,24}$/,
  primaryErrorId: "User ID minimal 4 karakter",
  primaryErrorEn: "User ID must be at least 4 characters",
};

export const GAME_ACCOUNT_CONFIG: Record<string, GameAccountConfig> = {
  "mobile-legends": {
    primaryLabel: "User ID",
    primaryPlaceholderId: "Masukkan User ID kamu...",
    primaryPlaceholderEn: "Enter your User ID...",
    secondaryType: "input",
    secondaryLabel: "Zone ID",
    secondaryPlaceholderId: "Masukkan Server/Zone kamu...",
    secondaryPlaceholderEn: "Enter your Server/Zone...",
    helperId:
      "Silakan masukkan User ID dan Zone ID Anda untuk menyelesaikan transaksi. Contoh 12345678(1234). Masukkan 12345678 di User ID dan 1234 di Zone ID.",
    helperEn:
      "Please enter your User ID and Zone ID to complete the transaction. Example 12345678(1234). Enter 12345678 in User ID and 1234 in Zone ID.",
    primaryPattern: /^\d{6,12}$/,
    primaryErrorId: "User ID Mobile Legends harus berupa 6 sampai 12 digit angka",
    primaryErrorEn: "Mobile Legends User ID must be 6 to 12 digits",
    secondaryPattern: /^\d{4,6}$/,
    secondaryErrorId: "Zone ID harus berupa 4 sampai 6 digit angka",
    secondaryErrorEn: "Zone ID must be 4 to 6 digits",
  },
  "free-fire": {
    primaryLabel: "Player ID",
    primaryPlaceholderId: "Masukkan Player ID kamu...",
    primaryPlaceholderEn: "Enter your Player ID...",
    secondaryType: "none",
    helperId:
      "Temukan Player ID di pojok kiri atas halaman profil Free Fire Anda. Contoh 1234567890.",
    helperEn:
      "Find your Player ID at the top left of your Free Fire profile page. Example 1234567890.",
    primaryPattern: /^\d{8,12}$/,
    primaryErrorId: "Player ID Free Fire harus berupa 8 sampai 12 digit angka",
    primaryErrorEn: "Free Fire Player ID must be 8 to 12 digits",
  },
  "genshin-impact": {
    primaryLabel: "UID",
    primaryPlaceholderId: "Masukkan UID kamu...",
    primaryPlaceholderEn: "Enter your UID...",
    secondaryType: "select",
    secondaryLabel: "Server",
    serverOptions: ["Asia", "America", "Europe", "TW, HK, MO"],
    helperId:
      "Temukan UID di pojok kanan bawah layar game atau menu Paimon, lalu pilih Server akun Anda. Contoh 800123456.",
    helperEn:
      "Find your UID at the bottom right of the game screen or Paimon menu, then choose your Server. Example 800123456.",
    primaryPattern: /^\d{9,10}$/,
    primaryErrorId: "UID Genshin Impact harus berupa 9 sampai 10 digit angka",
    primaryErrorEn: "Genshin Impact UID must be 9 to 10 digits",
  },
  "honor-of-kings": {
    primaryLabel: "Player ID",
    primaryPlaceholderId: "Masukkan Player ID kamu...",
    primaryPlaceholderEn: "Enter your Player ID...",
    secondaryType: "none",
    helperId:
      "Buka profil Honor of Kings Anda, masuk ke Pengaturan, lalu pilih Lihat UID. Contoh 123456789012.",
    helperEn:
      "Open your Honor of Kings profile, go to Settings, then tap View UID. Example 123456789012.",
    primaryPattern: /^\d{6,15}$/,
    primaryErrorId: "Player ID Honor of Kings harus berupa 6 sampai 15 digit angka",
    primaryErrorEn: "Honor of Kings Player ID must be 6 to 15 digits",
  },
  "pubg-mobile": {
    primaryLabel: "Player ID",
    primaryPlaceholderId: "Masukkan Player ID kamu...",
    primaryPlaceholderEn: "Enter your Player ID...",
    secondaryType: "none",
    helperId:
      "Buka profil karakter PUBG Mobile di pojok kiri atas lobi untuk melihat Player ID Anda. Contoh 5123456789.",
    helperEn:
      "Open your PUBG Mobile character profile at the top left of the lobby to find your Player ID. Example 5123456789.",
    primaryPattern: /^\d{8,12}$/,
    primaryErrorId: "Player ID PUBG Mobile harus berupa 8 sampai 12 digit angka",
    primaryErrorEn: "PUBG Mobile Player ID must be 8 to 12 digits",
  },
  roblox: {
    primaryLabel: "Username",
    primaryPlaceholderId: "Masukkan Username Roblox kamu...",
    primaryPlaceholderEn: "Enter your Roblox Username...",
    secondaryType: "none",
    helperId:
      "Masukkan Username akun Roblox Anda tanpa simbol @ (bukan Display Name). Contoh HendraDev99.",
    helperEn:
      "Enter your Roblox account Username without the @ symbol (not Display Name). Example HendraDev99.",
    primaryPattern: /^[A-Za-z0-9_]{3,20}$/,
    primaryErrorId:
      "Username Roblox terdiri dari 3 sampai 20 huruf, angka, atau garis bawah",
    primaryErrorEn:
      "Roblox Username must be 3 to 20 letters, numbers, or underscores",
  },
  "clash-of-clans": {
    primaryLabel: "Player Tag",
    primaryPlaceholderId: "Masukkan Player Tag kamu...",
    primaryPlaceholderEn: "Enter your Player Tag...",
    secondaryType: "none",
    helperId:
      "Ketuk profil di pojok kiri atas desa Clash of Clans lalu salin Player Tag di bawah nama akun Anda. Contoh #2PP89Q0Y.",
    helperEn:
      "Tap your profile at the top left of your village and copy the Player Tag under your name. Example #2PP89Q0Y.",
    primaryPattern: /^#?[A-Za-z0-9]{5,12}$/,
    primaryErrorId: "Format Player Tag tidak valid, contoh #2PP89Q0Y",
    primaryErrorEn: "Invalid Player Tag format, example #2PP89Q0Y",
    normalizeTag: true,
  },
  "clash-royale": {
    primaryLabel: "Player Tag",
    primaryPlaceholderId: "Masukkan Player Tag kamu...",
    primaryPlaceholderEn: "Enter your Player Tag...",
    secondaryType: "none",
    helperId:
      "Ketuk nama profil Anda di bagian atas layar utama Clash Royale lalu salin Player Tag Anda. Contoh #9G8R2L0P.",
    helperEn:
      "Tap your profile name at the top of the Clash Royale home screen and copy your Player Tag. Example #9G8R2L0P.",
    primaryPattern: /^#?[A-Za-z0-9]{5,12}$/,
    primaryErrorId: "Format Player Tag tidak valid, contoh #9G8R2L0P",
    primaryErrorEn: "Invalid Player Tag format, example #9G8R2L0P",
    normalizeTag: true,
  },
  "hay-day": {
    primaryLabel: "Player Tag",
    primaryPlaceholderId: "Masukkan Player Tag kamu...",
    primaryPlaceholderEn: "Enter your Player Tag...",
    secondaryType: "none",
    helperId:
      "Buka ikon teman di pojok kanan bawah lalu ketuk buku teman untuk melihat Player Tag Hay Day Anda. Contoh #P8YQ2V9L.",
    helperEn:
      "Tap the friends icon at the bottom right and open the friend book to find your Player Tag. Example #P8YQ2V9L.",
    primaryPattern: /^#?[A-Za-z0-9]{5,12}$/,
    primaryErrorId: "Format Player Tag tidak valid, contoh #P8YQ2V9L",
    primaryErrorEn: "Invalid Player Tag format, example #P8YQ2V9L",
    normalizeTag: true,
  },
  "brawl-stars": {
    primaryLabel: "Player Tag",
    primaryPlaceholderId: "Masukkan Player Tag kamu...",
    primaryPlaceholderEn: "Enter your Player Tag...",
    secondaryType: "none",
    helperId:
      "Ketuk ikon profil di pojok kiri atas lobi Brawl Stars untuk menyalin Player Tag di bawah avatar Anda. Contoh #2Y0Q8R9C.",
    helperEn:
      "Tap your profile icon at the top left of the Brawl Stars lobby to copy the Player Tag under your avatar. Example #2Y0Q8R9C.",
    primaryPattern: /^#?[A-Za-z0-9]{5,12}$/,
    primaryErrorId: "Format Player Tag tidak valid, contoh #2Y0Q8R9C",
    primaryErrorEn: "Invalid Player Tag format, example #2Y0Q8R9C",
    normalizeTag: true,
  },
  "sausage-man": {
    primaryLabel: "Character ID",
    primaryPlaceholderId: "Masukkan Character ID kamu...",
    primaryPlaceholderEn: "Enter your Character ID...",
    secondaryType: "none",
    helperId:
      "Buka profil di pojok kiri atas lobi Sausage Man lalu salin Character ID berupa kombinasi huruf dan angka. Contoh 4a9x2k.",
    helperEn:
      "Open your profile at the top left of the Sausage Man lobby and copy your alphanumeric Character ID. Example 4a9x2k.",
    primaryPattern: /^[A-Za-z0-9]{5,12}$/,
    primaryErrorId: "Character ID Sausage Man terdiri dari 5 sampai 12 huruf atau angka",
    primaryErrorEn: "Sausage Man Character ID must be 5 to 12 letters or digits",
  },
  "monopoly-go": {
    primaryLabel: "User ID",
    primaryPlaceholderId: "Masukkan User ID kamu...",
    primaryPlaceholderEn: "Enter your User ID...",
    secondaryType: "none",
    helperId:
      "Buka menu garis tiga di pojok kanan atas Monopoly GO, masuk ke Settings, lalu lihat User ID di bagian bawah. Contoh 123456789.",
    helperEn:
      "Open the menu at the top right of Monopoly GO, go to Settings, and find your User ID at the bottom. Example 123456789.",
    primaryPattern: /^\d{6,15}$/,
    primaryErrorId: "User ID Monopoly GO harus berupa 6 sampai 15 digit angka",
    primaryErrorEn: "Monopoly GO User ID must be 6 to 15 digits",
  },
  valorant: {
    primaryLabel: "Riot ID",
    primaryPlaceholderId: "Masukkan Riot ID (contoh Hendra#ID1)...",
    primaryPlaceholderEn: "Enter Riot ID (e.g. Hendra#ID1)...",
    secondaryType: "none",
    helperId:
      "Arahkan kursor ke nama profil di pojok kanan atas lobi Valorant lalu masukkan Riot ID lengkap dengan tanda #. Contoh Hendra#ID1.",
    helperEn:
      "Hover over your profile name at the top right of the Valorant lobby and enter your full Riot ID with #. Example Hendra#ID1.",
    primaryPattern: /^.{3,16}#[A-Za-z0-9]{2,5}$/,
    primaryErrorId: "Riot ID wajib menyertakan tanda # dan tag, contoh Hendra#ID1",
    primaryErrorEn: "Riot ID must include # and tag, example Hendra#ID1",
  },
  "call-of-duty-mobile": {
    primaryLabel: "OpenID",
    primaryPlaceholderId: "Masukkan OpenID kamu...",
    primaryPlaceholderEn: "Enter your OpenID...",
    secondaryType: "none",
    helperId:
      "Masuk ke Pengaturan Call of Duty Mobile, pilih tab Legal dan Privasi, lalu salin OpenID akun Anda. Contoh 1234567890123456789.",
    helperEn:
      "Open Call of Duty Mobile Settings, select Legal and Privacy, and copy your account OpenID. Example 1234567890123456789.",
    primaryPattern: /^\d{10,22}$/,
    primaryErrorId: "OpenID COD Mobile harus berupa 10 sampai 22 digit angka",
    primaryErrorEn: "COD Mobile OpenID must be 10 to 22 digits",
  },
  "delta-force": {
    primaryLabel: "UID",
    primaryPlaceholderId: "Masukkan UID kamu...",
    primaryPlaceholderEn: "Enter your UID...",
    secondaryType: "none",
    helperId:
      "Ketuk ikon profil di pojok kanan bawah lobi Delta Force lalu salin nomor UID akun Anda. Contoh 123456789012.",
    helperEn:
      "Tap your profile icon at the bottom right of the Delta Force lobby and copy your account UID. Example 123456789012.",
    primaryPattern: /^\d{6,16}$/,
    primaryErrorId: "UID Delta Force harus berupa 6 sampai 16 digit angka",
    primaryErrorEn: "Delta Force UID must be 6 to 16 digits",
  },
  "blood-strike": {
    primaryLabel: "User ID",
    primaryPlaceholderId: "Masukkan User ID kamu...",
    primaryPlaceholderEn: "Enter your User ID...",
    secondaryType: "select",
    secondaryLabel: "Server",
    serverOptions: ["Global", "Asia", "MENA", "America"],
    helperId:
      "Buka profil di pojok kiri atas lobi Blood Strike untuk menyalin User ID, lalu pilih Server akun Anda. Contoh 123456789.",
    helperEn:
      "Open your profile at the top left of the Blood Strike lobby to copy your User ID, then select your Server. Example 123456789.",
    primaryPattern: /^\d{6,14}$/,
    primaryErrorId: "User ID Blood Strike harus berupa 6 sampai 14 digit angka",
    primaryErrorEn: "Blood Strike User ID must be 6 to 14 digits",
  },
  efootball: {
    primaryLabel: "Owner ID",
    primaryPlaceholderId: "Masukkan Owner ID kamu...",
    primaryPlaceholderEn: "Enter your Owner ID...",
    secondaryType: "none",
    helperId:
      "Buka menu Extras di eFootball, pilih User Information, lalu salin Owner ID Anda. Contoh ASAA-123-456-789.",
    helperEn:
      "Go to Extras in eFootball, select User Information, and copy your Owner ID. Example ASAA-123-456-789.",
    primaryPattern: /^[A-Za-z0-9-]{8,20}$/,
    primaryErrorId: "Format Owner ID eFootball tidak valid, contoh ASAA-123-456-789",
    primaryErrorEn: "Invalid eFootball Owner ID format, example ASAA-123-456-789",
  },
  "fc-mobile": {
    primaryLabel: "UID",
    primaryPlaceholderId: "Masukkan UID kamu...",
    primaryPlaceholderEn: "Enter your UID...",
    secondaryType: "none",
    helperId:
      "Buka menu Settings di pojok kanan atas FC Mobile lalu salin nomor UID di bagian informasi akun. Contoh 123456789012345678.",
    helperEn:
      "Open Settings at the top right of FC Mobile and copy your UID in the account information section. Example 123456789012345678.",
    primaryPattern: /^\d{8,20}$/,
    primaryErrorId: "UID FC Mobile harus berupa 8 sampai 20 digit angka",
    primaryErrorEn: "FC Mobile UID must be 8 to 20 digits",
  },
};

export function getGameAccountConfig(slug: string): GameAccountConfig {
  return GAME_ACCOUNT_CONFIG[slug] ?? DEFAULT_CONFIG;
}

export function validateGameAccount(
  slug: string,
  rawUserId: string,
  rawZoneId: string,
  isEn = false
): { valid: boolean; error?: string; normalizedUserId: string; normalizedZoneId: string } {
  const config = getGameAccountConfig(slug);
  const trimmedUser = rawUserId.trim();
  const trimmedZone = rawZoneId.trim();

  if (!trimmedUser) {
    return {
      valid: false,
      error: isEn
        ? `Please enter your ${config.primaryLabel} first`
        : `Silakan masukkan ${config.primaryLabel} terlebih dahulu`,
      normalizedUserId: trimmedUser,
      normalizedZoneId: trimmedZone,
    };
  }

  if (!config.primaryPattern.test(trimmedUser)) {
    return {
      valid: false,
      error: isEn ? config.primaryErrorEn : config.primaryErrorId,
      normalizedUserId: trimmedUser,
      normalizedZoneId: trimmedZone,
    };
  }

  if (config.secondaryType === "input") {
    if (!trimmedZone) {
      return {
        valid: false,
        error: isEn
          ? `Please enter your ${config.secondaryLabel ?? "Zone ID"}`
          : `Silakan masukkan ${config.secondaryLabel ?? "Zone ID"} terlebih dahulu`,
        normalizedUserId: trimmedUser,
        normalizedZoneId: trimmedZone,
      };
    }

    if (config.secondaryPattern && !config.secondaryPattern.test(trimmedZone)) {
      return {
        valid: false,
        error: isEn
          ? (config.secondaryErrorEn ?? "Invalid Zone ID")
          : (config.secondaryErrorId ?? "Format Zone ID tidak valid"),
        normalizedUserId: trimmedUser,
        normalizedZoneId: trimmedZone,
      };
    }
  }

  if (config.secondaryType === "select" && !trimmedZone) {
    return {
      valid: false,
      error: isEn
        ? `Please select your ${config.secondaryLabel ?? "Server"}`
        : `Silakan pilih ${config.secondaryLabel ?? "Server"} terlebih dahulu`,
      normalizedUserId: trimmedUser,
      normalizedZoneId: trimmedZone,
    };
  }

  const normalizedUserId = config.normalizeTag
    ? `#${trimmedUser.replace(/^#/, "").toUpperCase()}`
    : trimmedUser;

  return {
    valid: true,
    normalizedUserId,
    normalizedZoneId: trimmedZone,
  };
}