import { getImageProps } from "next/image";
import Photo from "@/components/ui/Photo";
import PhotoViewer from "./PhotoViewer";
import styles from "./PhotoWall.module.css";

/** Share of the row's width for each photo, so that all photos in a row are equally high. */
function shares(row) {
  const total = row.reduce((sum, p) => sum + p.width / p.height, 0);
  return row.map((p) => ({ share: p.width / p.height / total, inRow: row.length }));
}

const style = (wide, phone) => ({
  "--share": wide.share.toFixed(4), "--in-row": wide.inRow,
  "--phone-share": phone.share.toFixed(4), "--phone-in-row": phone.inRow,
});

/**
 * Photos in rows of different widths, none of them cut. On phones a row of three
 * becomes one wide photo and a pair. The list is plain HTML; only the larger view
 * (PhotoViewer) is browser code.
 */
export default function PhotoWall({ rows }) {
  const photos = rows.flatMap((row) => {
    const wide = shares(row);
    const phone = row.length === 3 ? [...shares(row.slice(0, 1)), ...shares(row.slice(1))] : wide;
    return row.map((photo, i) => ({ ...photo, wide: wide[i], phone: phone[i] }));
  });
  const large = photos.map(({ src, alt, caption, width, height }) => {
    const { props } = getImageProps({ src, alt, width, height, sizes: "100vw", loading: "lazy" });
    return { alt, caption, width, height, src: props.src, srcSet: props.srcSet };
  });

  return (
    <PhotoViewer photos={large}>
      <ul className={styles.wall}>
        {photos.map(({ src, alt, caption, width, height, wide, phone }, i) => (
          <li key={src} className={styles.item} style={style(wide, phone)} data-reveal>
            <button type="button" className={styles.open} data-photo={i} aria-label={`See larger: ${caption}`}>
              <Photo
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes={`(max-width: 640px) ${Math.ceil(phone.share * 95)}vw, (max-width: 1279px) ${Math.ceil(wide.share * 95)}vw, (max-width: 1650px) ${Math.ceil(wide.share * 1216)}px, ${Math.ceil(wide.share * 72)}vw`}
              />
            </button>
            <p className={styles.caption}>{caption}</p>
          </li>
        ))}
      </ul>
    </PhotoViewer>
  );
}
