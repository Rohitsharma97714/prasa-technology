
import {
  CodeXml,
  ShieldCheck,
  ChartNoAxesCombined,
  Smartphone,
  CheckCircle2,
} from "lucide-react";

export function CompanyVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative isolate mx-auto w-full max-w-[540px] overflow-hidden rounded-2xl border border-border bg-light-blue p-5 sm:p-10"
    >
      {/* Background Decorations */}
      <div className="absolute -right-16 -top-16 size-56 rounded-full bg-primary/5" />

      <div className="absolute -bottom-16 -left-16 size-56 rounded-full bg-primary/5" />

      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(7,80,165,0.15) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Illustration Container */}
      <div className="relative flex aspect-square items-center justify-center">

        {/* Decorative Rings */}
        <div className="absolute inset-[5%] rounded-full border border-dashed border-primary/20" />

        <div className="absolute inset-[13%] rounded-full border border-primary/10 bg-primary/5" />

        {/* Desktop Monitor */}
        <div className="relative z-10 w-[82%]">

          <div className="rounded-xl bg-navy p-2 shadow-elevated sm:p-3">

            {/* Monitor Screen */}
            <div className="overflow-hidden rounded-md bg-white">

              {/* Browser Header */}
              <div className="flex items-center gap-1.5 bg-primary px-3 py-3">
                <span className="size-2 rounded-full bg-accent" />

                <span className="size-2 rounded-full bg-white/60" />

                <span className="size-2 rounded-full bg-white/60" />

                <div className="ml-2 h-2 flex-1 rounded-full bg-white/20" />
              </div>

              {/* Browser Content */}
              <div className="grid grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-5">

                {/* Code Panel */}
                <div className="flex min-h-24 items-center justify-center rounded-lg bg-light-blue sm:min-h-36">

                  <CodeXml
                    strokeWidth={1.5}
                    className="size-10 text-primary sm:size-16"
                  />

                </div>

                {/* Content Panel */}
                <div className="flex flex-col justify-center gap-2 sm:gap-3">

                  <div className="h-2 w-full rounded-full bg-primary/20" />

                  <div className="h-2 w-4/5 rounded-full bg-border" />

                  <div className="h-2 w-full rounded-full bg-border" />

                  <div className="h-2 w-3/5 rounded-full bg-border" />

                  <div className="mt-2 h-5 w-3/4 rounded-md bg-accent sm:h-7" />

                </div>
              </div>

              {/* Bottom Screen Content */}
              <div className="grid grid-cols-3 gap-2 px-3 pb-4 sm:px-5">

                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="rounded-md bg-light-gray p-2"
                  >
                    <div className="mb-2 size-4 rounded-sm bg-primary/15" />

                    <div className="h-1.5 w-full rounded-full bg-border" />

                    <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-border" />
                  </div>
                ))}

              </div>
            </div>
          </div>

          {/* Monitor Stand */}
          <div className="mx-auto h-6 w-[20%] bg-navy sm:h-9" />

          <div className="mx-auto h-2 w-[42%] rounded-full bg-primary sm:h-3" />

        </div>

        {/* Security Card */}
        <div className="absolute left-0 top-[8%] z-20 flex size-12 items-center justify-center rounded-xl border border-border bg-white text-primary shadow-card sm:size-20">

          <ShieldCheck
            strokeWidth={1.7}
            className="size-6 sm:size-10"
          />

        </div>

        {/* Mobile Development Card */}
        <div className="absolute right-0 top-[15%] z-20 flex size-12 items-center justify-center rounded-xl border border-border bg-white text-primary shadow-card sm:size-16">

          <Smartphone
            strokeWidth={1.7}
            className="size-6 sm:size-8"
          />

        </div>

        {/* Growth Card */}
        <div className="absolute bottom-[10%] right-0 z-20 flex size-14 items-center justify-center rounded-xl border border-border bg-white text-primary shadow-card sm:size-20">

          <ChartNoAxesCombined
            strokeWidth={1.7}
            className="size-7 sm:size-10"
          />

        </div>

        {/* Quality Card */}
        <div className="absolute bottom-[8%] left-0 z-20 flex size-12 items-center justify-center rounded-xl border border-border bg-white text-success shadow-card sm:size-16">

          <CheckCircle2
            strokeWidth={1.7}
            className="size-6 sm:size-8"
          />

        </div>

        {/* Orange Accent Dots */}
        <div className="absolute right-[22%] top-[4%] size-3 rounded-full bg-accent" />

        <div className="absolute bottom-[3%] left-[28%] size-2 rounded-full bg-accent" />

      </div>
    </div>
  );
}
