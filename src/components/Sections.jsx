import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock, MapPin, Phone, Mail, MessageCircle, Navigation, ArrowRight,
  Citrus, Flower2, Martini, Leaf, Flame, Cherry, Sparkles, ShieldCheck, CalendarCheck,
  Sun, Wine, GlassWater, Award, ChevronLeft, ChevronRight, X,
} from 'lucide-react';
import { CONTACT, GALLERY_PHOTOS, HOURS, RITUAL, GIN_PROFILES } from '../data';
import { openBookingModal, trackEvent, useCountUp, useMapConsent } from '../hooks';

/* ============ HEADING DI SEZIONE ============ */
export const SectionHeading = ({ label, title, em, text, align = 'center' }) => (
  <div className={`section-heading align-${align} reveal`}>
    <span className="label">{label}</span>
    <h2>{title} {em && <em>{em}</em>}</h2>
    {text && <p>{text}</p>}
  </div>
);

/* ============ HERO DELLE PAGINE INTERNE ============ */
export const PageHero = ({ label, title, em, text, image, images, id }) => {
  const slides = images && images.length > 0 ? images : image ? [image] : [];
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <header className={`page-hero ${slides.length > 0 ? 'has-image' : ''}`} id={id}>
      {slides.length > 0 && (
        <div className="page-hero-bg">
          {slides.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              width="1080"
              height="1080"
              decoding="async"
              className={i === slideIdx ? 'active' : ''}
            />
          ))}
        </div>
      )}
      <div className="page-hero-overlay" />
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="page-hero-content container">
        <span className="label label-white hero-anim" style={{ '--d': '0.1s' }}>{label}</span>
        <h1 className="hero-anim" style={{ '--d': '0.25s' }}>{title} <em>{em}</em></h1>
        {text && <p className="hero-anim" style={{ '--d': '0.4s' }}>{text}</p>}
      </div>
    </header>
  );
};

/* ============ CONTATORE ============ */
export const Counter = ({ value, suffix = '', label }) => {
  const [ref, n] = useCountUp(value);
  return (
    <div className="counter" ref={ref}>
      <span className="counter-value">{n}<small>{suffix}</small></span>
      <span className="counter-label">{label}</span>
    </div>
  );
};

/* ============ IL RITUALE ============ */
export const Ritual = () => (
  <section className="section ritual" id="rituale">
    <div className="container">
      <SectionHeading
        label="The Ritual"
        title="Quattro gesti,"
        em="un capolavoro"
        text="Il gin tonic perfetto non nasce per caso. È un rito preciso, ripetuto ogni sera con la stessa cura."
      />
      <div className="ritual-grid">
        {RITUAL.map((step, i) => (
          <article key={step.n} className="ritual-card reveal" style={{ '--delay': `${i * 0.1}s` }}>
            {step.image && (
              <div className="ritual-media">
                <img
                  src={step.image}
                  alt={step.alt}
                  width="800"
                  height="1000"
                  loading="lazy"
                  decoding="async"
                />
                <span className="ritual-num-badge">{step.n}</span>
              </div>
            )}
            <div className="ritual-body">
              <div className="ritual-line" />
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

/* ============ GALLERIA "SCATTI DAL BANCONE" (carosello 3:4 + lightbox) ============ */
export const Gallery = () => {
  const trackRef = useRef(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const scrollByCards = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % GALLERY_PHOTOS.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx]);

  const activePhoto = lightboxIdx !== null ? GALLERY_PHOTOS[lightboxIdx] : null;

  return (
    <section className="section gallery" id="galleria">
      <div className="container">
        <div className="gallery-head reveal">
          <div className="section-heading align-left">
            <span className="label">Atmosfera &amp; Mixology</span>
            <h2>Scatti dal <em>bancone</em></h2>
          </div>
          <div className="gallery-controls" aria-label="Controlli galleria">
            <button
              type="button"
              className="gallery-arrow"
              onClick={() => scrollByCards(-1)}
              aria-label="Foto precedenti"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="gallery-arrow"
              onClick={() => scrollByCards(1)}
              aria-label="Foto successive"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="gallery-track reveal" ref={trackRef}>
          {GALLERY_PHOTOS.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              className="gallery-card"
              onClick={() => setLightboxIdx(idx)}
              aria-label={`Ingrandisci: ${photo.caption}`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width="840"
                height="1120"
                loading="lazy"
                decoding="async"
              />
              <span className="gallery-caption">{photo.caption}</span>
            </button>
          ))}
        </div>
      </div>

      {activePhoto && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Chiudi anteprima"
          >
            <X size={22} />
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
            }}
            aria-label="Foto precedente"
          >
            <ChevronLeft size={24} />
          </button>
          <figure className="lightbox-figure" onClick={(e) => e.stopPropagation()}>
            <img src={activePhoto.src} alt={activePhoto.alt} width="840" height="1120" />
            <figcaption>
              <span>{activePhoto.caption}</span>
              <small>{lightboxIdx + 1} / {GALLERY_PHOTOS.length}</small>
            </figcaption>
          </figure>
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((i) => (i + 1) % GALLERY_PHOTOS.length);
            }}
            aria-label="Foto successiva"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </section>
  );
};

