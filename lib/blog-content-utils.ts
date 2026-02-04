export function sanitizeAndRenderBlogContent(htmlContent: string): string {
  // Comprehensive content cleaner for Quill-generated HTML
  let cleanedContent = htmlContent
    // Remove potentially dangerous tags
    .replace(/<script[^>]*>.*?<\/script>/gis, '')
    .replace(/<style[^>]*>.*?<\/style>/gis, '')
    .replace(/<iframe[^>]*>.*?<\/iframe>/gis, '')
    .replace(/<object[^>]*>.*?<\/object>/gis, '')
    .replace(/<embed[^>]*>.*?<\/embed>/gis, '')
    // Remove event handlers
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    // Remove javascript: URLs
    .replace(/javascript:[^"']*/gi, '')
    // Remove all positioning and layout attributes that could cause overlap
    .replace(/\b(position|top|left|right|bottom|z-index|float|clear|display)\s*:\s*[^;"]*;?/gi, '')
    .replace(/\b(margin|padding)\s*:\s*-[^;"]*;?/gi, '') // Remove negative margins/padding
    // Remove all class attributes (let Tailwind prose handle styling)
    .replace(/class="[^"]*"/gi, '')
    .replace(/class='[^']*'/gi, '')
    // Remove all style attributes (let Tailwind prose handle styling)
    .replace(/style="[^"]*"/gi, '')
    .replace(/style='[^']*'/gi, '')
    // Remove data attributes that might interfere
    .replace(/data-[^=]+="[^"]*"/gi, '')
    .replace(/data-[^=]+='[^']*'/gi, '')
    // Remove id attributes that could cause conflicts
    .replace(/id="[^"]*"/gi, '')
    .replace(/id='[^']*'/gi, '')
    // Clean up empty paragraphs
    .replace(/<p>\s*<\/p>/gi, '')
    .replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, '')
    // Clean up empty list items
    .replace(/<li>\s*<\/li>/gi, '')
    // Fix nested paragraphs in list items (Quill sometimes creates these)
    .replace(/<li><p>(.*?)<\/p><\/li>/gi, '<li>$1</li>')
    // Ensure proper list structure
    .replace(/<\/ul>\s*<ul>/gi, '')
    .replace(/<\/ol>\s*<ol>/gi, '')
    // Clean up excessive whitespace
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    // Ensure proper spacing between block elements
    .replace(/<\/(p|div|h[1-6]|blockquote|ul|ol|li)>\s*<(?!(\/?(p|div|h[1-6]|blockquote|ul|ol|li)))/g, '$& ')
    // Fix common Quill issues
    .replace(/<p><br><\/p>/gi, '<br>')
    .replace(/<br><br><br>/gi, '<br><br>')
    // Ensure images have proper attributes removed and add loading="lazy"
    .replace(/<img([^>]+)>/gi, (match) => {
      return match.replace(/class="[^"]*"/gi, '').replace(/style="[^"]*"/gi, '').replace(/id="[^"]*"/gi, '');
    });

    

  return cleanedContent.trim();
}

export function sanitizeAndRenderBlogContentV2(htmlContent: string): string {
  // Improved sanitizer that enforces responsive images, table wrappers and prevents inline layout overrides
  let cleanedContent = htmlContent
    .replace(/<script[^>]*>.*?<\/script>/gis, '')
    .replace(/<style[^>]*>.*?<\/style>/gis, '')
    .replace(/<iframe[^>]*>.*?<\/iframe>/gis, '')
    .replace(/<object[^>]*>.*?<\/object>/gis, '')
    .replace(/<embed[^>]*>.*?<\/embed>/gis, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/javascript:[^"']*/gi, '')
    .replace(/\b(position|top|left|right|bottom|z-index|float|clear|display)\s*:\s*[^;"]*;?/gi, '')
    .replace(/\b(margin|padding)\s*:\s*-[^;"]*;?/gi, '')
    .replace(/class="[^"]*"/gi, '')
    .replace(/class='[^']*'/gi, '')
    .replace(/style="[^"]*"/gi, '')
    .replace(/style='[^']*'/gi, '')
    .replace(/data-[^=]+="[^"]*"/gi, '')
    .replace(/data-[^=]+='[^']*'/gi, '')
    .replace(/id="[^"]*"/gi, '')
    .replace(/id='[^']*'/gi, '')
    .replace(/<p>\s*<\/p>/gi, '')
    .replace(/<p>\s*<br\s*\/?>(?:\s*)<\/p>/gi, '')
    .replace(/<li>\s*<\/li>/gi, '')
    .replace(/<li><p>(.*?)<\/p><\/li>/gi, '<li>$1<\/li>')
    .replace(/<\/ul>\s*<ul>/gi, '')
    .replace(/<\/ol>\s*<ol>/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/<\/(p|div|h[1-6]|blockquote|ul|ol|li)>\s*<(?!(\/?(p|div|h[1-6]|blockquote|ul|ol|li)))/g, '$& ')
    .replace(/<p><br><\/p>/gi, '<br>')
    .replace(/<br><br><br>/gi, '<br><br>');

  cleanedContent = cleanedContent.replace(/\s*(width|height)=("|')[^\"']*("|')/gi, '');

  cleanedContent = cleanedContent.replace(/<img([^>]+)>/gi, (_match, attrs) => {
    let newAttrs = attrs.replace(/\s*(width|height)=("|')[^\"']*("|')/gi, '');
    if (!/loading=/i.test(newAttrs)) newAttrs += ' loading="lazy"';
    if (!/decoding=/i.test(newAttrs)) newAttrs += ' decoding="async"';
    return `<img${newAttrs} style="max-width:100%;height:auto;display:block;margin:0 auto;" />`;
  });

  // Wrap tables in a responsive container
  cleanedContent = cleanedContent.replace(/<table([^>]*)>(.*?)<\/table>/gis, '<div class="overflow-x-auto"><table$1>$2<\/table></div>');

  return cleanedContent.trim();
}

export function renderBlogContent(htmlContent: string): { __html: string } {
  // Prefer the improved sanitizer but fall back to previous if needed
  return { __html: sanitizeAndRenderBlogContentV2(htmlContent) };
}

// Helper for destination descriptions: converts plain text with newlines to proper HTML paragraphs
export function formatDestinationDescription(content: string): { __html: string } {
  if (!content) return { __html: '' };
  
  // Check if content already has HTML tags
  const hasHtmlTags = /<[^>]+>/.test(content);
  
  if (hasHtmlTags) {
    // Content has HTML - just sanitize it
    return { __html: sanitizeAndRenderBlogContentV2(content) };
  }
  
  // Plain text - convert to HTML with proper paragraphs
  // Split on double newlines for paragraphs
  const paragraphs = content
    .split(/\n\n+/) // Split on double newlines
    .map(para => para.trim())
    .filter(para => para.length > 0)
    .map(para => {
      // Replace single newlines within a paragraph with <br>
      const withBreaks = para.replace(/\n/g, '<br>');
      return `<p>${withBreaks}</p>`;
    })
    .join('');
  
  return { __html: sanitizeAndRenderBlogContentV2(paragraphs) };
}

function decodeHtmlEntities(str: string): string {
  if (!str) return '';
  const entities: { [key: string]: string } = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
  };
  return str.replace(/&[a-zA-Z0-9#]+;/g, (s) => entities[s] ?? s);
}

// Helper: break very long unbroken words inside HTML so they can wrap correctly in the browser
export function breakLongWordsInHtml(html: string, maxLen: number = 120): string {
  if (!html) return html;
  // Insert zero-width space every maxLen characters in runs of non-space characters but avoid breaking tags
  return html.replace(new RegExp(`([^\\s<>]{${maxLen}})`, 'g'), '$1\u200B');
}

// Helper: strip HTML to plain text and normalize whitespace
export function stripHtmlToText(html: string): string {
  if (!html) return '';
  const decoded = decodeHtmlEntities(html);
  return decoded.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export function generateExcerpt(content: string, maxLength: number = 150): string {
  // Sanitize first (normalizes HTML), decode common entities, then strip remaining tags
  const sanitized = sanitizeAndRenderBlogContentV2(content || '');
  const decoded = decodeHtmlEntities(sanitized);
  const plainText = decoded
    .replace(/<[^>]*>/g, '') // Remove all HTML tags
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();

  // Truncate to max length and add ellipsis if needed
  if (plainText.length <= maxLength) {
    return plainText;
  }

  // Find the last complete word within the limit
  const truncated = plainText.substring(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(' ');

  if (lastSpaceIndex > 0) {
    return truncated.substring(0, lastSpaceIndex) + '...';
  }

  return truncated + '...';
}