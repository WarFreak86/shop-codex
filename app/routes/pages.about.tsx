import {Link} from 'react-router';
import type {Route} from './+types/pages.about';
import {creators} from '~/lib/renderLabContent';

export const meta: Route.MetaFunction = () => [
  {title: 'Render-Lab | About our process'},
  {
    name: 'description',
    content:
      'Learn how Render-Lab turns creator artwork into premium metal prints.',
  },
];

export default function AboutPage() {
  return (
    <main className="content-page about-page">
      <section className="content-hero">
        <p className="eyebrow">About Render-Lab</p>
        <h1>Art process, metal materials, and print quality in one lab.</h1>
        <p>
          Render-Lab is built around bold digital art, durable metal panels,
          calibrated color, and creators who want their work to feel permanent.
        </p>
      </section>
      <section className="process-grid">
        {[
          ['Curate', 'We select creator-led collections with clear room intent.'],
          ['Proof', 'Artwork is checked for scale, contrast, crop, and finish.'],
          ['Print', 'Color is transferred to rigid metal for crisp display.'],
          ['Mount', 'Every order includes a clean magnetic mounting approach.'],
        ].map(([title, copy]) => (
          <article key={title}>
            <span>{title}</span>
            <p>{copy}</p>
          </article>
        ))}
      </section>
      <section className="creator-strip">
        <div>
          <p className="eyebrow">Creator first</p>
          <h2>Collections with a point of view</h2>
          <p>
            Our featured artists build capsules around story, color, fandom,
            and room atmosphere so each print feels intentional.
          </p>
          <Link to="/creators" className="primary-action">
            Meet the creators
          </Link>
        </div>
        <img src={creators[0].image} alt={creators[0].name} />
      </section>
    </main>
  );
}
