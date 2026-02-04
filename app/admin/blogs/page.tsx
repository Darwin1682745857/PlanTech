"use client";

import MyEditor from "@/components/Editor";
import Quill from "quill/core";
import { useState, useEffect, useRef } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaUpload,
  FaImage,
  FaTimes,
  FaEye,
} from "react-icons/fa";
import { Loader2, User, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { renderBlogContent, generateExcerpt } from "@/lib/blog-content-utils";

interface Blog {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  image: string | null;
  author: string;
  category: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function BlogsPage() {
  const container = document.getElementById("editor");
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentBlog, setCurrentBlog] = useState<Blog | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [retryCount, setRetryCount] = useState(0);
  const [previewBlog, setPreviewBlog] = useState<Blog | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    excerpt: "",
    image: "",
    author: "",
    category: "travel-tips",
    published: false,
  });

  // Limits (keep in sync with server validation)
  const EXCERPT_MAX = 500;
  const CONTENT_MAX = 10000;

  const stripHtml = (html: string = "") =>
    html
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const contentPlainLength = stripHtml(formData.content).length;

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/blogs");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setBlogs(data.data || []);
      } else {
        throw new Error(data.error || "Failed to fetch blogs");
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load blogs";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });

      // Set empty array on error to prevent crashes
      setBlogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = "Title is required";
    } else if (formData.title.length < 3) {
      errors.title = "Title must be at least 3 characters";
    } else if (formData.title.length > 200) {
      errors.title = "Title must be less than 200 characters";
    }

    if (!formData.slug.trim()) {
      errors.slug = "Slug is required";
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      errors.slug =
        "Slug can only contain lowercase letters, numbers, and hyphens";
    }

    if (!formData.author.trim()) {
      errors.author = "Author is required";
    }

    if (!formData.content.trim()) {
      errors.content = "Content is required";
    } else if (stripHtml(formData.content).length < 10) {
      errors.content = "Content must be at least 10 characters";
    } else if (stripHtml(formData.content).length > CONTENT_MAX) {
      errors.content = `Content must be less than ${CONTENT_MAX} characters`;
    }

    if (formData.excerpt && formData.excerpt.length > EXCERPT_MAX) {
      errors.excerpt = `Excerpt must be less than ${EXCERPT_MAX} characters`;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetValidation = () => {
    setValidationErrors({});
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "travel-tips": "bg-blue-500",
      destinations: "bg-green-500",
      culture: "bg-purple-500",
      food: "bg-orange-500",
      adventure: "bg-red-500",
      guides: "bg-teal-500",
    };
    return colors[category] || "bg-gray-500";
  };

  const calculateReadTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  const handlePreview = (blog: Blog) => {
    setPreviewBlog(blog);
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
    setPreviewBlog(null);
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const handleOpenModal = (blog?: Blog) => {
    if (blog) {
      setIsEditing(true);
      setCurrentBlog(blog);
      setFormData({
        title: blog.title,
        slug: blog.slug,
        content: blog.content,
        excerpt: blog.excerpt || "",
        image: blog.image || "",
        author: blog.author,
        category: blog.category,
        published: blog.published,
      });
      setImagePreview(blog.image || "");
    } else {
      setIsEditing(false);
      setCurrentBlog(null);
      setFormData({
        title: "",
        slug: "",
        content: "",
        excerpt: "",
        image: "",
        author: "",
        category: "travel-tips",
        published: false,
      });
      setImagePreview("");
    }
    setUploadedImage(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentBlog(null);
    setUploadedImage(null);
    setImagePreview("");
    setFormData({
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      image: "",
      author: "",
      category: "travel-tips",
      published: false,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "Error",
        description: "Image size should be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Error",
        description:
          "Please upload a valid image file (JPEG, PNG, WebP, or GIF)",
        variant: "destructive",
      });
      return;
    }

    setUploadedImage(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.onerror = () => {
      toast({
        title: "Error",
        description: "Failed to read the image file",
        variant: "destructive",
      });
    };
    reader.readAsDataURL(file);
  };

  const uploadImageToServer = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Upload failed with status ${response.status}`,
      );
    }

    const data = await response.json();

    if (!data.url) {
      throw new Error("Upload succeeded but no URL returned");
    }

    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    resetValidation();

    try {
      let imageUrl = formData.image;

      if (uploadedImage) {
        toast({
          title: "Uploading",
          description: "Uploading image...",
        });

        try {
          imageUrl = await uploadImageToServer(uploadedImage);
        } catch (uploadError) {
          console.error("Image upload failed:", uploadError);
          toast({
            title: "Upload Failed",
            description: "Failed to upload image. Please try again.",
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }
      }

      const url = isEditing ? `/api/blogs/${currentBlog?.id}` : "/api/blogs";
      const method = isEditing ? "PUT" : "POST";

      const requestBody = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        content: formData.content.trim(),
        excerpt: formData.excerpt?.trim() || null,
        image: imageUrl || null,
        author: formData.author.trim(),
        category: formData.category,
        published: formData.published,
      };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: isEditing
            ? "Blog updated successfully"
            : "Blog created successfully",
        });
        handleCloseModal();
        fetchBlogs();
        setRetryCount(0); // Reset retry count on success
      } else {
        throw new Error(data.error || "Failed to save blog");
      }
    } catch (error) {
      console.error("Error saving blog:", error);

      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";

      // Implement retry logic for network errors
      if (
        retryCount < 2 &&
        (errorMessage.includes("network") || errorMessage.includes("fetch"))
      ) {
        setRetryCount((prev) => prev + 1);
        toast({
          title: "Connection Error",
          description: `Retrying... (${retryCount + 1}/3)`,
        });

        // Retry after a delay
        setTimeout(
          () => {
            handleSubmit(e);
          },
          1000 * (retryCount + 1),
        );

        return;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this blog post? This action cannot be undone.",
      )
    )
      return;

    try {
      const response = await fetch(`/api/blogs/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: "Blog deleted successfully",
        });
        fetchBlogs();
      } else {
        throw new Error(data.error || "Failed to delete blog");
      }
    } catch (error) {
      console.error("Error deleting blog:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "An error occurred while deleting";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.author.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || blog.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && blog.published) ||
      (statusFilter === "draft" && !blog.published);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const stats = {
    total: blogs.length,
    published: blogs.filter((b) => b.published).length,
    draft: blogs.filter((b) => !b.published).length,
    categories: new Set(blogs.map((b) => b.category)).size,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Blogs</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage blog posts
          </p>
        </div>
        <Button onClick={() => handleOpenModal()} size="sm" className="h-9">
          <FaPlus className="mr-2 h-3 w-3" />
          New Post
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search blogs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-36 h-9">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="travel-tips">Travel Tips</SelectItem>
            <SelectItem value="destinations">Destinations</SelectItem>
            <SelectItem value="culture">Culture</SelectItem>
            <SelectItem value="food">Food</SelectItem>
            <SelectItem value="adventure">Adventure</SelectItem>
            <SelectItem value="guides">Guides</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-9">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">
            Published:{" "}
            <span className="font-medium text-foreground">
              {stats.published}
            </span>
          </span>
          <span className="text-muted-foreground">
            {filteredBlogs.length} post{filteredBlogs.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Post
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Author
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Category
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Date
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Loading blogs...
                </td>
              </tr>
            ) : filteredBlogs.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No blogs found
                </td>
              </tr>
            ) : (
              filteredBlogs.map((blog) => (
                <tr key={blog.id} className="hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        className="h-10 w-10 rounded-md object-cover"
                        src={blog.image || "/placeholder.jpg"}
                        alt={blog.title}
                      />
                      <div>
                        <p className="text-sm font-medium">{blog.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-[250px]">
                          {blog.excerpt || generateExcerpt(blog.content, 60)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">{blog.author}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 capitalize">
                      {blog.category.replace("-", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {blog.published ? (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                        Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {formatDate(blog.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePreview(blog)}
                        className="h-8 w-8 p-0"
                        title="Preview blog post"
                      >
                        <FaEye className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenModal(blog)}
                        className="h-8 w-8 p-0"
                      >
                        <FaEdit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(blog.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <FaTrash className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Blog Post" : "Create New Blog Post"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                  if (!isEditing) {
                    setFormData({
                      ...formData,
                      title: e.target.value,
                      slug: generateSlug(e.target.value),
                    });
                  }
                  // Clear validation error on change
                  if (validationErrors.title) {
                    setValidationErrors((prev) => ({ ...prev, title: "" }));
                  }
                }}
                placeholder="e.g., Top 10 Places to Visit in Cambodia"
                required
                className={validationErrors.title ? "border-red-500" : ""}
              />
              {validationErrors.title && (
                <p className="text-sm text-red-600">{validationErrors.title}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => {
                  setFormData({ ...formData, slug: e.target.value });
                  if (validationErrors.slug) {
                    setValidationErrors((prev) => ({ ...prev, slug: "" }));
                  }
                }}
                placeholder="top-10-places-to-visit-in-cambodia"
                required
                className={validationErrors.slug ? "border-red-500" : ""}
              />
              {validationErrors.slug && (
                <p className="text-sm text-red-600">{validationErrors.slug}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="author">Author *</Label>
                <Input
                  id="author"
                  value={formData.author}
                  onChange={(e) =>
                    setFormData({ ...formData, author: e.target.value })
                  }
                  placeholder="Author name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="travel-tips">Travel Tips</SelectItem>
                    <SelectItem value="destinations">Destinations</SelectItem>
                    <SelectItem value="culture">Culture</SelectItem>
                    <SelectItem value="food">Food</SelectItem>
                    <SelectItem value="adventure">Adventure</SelectItem>
                    <SelectItem value="guides">Guides</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) =>
                  setFormData({ ...formData, excerpt: e.target.value })
                }
                placeholder="Brief summary of the blog post..."
                rows={2}
                maxLength={EXCERPT_MAX}
                className={validationErrors.excerpt ? "border-red-500" : ""}
              />
              <div className="flex justify-between items-center text-xs">
                {validationErrors.excerpt ? (
                  <p className="text-sm text-red-600">
                    {validationErrors.excerpt}
                  </p>
                ) : (
                  <div />
                )}
                <div
                  className={`ml-auto ${formData.excerpt.length > EXCERPT_MAX - 50 ? "text-red-600" : "text-muted-foreground"}`}
                >
                  {formData.excerpt.length}/{EXCERPT_MAX}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <MyEditor
                value={formData.content}
                onChange={(e) => {
                  setFormData({ ...formData, content: e.target.value });
                  if (validationErrors.content) {
                    setValidationErrors((prev) => ({ ...prev, content: "" }));
                  }
                }}
                className={validationErrors.content ? "border-red-500" : ""}
                maxLength={CONTENT_MAX}
                showCharCount
              />
              <div className="flex justify-between items-center text-xs">
                {validationErrors.content ? (
                  <p className="text-sm text-red-600">
                    {validationErrors.content}
                  </p>
                ) : (
                  <div />
                )}
                <div
                  className={`ml-auto ${contentPlainLength > CONTENT_MAX ? "text-red-600" : contentPlainLength > CONTENT_MAX - 500 ? "text-yellow-600" : "text-muted-foreground"}`}
                >
                  {contentPlainLength}/{CONTENT_MAX} characters
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Featured Image</Label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1"
                  >
                    <FaUpload className="mr-2" />
                    Upload Image
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">or</span>
                  </div>
                </div>

                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => {
                    setFormData({ ...formData, image: e.target.value });
                    setImagePreview(e.target.value);
                    setUploadedImage(null);
                  }}
                  placeholder="Enter image URL"
                />

                {imagePreview && (
                  <div className="relative mt-3">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg border-2 border-orange-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.jpg";
                      }}
                    />
                    {uploadedImage && (
                      <div className="absolute top-2 left-2 bg-orange-600 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                        <FaImage />
                        New Upload
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview("");
                        setFormData({ ...formData, image: "" });
                        setUploadedImage(null);
                      }}
                      className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"
                    >
                      <FaTimes />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="published"
                checked={formData.published}
                onChange={(e) =>
                  setFormData({ ...formData, published: e.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />
              <Label htmlFor="published" className="cursor-pointer">
                Publish immediately
              </Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "Updating..." : "Creating..."}
                  </>
                ) : isEditing ? (
                  "Update Blog"
                ) : (
                  "Create Blog"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Blog Post Preview</DialogTitle>
          </DialogHeader>

          {previewBlog && (
            <div className="space-y-6">
              {/* Category Badge */}
              <div>
                <span
                  className={`inline-block ${getCategoryColor(previewBlog.category)} text-white text-sm font-semibold rounded-full px-4 py-2`}
                >
                  {previewBlog.category}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                {previewBlog.title}
              </h1>

              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-6 text-gray-600 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-cambodia-500 flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {previewBlog.author}
                    </div>
                    <div className="text-sm text-gray-500">Author</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(previewBlog.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{calculateReadTime(previewBlog.content)}</span>
                </div>
              </div>

              {/* Featured Image */}
              {previewBlog.image && (
                <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-lg">
                  <Image
                    src={previewBlog.image}
                    alt={previewBlog.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 70vw"
                  />
                </div>
              )}

              {/* Excerpt */}
              {previewBlog.excerpt && (
                <blockquote className="text-lg text-gray-700 leading-relaxed border-l-4 border-cambodia-500 pl-6 italic bg-gray-50 py-4 px-6 rounded-r-lg">
                  {previewBlog.excerpt}
                </blockquote>
              )}

              {/* Content Preview */}
              <div className="relative bg-white border border-gray-200 rounded-2xl p-6 shadow-sm overflow-hidden">
                <div className="blog-content prose prose-lg max-w-prose mx-auto w-full prose-headings:text-gray-900 prose-headings:font-bold prose-h1:text-2xl prose-h1:mb-4 prose-h1:mt-0 prose-h1:leading-tight prose-h2:text-xl prose-h2:mb-3 prose-h2:mt-5 prose-h2:leading-tight prose-h3:text-lg prose-h3:mb-2 prose-h3:mt-4 prose-h3:leading-snug prose-h4:text-base prose-h4:mb-2 prose-h4:mt-3 prose-h4:leading-snug prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-3 prose-p:mt-0 prose-a:text-cambodia-600 prose-a:no-underline hover:prose-a:underline prose-a:font-medium prose-strong:text-gray-900 prose-strong:font-semibold prose-em:text-gray-700 prose-em:font-medium prose-blockquote:border-l-4 prose-blockquote:border-cambodia-500 prose-blockquote:bg-gray-50 prose-blockquote:p-3 prose-blockquote:rounded-r-lg prose-blockquote:my-4 prose-blockquote:text-gray-700 prose-blockquote:font-medium prose-blockquote:not-italic prose-blockquote:pl-6 prose-ul:my-3 prose-ul:list-disc prose-ul:pl-6 prose-ol:my-3 prose-ol:list-decimal prose-ol:pl-6 prose-li:text-gray-700 prose-li:leading-relaxed prose-li:mb-1 prose-li:pl-0 prose-img:rounded-lg prose-img:shadow-md prose-img:my-4 prose-img:max-w-full prose-img:h-auto prose-code:bg-gray-100 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:text-gray-800 prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:p-3 prose-pre:rounded-lg prose-pre:overflow-x-auto prose-pre:my-4 prose-pre:border prose-pre:border-gray-700 prose-table:border-collapse prose-table:w-full prose-table:my-4 prose-th:bg-gray-100 prose-th:border prose-th:border-gray-300 prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:font-semibold prose-td:border prose-td:border-gray-300 prose-td:px-3 prose-td:py-2 prose-hr:border-gray-300 prose-hr:my-6 [&_*]:relative [&_*]:z-0 [&_img]:max-w-full [&_img]:h-auto [&_img]:object-contain">
                  <div
                    dangerouslySetInnerHTML={renderBlogContent(
                      previewBlog.content,
                    )}
                  />
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                <span className="text-sm text-gray-600">Status:</span>
                {previewBlog.published ? (
                  <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                    Published
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                    Draft
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() =>
                window.open(
                  `/blogs/${previewBlog?.slug || previewBlog?.id}`,
                  "_blank",
                )
              }
            >
              View Live
            </Button>
            <Button onClick={handleClosePreview}>Close Preview</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
