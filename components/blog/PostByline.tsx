import Image from "next/image";
import Link from "next/link";
import { ABOUT_PATH } from "@/lib/schema";
import { INSTRUCTOR } from "@/lib/site";

type Props = {
  authorName: string;
  /** Shown under the name for guest authors; Neha always gets her standard line. */
  authorTagline?: string;
  isNeha: boolean;
  published: Date;
  updated: Date;
  readTime: string;
  reviewedBy?: string;
};

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
};

const formatDate = (date: Date) => date.toLocaleDateString("en-GB", DATE_FORMAT);

/** "By Neha · Yoga teacher, 10+ years", the dates and reading time. */
export default function PostByline({ authorName, authorTagline, isNeha, published, updated, readTime, reviewedBy }: Props) {
  const publishedText = formatDate(published);
  const updatedText = formatDate(updated);

  return (
    <div className="blog-byline">
      {isNeha ? (
        <Image
          src={INSTRUCTOR.image}
          alt={`${INSTRUCTOR.name}, yoga teacher`}
          width={48}
          height={48}
          className="blog-byline-photo"
        />
      ) : (
        <div className="blog-av" aria-hidden>
          {authorName[0]?.toUpperCase()}
        </div>
      )}
      <div className="blog-byline-text">
        <p className="blog-av-name">
          By{" "}
          {isNeha ? (
            <Link href={ABOUT_PATH} rel="author" className="underline underline-offset-4 decoration-white/40 hover:decoration-white">
              {INSTRUCTOR.name}
            </Link>
          ) : (
            authorName
          )}
          <span className="blog-byline-role">
            {" · "}
            {isNeha ? "Yoga teacher, 10+ years" : authorTagline}
          </span>
        </p>
        <p className="blog-av-role">
          <time dateTime={published.toISOString()}>Published {publishedText}</time>
          {updatedText !== publishedText && (
            <>
              {" · "}
              <time dateTime={updated.toISOString()}>Updated {updatedText}</time>
            </>
          )}
          {" · "}
          {readTime}
        </p>
        {reviewedBy?.trim() && <p className="blog-av-role">Medically reviewed by {reviewedBy.trim()}</p>}
      </div>
    </div>
  );
}
