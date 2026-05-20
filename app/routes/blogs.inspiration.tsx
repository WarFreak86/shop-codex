import {Link} from 'react-router';
import type {Route} from './+types/blogs.inspiration';
import {roomTiles} from '~/lib/renderLabContent';

export const meta: Route.MetaFunction = () => [
  {title: 'Render-Lab | Inspiration'},
];

export default function InspirationPage() {
  return (
    <main className="content-page">
      <section className="content-hero">
        <p className="eyebrow">Blog and inspiration</p>
        <h1>Styling guides, room inspiration, and art trends.</h1>
        <p>
          Practical ideas for choosing metal prints by size, palette, finish,
          and the energy of the room.
        </p>
      </section>
      <section className="room-grid content-grid">
        {roomTiles.map((tile) => (
          <Link to={tile.href} className="room-tile" key={tile.title}>
            <img src={tile.image} alt={tile.title} />
            <strong>{tile.title}</strong>
          </Link>
        ))}
      </section>
    </main>
  );
}
