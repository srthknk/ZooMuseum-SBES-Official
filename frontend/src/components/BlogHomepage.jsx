import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import axios from 'axios';
import { formatDateIST } from '../utils/dateFormatter';

const BlogHomepage = ({ isDark }) => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [showSuggestionModal, setShowSuggestionModal] = useState(false);
  const [suggestionForm, setSuggestionForm] = useState({
    user_name: '',
    user_email: '',
    blog_subject: '',
    blog_description: ''
  });
  const [suggestionSubmitting, setSuggestionSubmitting] = useState(false);

  const BACKEND_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:8000'
    : (process.env.REACT_APP_BACKEND_URL || 'https://zoomuseumsbes.onrender.com');
  const API = `${BACKEND_URL}/api`;

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/blogs`);
      setBlogs(response.data || []);
      setFilteredBlogs(response.data || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    
    const filtered = blogs.filter(blog =>
      blog.title.toLowerCase().includes(query) ||
      blog.subject.toLowerCase().includes(query) ||
      blog.content.toLowerCase().includes(query)
    );
    setFilteredBlogs(filtered);
  };

  const handleSuggestionSubmit = async (e) => {
    e.preventDefault();
    if (!suggestionForm.user_name || !suggestionForm.user_email || !suggestionForm.blog_subject) {
      alert('Please fill all required fields');
      return;
    }

    try {
      setSuggestionSubmitting(true);
      await axios.post(`${API}/blogs/suggestions`, suggestionForm);
      alert('Thank you for your suggestion! We appreciate your input.');
      setSuggestionForm({
        user_name: '',
        user_email: '',
        blog_subject: '',
        blog_description: ''
      });
      setShowSuggestionModal(false);
    } catch (error) {
      console.error('Error submitting suggestion:', error);
      alert('Error submitting suggestion. Please try again.');
    } finally {
      setSuggestionSubmitting(false);
    }
  };

  return (
    <div className={`blog-page min-h-screen ${isDark ? 'blog-page-dark' : ''}`}>
      <Helmet>
        <title>Biology Blog - Articles & Insights | BioMuseum</title>
        <meta name="description" content="Read insightful biology blog posts, articles, and educational content about organisms, ecosystems, and life science." />
        <meta name="keywords" content="biology blog, science articles, educational content, organism insights, biology education" />
        <meta property="og:title" content="Biology Blog | BioMuseum" />
        <meta property="og:description" content="Explore our collection of biology articles and educational blog posts." />
        <meta property="og:url" content="https://zoomuseumsb.vercel.app/blogs" />
        <link rel="canonical" href="https://zoomuseumsb.vercel.app/blogs" />
      </Helmet>

      {/* Header */}
      <div className="blog-header sticky top-0 z-40">
        <div className="blog-header-inner max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  onClick={() => navigate('/')}
                  className="blog-back-button"
                  aria-label="Back to home"
                >
                  <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                </button>
                <div className="blog-header-brand min-w-0">
                  <h1 className="text-lg sm:text-2xl font-bold truncate">
                    <i className="fa-solid fa-book-open mr-2" aria-hidden="true"></i>BioJournal
                  </h1>
                  <p className="blog-header-caption">Biology stories & field notes</p>
                </div>
              </div>
              <button
                onClick={() => setShowSuggestionModal(true)}
                className="blog-suggest-button px-3 sm:px-4 py-2 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem] whitespace-nowrap flex-shrink-0"
              >
                <i className="fa-solid fa-lightbulb mr-2" aria-hidden="true"></i>Suggest a topic
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="blog-search-section max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
        <div className="blog-search-wrap relative">
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchQuery}
            onChange={handleSearch}
            className="blog-search-input w-full px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-base"
          />
          <span className="blog-search-icon absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 pointer-events-none"><i className="fa-solid fa-search" aria-hidden="true"></i></span>
        </div>
      </div>

      <section className="blog-hero">
        <div className="blog-hero-copy">
          <span className="blog-hero-eyebrow"><i className="fa-solid fa-feather-pointed" aria-hidden="true"></i> FIELD NOTES FROM THE LIVING WORLD</span>
          <h2>Small details.<br />Bigger discoveries.</h2>
          <p>Explore thoughtful stories, fresh perspectives, and the science that connects every form of life.</p>
        </div>
        <div className="blog-hero-art" aria-hidden="true">
          <span className="blog-art-ring blog-art-ring-one"></span>
          <span className="blog-art-ring blog-art-ring-two"></span>
          <span className="blog-art-book"><i className="fa-solid fa-book-open"></i></span>
          <span className="blog-art-leaf"><i className="fa-solid fa-leaf"></i></span>
          <span className="blog-art-caption"><i className="fa-solid fa-quote-left"></i> Read. Wonder. Discover.</span>
        </div>
      </section>

      {/* Blogs Grid */}
      <div className="blog-listing-section max-w-7xl mx-auto px-3 sm:px-4 md:px-6 pb-8 sm:pb-12">
        {loading ? (
          <div className="blog-empty-state text-center py-8 sm:py-12">
            <div className="blog-loading-mark"><img className="site-logo-image" src="/favicon.png" alt="" /></div>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg">Gathering stories...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="blog-empty-state text-center py-8 sm:py-12">
            <div className="blog-empty-icon"><i className="fa-solid fa-book-open" aria-hidden="true"></i></div>
            <p className="text-base sm:text-lg">
              {searchQuery ? 'No blogs found matching your search.' : 'No blogs available yet. Check back soon!'}
            </p>
          </div>
        ) : (
          <div className="blog-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
            {filteredBlogs.map((blog) => (
              <div
                key={blog.id}
                onClick={() => navigate(`/blog/${blog.id}`)}
                className="blog-card group cursor-pointer rounded-2xl overflow-hidden"
              >
                {/* Image */}
                {blog.image_url && (
                  <div className="blog-card-image relative h-36 sm:h-44 md:h-52 overflow-hidden">
                    <img
                      src={blog.image_url}
                      alt={blog.subject}
                      className="blog-card-img w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x250?text=Blog+Image';
                      }}
                    />
                  </div>
                )}

                {/* Content */}
                <div className="blog-card-content p-4 sm:p-5 md:p-6 h-full flex flex-col">
                  <div className="flex items-start justify-between gap-1.5 mb-1.5 sm:mb-2 flex-1">
                    <div className="flex-1 min-w-0">
                      <h3 className="blog-card-title font-bold text-sm sm:text-base line-clamp-2">
                        {blog.title}
                      </h3>
                      <p className="blog-card-subject text-xs mt-1 line-clamp-1">
                        {blog.subject}
                      </p>
                    </div>
                  </div>

                  <p className="blog-card-excerpt line-clamp-2 mb-4 text-sm">
                    {blog.content.substring(0, 60)}...
                  </p>

                  {/* Meta Info */}
                  <div className="blog-card-meta flex items-center justify-between text-xs gap-1.5 mt-auto">
                    <div className="flex gap-1.5 sm:gap-2">
                      <span className="flex items-center gap-1">
                        <i className="fa-solid fa-eye" aria-hidden="true"></i>{blog.views || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="fa-solid fa-heart" aria-hidden="true"></i>{blog.likes || 0}
                      </span>
                    </div>
                    <span className="text-xs whitespace-nowrap">
                      {formatDateIST(blog.created_at, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Suggestion Modal */}
      {showSuggestionModal && (
        <div className="blog-suggest-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-3 sm:p-4">
          <div className="blog-suggest-dialog rounded-t-3xl sm:rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-8 max-h-[90vh] sm:max-h-none overflow-y-auto">
            <h2 className={`text-xl sm:text-2xl font-bold mb-2 sm:mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              <i className="fa-solid fa-lightbulb mr-2"></i>Suggest a Topic
            </h2>
            <p             className="blog-suggest-description mb-4 sm:mb-6 text-sm sm:text-base">
              Have a biology topic you'd like us to write about?
            </p>

            <form onSubmit={handleSuggestionSubmit} className="space-y-3 sm:space-y-4">
              <input
                type="text"
                placeholder="Your Name"
                value={suggestionForm.user_name}
                onChange={(e) => setSuggestionForm({ ...suggestionForm, user_name: e.target.value })}
                className={`blog-suggest-control w-full px-4 py-2.5 rounded-lg border-2 text-sm sm:text-base focus:outline-none transition-all min-h-[2.5rem] ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400'
                    : 'bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                }`}
                required
              />
              <input
                type="email"
                placeholder="Your Email"
                value={suggestionForm.user_email}
                onChange={(e) => setSuggestionForm({ ...suggestionForm, user_email: e.target.value })}
                className={`blog-suggest-control w-full px-4 py-2.5 rounded-lg border-2 text-sm sm:text-base focus:outline-none transition-all min-h-[2.5rem] ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400'
                    : 'bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                }`}
                required
              />
              <input
                type="text"
                placeholder="Blog Subject/Topic"
                value={suggestionForm.blog_subject}
                onChange={(e) => setSuggestionForm({ ...suggestionForm, blog_subject: e.target.value })}
                className={`blog-suggest-control w-full px-4 py-2.5 rounded-lg border-2 text-sm sm:text-base focus:outline-none transition-all min-h-[2.5rem] ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400'
                    : 'bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                }`}
                required
              />
              <textarea
                placeholder="Brief description (optional)"
                value={suggestionForm.blog_description}
                onChange={(e) => setSuggestionForm({ ...suggestionForm, blog_description: e.target.value })}
                rows="3"
                className={`blog-suggest-control w-full px-4 py-2.5 rounded-lg border-2 text-sm sm:text-base focus:outline-none transition-all min-h-[5rem] ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400'
                    : 'bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                }`}
              />

              <div className="flex gap-2 sm:gap-3 pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={() => setShowSuggestionModal(false)}
                  className="blog-suggest-cancel flex-1 px-4 py-2.5 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={suggestionSubmitting}
                  className="blog-suggest-submit flex-1 px-4 py-2.5 rounded-lg font-semibold text-sm sm:text-base min-h-[2.5rem]"
                >
                  {suggestionSubmitting ? 'Sending...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogHomepage;
