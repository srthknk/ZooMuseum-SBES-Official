import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { SiteContext } from '../contexts/SiteContext';
import './VersionNotes.css';

const milestones = [
  {
    date: 'August 2025',
    title: 'A small idea with a big purpose',
    description: 'The Zoology Department saw that years of specimen knowledge deserved to reach beyond paper records and display cases. The vision was to make the collection easier to preserve, explore, and share.',
    icon: 'fa-lightbulb',
    tone: 'gold',
    highlights: ['SBES Zoology Department', 'A collection made accessible', 'Learning beyond the museum']
  },
  {
    date: 'September–October 2025',
    title: 'The collection begins to tell its stories',
    description: 'The vision grew into richer specimen stories, helping learners explore scientific names, classifications, images, and the details that make every organism unique.',
    icon: 'fa-book-open',
    tone: 'green',
    highlights: ['Organism profiles', 'Scientific names', 'A closer look at nature']
  },
  {
    date: 'October–November 2025',
    title: 'More ways to learn and take part',
    description: 'The museum journey expanded beyond specimen pages, bringing together biology videos, journal stories, helpful guidance, and ways for the community to share ideas.',
    icon: 'fa-graduation-cap',
    tone: 'blue',
    highlights: ['BioTube videos', 'Biology journal', 'Community ideas']
  },
  {
    date: 'November–December 2025',
    title: 'Getting ready to welcome visitors',
    description: 'The experience was shaped around students and curious minds, with an inviting way to browse the collection and connect museum displays to their digital stories.',
    icon: 'fa-door-open',
    tone: 'violet',
    highlights: ['A visitor-first experience', 'Museum-to-digital discovery', 'Preparing for inauguration']
  },
  {
    date: 'February 16–27, 2026',
    title: 'The first digital footsteps',
    description: 'The project’s saved journey begins with the online museum taking shape. Specimen browsing, QR journeys, search, and a darker viewing theme helped bring the collection closer to learners.',
    icon: 'fa-seedling',
    tone: 'green',
    highlights: ['Digital specimen stories', 'Search & QR discovery', 'Explore from anywhere']
  },
  {
    date: 'February 28, 2026 · National Science Day',
    title: 'The website is inaugurated',
    description: 'On National Science Day 2026, the ZooMuseum website was inaugurated before the SBES Science Committee—celebrating the college’s collection and its new digital journey for learners.',
    icon: 'fa-flag-checkered',
    tone: 'gold',
    highlights: ['National Science Day 2026', 'Before the SBES Science Committee', 'A milestone for the college'],
    inauguration: true
  },
  {
    date: 'March 18, 2026',
    title: 'Learning speaks to more people',
    description: 'More ways to learn arrived together: Marathi translation, richer collection filters, and options to save or share useful discoveries.',
    icon: 'fa-globe',
    tone: 'violet',
    highlights: ['Marathi support', 'Collection filters', 'Save & share']
  },
  {
    date: 'March 19, 2026',
    title: 'A milestone for the digital museum',
    description: 'A major milestone brought the collection, educational stories, and ways to keep exploring into one welcoming online home for students, educators, and nature enthusiasts.',
    icon: 'fa-building-columns',
    tone: 'green',
    highlights: ['Digital museum collection', 'Learning resources', 'For the whole community']
  },
  {
    date: 'April–June 2026',
    title: 'Growing with the SBES community',
    description: 'The site shared more of the story behind the Zoological Museum and SBES College of Science, while its visitor experience continued to become clearer and more welcoming.',
    icon: 'fa-people-group',
    tone: 'blue',
    highlights: ['The SBES story', 'A clearer visitor guide', 'Built around learners']
  },
  {
    date: 'June 29, 2026',
    title: 'A more conversational companion',
    description: 'The BioMuseum guide gained a more museum-focused welcome and a friendlier conversation style, making it easier to ask questions while exploring biology.',
    icon: 'fa-comments',
    tone: 'violet',
    highlights: ['Biology questions', 'A museum-focused guide', 'Curiosity encouraged']
  },
  {
    date: 'December 12–13, 2026',
    title: 'Version 2.2.5 — a fresh chapter',
    description: 'The newest chapter brings a livelier homepage, animated wildlife, a more welcoming guide, and a small live glimpse of the community exploring the museum.',
    icon: 'fa-sparkles',
    tone: 'gold',
    current: true,
    highlights: ['A refreshed homepage', 'Live visitor snapshot', 'More discoveries ahead']
  },
  {
    date: 'December 13, 2026',
    title: 'Mission accomplished — thank you',
    description: 'The project has completed its mission: bringing the SBES Zoological Museum’s collection closer to learners and curious minds. Thank you to everyone who supported, contributed to, and explored this journey.',
    icon: 'fa-trophy',
    tone: 'gold',
    finale: true,
    highlights: ['Project completed', 'Mission fulfilled', 'With gratitude']
  }
];

