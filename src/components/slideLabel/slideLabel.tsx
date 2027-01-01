import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./slideLabel.module.scss";

type SlideLabelLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
  direction?: "left" | "right";
  /** Plain anchor. Use for in-page hashes so the header link stays a native `<a>`. */
  native?: boolean;
  /** In-flow copy of the label so the pill can size to its text. */
  reserve?: boolean;
};

export default function SlideLabelLink({
  href,
  className,
  children,
  direction = "right",
  native = false,
  reserve = false,
}: SlideLabelLinkProps) {
  const classes = className ? `${styles.root} ${className}` : styles.root;
  const content = (
    <>
      <span
        className={`ri-arrow-${direction}-line ${styles.arrow}`}
        aria-hidden="true"
      />
      {reserve ? (
        <span className={styles.sizer} aria-hidden="true">
          {children}
        </span>
      ) : null}
      <span className={styles.label}>{children}</span>
      <span className={styles.dot} aria-hidden="true" />
    </>
  );

  if (native) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
