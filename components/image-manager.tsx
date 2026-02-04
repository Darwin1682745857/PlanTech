'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, Trash2, Star, Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';

interface GalleryImage {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  type: string;
  referenceId: number | null;
  isPrimary: boolean;
  isPublished: boolean;
  createdAt: string;
  creator?: {
    id: number;
    name: string;
    email: string;
  };
}

interface ImageManagerProps {
  type: string;
  referenceId?: number;
  onImageAdded?: (image: GalleryImage) => void;
  adminId: number;
}

export function ImageManager({ type, referenceId, onImageAdded, adminId }: ImageManagerProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);

  useEffect(() => {
    fetchImages();
  }, [type, referenceId]);

  const fetchImages = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      query.append('type', type);
      if (referenceId) query.append('referenceId', referenceId.toString());

      const response = await fetch(`/api/admin/images?${query}`);
      const data = await response.json();

      if (data.success) {
        setImages(data.data);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('type', type);
      formData.append('title', title || selectedFile.name);
      formData.append('description', description);
      formData.append('isPrimary', isPrimary.toString());
      formData.append('adminId', adminId.toString());
      if (referenceId) {
        formData.append('referenceId', referenceId.toString());
      }

      const response = await fetch('/api/admin/images', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setImages([data.data, ...images]);
        setSelectedFile(null);
        setTitle('');
        setDescription('');
        setIsPrimary(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onImageAdded?.(data.data);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId: number) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`/api/admin/images?id=${imageId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        setImages(images.filter((img) => img.id !== imageId));
      }
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  };

  const handleTogglePublish = async (imageId: number, isPublished: boolean) => {
    try {
      const response = await fetch(`/api/admin/images/${imageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !isPublished }),
      });

      const data = await response.json();

      if (data.success) {
        setImages(
          images.map((img) =>
            img.id === imageId ? { ...img, isPublished: !isPublished } : img
          )
        );
      }
    } catch (error) {
      console.error('Error toggling publish:', error);
    }
  };

  const handleSetPrimary = async (imageId: number) => {
    try {
      const response = await fetch(`/api/admin/images/${imageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPrimary: true }),
      });

      const data = await response.json();

      if (data.success) {
        setImages(
          images.map((img) =>
            img.id === imageId
              ? { ...img, isPrimary: true }
              : { ...img, isPrimary: false }
          )
        );
      }
    } catch (error) {
      console.error('Error setting primary:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        aria-label="Select image file"
        className="hidden"
      />

      {/* Quick Add Button */}
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full border-2 border-dashed border-cambodia-300 hover:border-cambodia-500 bg-cambodia-50 hover:bg-cambodia-100 rounded-xl p-8 transition-all flex flex-col items-center justify-center gap-3 cursor-pointer group"
      >
        <div className="w-12 h-12 bg-cambodia-500 group-hover:bg-cambodia-600 text-white rounded-full flex items-center justify-center transition-all">
          <Upload className="w-6 h-6" />
        </div>
        <div className="text-center">
          <h4 className="text-lg font-bold text-cambodia-900">Click to upload image</h4>
          <p className="text-sm text-cambodia-700">or drag and drop</p>
        </div>
      </button>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📝 Image Details</h3>

        <div className="space-y-4">
          {/* Selected File Info */}
          {selectedFile && (
            <div className="bg-cambodia-50 border border-cambodia-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cambodia-500 text-white rounded-lg flex items-center justify-center font-bold">
                  ✓
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selectedFile.name}</p>
                  <p className="text-xs text-gray-600">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                ✕
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Image title (optional)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cambodia-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Set as Primary
              </label>
              <label className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="w-4 h-4 text-cambodia-500 rounded focus:ring-2 focus:ring-cambodia-500"
                />
                <span className="text-sm text-gray-700">Use as primary image</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Image description (optional)"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cambodia-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            className="w-full bg-cambodia-500 hover:bg-cambodia-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            <Upload className="w-5 h-5" />
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
        </div>
      </div>

      {/* Images Gallery */}
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          Images ({images.length})
        </h3>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-cambodia-500"></div>
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No images uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <div
                key={image.id}
                className="relative group rounded-lg overflow-hidden border border-gray-200 hover:border-cambodia-300 transition-all"
              >
                {/* Image */}
                <div className="relative aspect-square bg-gray-100">
                  <img
                    src={image.imageUrl}
                    alt={image.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>

                {/* Primary Badge */}
                {image.isPrimary && (
                  <div className="absolute top-2 left-2 bg-cambodia-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-white" />
                    Primary
                  </div>
                )}

                {/* Published Badge */}
                <div className="absolute top-2 right-2">
                  {image.isPublished ? (
                    <div className="bg-green-500 text-white p-2 rounded-full">
                      <Eye className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="bg-gray-500 text-white p-2 rounded-full">
                      <EyeOff className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 flex-wrap p-2">
                  {!image.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(image.id)}
                      className="bg-cambodia-500 hover:bg-cambodia-600 text-white p-2 rounded-full transition-all flex-shrink-0"
                      title="Set as primary"
                    >
                      <Star className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleTogglePublish(image.id, image.isPublished)}
                    className={`${
                      image.isPublished
                        ? 'bg-green-500 hover:bg-green-600'
                        : 'bg-gray-500 hover:bg-gray-600'
                    } text-white p-2 rounded-full transition-all flex-shrink-0`}
                    title={image.isPublished ? 'Unpublish' : 'Publish'}
                  >
                    {image.isPublished ? (
                      <Eye className="w-5 h-5" />
                    ) : (
                      <EyeOff className="w-5 h-5" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(image.id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-all flex-shrink-0"
                    title="Delete image"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Image Info */}
                <div className="p-3 bg-gray-50 border-t border-gray-200">
                  <p className="text-xs font-medium text-gray-900 truncate">
                    {image.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {image.creator?.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
