import { googleRating, googleReviews } from '@/lib/google-reviews';
import { site } from '@/lib/site';

const G = () => (
  <span className="gr-g" aria-label="Google">
    <b>G</b><b>o</b><b>o</b><b>g</b><b>l</b><b>e</b>
  </span>
);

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
      <span className="gr-gi" aria-hidden="true">G</span>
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

/** Compact chip for the footer trust strip. */
export function GoogleChip() {
  return (
    <a className="gr-chip" href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer" aria-label={`Rated ${googleRating.rating} out of 5 on Google from ${googleRating.count} reviews`}>
      <span className="gr-stars" aria-hidden="true">★</span> {googleRating.rating} <span className="gr-chip-g">Google</span> · {googleRating.count} reviews
    </a>
  );
}
