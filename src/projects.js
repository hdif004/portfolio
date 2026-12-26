/**
 * Uniquement des missions livrées pour des clients. `id` : textes dans les fichiers de langue.
 * `preview` : captures `public/previews/<preview>-desktop.webp` et `-mobile.webp`, générées par
 * `npm run screenshots` (les boutiques Shopify refusent d'être affichées dans une iframe).
 */
export const PROJECTS = [
  { id: 'isaac', host: 'isaac-alpine.com', preview: 'isaac-alpine' },
  { id: 'amadal', host: 'amadal.ma', preview: 'amadal' },
  { id: 'santibe', host: 'santibe.fr', preview: 'santibe' },
  { id: 'soliferme', host: 'soliferme.fr', preview: 'soliferme' },
  { id: 'soraali', host: 'soraali.com', preview: 'soraali' },
  { id: 'mudaparis', host: 'mudaparis.com', preview: 'mudaparis' },
].map((project) => ({ ...project, link: `https://${project.host}` }))
