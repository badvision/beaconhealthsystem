import { readConsent, publishConsent } from './consent.js';

let consentedLoaded = false;

/**
 * Dummy consent implementation.
 *
 * By default consent is declined, so consented scripts (analytics, martech, etc.)
 * are not loaded. This stands in for a real CMP (OneTrust, etc.) and can be
 * swapped out later.
 *
 * The default can be overridden with a query parameter for testing:
 *   ?consent=accept   grant consent (loads consented.js)
 *   ?consent=decline  decline consent (default behavior)
 *   ?consent=marketing,analytics  grant the listed categories only
 *
 * The state is published on the block bus as `consent-1` → `consentState` (see
 * scripts/consent.js); this replaces the former `consent.update` window event, which had
 * no consumer. The default (no parameter) is not a visitor decision, so consent-gated
 * embeds keep loading as before.
 *
 * @returns {object} consent state
 */
function currentConsent() {
  return readConsent(window.location.search);
}

/**
 * Loads consented scripts once consent is available.
 */
function loadConsented() {
  if (consentedLoaded) return;
  consentedLoaded = true;
  import('./consented.js');
}

/**
 * Publishes the current consent state and loads consented scripts if consent has been
 * granted.
 */
function onConsentUpdate() {
  const state = currentConsent();
  try {
    publishConsent(window.hlx && window.hlx.blockBus, state);
  } catch (e) {
    // the bus is optional: consented scripts still follow the decision
  }
  if (state.consented) {
    loadConsented();
  }
}

onConsentUpdate();