/* ============ GIN & DRINK MATCHER ============ */
const ICONS = {
  citrus: Citrus,
  flower: Flower2,
  martini: Martini,
  leaf: Leaf,
  flame: Flame,
  cherry: Cherry,
  tropical: Sun,
  bitter: Wine,
  aged: Award,
  zero: GlassWater,
};
const SCALE_LABELS = { freschezza: 'Freschezza', corpo: 'Corpo', aromaticita: 'Aromaticità' };

export const GinMatcher = () => {
  const [active, setActive] = useState(GIN_PROFILES[0].id);
  const p = GIN_PROFILES.find((g) => g.id === active);

  return (
    <section className="section matcher" id="matcher">
      <div className="container">
        <SectionHeading
          label="Drink & Gin Matcher"
          title="Qual è il tuo"
          em="mood stasera?"
          text="Scegli il profilo di gusto che preferisci: ti consigliamo sia il Gin & Tonic perfetto sia i Cocktail dalla nostra carta."
        />

        <div className="matcher-chips reveal" role="tablist" aria-label="Profili di gusto">
          {GIN_PROFILES.map((g) => {
            const Icon = ICONS[g.icon];
            return (
              <button
                key={g.id}
                id={`matcher-${g.id}`}
                role="tab"
                aria-selected={active === g.id}
                aria-controls="matcher-panel"
                className={`matcher-chip ${active === g.id ? 'active' : ''}`}
                onClick={() => setActive(g.id)}
              >
                <Icon size={18} strokeWidth={1.5} />
                {g.label}
              </button>
            );
          })}
        </div>

        <div className="reveal">
          <div
            id="matcher-panel"
            role="tabpanel"
            aria-labelledby={`matcher-${p.id}`}
            className="matcher-result"
            key={p.id}
            data-profile={p.id}
          >
            <div className="matcher-result-main">
              <span className="label"><Sparkles size={13} /> Il tuo abbinamento</span>
              <h3>{p.title}</h3>
              <p className="matcher-desc">{p.desc}</p>

              <dl className="matcher-recipe">
                <div><dt>Calice / Base</dt><dd>{p.gin}</dd></div>
                <div><dt>Servizio</dt><dd>{p.tonic}</dd></div>
                <div><dt>Garnish</dt><dd>{p.garnish}</dd></div>
              </dl>

              {p.menuPicks && (
                <div className="matcher-picks">
                  <div className="matcher-picks-head">
                    <span className="matcher-picks-label">
                      <Sparkles size={12} /> Consigliati dalla nostra carta
                    </span>
                    <Link to="/menu" className="matcher-menu-link">
                      Menù completo <ArrowRight size={13} />
                    </Link>
                  </div>
                  <ul className="matcher-picks-list">
                    {p.menuPicks.map((item, idx) => (
                      <li key={item.name} className="matcher-pick-item">
                        <span className="matcher-pick-num">0{idx + 1}</span>
                        <span className="matcher-pick-name">{item.name}</span>
                        <span className="matcher-pick-dots" aria-hidden="true" />
                        <span className="matcher-pick-price">{item.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="matcher-result-side">
              <div className="matcher-glass" aria-hidden="true">
                <div className="glass-bowl">
                  <div className="glass-liquid" />
                  <span className="bubble b1" /><span className="bubble b2" /><span className="bubble b3" /><span className="bubble b4" />
                </div>
                <div className="glass-stem" />
                <div className="glass-base" />
              </div>
              <div className="matcher-scales">
                {Object.entries(p.scale).map(([k, v]) => (
                  <div key={k} className="scale-row">
                    <div className="scale-head"><span>{SCALE_LABELS[k]}</span><span>{v}%</span></div>
                    <div className="scale-track"><div className="scale-fill" style={{ '--w': `${v}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="matcher-note">Abbinamenti indicativi: oltre alle proposte in carta, al bancone trovi più di 166 etichette di gin e cocktail fuori menù. Chiedi sempre al bartender le novità della settimana!</p>
      </div>
    </section>
  );
};

/* ============ CTA BANNER ============ */
export const CtaBanner = ({ label, title, em, text, to, cta }) => (
  <section className="section-tight">
    <div className="container">
      <div className="cta-banner reveal">
        <div className="cta-banner-glow" />
        <div className="cta-banner-text">
          <span className="label label-white">{label}</span>
          <h2>{title} <em>{em}</em></h2>
          <p>{text}</p>
        </div>
        <Link to={to} className="btn btn-light">{cta} <ArrowRight size={16} /></Link>
      </div>
    </div>
  </section>
);

/* ============ CONTATTI ============ */
export const Contact = () => {
  const { mapAllowed, grantMapConsent } = useMapConsent();
  const today = new Date().getDay();

  return (
    <section id="contatti" className="section contact">
      <div className="container">
        <SectionHeading label="Vieni a Trovarci" title="Ti aspettiamo" em="al bancone" />

        <div className="contact-grid">
          <div className="contact-info reveal">
            <button
              type="button"
              id="cta-book"
              onClick={openBookingModal}
              className="btn btn-primary contact-book-btn"
            >
              <CalendarCheck size={16} /> Prenota un tavolo
            </button>

            <div className="contact-block">
              <div className="contact-icon"><Clock size={20} strokeWidth={1.5} /></div>
              <div>
                <h3>Orari</h3>
                <ul className="hours-list">
                  {HOURS.map((h) => (
                    <li key={h.label} className={h.days.includes(today) ? 'today' : ''}>
                      <span>{h.label}</span><span>{h.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="contact-block">
              <div className="contact-icon"><MapPin size={20} strokeWidth={1.5} /></div>
              <div>
                <h3>Dove Siamo</h3>
                <p>{CONTACT.address}<br />{CONTACT.city}</p>
              </div>
            </div>

            <div className="contact-block">
              <div className="contact-icon"><Phone size={20} strokeWidth={1.5} /></div>
              <div>
                <h3>Contattaci</h3>
                <p>
                  <a href={CONTACT.phoneHref} onClick={() => trackEvent('click_phone', { location: 'contact_info' })}>{CONTACT.phone}</a><br />
                  <a href={`mailto:${CONTACT.email}`} onClick={() => trackEvent('click_email', { location: 'contact_info' })}>{CONTACT.email}</a>
                </p>
              </div>
            </div>

            <div className="contact-actions">
              <a
                id="cta-call"
                href={CONTACT.phoneHref}
                onClick={() => trackEvent('click_phone', { location: 'contact_cta' })}
                className="btn btn-primary"
              >
                <Phone size={15} /> Chiama
              </a>
              <a
                id="cta-whatsapp"
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('click_whatsapp', { location: 'contact_cta' })}
                className="btn btn-outline"
              >
                <MessageCircle size={15} /> WhatsApp
              </a>
              <a
                id="cta-directions"
                href={CONTACT.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('click_directions', { location: 'contact_cta' })}
                className="btn btn-outline"
              >
                <Navigation size={15} /> Indicazioni
              </a>
            </div>
          </div>

          <div className="contact-map reveal">
            {mapAllowed ? (
              <>
                <iframe
                  title="Mappa Shake & Tonic — Via Galileo Galilei 17, Novara"
                  src={CONTACT.mapsEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="map-tint" />
                <a
                  href={CONTACT.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('click_directions', { location: 'map_badge' })}
                  className="map-badge"
                >
                  <MapPin size={14} /> Apri in Google Maps
                </a>
              </>
            ) : (
              <div className="map-consent-placeholder">
                <div className="map-consent-icon">
                  <MapPin size={26} strokeWidth={1.5} />
                </div>
                <h3>{CONTACT.address}</h3>
                <p className="map-consent-city">{CONTACT.city}</p>
                <p className="map-consent-note">
                  <ShieldCheck size={14} /> Per tutelare la tua privacy, la mappa interattiva di
                  Google Maps è disattivata finché non scegli di caricarla.
                </p>
                <div className="map-consent-actions">
                  <button type="button" className="btn btn-primary" onClick={grantMapConsent}>
                    Mostra mappa interattiva
                  </button>
                  <a
                    href={CONTACT.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('click_directions', { location: 'map_placeholder' })}
                    className="btn btn-outline"
                  >
                    <Navigation size={15} /> Apri in Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="contact-mail-hint">
          <Mail size={14} /> Per eventi privati e feste di compleanno scrivici:{' '}
          <a href={`mailto:${CONTACT.email}`} onClick={() => trackEvent('click_email', { location: 'events_hint' })}>
            {CONTACT.email}
          </a>
        </div>
      </div>
    </section>
  );
};
