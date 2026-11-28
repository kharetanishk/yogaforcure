import Image from "next/image";
import Link from "next/link";
import { ABOUT_PATH } from "@/lib/schema";
import { INSTRUCTOR, STUDENT_COUNT, sectionHref } from "@/lib/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";

/** Short bio, credentials and links to Neha's classes, shown at the end of each post by Neha. */
export default function AuthorBox() {
  const credentials = INSTRUCTOR.credentials.map((c) => (c.issuedBy ? `${c.name}, ${c.issuedBy}` : c.name));

  return (
    <aside className="blog-author-box" aria-labelledby="author-box-heading">
      <Image src={INSTRUCTOR.image} alt={`${INSTRUCTOR.name}, yoga teacher`} width={88} height={88} className="blog-author-box-photo" />
      <div>
        <h2 id="author-box-heading" className="blog-author-box-title">
          About {INSTRUCTOR.name}
        </h2>
        <p>
          {INSTRUCTOR.description} More than {STUDENT_COUNT.toLocaleString("en-US")} students have learned with her.
        </p>
        {credentials.length > 0 && <p className="blog-author-box-credentials">{credentials.join(" · ")}</p>}
        <p className="blog-author-box-links">
          <Link href={sectionHref("programs")}>Join Neha&apos;s live group yoga classes</Link>
          <Link href={ABOUT_PATH}>More about Neha</Link>
          <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
            Book a trial class on WhatsApp
          </a>
        </p>
      </div>
    </aside>
  );
}
