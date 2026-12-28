import type { Post, PostImage } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import type { Locale, Messages } from "@/messages";
import { formatEditorialDate } from "@/lib/format";

export function EditorialFigure({
  image,
  locale,
  photoCreditLabel,
  publicDomainLabel,
  priority = false,
}: {
  image: PostImage;
  locale: Locale;
  photoCreditLabel: string;
  publicDomainLabel: string;
  priority?: boolean;
}) {
  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-2xl ring-1 ring-inset ring-foreground/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt[locale]}
          width={image.width}
          height={image.height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>
      <figcaption className="text-xs leading-relaxed text-muted-foreground">
        {image.caption[locale]}{" "}
        <span>
          ({photoCreditLabel}:{" "}
          <a
            href={image.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline hover:text-foreground"
          >
            {image.credit} · {image.license === "Domínio público" ? publicDomainLabel : image.license}
          </a>
          )
        </span>
      </figcaption>
    </figure>
  );
}

export function EditorialCard({
  post,
  locale,
  m,
  headingAs: Heading = "h3",
}: {
  post: Post;
  locale: Locale;
  m: Messages;
  headingAs?: "h2" | "h3";
}) {
  const href = "/" + (post.kind === "blog" ? "blog" : "recomendacoes") + "/" + post.slug;
  const sectionLabel = post.kind === "blog" ? m.nav.blog : m.nav.reco;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-card card-elevated tap-press">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.image.src}
          alt={post.image.alt[locale]}
          width={post.image.width}
          height={post.image.height}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="sr-only">{post.image.credit}</span>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2 p-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-primary">
            {sectionLabel}
            {post.sample ? ` · ${m.sample}` : ""}
          </p>
          <Heading className="text-base font-extrabold leading-snug text-foreground">
            <Link href={href} locale={locale} className="card-link after:absolute after:inset-0">
              {post.t[locale].title}
            </Link>
          </Heading>
          <p className="text-sm leading-relaxed text-muted-foreground">{post.t[locale].summary}</p>
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">
          <time dateTime={post.date}>{formatEditorialDate(post.date, locale)}</time>
        </p>
      </div>
    </article>
  );
}
