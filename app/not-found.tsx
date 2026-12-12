import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main className={styles.scene}>
      <h1>
        <picture>
          <source
            media="(max-aspect-ratio: 7/10)"
            srcSet="/images/404-desk-portrait.webp"
          />
          <img
            className={styles.desk}
            src="/images/404-desk.webp"
            alt="404 — Page not found"
            fetchPriority="high"
          />
        </picture>
      </h1>
      <Link href="/" className={styles.home}>
        <svg aria-hidden="true" width="18" height="14" viewBox="0 0 9 7">
          <path
            fill="currentColor"
            d="M3 0h1v1H3v1H2v1h7v1H2v1h1v1h1v1H3V6H2V5H1V4H0V3h1V2h1V1h1z"
          />
        </svg>
        Back home
      </Link>
    </main>
  );
}
