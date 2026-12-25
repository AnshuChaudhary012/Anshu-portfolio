"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import emailjs from "@emailjs/browser";
import Swal from "sweetalert2";
import { ChevronLeft, ChevronRight, Moon, Sun } from "lucide-react";
import { LuColumns3, LuLayoutGrid, LuMonitorSmartphone } from "react-icons/lu";
import {
  SiCss,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiVercel,
  SiWhatsapp,
} from "react-icons/si";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WHATSAPP_URL =
  "https://wa.me/918708991980?text=" +
  encodeURIComponent("Hi Anshu, I saw your portfolio and want to discuss a website.");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const swalCustomClass = {
  popup: "swal-portfolio-popup",
  title: "swal-portfolio-title",
  htmlContainer: "swal-portfolio-text",
  confirmButton: "swal-portfolio-confirm",
};

const THEME_EVENT = "anshu-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot() {
  try {
    return window.localStorage.getItem("theme") === "dark";
  } catch {
    return false;
  }
}

function getThemeServerSnapshot() {
  return false;
}

const projects = [
  { title: "Digital Clock", description: "A real-time digital clock showing the time, date, month, weekday, and year, with JavaScript driving the updates.", image: "/project-digital-clock.png", alt: "Digital Clock website preview", tags: ["HTML", "CSS", "JavaScript"], demo: "https://digitalclock120.netlify.app/", repo: "https://github.com/anshuchaudhary012/Digital-Clock" },
  { title: "Portfolio Site", description: "A personal portfolio with light and dark modes, responsive layouts, subtle motion, and interactive navigation.", image: "/project-portfolio.png", alt: "Anshu's portfolio website preview", tags: ["HTML", "CSS", "JavaScript"], demo: "https://anshuchaudharyportfolio.netlify.app/", repo: "https://github.com/anshuchaudhary012/Portfolio_website" },
  { title: "Cafe Delight", description: "A responsive café website with a menu, table booking, opening hours, and light/dark mode.", image: "/project-cafe-delight.png", alt: "Cafe Delight website preview", tags: ["React", "Tailwind", "Responsive"], demo: "https://cafecafedelight.netlify.app/", repo: "https://github.com/AnshuChaudhary012/Cafe-Delight" },
  { title: "Herbert", description: "A responsive German immigration and visa guidance website with visa topics, document and interview preparation, pricing plans, FAQ, and official resources.", image: "/project-herbert.png", alt: "Herbert website preview", tags: ["React", "Tailwind", "Vite"], demo: "https://herbert-black.vercel.app", repo: "https://github.com/AnshuChaudhary012/Herbert" },
  { title: "Noble Mind", description: "A responsive landing page for Noble Mind IT showcasing its mission, vision, services, key strengths, and contact information.", image: "/project-noble-mind.png", alt: "Noble Mind website preview", tags: ["HTML", "Tailwind", "JavaScript"], demo: "https://noble-mind-seven.vercel.app", repo: "https://github.com/AnshuChaudhary012/Noble-Mind" },
  { title: "VPN", description: "A responsive LaslesVPN landing page featuring service highlights, pricing plans, a global network section, and customer testimonials.", image: "/project-vpn.png", alt: "LaslesVPN landing page preview", tags: ["HTML", "CSS", "Tailwind"], demo: "https://vpn-peach.vercel.app", repo: "https://github.com/AnshuChaudhary012/VPN" },
];
const skillGroups = [
  {
    title: "Frontend",
    items: [
      { name: "HTML5", icon: SiHtml5 },
      { name: "CSS3", icon: SiCss },
      { name: "JavaScript", icon: SiJavascript },
      { name: "React", icon: SiReact },
      { name: "Next.js", icon: SiNextdotjs },
    ],
  },
  {
    title: "Styling",
    items: [
      { name: "Tailwind CSS", icon: SiTailwindcss },
      { name: "Flexbox", icon: LuColumns3 },
      { name: "Grid", icon: LuLayoutGrid },
      { name: "Responsive Design", icon: LuMonitorSmartphone },
    ],
  },
  {
    title: "Tools",
    items: [
      { name: "Git", icon: SiGit },
      { name: "GitHub", icon: SiGithub },
      { name: "Vercel", icon: SiVercel },
    ],
  },
];
const education = [
  { period: "2025 - 2028", title: "BCA (Bachelor of Computer Applications)", place: "Indira Gandhi National Open University", detail: "Key courses: Web Development, Data Structures, Database Management", icon: "🎓" },
  { period: "2023 - 2025", title: "Pursued B.Tech in Information Technology", place: "JMIT, Haryana", detail: "Completed foundational coursework in programming and computer science principles.", icon: "🏫" },
  { period: "2022 - 2023", title: "12th Grade (Science)", place: "CBSE Board, India", detail: "English, Physics, Chemistry, Maths, and Physical Education", icon: "✓" },
];
const pricing = [
  { title: "Simple Site", price: "₹5,000", description: "A clean, responsive website for an individual, small profile, or landing page.", features: ["Responsive layout", "Up to 3 sections", "Contact details"], highlight: false },
  { title: "Business Site", price: "₹12,000", description: "A complete website designed to present a business and turn visitors into enquiries.", features: ["Custom responsive design", "Up to 7 sections", "Contact form"], highlight: true },
  { title: "Custom React or Next.js", price: "₹25,000", description: "A tailored React or Next.js experience built around a specific product or idea.", features: ["Custom components", "Dynamic interactions", "Scalable structure"], highlight: false },
];
function SocialLinks() {
  return <div className="social-row" aria-label="Social links">
    <a className="social-link" href="https://github.com/anshuchaudhary012" target="_blank" rel="noreferrer">
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.23-1.63-1.23-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.29-2.61 5.23-5.1 5.51.4.35.75 1.03.75 2.08v3.07c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>
      GitHub <span aria-hidden="true">↗</span>
    </a>
    <a className="social-link" href="https://www.linkedin.com/in/anshu-chaudhary-98189225b/" target="_blank" rel="noreferrer">
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3.4a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9.4h3.8v11.3H3.3V9.4Zm6.2 0h3.6v1.55h.05a3.95 3.95 0 0 1 3.55-1.95c3.8 0 4.5 2.5 4.5 5.75v5.95h-3.8v-5.27c0-1.26-.02-2.88-1.76-2.88-1.76 0-2.03 1.37-2.03 2.79v5.36H9.5V9.4Z" /></svg>
      LinkedIn <span aria-hidden="true">↗</span>
    </a>
    <a className="social-link" href="https://www.instagram.com/anshuchaudhary012" target="_blank" rel="noreferrer">
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 2.5h9.6a4.7 4.7 0 0 1 4.7 4.7v9.6a4.7 4.7 0 0 1-4.7 4.7H7.2a4.7 4.7 0 0 1-4.7-4.7V7.2a4.7 4.7 0 0 1 4.7-4.7Zm0 1.8a2.9 2.9 0 0 0-2.9 2.9v9.6a2.9 2.9 0 0 0 2.9 2.9h9.6a2.9 2.9 0 0 0 2.9-2.9V7.2a2.9 2.9 0 0 0-2.9-2.9H7.2Zm4.8 2.8a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Zm0 1.8a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Zm5.1-2.7a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z" /></svg>
      Instagram <span aria-hidden="true">↗</span>
    </a>
    <a className="social-link" href="mailto:anshukohar12@gmail.com">
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 5.2h17.6A1.2 1.2 0 0 1 22 6.4v11.2a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 17.6V6.4a1.2 1.2 0 0 1 1.2-1.2Zm.6 2.1 8.2 6.1 8.2-6.1V7l-8.2 6.1L3.8 7v.3Zm0 10h16.4V9.5L12 15.6 3.8 9.5v7.8Z" /></svg>
      Email <span aria-hidden="true">↗</span>
    </a>
  </div>;
}

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [statusError, setStatusError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [pageCount, setPageCount] = useState(Math.max(1, projects.length - 2));
  const isDark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
  const pageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    function getStep() {
      const firstCard = track?.querySelector<HTMLElement>(".project-card");
      if (!firstCard || !track) return 1;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "0") || 0;
      return firstCard.offsetWidth + gap;
    }

    function updateCarouselState() {
      if (!track) return;
      const step = getStep();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const stops = Math.max(1, Math.round(maxScroll / step) + 1);
      const idx = Math.min(stops - 1, Math.max(0, Math.round(track.scrollLeft / step)));
      setPageCount(stops);
      setActiveSlide(idx);
      setCanScrollPrev(track.scrollLeft > 4);
      setCanScrollNext(track.scrollLeft < maxScroll - 4);
    }

    const rafId = window.requestAnimationFrame(updateCarouselState);
    track.addEventListener("scroll", updateCarouselState, { passive: true });
    window.addEventListener("resize", updateCarouselState);
    return () => {
      window.cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", updateCarouselState);
      window.removeEventListener("resize", updateCarouselState);
    };
  }, []);

  function scrollToSlide(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>(".project-card");
    if (!firstCard) return;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "0") || 0;
    const step = firstCard.offsetWidth + gap;
    const clamped = Math.max(0, Math.min(pageCount - 1, index));
    track.scrollTo({ left: clamped * step, behavior: "smooth" });
  }

  function toggleTheme() {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  useGSAP(() => {
    // Keep motion gentle and skip it when the visitor requests reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tl = gsap.timeline({ defaults: { duration: .65, ease: "power2.out" } });
    tl.from(".hero .eyebrow", { y: 16, opacity: 0 })
      .from(".hero h1", { y: 18, opacity: 0 }, "-=.35")
      .from(".hero .role, .hero .hero-copy, .hero .button-row", { y: 15, opacity: 0, stagger: .12 }, "-=.3");
    gsap.from(".project-card", { y: 22, opacity: 0, stagger: .12, duration: .55, ease: "power2.out", scrollTrigger: { trigger: ".project-grid", start: "top 82%", once: true } });
  }, { scope: pageRef });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = typeof formData.get("name") === "string" ? String(formData.get("name")).trim() : "";
    const email = typeof formData.get("email") === "string" ? String(formData.get("email")).trim() : "";
    const message = typeof formData.get("message") === "string" ? String(formData.get("message")).trim() : "";
    const website = typeof formData.get("website") === "string" ? String(formData.get("website")) : "";

    // Silently accept bot submissions that fill the hidden field.
    if (website) {
      setStatus("Thanks! Your message has been sent.");
      setStatusError(false);
      form.reset();
      return;
    }

    if (name.length < 2 || name.length > 80) {
      setStatus("Please enter a valid name (2–80 characters).");
      setStatusError(true);
      return;
    }

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      setStatus("Please enter a valid email address.");
      setStatusError(true);
      return;
    }

    if (message.length < 10 || message.length > 4000) {
      setStatus("Please enter a message (at least 10 characters).");
      setStatusError(true);
      return;
    }

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("Email service is not configured yet. Please email me directly instead.");
      setStatusError(true);
      return;
    }

    setSending(true);
    setStatus("");
    setStatusError(false);

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          user_name: name,
          user_email: email,
          user_phone: "",
          message,
        },
        { publicKey },
      );
      form.reset();
      setStatus("");
      setStatusError(false);
      await Swal.fire({
        icon: "success",
        title: "Message sent!",
        text: `Thanks, ${name}. Your message has been delivered.`,
        confirmButtonText: "Done",
        buttonsStyling: false,
        customClass: swalCustomClass,
      });
    } catch (error) {
      const errorStatus =
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number"
          ? error.status
          : undefined;
      const errorMessage =
        typeof error === "object" &&
        error !== null &&
        "text" in error &&
        typeof error.text === "string" &&
        error.text.trim()
          ? error.text
          : error instanceof Error
            ? error.message
            : "Sorry, your message could not be sent. Please try again later.";
      console.error(
        `EmailJS form submission failed${errorStatus !== undefined ? ` (status ${errorStatus})` : ""}: ${errorMessage}`,
      );
      const displayMessage =
        errorStatus !== undefined ? `(${errorStatus}) ${errorMessage}` : errorMessage;
      setStatus(displayMessage);
      setStatusError(true);
      await Swal.fire({
        icon: "error",
        title: "Unable to send your message",
        text: errorMessage,
        confirmButtonText: "Okay",
        buttonsStyling: false,
        customClass: swalCustomClass,
      });
    } finally {
      setSending(false);
    }
  }

  return <main ref={pageRef} className="site-shell">
    <header><nav className="glass-nav" aria-label="Main navigation"><div className="nav-inner">
      <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>Anshu Chaudhary</a>
      <div className="nav-actions">
        <div className={`nav-links${menuOpen ? " open" : ""}`}>{[["Projects", "#projects"], ["Skills", "#skills"], ["Pricing", "#pricing"], ["About", "#about"], ["Contact", "#contact"]].map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</div>
        <button className="theme-toggle" type="button" aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>{isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button>
        <button className="menu-button" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button>
      </div>
    </div></nav></header>
    <div className="container">
      <section className="hero" id="home" aria-labelledby="hero-title"><div>
        <p className="eyebrow">HELLO, I’M</p><h1 id="hero-title">Anshu Chaudhary</h1><p className="role">Front-end developer</p>
        <p className="hero-copy">I’m a front-end developer passionate about building modern, responsive websites using HTML, CSS, JavaScript, and React. I love turning ideas into real, functional interfaces.</p>
        <div className="button-row"><a className="button button-primary" href="#projects">View projects <span aria-hidden="true">↗</span></a><a className="button" href="#contact">Contact me</a></div>
        <SocialLinks />
      </div><div className="portrait-wrap"><Image className="portrait" src="/profile-photo.png" width={320} height={320} priority alt="Anshu Chaudhary standing outdoors" /></div></section>
      <section className="section" id="projects" aria-labelledby="projects-title"><div className="section-heading"><h2 id="projects-title">Selected projects</h2><p>A few things I’ve been learning and building.</p></div>
        <div className="projects-carousel" role="region" aria-roledescription="carousel" aria-label="Selected projects">
          <div className="project-grid" ref={trackRef}>{projects.map(project => <article className="project-card" key={project.title}><Image className="project-image" src={project.image} width={640} height={360} alt={project.alt} /><div className="project-content"><h3>{project.title}</h3><p>{project.description}</p><div className="tag-row">{project.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div><div className="project-links"><a href={project.demo} target="_blank" rel="noreferrer">Live demo ↗</a><a href={project.repo} target="_blank" rel="noreferrer">GitHub ↗</a></div></div></article>)}</div>
          <div className="carousel-controls">
            <button className="carousel-button" type="button" aria-label="Previous project" disabled={!canScrollPrev} onClick={() => scrollToSlide(activeSlide - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <div className="carousel-dots" role="tablist" aria-label="Project slides">{Array.from({ length: pageCount }, (_, i) => <button key={i} type="button" role="tab" aria-selected={activeSlide === i} aria-label={`Go to slide ${i + 1}`} className={`carousel-dot${activeSlide === i ? " active" : ""}`} onClick={() => scrollToSlide(i)} />)}</div>
            <button className="carousel-button" type="button" aria-label="Next project" disabled={!canScrollNext} onClick={() => scrollToSlide(activeSlide + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </section>
      <section className="section" id="skills" aria-labelledby="skills-title"><div className="section-heading"><h2 id="skills-title">My skills</h2><p>The technologies and principles I’ve been working with recently.</p></div><div className="skills-grid">{skillGroups.map(group => <article className="skill-card" key={group.title}><h3>{group.title}</h3><ul className="skill-pills">{group.items.map(({ name, icon: Icon }) => <li className="skill-pill" key={name}><Icon className="skill-pill-icon" aria-hidden="true" /><span>{name}</span></li>)}</ul></article>)}</div></section>
      <section className="section" id="pricing" aria-labelledby="pricing-title"><div className="section-heading"><h2 id="pricing-title">Pricing</h2><p>Starting points for your next website or web application.</p></div><div className="pricing-grid">{pricing.map(item => <article className={`pricing-card${item.highlight ? " pricing-card-highlight" : ""}`} key={item.title}>{item.highlight && <span className="pricing-badge">Most popular</span>}<h3>{item.title}</h3><p className="pricing-from">From</p><p className="pricing-price">{item.price}</p><p className="pricing-description">{item.description}</p><ul className="pricing-features">{item.features.map(feature => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul><a className="button button-primary pricing-button" href="#contact">Get in touch</a></article>)}</div></section>
      <section className="section" id="about" aria-labelledby="about-title"><div className="about-panel"><div className="section-heading"><h2 id="about-title">A little about me</h2></div><p>I’m a front-end developer from Hisar, Haryana, focused on modern, responsive interfaces. I enjoy learning React, solving problems, and turning ideas into real web experiences. I’m actively looking for front-end development internships and am open to relocation.</p><div className="about-details"><span>📍 Hisar, Haryana</span><span>✉ anshukohar12@gmail.com</span><span>☎ +91 8708991980</span></div><div className="about-education"><div className="section-heading"><h3 id="education-title">Education</h3><p>My academic journey.</p></div><div className="education-grid">{education.map(item => <article className="education-card" key={item.title}><span className="education-icon" aria-hidden="true">{item.icon}</span><div><span className="education-period">{item.period}</span><h3>{item.title}</h3><p className="education-place">{item.place}</p><p>{item.detail}</p></div></article>)}</div></div></div></section>
      <section className="section" id="contact" aria-labelledby="contact-title"><div className="section-heading"><h2 id="contact-title">Let’s connect</h2><p>Have an opportunity or just want to say hello? Send me a message.</p></div>
        <div className="contact-card"><form onSubmit={handleSubmit}><div className="contact-fields">
          <label className="field">Name<input name="name" type="text" placeholder="Your name" autoComplete="name" required minLength={2} maxLength={80} /></label>
          <label className="field">Email<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} /></label>
          <label className="field field-message">Message<textarea name="message" placeholder="Tell me about your project or message…" required minLength={10} maxLength={4000} /></label>
          <label className="trap-field" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div><div className="contact-actions"><button className="button button-primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</button><a className="button" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><SiWhatsapp size={17} aria-hidden="true" />Chat on WhatsApp</a></div><p className={`form-status${statusError ? " error" : ""}`} role="status" aria-live="polite">{status}</p></form>
          <aside className="contact-aside"><h3>Find me online</h3><p>I’d be happy to hear from you.</p><SocialLinks /></aside></div>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} Anshu Chaudhary</span><div className="footer-links"><a href="https://github.com/anshuchaudhary012" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/anshu-chaudhary-98189225b/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://www.instagram.com/anshuchaudhary012" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:anshukohar12@gmail.com">Email</a></div></footer>
    </div>
  </main>;
}

