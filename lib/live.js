/**
 * Live configuration helpers.
 *
 * Fields the settings page edits are `.volatile()` in the Host Config schema,
 * which makes Schemastery parse them into Cordis references read with `.get()`.
 * The rest of the Host wants plain values, and it must see a value a saved
 * settings write just updated without remounting the plugin. The helpers here
 * unwrap references recursively and expose the applied configuration through a
 * proxy that resolves each top-level value on access.
 *
 * @module @kara/dsh-token-usage/live
 */

/**
 * Resolve volatile references into detached plain values.
 *
 * @param {unknown} value
 * @returns {unknown}
 */
export function plain(value) {
  if (value === null || typeof value !== 'object') return value;
  if (typeof value.get === 'function') return plain(value.get());
  if (Array.isArray(value)) return value.map(plain);
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, plain(child)]));
}

/**
 * Proxy over the applied configuration that returns plain current values.
 *
 * Cordis updates the volatile references in place on a live settings write, so
 * every property read sees the latest value.
 *
 * @param {object|undefined|null} config
 * @returns {object}
 */
export function liveProxy(config) {
  const target = config !== null && config !== undefined && typeof config === 'object' ? config : {};
  return new Proxy(target, {
    get(_target, property) {
      if (typeof property !== 'string') return undefined;
      return plain(Reflect.get(target, property));
    },
    has(_target, property) {
      return typeof property === 'string' && Reflect.has(target, property);
    },
    ownKeys() {
      return Reflect.ownKeys(target);
    },
  });
}
