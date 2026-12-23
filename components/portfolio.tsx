"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const projects = [
  { title: "Digital Clock", description: "A real-time digital clock showing the time, date, month, weekday, and year, with JavaScript driving the updates.", image: "/project-digital-clock.png", alt: "Digital Clock website preview", tags: ["HTML", "CSS", "JavaScript"], demo: "https://digitalclock120.netlify.app/", repo: "https://github.com/anshuchaudhary012/Digital-Clock" },
  { title: "Portfolio Site", description: "A personal portfolio with light and dark modes, responsive layouts, subtle motion, and interactive navigation.", image: "/project-portfolio.png", alt: "Anshu's portfolio website preview", tags: ["HTML", "CSS", "JavaScript"], demo: "https://anshuchaudharyportfolio.netlify.app/", repo: "https://github.com/anshuchaudhary012/Portfolio_website" },
  { title: "Cafe Delight", description: "A responsive café website with a menu, table booking, opening hours, and light/dark mode.", image: "/project-cafe-delight.png", alt: "Cafe Delight website preview", tags: ["React", "Tailwind", "Responsive"], demo: "https://cafecafedelight.netlify.app/", repo: "https://github.com/AnshuChaudhary012/Cafe-Delight" },
];
const skills = [
  { name: "HTML5", icon: "5", detail: "Semantic markup, accessibility" },
  { name: "CSS3", icon: "3", detail: "Flexbox, Grid, animations" },
  { name: "JavaScript", icon: "JS", detail: "ES6+, DOM manipulation" },
  { name: "React", icon: "⚛", detail: "Hooks, reusable components" },
  { name: "Git", icon: "G", detail: "Version control, GitHub" },
  { name: "Responsive Design", icon: "↔", detail: "Mobile-first approach" },
];
const education = [
  { period: "2025 - 2028", title: "BCA (Bachelor of Computer Applications)", place: "Indira Gandhi National Open University", detail: "Key courses: Web Development, Data Structures, Database Management", icon: "🎓" },
  { period: "2023 - 2025", title: "Pursued B.Tech in Information Technology", place: "JMIT, Haryana", detail: "Completed foundational coursework in programming and computer science principles.", icon: "🏫" },
  { period: "2022 - 2023", title: "12th Grade (Science)", place: "CBSE Board, India", detail: "English, Physics, Chemistry, Maths, and Physical Education", icon: "✓" },
];
function SocialLinks() { return <div className="social-row" aria-label="Social links"><a className="social-link" href="https://github.com/anshuchaudhary012" target="_blank" rel="noreferrer"><span className="social-icon" aria-hidden="true">GH</span> GitHub ↗</a><a className="social-link" href="https://www.linkedin.com/in/anshu-chaudhary-98189225b/" target="_blank" rel="noreferrer"><span className="social-icon social-in" aria-hidden="true">in</span> LinkedIn ↗</a><a className="social-link" href="https://www.instagram.com/anshuchaudhary012" target="_blank" rel="noreferrer"><span className="social-icon" aria-hidden="true">IG</span> Instagram ↗</a><a className="social-link" href="mailto:anshukohar12@gmail.com"><span className="social-icon social-mail" aria-hidden="true">✉</span> Email ↗</a></div>; }

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [statusError, setStatusError] = useState(false);
  const pageRef = useRef<HTMLElement>(null);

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
    event.preventDefault(); setSending(true); setStatus(""); setStatusError(false);
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/contact", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))), headers: { "Content-Type": "application/json" } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Message could not be sent.");
      setStatus("Thanks! Your message has been sent."); form.reset();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again."); setStatusError(true); }
    finally { setSending(false); }
  }

  return <main ref={pageRef} className="site-shell">
    <header><nav className="glass-nav" aria-label="Main navigation"><div className="nav-inner">
      <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>Anshu Chaudhary</a>
      <button className="menu-button" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button>
      <div className={`nav-links${menuOpen ? " open" : ""}`}>{[["Home", "#home"], ["Projects", "#projects"], ["Skills", "#skills"], ["Education", "#education"], ["About", "#about"], ["Contact", "#contact"]].map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</div>
    </div></nav></header>
    <div className="container">
      <section className="hero" id="home" aria-labelledby="hero-title"><div>
        <p className="eyebrow">HELLO, I’M</p><h1 id="hero-title">Anshu Chaudhary</h1><p className="role">Front-end developer</p>
        <p className="hero-copy">I’m a front-end developer passionate about building modern, responsive websites using HTML, CSS, JavaScript, and React. I love turning ideas into real, functional interfaces.</p>
        <div className="button-row"><a className="button button-primary" href="#projects">View projects <span aria-hidden="true">↗</span></a><a className="button" href="#contact">Contact me</a></div>
        <SocialLinks />
      </div><div className="portrait-wrap"><Image className="portrait" src="/profile-photo.png" width={320} height={320} priority alt="Anshu Chaudhary standing outdoors" /></div></section>
      <section className="section" id="projects" aria-labelledby="projects-title"><div className="section-heading"><h2 id="projects-title">Selected projects</h2><p>A few things I’ve been learning and building.</p></div>
        <div className="project-grid">{projects.map(project => <article className="project-card" key={project.title}><Image className="project-image" src={project.image} width={640} height={360} alt={project.alt} /><div className="project-content"><h3>{project.title}</h3><p>{project.description}</p><div className="tag-row">{project.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div><div className="project-links"><a href={project.demo} target="_blank" rel="noreferrer">Live demo ↗</a><a href={project.repo} target="_blank" rel="noreferrer">GitHub ↗</a></div></div></article>)}</div>
      </section>
      <section className="section" id="skills" aria-labelledby="skills-title"><div className="section-heading"><h2 id="skills-title">My skills</h2><p>The technologies and principles I’ve been working with recently.</p></div><div className="skills-grid">{skills.map(skill => <article className="skill-card" key={skill.name}><span className="skill-icon" aria-hidden="true">{skill.icon}</span><h3>{skill.name}</h3><p>{skill.detail}</p></article>)}</div></section>
      <section className="section" id="education" aria-labelledby="education-title"><div className="section-heading"><h2 id="education-title">Education</h2><p>My academic journey.</p></div><div className="education-grid">{education.map(item => <article className="education-card" key={item.title}><span className="education-icon" aria-hidden="true">{item.icon}</span><div><span className="education-period">{item.period}</span><h3>{item.title}</h3><p className="education-place">{item.place}</p><p>{item.detail}</p></div></article>)}</div></section>
      <section className="section" id="about" aria-labelledby="about-title"><div className="about-panel"><div className="section-heading"><h2 id="about-title">A little about me</h2></div><p>I’m a front-end developer from Hisar, Haryana, focused on modern, responsive interfaces. I enjoy learning React, solving problems, and turning ideas into real web experiences. I’m actively looking for front-end development internships and am open to relocation.</p><div className="about-details"><span>📍 Hisar, Haryana</span><span>✉ anshukohar12@gmail.com</span><span>☎ +91 8708991980</span></div></div></section>
      <section className="section" id="contact" aria-labelledby="contact-title"><div className="section-heading"><h2 id="contact-title">Let’s connect</h2><p>Have an opportunity or just want to say hello? Send me a message.</p></div>
        <div className="contact-card"><form onSubmit={handleSubmit}><div className="contact-fields">
          <label className="field">Name<input name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} /></label>
          <label className="field">Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label className="field field-message">Message<textarea name="message" required minLength={10} maxLength={4000} /></label>
          <label className="trap-field" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div><button className="button button-primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</button><p className={`form-status${statusError ? " error" : ""}`} role="status" aria-live="polite">{status}</p></form>
          <aside className="contact-aside"><h3>Find me online</h3><p>I’d be happy to hear from you.</p><SocialLinks /></aside></div>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} Anshu Chaudhary</span><div className="footer-links"><a href="https://github.com/anshuchaudhary012" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/anshu-chaudhary-98189225b/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://www.instagram.com/anshuchaudhary012" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:anshukohar12@gmail.com">Email</a></div></footer>
    </div>
  </main>;
}

