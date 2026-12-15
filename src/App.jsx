import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AOS from 'aos';
import {
  ArrowDown, ArrowRight, BadgeCheck, Banknote, Check, ChevronDown, Clock3, Coins,
  Gem, HeartHandshake, Menu, MapPin, Phone, ShieldCheck, Sparkles, Wallet, X,
} from 'lucide-react';
import BrandMark from './components/BrandMark.jsx';
import RateDashboard from './components/RateDashboard.jsx';
import ContactForm from './components/ContactForm.jsx';

gsap.registerPlugin(ScrollTrigger);

const GoldSeal = lazy(() => import('./components/GoldSeal.jsx'));

const phoneNumbers = ['9443926221', '8300323998'];
const services = [
  { icon: Coins, number: '01', title: 'Used gold buying', copy: 'A considered evaluation and a clear, comfortable process from first hello to final offer.' },
  { icon: Gem, number: '02', title: 'Gold selling', copy: 'Explore our collection with personal guidance and complete clarity at every step.' },
  { icon: Sparkles, number: '03', title: 'Jewellery evaluation', copy: 'Understand the value of your gold with a careful, transparent assessment.' },
  { icon: BadgeCheck, number: '04', title: 'Transparent rates', copy: 'Know what goes into your quote, with straightforward rates and no surprises.' },
  { icon: ShieldCheck, number: '05', title: 'Quality assurance', copy: 'We take the time to explain our process and help you make a confident decision.' },
];
const trustFeatures = [
  { icon: ShieldCheck, title: 'Assured quality', copy: 'Careful attention to authenticity and quality.' },
  { icon: Coins, title: 'Everyday value', copy: 'Competitive rates, explained transparently.' },
  { icon: Sparkles, title: 'Clear transactions', copy: 'A straightforward process, with no surprises.' },
  { icon: HeartHandshake, title: 'People come first', copy: 'Friendly, thoughtful service at every visit.' },
  { icon: Clock3, title: 'A simpler process', copy: 'Quick, convenient and centred around you.' },
  { icon: Gem, title: 'Rooted in Nagercoil', copy: 'A local name you can visit and speak with.' },
];
const fallbackPayments = [
  { name: 'UPI payments', icon: Wallet },
  { name: 'Bank transfers', icon: Banknote },
  { name: 'Other options', icon: ArrowRight },
];

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 26);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const links = [['Home', '#home'], ["Today's Gold Rate", '#rates'], ['Services', '#services'], ['About Us', '#about'], ['Payment Options', '#payments'], ['Contact', '#contact']];
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav-inner">
        <BrandMark />
        <nav className={`nav-links${open ? ' is-open' : ''}`} aria-label="Main navigation">
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="nav-call-mobile" href={`tel:${phoneNumbers[0]}`}><Phone size={15} /> Call now</a>
        </nav>
        <a className="nav-call" href={`tel:${phoneNumbers[0]}`}><Phone size={14} /> <span>Call now</span></a>
        <button className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}

function Hero() {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  useEffect(() => {
    if (reduceMotion || !heroRef.current) return undefined;
    const hero = heroRef.current;
    const context = gsap.context(() => {
      gsap.to(hero.querySelector('.hero-video'), { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(hero.querySelector('.hero-content'), { y: 90, opacity: 0.18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '70% top', scrub: true } });
    }, hero);
    return () => context.revert();
  }, [reduceMotion]);
  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="hero-video-wrap">
        <video className="hero-video" autoPlay muted loop playsInline aria-hidden="true">
          <source src="/assets/Gold_necklace_rotating_in_studio_348b73f8_1080p.mp4" type="video/mp4" />
        </video>
        <div className="hero-grain" />
      </div>
      <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
      <div className="hero-particles" aria-hidden="true" />
      <div className="hero-content">
        <motion.div className="hero-seal" initial={reduceMotion ? false : { opacity: 0, scale: 0.75, rotate: -16 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}><Suspense fallback={<div className="seal-fallback" />}><GoldSeal /></Suspense></motion.div>
        <motion.p className="eyebrow hero-eyebrow" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7 }}><span /> A FINER WAY TO VALUE GOLD <span /></motion.p>
        <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9, ease: 'easeOut' }}>QUICK <em>GOLD</em></motion.h1>
        <motion.p className="hero-description" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8 }}>Your trusted destination for gold<br className="desktop-break" /> buying &amp; selling in Nagercoil.</motion.p>
        <motion.div className="hero-promise" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85, duration: 0.8 }}><span><Check size={13} /> COMPETITIVE RATES</span><i /><span><Check size={13} /> ASSURED QUALITY</span><i /><span><Check size={13} /> TRUSTED SERVICE</span></motion.div>
        <motion.div className="hero-actions" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.7 }}>
          <a className="button button-gold" href="#rates">Check today’s gold rate <ArrowRight size={16} /></a>
          <a className="button button-outline" href="#contact">Talk to our team</a>
        </motion.div>
      </div>
      <a className="scroll-cue" href="#story"><span>SCROLL TO DISCOVER</span><ArrowDown size={15} /></a>
      <div className="hero-index"><span>08°10′ N</span><i /> NAGERCOIL, TAMIL NADU</div>
    </section>
  );
}

