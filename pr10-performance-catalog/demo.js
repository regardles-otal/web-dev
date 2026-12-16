import { renderCatalog } from './catalog.js';

const categories = ['Office', 'Home', 'Electronics', 'Sport'];
const products = Array.from({ length: 1200 }, (_, index) => ({
  id: `product-${index + 1}`,
  title: `Product ${index + 1}`,
  category: categories[index % categories.length],
  price: 10 + index,
}));
const search = document.querySelector('#search');
const more = document.querySelector('#more');
let page = 1;
function update() { renderCatalog(document, products, search.value, page); }
search.addEventListener('input', () => { page = 1; update(); });
more.addEventListener('click', () => { page += 1; update(); });
update();
