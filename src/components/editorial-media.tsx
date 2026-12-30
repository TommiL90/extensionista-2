import Image from "next/image";
import type { Post, PostImage } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import type { Locale, Messages } from "@/messages";
import { formatEditorialDate } from "@/lib/format";

// Larguras reais de exibição (o <main> tem max-w-6xl = 1152px e px-4 = 16px de cada lado).
const CARD_SIZES_2 = "(max-width: 767px) calc(100vw - 2rem), (max-width: 1152px) calc(50vw - 1.5rem), 552px";
const CARD_SIZES_3 = "(max-width: 767px) calc(100vw - 2rem), (max-width: 1152px) calc(33vw - 1.5rem), 363px";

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
  /** Só a imagem principal (LCP) do artigo. */
  priority?: boolean;
}) {
  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-2xl ring-1 ring-inset ring-foreground/10">
        <Image
          src={image.src}
          alt={image.alt[locale]}
          width={image.width}
          height={image.height}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          sizes="(max-width: 767px) calc(100vw - 2rem), 680px"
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
            className="touch-inline underline hover:text-foreground"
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
  columns = 2,
}: {
  post: Post;
  locale: Locale;
  m: Messages;
  headingAs?: "h2" | "h3";
  /** Colunas da grade de cartões a partir de md: 3 na home, 2 em /blog e /recomendacoes. */
  columns?: 2 | 3;
}) {
  const href = "/" + (post.kind === "blog" ? "blog" : "recomendacoes") + "/" + post.slug;
  const sectionLabel = post.kind === "blog" ? m.nav.blog : m.nav.reco;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-card card-elevated tap-press">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <Image
          src={post.image.src}
          alt={post.image.alt[locale]}
          width={post.image.width}
          height={post.image.height}
          sizes={columns === 3 ? CARD_SIZES_3 : CARD_SIZES_2}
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
