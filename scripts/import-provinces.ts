import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const provinces = [
  { provinceCode: '01', provinceKh: 'បន្ទាយមានជ័យ', provinceEn: 'Banteay Meanchey' },
  { provinceCode: '02', provinceKh: 'បាត់ដំបង', provinceEn: 'Battambang' },
  { provinceCode: '03', provinceKh: 'កំពង់ចាម', provinceEn: 'Kampong Cham' },
  { provinceCode: '04', provinceKh: 'កំពង់ឆ្នាំង', provinceEn: 'Kampong Chhnang' },
  { provinceCode: '05', provinceKh: 'កំពង់ស្ពឺ', provinceEn: 'Kampong Speu' },
  { provinceCode: '06', provinceKh: 'កំពង់ធំ', provinceEn: 'Kampong Thom' },
  { provinceCode: '07', provinceKh: 'កំពត', provinceEn: 'Kampot' },
  { provinceCode: '08', provinceKh: 'កណ្ដាល', provinceEn: 'Kandal' },
  { provinceCode: '09', provinceKh: 'កោះកុង', provinceEn: 'Koh Kong' },
  { provinceCode: '10', provinceKh: 'ក្រចេះ', provinceEn: 'Kratie' },
  { provinceCode: '11', provinceKh: 'មណ្ឌលគិរី', provinceEn: 'Mondul Kiri' },
  { provinceCode: '12', provinceKh: 'រាជធានីភ្នំពេញ', provinceEn: 'Phnom Penh' },
  { provinceCode: '13', provinceKh: 'ព្រះវិហារ', provinceEn: 'Preah Vihear' },
  { provinceCode: '14', provinceKh: 'ព្រៃវែង', provinceEn: 'Prey Veng' },
  { provinceCode: '15', provinceKh: 'ពោធិ៍សាត់', provinceEn: 'Pursat' },
  { provinceCode: '16', provinceKh: 'រតនគិរី', provinceEn: 'Ratanak Kiri' },
  { provinceCode: '17', provinceKh: 'សៀមរាប', provinceEn: 'Siemreap' },
  { provinceCode: '18', provinceKh: 'ព្រះសីហនុ', provinceEn: 'Sihanoukville' },
  { provinceCode: '19', provinceKh: 'ស្ទឹងត្រែង', provinceEn: 'Stung Treng' },
  { provinceCode: '20', provinceKh: 'ស្វាយរៀង', provinceEn: 'Svay Rieng' },
  { provinceCode: '21', provinceKh: 'តាកែវ', provinceEn: 'Takeo' },
  { provinceCode: '22', provinceKh: 'ឧត្ដរមានជ័យ', provinceEn: 'Otdar Meanchey' },
  { provinceCode: '23', provinceKh: 'កែប', provinceEn: 'Kep' },
  { provinceCode: '24', provinceKh: 'ប៉ៃលិន', provinceEn: 'Pailin' },
  { provinceCode: '25', provinceKh: 'ត្បូងឃ្មុំ', provinceEn: 'Tboung Khmum' },
];

async function main() {
  console.log('Starting to import provinces...');

  for (const province of provinces) {
    try {
      const result = await prisma.provinces.upsert({
        where: { provinceCode: province.provinceCode },
        update: {
          provinceKh: province.provinceKh,
          provinceEn: province.provinceEn,
        },
        create: province,
      });
      console.log(`✓ Imported: ${result.provinceEn} (${result.provinceKh})`);
    } catch (error) {
      console.error(`✗ Failed to import ${province.provinceEn}:`, error);
    }
  }

  console.log('\n✅ Province import completed!');
  console.log(`Total provinces in database: ${await prisma.provinces.count()}`);
}

main()
  .catch((e) => {
    console.error('Error during import:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