function StorySection() {
  const videoRef = useRef(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      video.src = video.dataset.src;
      video.load();
      video.play().catch((error) => {
        if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
          console.warn('Story video could not autoplay.', error);
        }
      });
      observer.disconnect();
    }, { rootMargin: '180px' });
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);
  return (
    <section className="story-section section-pad" id="story">
      <div className="story-grid section-shell">
        <div className="story-visual" data-aos="fade-right">
          <div className="story-image"><video ref={videoRef} data-src="/assets/gemini_generated_video_6498b72f.mp4" muted loop playsInline preload="none" aria-hidden="true" /></div>
          <div className="story-image-overlay" />
          <div className="story-caption"><span className="caption-mark">Q</span><span>CRAFTED WITH CARE<small>NAGERCOIL · TAMIL NADU</small></span></div>
          <div className="story-ornament">✳</div>
        </div>
        <div className="story-copy" data-aos="fade-up" data-aos-delay="120">
          <span className="eyebrow"><span /> MORE THAN A TRANSACTION</span>
          <h2>Every piece has a story.<br />We help you see its <em>worth.</em></h2>
          <p>Gold is personal. It holds memories, marks milestones, and means something different to everyone. At Quick Gold, we meet every decision with care, clarity and respect.</p>
          <p>Whether you’re looking to sell, explore something new, or simply understand what you have, we’re here to make the experience feel a little easier.</p>
          <a className="text-link" href="#about">A little about us <ArrowRight size={16} /></a>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="services-section section-pad" id="services">
      <div className="section-shell">
        <div className="section-heading" data-aos="fade-up">
          <span className="eyebrow"><span /> HERE FOR EVERY GOLDEN MOMENT</span>
          <h2>Thoughtful service.<br /><em>Lasting trust.</em></h2>
          <p>Whether it’s a quick question or a considered decision, you’ll always find a real person ready to help.</p>
        </div>
        <div className="services-grid">
          {services.map(({ icon: Icon, number, title, copy }, index) => (
            <motion.article className="service-card" key={number} data-aos="fade-up" data-aos-delay={index * 75} whileHover={reduceMotion ? undefined : { y: -7, rotateX: 2 }} transition={{ duration: 0.24 }}>
              <span className="service-number">{number}</span><span className="service-icon"><Icon size={22} strokeWidth={1.5} /></span>
              <h3>{title}</h3><p>{copy}</p>
              <a href="#contact" aria-label={`Learn about ${title}`}>Talk to us <ArrowRight size={14} /></a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className="trust-section section-pad" id="about">
      <div className="section-shell">
        <div className="trust-intro" data-aos="fade-up">
          <span className="eyebrow"><span /> THE QUICK GOLD DIFFERENCE</span>
          <h2>Good business is<br />built on <em>good people.</em></h2>
          <p>We believe a better gold experience begins with listening. That’s why we make every interaction clear, personal and worthy of your trust.</p>
        </div>
        <div className="trust-grid">
          {trustFeatures.map(({ icon: Icon, title, copy }, index) => (
            <article className="trust-item" key={title} data-aos="fade-up" data-aos-delay={index * 60}>
              <span><Icon size={19} strokeWidth={1.6} /></span><div><h3>{title}</h3><p>{copy}</p></div>
            </article>
          ))}
        </div>
        <div className="trust-quote" data-aos="fade-up"><span>“</span><p>Your gold. Your decision.<br /><em>Our promise to make it a good one.</em></p><span>“</span></div>
      </div>
    </section>
  );
}

function PaymentsSection() {
  const [methods, setMethods] = useState(fallbackPayments);
  useEffect(() => {
    fetch('/api/config').then((r) => r.ok ? r.json() : null).then((config) => {
      if (config?.paymentMethods?.length) {
        const iconByName = { upi: Wallet, bank: Banknote, cash: Coins };
        setMethods(config.paymentMethods.map((name) => {
          const Icon = iconByName[name.toLowerCase().split(' ')[0]] || Check;
          return { name, icon: Icon };
        }));
      }
    }).catch((error) => {
      console.error('Payment options could not be loaded.', error);
    });
  }, []);
  return (
    <section className="payments-section section-pad" id="payments">
      <div className="section-shell payments-layout">
        <div className="payments-copy" data-aos="fade-right">
          <span className="eyebrow"><span /> THE LITTLE THINGS, MADE EASY</span>
          <h2>Convenient payment<br /><em>options.</em></h2>
          <p>We’ll walk you through the payment options currently available in store, so you can choose what works for you.</p>
          <a className="text-link" href="#contact">Ask us what’s available <ArrowRight size={16} /></a>
        </div>
        <div className="payment-cards">
          {methods.map(({ name, icon: Icon }, index) => (
            <div className="payment-card" key={name} data-aos="fade-up" data-aos-delay={index * 100}>
              <span className="payment-icon"><Icon size={23} strokeWidth={1.55} /></span><div><strong>{name}</strong><small>Ask in store for availability</small></div><ChevronDown size={15} />
            </div>
          ))}
          <p className="payment-note">Available payment methods may vary. Please confirm with our team before your visit.</p>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section className="contact-section section-pad" id="contact">
      <div className="section-shell">
        <div className="contact-heading" data-aos="fade-up">
          <span className="eyebrow"><span /> WE’RE RIGHT HERE IN NAGERCOIL</span>
          <h2>Let’s make your next step<br /><em>a little more certain.</em></h2>
        </div>
        <div className="contact-grid">
          <div className="contact-details" data-aos="fade-right">
            <p className="contact-lead">Have a question, or ready to stop by? We’d love to hear from you.</p>
            <a className="contact-line" href="https://maps.app.goo.gl/ubQWVCU7ius6AqfR7" target="_blank" rel="noreferrer"><span><MapPin size={19} /></span><span><small>VISIT OUR STORE</small>30/5, Distillery Road<br />Nagercoil, Tamil Nadu – 629001</span><ArrowRight size={15} /></a>
            {phoneNumbers.map((phone) => <a className="contact-line" key={phone} href={`tel:${phone}`}><span><Phone size={18} /></span><span><small>GIVE US A CALL</small>+91 {phone}</span><ArrowRight size={15} /></a>)}
            <a className="whatsapp-link" href={`https://wa.me/91${phoneNumbers[0]}?text=${encodeURIComponent('Hello Quick Gold, I have an enquiry.')}`} target="_blank" rel="noreferrer"><span className="whatsapp-icon">↗</span> Chat with us on WhatsApp <ArrowRight size={15} /></a>
            <div className="map-frame"><iframe title="Quick Gold location in Nagercoil" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d493.6448393354174!2d77.4265903190239!3d8.18676192643626!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1squick%20gold!5e0!3m2!1sen!2sin!4v1797330082578!5m2!1sen!2sin" /></div>
          </div>
          <div data-aos="fade-left"><ContactForm /></div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const links = [['Home', '#home'], ['Gold rate', '#rates'], ['Services', '#services'], ['Our story', '#about'], ['Payments', '#payments'], ['Contact', '#contact']];
  return (
    <footer className="site-footer">
      <div className="section-shell">
        <div className="footer-main">
          <div className="footer-brand"><BrandMark /><p>A more considered way to buy, sell<br />and understand your gold.</p></div>
          <div className="footer-nav"><span className="footer-label">EXPLORE</span>{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div>
          <div className="footer-contact"><span className="footer-label">COME SAY HELLO</span><p>30/5, Distillery Road<br />Nagercoil, Tamil Nadu – 629001</p>{phoneNumbers.map((phone) => <a key={phone} href={`tel:${phone}`}>+91 {phone}</a>)}</div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} QUICK GOLD. ALL RIGHTS RESERVED.</span><span>MADE WITH CARE IN NAGERCOIL <span className="footer-dot">✳</span></span></div>
      </div>
    </footer>
  );
}

function CustomCursor() {
  const auraRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!pointerQuery.matches) return undefined;

    const cursorElements = [auraRef.current, ringRef.current, dotRef.current];
    const updatePosition = (event) => {
      cursorElements.forEach((element) => {
        if (element) {
          element.style.left = `${event.clientX}px`;
          element.style.top = `${event.clientY}px`;
        }
      });
    };
    const updateHoverState = (event) => {
      const pointerTarget = event.type === 'pointerout' ? event.relatedTarget : event.target;
      const target = pointerTarget instanceof Element ? pointerTarget.closest('a, button, input, textarea, select, [role="button"]') : null;
      ringRef.current?.classList.toggle('is-hovering', Boolean(target));
      auraRef.current?.classList.toggle('is-hovering', Boolean(target));
    };

    document.body.classList.add('has-custom-cursor');
    window.addEventListener('pointermove', updatePosition);
    document.addEventListener('pointerover', updateHoverState);
    document.addEventListener('pointerout', updateHoverState);
    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', updatePosition);
      document.removeEventListener('pointerover', updateHoverState);
      document.removeEventListener('pointerout', updateHoverState);
    };
  }, []);

  return (
    <div className="custom-cursor" aria-hidden="true">
      <span className="cursor-aura" ref={auraRef} />
      <span className="cursor-ring" ref={ringRef} />
      <span className="cursor-dot" ref={dotRef} />
    </div>
  );
}

export default function App() {
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    AOS.init({ duration: reduceMotion ? 0 : 750, once: true, offset: 75, easing: 'ease-out-cubic' });
    return () => AOS.refreshHard();
  }, [reduceMotion]);
  return (
    <div className="app-shell">
      <CustomCursor />
      <Header />
      <main>
        <Hero />
        <StorySection />
        <RateDashboard />
        <ServicesSection />
        <TrustSection />
        <PaymentsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
