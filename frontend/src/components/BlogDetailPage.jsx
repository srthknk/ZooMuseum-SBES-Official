import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import axios from 'axios';
import { formatDateIST, formatTimeIST } from '../utils/dateFormatter';

const BlogDetailPage = ({ isDark }) => {
  const { blogId } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  const BACKEND_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:8000'
    : (process.env.REACT_APP_BACKEND_URL || 'https://zoomuseumsbes.onrender.com');
  const API = `${BACKEND_URL}/api`;

  useEffect(() => {
    fetchBlog();
  }, [blogId]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/blogs/${blogId}`);
      setBlog(response.data);
    } catch (error) {
      console.error('Error fetching blog:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      await axios.put(`${API}/blogs/${blogId}/like`);
      setLiked(true);
      setBlog(prev => ({
        ...prev,
        likes: (prev.likes || 0) + 1
      }));
    } catch (error) {
      console.error('Error liking blog:', error);
    }
  };

  const downloadQRCode = () => {
    if (!blog?.qr_code) return;
    
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${blog.qr_code}`;
    link.download = `${blog.title.replace(/\s+/g, '_')}_QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className={`blog-detail-page ${isDark ? 'blog-detail-page-dark' : ''} blog-detail-state`}>
        <div className="blog-detail-state-card">
          <span className="blog-detail-loading-icon"><i className="fa-solid fa-book-open" aria-hidden="true"></i></span>
          <p>Opening a story...</p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className={`blog-detail-page ${isDark ? 'blog-detail-page-dark' : ''} blog-detail-state`}>
        <div className="blog-detail-state-card">
          <span className="blog-detail-loading-icon"><i className="fa-solid fa-book-open" aria-hidden="true"></i></span>
          <h1>Story not found</h1>
          <p>This blog may have been moved or is no longer available.</p>
          <button
            onClick={() => navigate('/blogs')}
            className="blog-detail-primary-action"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`blog-detail-page min-h-screen ${isDark ? 'blog-detail-page-dark' : ''}`}>
      <Helmet>
        <title>{blog.title} | BioMuseum Blog</title>
        <meta name="description" content={blog.subject} />
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={blog.subject} />
        <meta property="og:url" content={`https://zoomuseumsb.vercel.app/blog/${blogId}`} />
        <link rel="canonical" href={`https://zoomuseumsb.vercel.app/blog/${blogId}`} />
      </Helmet>

      {/* Header */}
      <div className="blog-detail-header sticky top-0 z-40">
        <div className="blog-detail-header-inner max-w-5xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <button
            onClick={() => navigate('/blogs')}
            className="blog-detail-back"
          >
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
            <span>Back to BioJournal</span>
          </button>
          <span className="blog-detail-brand"><i className="fa-solid fa-book-open" aria-hidden="true"></i> BIOJOURNAL</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="blog-detail-main max-w-5xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
        <header className="blog-detail-intro">
          <span className="blog-detail-kicker"><i className="fa-solid fa-feather-pointed" aria-hidden="true"></i> A STORY FROM THE LIVING WORLD</span>
          <h1>{blog.title}</h1>
          <p className="blog-detail-subject">{blog.subject}</p>
          <div className="blog-detail-meta">
            <span><i className="fa-solid fa-calendar" aria-hidden="true"></i>{formatDateIST(blog.created_at, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            <span><i className="fa-solid fa-clock" aria-hidden="true"></i>{formatTimeIST(blog.created_at, { hour: '2-digit', minute: '2-digit' })}</span>
            <span><i className="fa-solid fa-pen-fancy" aria-hidden="true"></i>{blog.author || 'BioMuseum'}</span>
          </div>
        </header>

        {/* Hero Image */}
        {blog.image_url && (
          <div className="blog-detail-cover">
            <img
              src={blog.image_url}
              alt={blog.title}
              className="blog-detail-cover-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/800x400?text=Blog+Image';
              }}
            />
          </div>
        )}

        {/* Blog Card with Glassmorphism */}
        <article className="blog-detail-article p-5 sm:p-6 md:p-8 mb-6 sm:mb-8">
          
          {/* Actions */}
          <div className="blog-detail-actions flex flex-wrap gap-2 sm:gap-3 mb-6 sm:mb-8 pb-6 sm:pb-8">
            <button
              onClick={handleLike}
              disabled={liked}
              className={`blog-detail-like px-3 sm:px-4 py-2.5 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem] ${liked ? 'blog-detail-liked' : ''}`}
            >
              <i className="fa-solid fa-heart mr-1" aria-hidden="true"></i>{blog.likes || 0} {liked && <i className="fa-solid fa-check" aria-hidden="true"></i>}
            </button>
            <div className="blog-detail-stat px-3 sm:px-4 py-2.5 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem] flex items-center gap-1 sm:gap-2">
              <i className="fa-solid fa-eye mr-1" aria-hidden="true"></i>{blog.views || 0} views
            </div>
            <button
              onClick={downloadQRCode}
              className="blog-detail-qr-button px-3 sm:px-4 py-2.5 rounded-lg font-semibold text-sm sm:text-base flex items-center gap-1 sm:gap-2 min-h-[2.5rem]"
            >
              <i className="fas fa-mobile-alt mr-1" aria-hidden="true"></i>QR Code
            </button>
          </div>

          {/* QR Code Display */}
          {blog.qr_code && (
            <div className="blog-detail-qr-panel mb-6 sm:mb-8 p-4 rounded-xl flex flex-col items-center">
              <p className="mb-3 sm:mb-4 font-semibold text-sm sm:text-base">
                Scan to Share
              </p>
              <img
                src={`data:image/png;base64,${blog.qr_code}`}
                alt="Blog QR Code"
                className="blog-detail-qr-image w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-lg"
              />
            </div>
          )}

          {/* Blog Content */}
          <div className={`blog-detail-prose prose prose-sm sm:prose md:prose-lg ${isDark ? 'prose-invert' : ''} max-w-none`}>
            <div className="blog-detail-content whitespace-pre-wrap leading-relaxed text-sm sm:text-base md:text-lg">
              {blog.content}
            </div>
          </div>
        </article>

        {/* Footer */}
        <footer className="blog-detail-footer text-center py-6 sm:py-8">
          <p className="text-base sm:text-lg font-semibold mb-4">
            Enjoying this blog? Share it!
          </p>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center">
            <button
              onClick={() => {
                const url = `https://zoomuseumsb.vercel.app/blog/${blogId}`;
                navigator.clipboard.writeText(url);
                alert('Link copied to clipboard!');
              }}
              className="blog-detail-copy-link px-4 sm:px-6 py-2.5 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem]"
            >
              <i className="fas fa-link mr-1" aria-hidden="true"></i>Copy Link
            </button>
            <button
              onClick={() => navigate('/blogs')}
              className="blog-detail-more-link px-4 sm:px-6 py-2.5 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem]"
            >
              <i className="fas fa-book mr-1" aria-hidden="true"></i>More Blogs
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default BlogDetailPage;
