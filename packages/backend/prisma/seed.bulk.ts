import { PrismaClient } from '@prisma/client';

process.env.DATABASE_URL ??= 'postgresql://postgres:postgres@localhost:5432/cpustore';

const prisma = new PrismaClient();

const categories = ['Budget', 'Gaming', 'Creator', 'Workstation'] as const;

function toSlug(value: string) {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function parseCount() {
    const raw = process.argv[2] ?? process.env.BULK_SEED_COUNT ?? '36';
    const parsed = Number(raw);

    if (!Number.isFinite(parsed) || parsed < 1) {
        return 36;
    }

    return Math.min(Math.floor(parsed), 200);
}

function buildAmdProduct(index: number) {
    const tier = index % 4;
    const coresByTier = [6, 8, 12, 16];
    const cores = coresByTier[tier];
    const threads = cores * 2;
    const baseClockGHz = Number((3.5 + tier * 0.2 + (index % 3) * 0.05).toFixed(1));
    const boostClockGHz = Number((baseClockGHz + 1.2 + tier * 0.1).toFixed(1));
    const tdpWatts = [65, 105, 120, 170][tier];
    const benchmarkScore = 16000 + cores * 2400 + tier * 2300 + index * 110;
    const priceUSD = (149 + tier * 120 + index * 3.5).toFixed(2);
    const stock = 12 + (index * 7) % 73;
    const category = categories[tier];

    const series = ['Ryzen 5', 'Ryzen 7', 'Ryzen 9', 'Ryzen 9'][tier];
    const sku = 7500 + index * 5 + tier * 50;
    const model = `${series} ${sku}`;

    return {
        slug: toSlug(`amd-${model}-${index}`),
        brand: 'AMD',
        model,
        socket: 'AM5',
        cores,
        threads,
        baseClockGHz,
        boostClockGHz,
        tdpWatts,
        benchmarkScore,
        priceUSD,
        stock,
        category,
    };
}

function buildIntelProduct(index: number) {
    const tier = index % 4;
    const coresByTier = [8, 14, 20, 24];
    const cores = coresByTier[tier];
    const threads = [12, 20, 28, 32][tier];
    const baseClockGHz = Number((3.1 + tier * 0.2 + (index % 4) * 0.04).toFixed(1));
    const boostClockGHz = Number((baseClockGHz + 1.3 + tier * 0.1).toFixed(1));
    const tdpWatts = [65, 125, 125, 150][tier];
    const benchmarkScore = 17000 + cores * 2300 + tier * 2600 + index * 125;
    const priceUSD = (169 + tier * 130 + index * 3.8).toFixed(2);
    const stock = 10 + (index * 9) % 68;
    const category = categories[tier];

    const series = ['Core i5', 'Core i5', 'Core i7', 'Core i9'][tier];
    const sku = 14100 + index * 4 + tier * 20;
    const model = `${series}-${sku}`;

    return {
        slug: toSlug(`intel-${model}-${index}`),
        brand: 'Intel',
        model,
        socket: tier >= 2 ? 'LGA1851' : 'LGA1700',
        cores,
        threads,
        baseClockGHz,
        boostClockGHz,
        tdpWatts,
        benchmarkScore,
        priceUSD,
        stock,
        category,
    };
}

async function main() {
    const count = parseCount();
    const products = Array.from({ length: count }, (_, index) =>
        index % 2 === 0 ? buildAmdProduct(index) : buildIntelProduct(index),
    );

    for (const product of products) {
        await prisma.product.upsert({
            where: { slug: product.slug },
            update: product,
            create: product,
        });
    }

    console.log(`Bulk seed complete: ${products.length} products upserted.`);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (error) => {
        console.error(error);
        await prisma.$disconnect();
        process.exit(1);
    });