const VersionNotes = ({ isDark }) => {
  const navigate = useNavigate();
  const { siteSettings } = React.useContext(SiteContext);
  const websiteName = siteSettings?.website_name || 'ZooMuseum';

  return (
    <main className={`version-notes-page ${isDark ? 'version-notes-dark' : ''}`}>
      <Helmet>
        <title>Version Notes - {websiteName}</title>
        <meta name="description" content={`Explore the milestones and visitor-facing improvements in the ${websiteName} journey.`} />
      </Helmet>

      <header className="version-notes-header">
        <button type="button" className="version-notes-back" onClick={() => navigate('/')}>
          <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
          Back to the museum
        </button>
        <span className="version-notes-current">
          <i className="fa-solid fa-sparkles" aria-hidden="true"></i>
          CURRENT EDITION · 2.2.5
        </span>
      </header>

      <section className="version-notes-hero">
        <div className="version-notes-hero-glow" aria-hidden="true"></div>
        <p className="version-notes-eyebrow">
          <i className="fa-solid fa-book-open" aria-hidden="true"></i>
          OUR JOURNEY
        </p>
        <h1>Every chapter brings a new discovery.</h1>
        <p className="version-notes-intro">
          From a vision for the SBES Zoological Museum to a growing digital collection,
          here are the moments that shaped {websiteName}.
        </p>
        <div className="version-notes-hero-foot">
          <span><i className="fa-solid fa-calendar-days" aria-hidden="true"></i> August 2025 — today</span>
          <span><i className="fa-solid fa-leaf" aria-hidden="true"></i> Made for curious minds</span>
        </div>
      </section>

      <section className="version-notes-purpose" aria-labelledby="version-notes-purpose-title">
        <div className="version-notes-purpose-heading">
          <p className="version-notes-eyebrow">THE IDEA BEHIND THE JOURNEY</p>
          <h2 id="version-notes-purpose-title">A museum that travels with you.</h2>
          <p>
            Every update is part of one simple idea: bring the wonder of the Zoological Museum
            closer to learners, wherever their curiosity begins.
          </p>
        </div>
        <div className="version-notes-purpose-grid">
          <article>
            <span><i className="fa-solid fa-binoculars" aria-hidden="true"></i></span>
            <h3>Explore living stories</h3>
            <p>Discover organisms through their names, classifications, images, and biological details.</p>
          </article>
          <article>
            <span><i className="fa-solid fa-book-open" aria-hidden="true"></i></span>
            <h3>Learn your way</h3>
            <p>Move between specimen profiles, videos, articles, language support, and quick discoveries.</p>
          </article>
          <article>
            <span><i className="fa-solid fa-people-group" aria-hidden="true"></i></span>
            <h3>Grow together</h3>
            <p>Students and curious minds can share ideas and help the collection keep inspiring others.</p>
          </article>
        </div>
        <div className="version-notes-facts" aria-label="Journey facts">
          <div><strong>August 2025</strong><span>The story begins</span></div>
          <div><strong>7+ months</strong><span>Of dedicated development</span></div>
          <div><strong>2.2.5</strong><span>Current edition</span></div>
        </div>
      </section>

      <section className="version-notes-timeline" aria-label="ZooMuseum journey milestones">
        <div className="version-notes-section-heading">
          <p className="version-notes-eyebrow">MILESTONES</p>
          <h2>A living story, still unfolding.</h2>
        </div>
        <div className="version-notes-list">
          {milestones.map((milestone, index) => (
            <article
              className={`version-note-card version-note-${milestone.tone}${milestone.current ? ' version-note-latest' : ''}${milestone.finale ? ' version-note-finale' : ''}${milestone.inauguration ? ' version-note-inauguration' : ''}`}
              key={milestone.date}
            >
              <span className="version-note-rail" aria-hidden="true"></span>
              <span className="version-note-icon" aria-hidden="true">
                <i className={`fa-solid ${milestone.icon}`}></i>
              </span>
              <div className="version-note-content">
                <div className="version-note-meta">
                  <time>{milestone.date}</time>
                  {milestone.current && <span className="version-note-badge">LATEST</span>}
                  {milestone.inauguration && <span className="version-note-badge">INAUGURATED</span>}
                  {milestone.finale && <span className="version-note-badge">MISSION COMPLETE</span>}
                </div>
                <h3>{milestone.title}</h3>
                <p>{milestone.description}</p>
                <ul className="version-note-highlights" aria-label="Highlights">
                  {milestone.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>
              <span className="version-note-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="version-notes-footer">
        <span className="version-notes-footer-mark">
          <img src="/favicon.png" alt="" />
        </span>
        <p>The collection keeps growing. Your next discovery is waiting.</p>
        <button type="button" onClick={() => navigate('/organisms')}>
          Explore the collection <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </footer>
    </main>
  );
};

export default VersionNotes;
