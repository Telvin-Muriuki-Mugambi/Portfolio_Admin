// Keeps a saved value selectable even when it is not one of the standard options.
export function withCurrent(options, current) {
  return !current || options.includes(current) ? options : [current, ...options]
}
