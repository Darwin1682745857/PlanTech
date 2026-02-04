"use client";

import { useState, useEffect, useRef } from "react";
import { FilterBar } from "@/components/ui/advanced-filter";
import Link from "next/link";
import Image from "next/image";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageSpinner } from "@/components/ui/spinner";
import { renderBlogContent, generateExcerpt } from "@/lib/blog-content-utils";
import {
  Search,
  Filter,
  ChevronRight,
  Calendar,
  Clock,
  User,
  SlidersHorizontal,
  ChevronDown,
  X,
  Check,
} from "lucide-react";

interface Blog {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image: string | null;
  author: string;
  category: string;
  published: boolean;
  createdAt: string;
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  // Local input state to debounce user typing and avoid instant reruns
  const [searchInput, setSearchInput] = useState("");
  const searchDebounceRef = useRef<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [visibleCount, setVisibleCount] = useState(12);

  const INITIAL_LOAD = 12;
  const LOAD_MORE_AMOUNT = 6;

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Debounce the user's input to avoid filtering on every keystroke
  useEffect(() => {
    if (searchDebounceRef.current)
      window.clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = window.setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300);

    return () => {
      if (searchDebounceRef.current)
        window.clearTimeout(searchDebounceRef.current);
    };
  }, [searchInput]);

  useEffect(() => {
    filterBlogs();
    setVisibleCount(INITIAL_LOAD); // Reset visible count when filters change
  }, [blogs, searchQuery, selectedCategory]);

  const fetchBlogs = async () => {
    try {
      const response = await fetch("/api/blogs");
      const data = await response.json();
      if (data.success) {
        const publishedBlogs = data.data.filter((b: Blog) => b.published);
        setBlogs(publishedBlogs);
        setFilteredBlogs(publishedBlogs);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterBlogs = () => {
    let filtered = [...blogs];

    if (searchQuery) {
      filtered = filtered.filter(
        (blog) =>
          blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          blog.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          blog.content.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (blog) =>
          blog.category.toLowerCase() === selectedCategory.toLowerCase(),
      );
    }

    setFilteredBlogs(filtered);
  };

  const visibleBlogs = filteredBlogs.slice(0, visibleCount);
  const canLoadMore = visibleCount < filteredBlogs.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) =>
      Math.min(prev + LOAD_MORE_AMOUNT, filteredBlogs.length),
    );
  };

  const categories = [
    "all",
    ...Array.from(new Set(blogs.map((b) => b.category))),
  ];

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Travel Guide": "bg-cambodia-500",
      "Food & Culture": "bg-heritage-500",
      "Beach Guide": "bg-blue-500",
      Adventure: "bg-green-500",
      History: "bg-amber-600",
    };
    return colors[category] || "bg-orange-500";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const calculateReadTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  if (loading) {
    return <PageSpinner />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      {/* <div className="bg-white border-white-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-500">
            <Link
              href="/"
              className="hover:text-cambodia-600 transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Blog</span>
          </nav>
        </div>
      </div> */}

      {/* Header Section */}
      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block bg-cambodia-50 text-cambodia-600 text-sm font-semibold rounded-full px-4 py-2 mb-4">
              📝 Our Blog
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Stories from <span className="text-cambodia-600">Cambodia</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Travel tips, guides, and inspiring stories from our community of
              explorers
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters (using shared FilterBar for consistent UI) */}
      <div className="bg-white-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <FilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchPlaceholder="Search articles..."
            quickFilters={
              categories.length > 0
                ? [
                    {
                      id: "category",
                      label: "Category",
                      value: selectedCategory,
                      onChange: (value: string) => setSelectedCategory(value),
                      options: categories.map((c) => ({
                        value: c,
                        label: c === "all" ? "All Posts" : c,
                      })),
                    },
                  ]
                : []
            }
            activeFilters={
              selectedCategory !== "all"
                ? [{ id: "category", label: selectedCategory }]
                : []
            }
            onRemoveFilter={(id: string) => {
              if (id === "category") setSelectedCategory("all");
            }}
            onClearAll={() => {
              setSearchInput("");
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            onOpenAdvanced={() => {
              /* no-op for blogs (no advanced filters yet) */
            }}
            resultCount={filteredBlogs.length}
            sortOptions={[
              { value: "newest", label: "Newest" },
              { value: "oldest", label: "Oldest" },
            ]}
            sortValue={"newest"}
            onSortChange={(v) => {
              /* simple client-side sort */
              if (v === "newest") {
                setFilteredBlogs((prev) =>
                  [...prev].sort(
                    (a, b) =>
                      new Date(b.createdAt).getTime() -
                      new Date(a.createdAt).getTime(),
                  ),
                );
              } else {
                setFilteredBlogs((prev) =>
                  [...prev].sort(
                    (a, b) =>
                      new Date(a.createdAt).getTime() -
                      new Date(b.createdAt).getTime(),
                  ),
                );
              }
            }}
          />
        </div>
      </div>

      {/* Blog Grid */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        {filteredBlogs.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No articles found
              </h3>
              <p className="text-gray-500 mb-6">
                Try adjusting your search or filter criteria.
              </p>
              <Button
                onClick={() => {
                  setSearchInput("");
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                variant="outline"
                className="border-cambodia-500 text-cambodia-600 hover:bg-cambodia-500 hover:text-white"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-gray-600">
                Showing {visibleBlogs.length} of {filteredBlogs.length} article
                {filteredBlogs.length !== 1 ? "s" : ""}
                {selectedCategory !== "all" && ` in ${selectedCategory}`}
                {searchQuery && ` for "${searchQuery}"`}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleBlogs.map((blog) => (
                <Link key={blog.id} href={`/blogs/${blog.slug || blog.id}`}>
                  <Card className="overflow-hidden group cursor-pointer bg-white border border-gray-200 hover:border-gray-300 hover:shadow-xl transition-all duration-300 h-full rounded-lg py-0 gap-0">
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      {blog.image ? (
                        <Image
                          src={blog.image}
                          alt={blog.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-cambodia-400 to-cambodia-600 flex items-center justify-center rounded-t-lg">
                          <span className="text-white text-4xl">📝</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div
                        className={`absolute top-4 left-4 ${getCategoryColor(
                          blog.category,
                        )} text-white text-xs font-bold rounded-full px-3 py-1.5 shadow-lg`}
                      >
                        {blog.category}
                      </div>
                    </div>

                    <CardContent className="p-6">
                      {/* Meta */}
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(blog.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          <span>{calculateReadTime(blog.content)}</span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-xl mb-3 text-gray-900 line-clamp-2 group-hover:text-cambodia-600 transition-colors duration-300">
                        {blog.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-3">
                        {blog.excerpt || generateExcerpt(blog.content)}
                      </p>

                      {/* Author */}
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <User className="w-4 h-4" />
                        <span>{blog.author}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Load More Button */}
            {canLoadMore && (
              <div className="text-center mt-12">
                <Button
                  onClick={handleLoadMore}
                  className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl px-8 py-3 font-medium shadow-sm hover:shadow-md transition-all"
                >
                  Load More Blogs
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
                <p className="text-sm text-gray-500 mt-2">
                  {filteredBlogs.length - visibleCount} more articles available
                </p>
              </div>
            )}

            {/* End Message */}
            {!canLoadMore && visibleCount > INITIAL_LOAD && (
              <div className="text-center py-8">
                <p className="text-gray-600">
                  You've reached the end of our blog collection. Check back soon
                  for new articles!
                </p>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
