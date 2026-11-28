// Loads Font Awesome only on the older pages that still use its icon classes.
// React 19 hoists this stylesheet into <head> and de-duplicates it.
export default function LegacyIcons() {
  return <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" precedence="default" />;
}
