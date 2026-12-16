
import { ArrowRight, CodeXml } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-light-gray px-6 py-16">
      <div className="mx-auto w-full max-w-3xl rounded-xl border border-border bg-white p-8 text-center shadow-card md:p-16">

        {/* Temporary Wordmark */}
        <div className="mb-10">
          <h2 className="font-heading text-4xl font-bold text-primary">
            PRASA<span className="text-accent">.</span>
          </h2>

          <p className="text-xs font-medium tracking-[0.3em] text-navy">
            TECHNOLOGY
          </p>
        </div>

        {/* Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-light-blue text-primary">
          <CodeXml size={32} />
        </div>

        {/* Heading */}
        <h1 className="font-heading text-3xl font-bold text-navy md:text-5xl">
          Empowering Businesses Through Technology
        </h1>

        {/* Description */}
        <p className="mx-auto mt-6 max-w-xl text-base text-muted md:text-lg">
          Building modern, reliable and scalable digital
          solutions for businesses.
        </p>

        {/* Setup Status */}
        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-success-light px-4 py-2 text-sm font-medium text-success">
          Frontend environment configured
        </div>

        {/* Design Verification */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-heading font-medium text-white">
            Primary Style
            <ArrowRight size={18} />
          </span>

          <span className="inline-flex items-center rounded-md border border-primary px-6 py-3 font-heading font-medium text-primary">
            Secondary Style
          </span>
        </div>

        <p className="mt-10 text-sm text-muted">
          PRASA Technology Private Limited
        </p>
      </div>
    </main>
  );
}
