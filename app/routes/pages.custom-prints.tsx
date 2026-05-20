import type {Route} from './+types/pages.custom-prints';

export const meta: Route.MetaFunction = () => [
  {title: 'Render-Lab | Custom prints'},
];

export default function CustomPrintsPage() {
  return (
    <main className="content-page">
      <section className="content-hero">
        <p className="eyebrow">Custom prints</p>
        <h1>Turn personal artwork into a metal wall piece.</h1>
        <p>
          Upload flow can be wired to a Shopify custom product, file-upload app,
          or product options when your catalog is ready.
        </p>
      </section>
      <section className="custom-form-shell">
        <label>
          Artwork type
          <select>
            <option>Poster or illustration</option>
            <option>Photography</option>
            <option>Cover art</option>
          </select>
        </label>
        <label>
          Preferred size
          <select>
            <option>Medium</option>
            <option>Large</option>
            <option>XL</option>
          </select>
        </label>
        <button type="button">Start preview</button>
      </section>
    </main>
  );
}
