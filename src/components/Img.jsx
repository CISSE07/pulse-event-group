// Images optimisées : chaque photo de images/ existe en WebP à 480, 960 et 1600 px
// (générées par `npm run images`). Le navigateur charge la plus petite qui suffit.
const WIDTHS = [480, 960, 1600];
const OPTIMIZED = /\.(jpe?g|png)$/i;

const variant = (src, w) => src.replace(OPTIMIZED, `-${w}.webp`);

// Adresse de la version moyenne (960 px), pour un préchargement ou une affiche de vidéo.
export const imageUrl = (src, w = 960) => (src && OPTIMIZED.test(src) ? variant(src, w) : src);

export default function Img({ src, sizes = '100vw', loading = 'lazy', ...rest }) {
  if (!src || !OPTIMIZED.test(src)) return <img src={src} loading={loading} decoding="async" {...rest} />;
  return (
    <img
      src={variant(src, 960)}
      srcSet={WIDTHS.map((w) => `${variant(src, w)} ${w}w`).join(', ')}
      sizes={sizes}
      loading={loading}
      decoding="async"
      {...rest}
    />
  );
}
