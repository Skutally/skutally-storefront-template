/**
 * The store logo at the top of the sign-in, sign-up and verify cards.
 *
 * Two <img>s swapped by the theme class, not one, for the same reason the
 * header does it (header.tsx): an <img> SVG is an isolated document, so a logo
 * with a baked-in plate cannot read the page's theme and adapt from inside.
 * A store that ships one mode-agnostic logo passes no dark URL and renders the
 * same file in both modes, so this costs nothing.
 *
 * Both carry the real alt text. The inactive one is display:none, so it is
 * never announced twice.
 */
export function AuthBrandLogo({
  name,
  logoUrl,
  darkLogoUrl,
}: {
  name: string;
  logoUrl: string;
  darkLogoUrl?: string | null;
}) {
  return (
    <>
      <img
        src={logoUrl}
        alt={name}
        className="h-12 w-auto mx-auto mb-4 object-contain dark:hidden"
      />
      <img
        src={darkLogoUrl || logoUrl}
        alt={name}
        className="hidden h-12 w-auto mx-auto mb-4 object-contain dark:block"
      />
    </>
  );
}
