// Helper functions for image management
export function getImageUrl(url: string | null | undefined): string {
  if (!url) return '/placeholder.jpg';
  
  // If it's a relative URL, ensure it starts with /
  if (url.startsWith('uploads/')) {
    return `/${url}`;
  }
  
  // If it's already absolute or external, return as is
  return url;
}

export function formatImageSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export function getImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = url;
  });
}

export function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.9
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Canvas to Blob conversion failed'));
            }
          },
          file.type,
          quality
        );
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Please upload JPG, PNG, WebP, or GIF images.',
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size exceeds 10MB. Please compress your image.',
    };
  }

  return { valid: true };
}

export function generateThumbnail(
  file: File,
  size: number = 300
): Promise<Blob> {
  return compressImage(file, size, size, 0.8);
}

export interface ImageStats {
  total: number;
  published: number;
  unpublished: number;
  primary: number;
  byType: {
    destinations: number;
    tours: number;
    experiences: number;
    blog: number;
    general: number;
  };
}

export function calculateImageStats(images: any[]): ImageStats {
  return {
    total: images.length,
    published: images.filter((img) => img.isPublished).length,
    unpublished: images.filter((img) => !img.isPublished).length,
    primary: images.filter((img) => img.isPrimary).length,
    byType: {
      destinations: images.filter((img) => img.type === 'destination').length,
      tours: images.filter((img) => img.type === 'tour').length,
      experiences: images.filter((img) => img.type === 'experience').length,
      blog: images.filter((img) => img.type === 'blog').length,
      general: images.filter((img) => img.type === 'general').length,
    },
  };
}
