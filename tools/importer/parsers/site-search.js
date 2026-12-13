/* eslint-disable */
/* global WebImporter */

/**
 * site-search parser (Yext Answers search bar, e.g. div.Answers-searchBar).
 * Phase C: emits a wiring slot (search-box binding) instead of a block table; the search-box
 * block renders its own form and submits ?query= to the external Yext Answers results page. The source form/input/buttons are
 * dropped, and headings are not taken (they stay default content).
 */
import { wiringSlot } from '../wiring/slot.js';

const EXPERIENCE_KEY = 'beacon_health_answers';
const RESULTS_PAGE = 'https://search.beaconhealthsystem.org/';

export default function parse(element, { document }) {
  const input = element.querySelector('input.yxt-SearchBar-input, input[name="query"], input[type="search"], input[type="text"]');
  const placeholder = (input?.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim();

  // keep any heading inside the element as default content before the block
  const headings = [...element.querySelectorAll('h1, h2, h3, h4, h5, h6')]
    .filter((h) => h.textContent.trim());

  // Wire Blocks Phase C: the search box is created from the wiring sheet (search-box, which
  // submits to the external Yext Answers results page); the slot carries its config
  const block = wiringSlot(document, [{
    name: 'search-box',
    config: { resultsPage: RESULTS_PAGE, placeholder },
  }]);
  headings.forEach((h) => element.before(h));
  element.replaceWith(block);
}
