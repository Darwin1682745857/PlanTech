"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { PageSpinner } from "@/components/ui/spinner";
import { renderBlogContent } from "@/lib/blog-content-utils";
import {
  ChevronRight,
  User,
  Calendar,
  Clock,
  ArrowLeft,
  Facebook,
  Twitter,
  Linkedin,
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

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (params.slug) {
      fetchBlog();
    }
    // eslint-disable-next-line
  }, [params.slug]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(Math.min(100, Math.max(0, progress)));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchBlog = async () => {
    try {
      const response = await fetch(`/api/blogs/slug/${params.slug}`);
      const data = await response.json();
      if (data.success) {
        setBlog(data.data);
        if (data.related) {
          setRelatedBlogs(data.related);
        } else {
          fetchRelatedBlogs(data.data.category, data.data.id);
        }
      } else {
        router.push("/blogs");
      }
    } catch (error) {
      console.error("Error fetching blog:", error);
      router.push("/blogs");
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedBlogs = async (category: string, currentId: number) => {
    try {
      const response = await fetch("/api/blogs");
      const data = await response.json();
      if (data.success) {
        const related = data.data
          .filter(
            (b: Blog) =>
              b.published && b.category === category && b.id !== currentId,
          )
          .slice(0, 3);
        setRelatedBlogs(related);
      }
    } catch (error) {
      console.error("Error fetching related blogs:", error);
    }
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

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Travel Guide": "bg-cambodia-500",
      "Food & Culture": "bg-heritage-500",
      "Beach Guide": "bg-blue-500",
      Adventure: "bg-green-500",
      History: "bg-amber-600",
    };
    return colors[category] || "bg-gray-500";
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  if (loading) {
    return <PageSpinner />;
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Blog post not found
          </h1>
          <Button onClick={() => router.push("/blogs")}>
            \
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200">
        <div
          className="h-full bg-cambodia-500 transition-all duration-300 ease-out"
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-500">
            <Link
              href="/"
              className="hover:text-cambodia-600 transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <Link
              href="/blogs"
              className="hover:text-cambodia-600 transition-colors"
            >
              Blog
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">{blog.title}</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Use a responsive grid so content & sidebar share columns more predictably */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Article */}
          <article className="col-span-2 min-w-0">
            {/* Category Badge */}
            <div className="mb-6">
              <span
                className={`inline-block ${getCategoryColor(blog.category)} text-white text-sm font-semibold rounded-full px-4 py-2`}
              >
                {blog.category}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
              {blog.title}
            </h1>

            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-cambodia-500 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {blog.author}
                  </div>
                  <div className="text-sm text-gray-500">Author</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>{formatDate(blog.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{calculateReadTime(blog.content)}</span>
              </div>
            </div>

            {/* Featured Image */}
            {blog.image && (
              <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden mb-6 shadow-lg">
                <Image
                  src={blog.image}
                  alt={blog.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 70vw"
                />
              </div>
            )}

            {/* Excerpt */}
            {blog.excerpt && (
              <blockquote className="text-xl text-gray-700 leading-relaxed mb-6 font-medium border-l-4 border-cambodia-500 pl-6 italic bg-gray-50 py-4 px-6 rounded-r-lg">
                {blog.excerpt}
              </blockquote>
            )}

            {/* Content */}
            <div className="relative overflow-hidden">
              <div className="blog-content prose prose-xl max-w-3xl mx-auto w-full prose-headings:text-gray-900 prose-headings:font-bold prose-h1:text-3xl prose-h1:mb-6 prose-h1:mt-0 prose-h1:leading-tight prose-h2:text-2xl prose-h2:mb-4 prose-h2:mt-6 prose-h2:leading-tight prose-h3:text-xl prose-h3:mb-3 prose-h3:mt-5 prose-h3:leading-snug prose-h4:text-lg prose-h4:mb-2 prose-h4:mt-4 prose-h4:leading-snug prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4 prose-p:mt-0 prose-a:text-cambodia-600 prose-a:no-underline hover:prose-a:underline prose-a:font-medium prose-strong:text-gray-900 prose-strong:font-semibold prose-em:text-gray-700 prose-em:font-medium prose-blockquote:border-l-4 prose-blockquote:border-cambodia-500 prose-blockquote:bg-gray-50 prose-blockquote:p-4 prose-blockquote:rounded-r-lg prose-blockquote:my-6 prose-blockquote:text-gray-700 prose-blockquote:font-medium prose-blockquote:not-italic prose-blockquote:pl-6 prose-ul:my-4 prose-ul:list-disc prose-ul:pl-6 prose-ol:my-4 prose-ol:list-decimal prose-ol:pl-6 prose-li:text-gray-700 prose-li:leading-relaxed prose-li:mb-1 prose-li:pl-0 prose-img:rounded-lg prose-img:shadow-md prose-img:my-6 prose-img:max-w-full prose-img:h-auto prose-code:bg-gray-100 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:text-gray-800 prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:p-4 prose-pre:rounded-lg prose-pre:overflow-x-auto prose-pre:my-6 prose-pre:border prose-pre:border-gray-700 prose-table:border-collapse prose-table:w-full prose-table:my-6 prose-th:bg-gray-100 prose-th:border prose-th:border-gray-300 prose-th:px-4 prose-th:py-2 prose-th:text-left prose-th:font-semibold prose-td:border prose-td:border-gray-300 prose-td:px-4 prose-td:py-2 prose-hr:border-gray-300 prose-hr:my-8 [&_*]:relative [&_*]:z-0 [&_img]:max-w-full [&_img]:h-auto [&_img]:object-contain break-words whitespace-normal">
                <div
                  dangerouslySetInnerHTML={renderBlogContent(blog.content)}
                />
              </div>
            </div>

            {/* Share Section */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Share this article
              </h3>
              <div className="flex gap-4">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="w-5 h-5" />
                  <span className="hidden sm:inline">Facebook</span>
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(blog.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
                  aria-label="Share on Twitter"
                >
                  <Twitter className="w-5 h-5" />
                  <span className="hidden sm:inline">Twitter</span>
                </a>
                <a
                  href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(blog.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <Linkedin className="w-5 h-5" />
                  <span className="hidden sm:inline">LinkedIn</span>
                </a>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="col-span-1 w-full lg:w-auto flex-shrink-0">
            <div className="sticky top-24 space-y-8">
              {/* Author Card */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cambodia-500 to-heritage-500 flex items-center justify-center mx-auto mb-4">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-lg mb-1">
                    {blog.author}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Travel Writer & Photographer
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Passionate about sharing authentic travel experiences and
                    cultural insights from Cambodia and beyond.
                  </p>
                </div>
              </div>

              {/* Related Posts */}
              {relatedBlogs.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">
                    Related Articles
                  </h3>
                  <div className="space-y-4">
                    {relatedBlogs.map((relatedBlog) => (
                      <Link
                        key={relatedBlog.id}
                        href={`/blogs/${relatedBlog.slug || relatedBlog.id}`}
                        className="flex gap-4 group hover:bg-gray-50 p-3 rounded-lg transition-colors"
                      >
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {relatedBlog.image ? (
                            <Image
                              src={relatedBlog.image}
                              alt={relatedBlog.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="64px"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-cambodia-400 to-cambodia-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 text-sm group-hover:text-cambodia-600 transition-colors line-clamp-2 mb-1">
                            {relatedBlog.title}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {formatDate(relatedBlog.createdAt)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Newsletter Signup */}
              <div className="bg-gradient-to-br from-cambodia-500 to-heritage-500 rounded-2xl p-6 text-white">
                <h3 className="text-lg font-bold mb-2">Stay Updated</h3>
                <p className="text-white/90 text-sm mb-4">
                  Get the latest travel tips and stories delivered to your
                  inbox.
                </p>
                <div className="flex flex-col gap-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="px-4 py-2 rounded-lg text-white-900 text-sm placeholder:text-white-500 focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                  <Button className="bg-white text-cambodia-600 hover:bg-gray-100 font-medium">
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
