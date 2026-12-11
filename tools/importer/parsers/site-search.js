/* eslint-disable */
/* global WebImporter */

/**
 * site-search parser (Yext Answers search bar, e.g. div.Answers-searchBar).
 * Emits config rows only (key | value); the block renders its own form and submits
 * ?query= to the external Yext Answers results page. The source form/input/buttons are
 * dropped, and headings are not taken (they stay default content).
 */
const EXPERIENCE_KEY = 'beacon_health_answers';
const RESULTS_PAGE = 'https://search.beaconhealthsystem.org/';

export default function parse(element, { document }) {
  const input = element.querySelector('input.yxt-SearchBar-input, input[name="query"], input[type="search"], input[type="text"]');
  const placeholder = (input?.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim();

  // keep any heading inside the element as default content before the block
  const headings = [...element.querySelectorAll('h1, h2, h3, h4, h5, h6')]
    .filter((h) => h.textContent.trim());

  const cells = [];
  cells.push(['Experience Key', EXPERIENCE_KEY]);
  if (placeholder) cells.push(['Placeholder', placeholder]);
  cells.push(['Results Page', RESULTS_PAGE]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'site-search', cells });
  headings.forEach((h) => element.before(h));
  element.replaceWith(block);
}
