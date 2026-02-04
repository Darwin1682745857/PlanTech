"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Upload, X, Image as ImageIcon, Video, Star, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MediaItem {
  id?: number;
  imageUrl: string;
  title?: string;
  description?: string;
  type: "image" | "video";
  isPrimary?: boolean;
  isUploading?: boolean;
  isUploaded?: boolean;
  uploadError?: string;
  file?: File;
  preview?: string;
}

interface MediaUploadManagerProps {
  referenceType: "tour" | "destination" | "experience";
  referenceId?: number;
  existingMedia?: MediaItem[];
  onMediaUpdate?: (media: MediaItem[]) => void;
}

export function MediaUploadManager({
  referenceType,
  referenceId,
  existingMedia = [],
  onMediaUpdate,
}: MediaUploadManagerProps) {
  const { toast } = useToast();
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(existingMedia);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load existing gallery items when referenceId changes
  useEffect(() => {
    const loadExistingGallery = async () => {
      if (!referenceId) {
        setMediaItems([]);
        return;
      }
      
      setIsLoading(true);
      try {
        const response = await fetch(`/api/gallery/upload?type=${referenceType}&id=${referenceId}`);
        const result = await response.json();
        
        if (result.success && result.data && result.data.length > 0) {
          const loadedItems: MediaItem[] = result.data.map((item: any) => ({
            id: item.id,
            imageUrl: item.imageUrl,
            title: item.title,
            description: item.description,
            type: item.imageUrl?.includes('.mp4') || item.imageUrl?.includes('.webm') ? 'video' : 'image',
            isPrimary: item.isPrimary,
            isUploaded: true,
          }));
          setMediaItems(loadedItems);
        } else {
          setMediaItems([]);
        }
      } catch (error) {
        console.error("Error loading gallery:", error);
        setMediaItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadExistingGallery();
  }, [referenceId, referenceType]);

  // Upload a single file to server immediately
  const uploadFileToServer = async (file: File, index: number, isPrimary: boolean): Promise<MediaItem | null> => {
    if (!referenceId) {
      return null;
    }

    const formData = new FormData();
    formData.append("files", file);
    formData.append("referenceType", referenceType);
    formData.append("referenceId", referenceId.toString());
    formData.append(`metadata_0`, JSON.stringify({
      title: null,
      description: null,
      type: file.type.startsWith("video/") ? "video" : "image",
      isPrimary: isPrimary,
      order: index,
    }));

    try {
      const response = await fetch("/api/gallery/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success && data.items && data.items.length > 0) {
        return {
          id: data.items[0].id,
          imageUrl: data.items[0].imageUrl,
          title: data.items[0].title,
          description: data.items[0].description,
          type: data.items[0].type,
          isPrimary: data.items[0].isPrimary,
          isUploaded: true,
        };
      }
      return null;
    } catch (error) {
      console.error("Error uploading file:", error);
      return null;
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (!referenceId) {
      toast({
        title: "Save First",
        description: "Please save the item first, then edit to add images",
        variant: "destructive",
      });
      return;
    }

    // Add files to state with uploading status
    const newItems: MediaItem[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");

      if (!isImage && !isVideo) {
        toast({
          title: "Invalid File",
          description: `${file.name} is not a valid image or video file`,
          variant: "destructive",
        });
        continue;
      }

      const preview = URL.createObjectURL(file);
      newItems.push({
        imageUrl: preview,
        type: isVideo ? "video" : "image",
        isPrimary: mediaItems.length === 0 && i === 0,
        isUploading: true,
        isUploaded: false,
        file,
        preview,
      });
    }

    // Update state with uploading items
    const updatedItems = [...mediaItems, ...newItems];
    setMediaItems(updatedItems);

    // Upload each file immediately
    for (let i = 0; i < newItems.length; i++) {
      const item = newItems[i];
      if (item.file) {
        const uploaded = await uploadFileToServer(
          item.file, 
          mediaItems.length + i,
          item.isPrimary || false
        );

        if (uploaded) {
          // Update the item with server data
          setMediaItems(prev => {
            const updated = [...prev];
            const itemIndex = prev.findIndex(p => p.preview === item.preview);
            if (itemIndex !== -1) {
              updated[itemIndex] = {
                ...uploaded,
                previews: item.preview, // Keep preview for display
              };
            }
            return updated;
          });

          toast({
            title: "Uploaded",
            description: `Image uploaded successfully`,
          });
        } else {
          // Mark as failed
          setMediaItems(prev => {
            const updated = [...prev];
            const itemIndex = prev.findIndex(p => p.preview === item.preview);
            if (itemIndex !== -1) {
              updated[itemIndex] = {
                ...updated[itemIndex],
                isUploading: false,
                uploadError: "Upload failed",
              };
            }
            return updated;
          });

          toast({
            title: "Upload Failed",
            description: `Failed to upload image`,
            variant: "destructive",
          });
        }
      }
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveItem = async (index: number) => {
    const item = mediaItems[index];
    
    // If item is saved to server, delete it
    if (item.id && item.isUploaded) {
      try {
        const response = await fetch(`/api/gallery/upload?id=${item.id}`, {
          method: "DELETE",
        });
        
        if (!response.ok) {
          toast({
            title: "Error",
            description: "Failed to delete image from server",
            variant: "destructive",
          });
          return;
        }
      } catch (error) {
        console.error("Error deleting image:", error);
        toast({
          title: "Error",
          description: "Failed to delete image",
          variant: "destructive",
        });
        return;
      }
    }

    // Remove from local state
    const newItems = mediaItems.filter((_, i) => i !== index);
    
    // If removed item was primary, make first item primary
    if (item.isPrimary && newItems.length > 0) {
      newItems[0].isPrimary = true;
      // Update primary status on server if item exists
      if (newItems[0].id) {
        await updatePrimaryOnServer(newItems[0].id);
      }
    }
    
    setMediaItems(newItems);
    if (onMediaUpdate) {
      onMediaUpdate(newItems);
    }

    toast({
      title: "Removed",
      description: "Image removed successfully",
    });
  };

  const updatePrimaryOnServer = async (id: number) => {
    // TODO: Add API to update primary status
    console.log("Update primary for id:", id);
  };

  const handleSetPrimary = async (index: number) => {
    const newItems = mediaItems.map((item, i) => ({
      ...item,
      isPrimary: i === index,
    }));
    setMediaItems(newItems);
    if (onMediaUpdate) {
      onMediaUpdate(newItems);
    }
  };

  const handleEditItem = (item: MediaItem, index: number) => {
    setSelectedItem({ ...item, id: item.id || index });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedItem) return;

    setMediaItems(prev => {
      const updated = prev.map(item => {
        if (item.id === selectedItem.id || item.imageUrl === selectedItem.imageUrl) {
          return {
            ...item,
            title: selectedItem.title,
            description: selectedItem.description,
          };
        }
        return item;
      });
      if (onMediaUpdate) {
        onMediaUpdate(updated);
      }
      return updated;
    });
    
    setIsEditDialogOpen(false);
    setSelectedItem(null);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card className="p-8 border-2 border-dashed border-gray-300 hover:border-orange-400 transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mb-4">
            <Upload className="w-8 h-8 text-orange-500" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Upload Media Files</h3>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop or click to select images and videos
          </p>
          <Label htmlFor="media-upload" className="sr-only">Upload media files</Label>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleFileSelect}
            className="hidden"
            id="media-upload"
            aria-label="Upload media files"
          />
          <Button
            type="button"
            variant="outline"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="border-orange-300 text-orange-600 hover:bg-orange-50"
          >
            <Upload className="w-4 h-4 mr-2" />
            Choose Files
          </Button>
          <p className="text-xs text-gray-400 mt-3">
            Supports: JPG, PNG, GIF, WebP, MP4, WebM (Max 10MB each)
          </p>
          {!referenceId && (
            <p className="text-xs text-amber-600 mt-2 font-medium">
              ⚠️ Save the item first to enable image uploads
            </p>
          )}
        </div>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-orange-500 mr-2" />
          <span className="text-gray-500">Loading gallery...</span>
        </div>
      )}

      {/* Media Grid */}
      {!isLoading && mediaItems.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">
              Media Gallery ({mediaItems.length})
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {mediaItems.map((item, index) => (
              <Card key={item.id || item.preview || index} className="relative group overflow-hidden">
                <div className="relative aspect-[4/3]">
                  {item.type === "image" ? (
                    <Image
                      src={item.preview || item.imageUrl}
                      alt={item.title || `Media ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="relative w-full h-full bg-gray-900">
                      <video
                        src={item.preview || item.imageUrl}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Video className="w-12 h-12 text-white" />
                      </div>
                    </div>
                  )}

                  {/* Uploading Overlay */}
                  {item.isUploading && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <div className="text-center text-white">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                        <span className="text-sm">Uploading...</span>
                      </div>
                    </div>
                  )}

                  {/* Upload Error Overlay */}
                  {item.uploadError && (
                    <div className="absolute inset-0 bg-red-500/80 flex items-center justify-center">
                      <div className="text-center text-white">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                        <span className="text-sm">Failed</span>
                      </div>
                    </div>
                  )}

                  {/* Overlay with actions (only when uploaded) */}
                  {item.isUploaded && !item.isUploading && (
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEditItem(item, index)}
                        className="bg-white/90 backdrop-blur-sm"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleSetPrimary(index)}
                        className={`${
                          item.isPrimary
                            ? "bg-amber-500 text-white hover:bg-amber-600"
                            : "bg-white/90 backdrop-blur-sm"
                        }`}
                        title="Set as primary image"
                      >
                        <Star
                          className={`w-4 h-4 ${item.isPrimary ? "fill-current" : ""}`}
                        />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleRemoveItem(index)}
                        className="bg-red-500 text-white hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {/* Primary Badge */}
                  {item.isPrimary && (
                    <div className="absolute top-2 left-2">
                      <div className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" />
                        Primary
                      </div>
                    </div>
                  )}

                  {/* Type Badge */}
                  <div className="absolute top-2 right-2">
                    <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      {item.type === "image" ? (
                        <ImageIcon className="w-3 h-3" />
                      ) : (
                        <Video className="w-3 h-3" />
                      )}
                      {item.type}
                    </div>
                  </div>

                  {/* Uploaded Badge */}
                  {item.isUploaded && !item.isUploading && (
                    <div className="absolute bottom-2 right-2">
                      <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Saved
                      </div>
                    </div>
                  )}
                </div>

                {/* Item Info */}
                {(item.title || item.description) && (
                  <div className="p-3 border-t">
                    {item.title && (
                      <p className="font-medium text-sm truncate">{item.title}</p>
                    )}
                    {item.description && (
                      <p className="text-xs text-gray-500 truncate">
                        {item.description}
                      </p>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && mediaItems.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <ImageIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No images uploaded yet</p>
          <p className="text-sm">Upload images to showcase this {referenceType}</p>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Media Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={selectedItem?.title || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSelectedItem(
                    selectedItem
                      ? { ...selectedItem, title: e.target.value }
                      : null
                  )
                }
                placeholder="Enter image title"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={selectedItem?.description || ""}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setSelectedItem(
                    selectedItem
                      ? { ...selectedItem, description: e.target.value }
                      : null
                  )
                }
                placeholder="Enter image description"
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} className="bg-orange-600 hover:bg-orange-700">
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
