import { googleRating, googleReviews } from '@/lib/google-reviews';
import { site } from '@/lib/site';

const G = () => (
  <span className="gr-g" aria-label="Google">
    <b>G</b><b>o</b><b>o</b><b>g</b><b>l</b><b>e</b>
  </span>
);

/** Google's coloured G icon. */
export function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

const Stars = ({ value = 5 }: { value?: number }) => (
  <span className="gr-stars" role="img" aria-label={`Rated ${value} out of 5`}>
    {'★★★★★'}
  </span>
);

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

/** Small "4.7 on Google" pill, e.g. under the Home buttons. */
export function GoogleBadge() {
  return (
    <a className="gr-badge" href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer">
      <span className="gr-gi" aria-hidden="true">
        <GoogleG />
      </span>
      <span>
        <span className="gr-line"><Stars value={googleRating.rating} /> <b>{googleRating.rating}</b> on <G /></span>
        <small>{googleRating.count} reviews from students · Read on Google ↗</small>
      </span>
    </a>
  );
}

/** Rating summary with Read / Write review buttons. */
export function GoogleRatingPanel() {
  return (
    <div className="gr-panel">
      <div className="gr-big">{googleRating.rating}</div>
      <div>
        <Stars value={googleRating.rating} />
        <p className="gr-count">{googleRating.count} reviews on <G /></p>
        <small>InfySkill EduTech · Visakhapatnam</small>
      </div>
      <div className="gr-btns">
        <a className="is-btn is-btn-line" href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer">Read all reviews ↗</a>
        <a className="is-btn is-btn-blue" href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer">★ Write a review</a>
      </div>
    </div>
  );
}

/** Selected 5-star Google reviews (see lib/google-reviews.ts). */
export function GoogleReviewCards() {
  return (
    <div className="gr-grid">
      {googleReviews.map((r, i) => (
        <figure className="gr-card" key={r.name}>
          <div className="gr-top">
            <Stars />
            <span className="gr-label"><G /> review</span>
          </div>
          <blockquote>“{r.text}”</blockquote>
          <figcaption>
            <span className={`gr-av t${i % 3}`} aria-hidden="true">{initials(r.name)}</span>
            <span><b>{r.name}</b><small>{r.topic}</small></span>
            <a href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer">See on Google ↗</a>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Footer stat, styled like "15,000+ students trained". */
export function GoogleStat() {
  return (
    <a className="gr-stat" href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer" aria-label={`Rated ${googleRating.rating} out of 5 on Google from ${googleRating.count} reviews`}>
      <span className="gr-stat-ic"><GoogleG size={18} /></span>
      <span>
        <span className="gr-stat-top">{googleRating.rating} <span className="gr-stars" aria-hidden="true">★★★★★</span></span>
        <small>{googleRating.count} Google reviews</small>
      </span>
    </a>
  );
}
