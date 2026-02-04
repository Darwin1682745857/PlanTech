/**
 * Script to format existing destination descriptions with proper paragraph breaks
 * Run with: npx ts-node scripts/format-destination-descriptions.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function formatDescriptions() {
  console.log('🔄 Formatting destination descriptions...\n');

  try {
    const destinations = await prisma.destinations.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
    });

    let updated = 0;

    for (const dest of destinations) {
      if (!dest.description) continue;

      const hasHtmlTags = /<[^>]+>/.test(dest.description);

      // Skip if already has HTML formatting
      if (hasHtmlTags && dest.description.includes('<p>')) {
        console.log(`✓ ${dest.name} - Already formatted`);
        continue;
      }

      // Format the description
      let formattedDescription = dest.description;

      if (!hasHtmlTags) {
        // Plain text - convert to HTML paragraphs
        const paragraphs = dest.description
          .split(/\n\n+/) // Split on double newlines
          .map((para: string) => para.trim())
          .filter((para: string) => para.length > 0)
          .map((para: string) => {
            // Replace single newlines within a paragraph with <br>
            const withBreaks = para.replace(/\n/g, '<br>');
            return `<p>${withBreaks}</p>`;
          })
          .join('');

        formattedDescription = paragraphs;
      } else {
        // Has some HTML but no paragraphs - wrap in paragraph tag
        if (!formattedDescription.startsWith('<p>')) {
          formattedDescription = `<p>${formattedDescription}</p>`;
        }
      }

      // Update the destination
      await prisma.destinations.update({
        where: { id: dest.id },
        data: { description: formattedDescription },
      });

      console.log(`✓ ${dest.name} - Updated`);
      updated++;
    }

    console.log(`\n✅ Successfully formatted ${updated} destination descriptions`);
  } catch (error) {
    console.error('❌ Error formatting descriptions:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

formatDescriptions()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
