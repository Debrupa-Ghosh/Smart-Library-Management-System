import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, Shield, Zap, Search, Mail, Users, Heart, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import axios from 'axios';
import './LandingPage.css';

/* ─── Animated Particle Canvas Background ─── */
const ParticleBackground = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const COLORS = ['#2dd4bf', '#0891b2', '#475569', '#64748b', '#1e3a5f', '#22d3ee', '#0e7490'];
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.5 + 0.5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.7 + 0.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
      });
      // Draw connecting lines between close particles
      ctx.globalAlpha = 1;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = '#2dd4bf';
            ctx.globalAlpha = (1 - dist / 120) * 0.15;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="particle-canvas" />;
};

/* ─── Floating orbs behind hero ─── */
const FloatingOrbs = () => (
  <div className="floating-orbs" aria-hidden>
    <div className="orb orb-1" />
    <div className="orb orb-2" />
    <div className="orb orb-3" />
    <div className="orb orb-4" />
  </div>
);

/* ─── Animated 3-D Book ─── */
const AnimatedBook = ({ closing }) => (
  <motion.div
    className="book-wrapper"
    initial={{ opacity: 0, scale: 0.5, rotateY: -30 }}
    animate={closing
      ? { opacity: 0, scale: 0.3, rotateY: 90, y: -60 }
      : { opacity: 1, scale: 1, rotateY: 0 }}
    transition={closing
      ? { duration: 0.55, ease: 'easeIn' }
      : { duration: 1.5, ease: 'easeOut' }}
  >
    <div className="book-3d">
      <div className="book-cover-left">
        <div className="book-inner-content">
          <h3>Knowledge</h3>
          <p>Unlock the secrets of the universe through our digital archives.</p>
        </div>
      </div>
      {[1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="book-page-flipping"
          animate={closing ? { rotateY: -180 } : { rotateY: [-25, -155] }}
          transition={closing
            ? { duration: 0.4, ease: 'easeIn' }
            : { duration: 2 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
        />
      ))}
      <div className="book-page-middle" />
      <div className="book-page-top">
        <div className="book-inner-content">
          <h3>BookSphere</h3>
          <div className="page-lines" /><div className="page-lines" />
          <div className="page-lines" /><div className="page-lines" />
        </div>
      </div>
      <div className="book-cover-right" />
    </div>
    <div className="book-glow" />
  </motion.div>
);

/* ─── Main LandingPage ─── */
const LandingPage = () => {
  const [books, setBooks] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [closing, setClosing] = React.useState(false);
  const scrollRef = React.useRef(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchLandingBooks = async () => {
      try {
        const res = await axios.get('https://openlibrary.org/search.json?q=best+sellers&limit=40');
        const formattedBooks = res.data.docs
          .filter(b => b.cover_i).slice(0, 30)
          .map(book => ({
            id: book.key, title: book.title,
            author: book.author_name ? book.author_name[0] : 'Unknown Author',
            cover: `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
          }));
        setBooks(formattedBooks);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchLandingBooks();
  }, []);

  const scroll = dir => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    scrollRef.current.scrollTo({ left: dir === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth, behavior: 'smooth' });
  };

  /* Animate book closed, then navigate */
  const handleNav = (path) => {
    setClosing(true);
    setTimeout(() => navigate(path), 560);
  };

  return (
    <div className="landing-container">
      <ParticleBackground />
      <FloatingOrbs />

      {/* ── Navbar ── */}
      <nav className="navbar glass">
        <div className="nav-logo">
          <img src="/book-sphere.png" alt="Logo" className="logo-img" />
          <span>BookSphere</span>
        </div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#browse">Browse Books</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
        <div className="nav-auth">
          <button className="btn btn-outline" onClick={() => handleNav('/login')}>Login</button>
          <button className="btn btn-primary" onClick={() => handleNav('/signup')}>Sign Up</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <header id="home" className="hero-section">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="hero-content"
        >
          <h1>Next-Gen <span className="text-gradient">Library Management</span></h1>
          <p>Experience the power of AI in organizing and accessing knowledge. Seamless, smart, and efficient.</p>
          <div className="hero-btns">
            <button className="btn btn-primary btn-lg" onClick={() => handleNav('/signup')}>Get Started</button>
            <button className="btn btn-outline btn-lg" onClick={() => handleNav('/login')}>Explore Library</button>
          </div>
        </motion.div>

        <motion.div
          className="hero-animation"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <AnimatedBook closing={closing} />
        </motion.div>
      </header>

      {/* ── Browse Section ── */}
      <section id="browse" className="browse-section">
        <div className="section-title">
          <h2>Featured Collection</h2>
          <p>Explore some of the most popular titles from our global repository</p>
        </div>
        <div className="landing-shelf-container">
          <button className="shelf-arrow left" onClick={() => scroll('left')}><ChevronLeft /></button>
          <div className="landing-book-shelf" ref={scrollRef}>
            {loading
              ? [...Array(6)].map((_, i) => <div key={i} className="book-skeleton glass" />)
              : books.map(book => (
                <div key={book.id} className="landing-book-card glass">
                  <div className="book-img-wrapper">
                    <img src={book.cover} alt={book.title} />
                    <div className="book-overlay">
                      <button className="btn btn-primary btn-sm" onClick={() => handleNav('/login')}>Read More</button>
                    </div>
                  </div>
                  <div className="book-meta">
                    <h4>{book.title}</h4>
                    <p>{book.author}</p>
                  </div>
                </div>
              ))}
          </div>
          <button className="shelf-arrow right" onClick={() => scroll('right')}><ChevronRight /></button>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="features-grid">
        <div className="section-title">
          <h2>Intelligent Features</h2>
          <p>Cutting edge technology for a seamless reading experience</p>
        </div>
        <div className="grid-container">
          <div className="feature-card glass">
            <Zap className="feature-icon" />
            <h3>AI Predictions</h3>
            <p>Advanced ML models to predict demand and return patterns.</p>
          </div>
          <div className="feature-card glass">
            <MessageSquare className="feature-icon" style={{ color: '#4983ce' }} />
            <h3>24/7 AI Chatbot</h3>
            <p>Gemini-powered assistant available around the clock to help with your queries.</p>
          </div>
          <div className="feature-card glass">
            <Shield className="feature-icon" />
            <h3>Secure Access</h3>
            <p>JWT authentication with SMTP verified password recovery.</p>
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="about-section glass">
        <div className="about-content">
          <div className="about-text">
            <h2>About BookSphere</h2>
            <p>BookSphere is a state-of-the-art Library Management System designed to bridge the gap between traditional reading and modern technology. Our mission is to provide an effortless, data-driven environment for book enthusiasts and administrators alike.</p>
            <div className="stats-row">
              <div className="stat-item"><span>50k+</span><p>Books</p></div>
              <div className="stat-item"><span>10k+</span><p>Users</p></div>
              <div className="stat-item"><span>24/7</span><p>Support</p></div>
            </div>
          </div>
          <div className="about-image">
            <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80" alt="Library" />
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="contact-section">
        <div className="section-title">
          <h2>Get In Touch</h2>
          <p>Have questions? We'd love to hear from you.</p>
        </div>
        <div className="contact-container glass">
          <div className="contact-info">
            <div className="info-item"><Mail className="info-icon" /><div><h4>Email Us</h4><p>support@booksphere.com</p></div></div>
            <div className="info-item"><Users className="info-icon" /><div><h4>Community</h4><p>Join our Discord</p></div></div>
            <div className="info-item"><Book className="info-icon" /><div><h4>Phone</h4><p>+1 (555) 012-3456</p></div></div>
          </div>
          <form className="contact-form">
            <div className="form-row">
              <input type="text" placeholder="Name" />
              <input type="email" placeholder="Email" />
            </div>
            <input type="text" placeholder="Subject" />
            <textarea placeholder="Your Message" rows="5"></textarea>
            <button type="submit" className="btn btn-primary">Send Message</button>
          </form>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer glass">
        <div className="footer-content">
          <div className="footer-info">
            <div className="nav-logo">
              <img src="/book-sphere.png" alt="Logo" className="logo-img-small" />
              <span>BookSphere</span>
            </div>
            <p>Empowering readers through technology.</p>
          </div>
          <div className="footer-links">
            <h4>Quick Links</h4>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Support</a>
          </div>
        </div>
        <div className="footer-bottom">© 2026 BookSphere System. All rights reserved.</div>
      </footer>
    </div>
  );
};

export default LandingPage;