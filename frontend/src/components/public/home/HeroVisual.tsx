
import {
  CodeXml,
  Smartphone,
  ChartNoAxesCombined,
  FileText,
  ShieldCheck,
  Server,
} from "lucide-react";

const technologyNodes = [
  {
    title: "Web",
    subtitle: "Development",
    icon: CodeXml,
    position: "left-1/2 top-[10%]",
  },
  {
    title: "App",
    subtitle: "Development",
    icon: Smartphone,
    position: "left-[83%] top-[29%]",
  },
  {
    title: "Digital",
    subtitle: "Marketing & SEO",
    icon: ChartNoAxesCombined,
    position: "left-[83%] top-[71%]",
  },
  {
    title: "Content",
    subtitle: "Writing",
    icon: FileText,
    position: "left-1/2 top-[90%]",
  },
  {
    title: "Cyber",
    subtitle: "Security",
    icon: ShieldCheck,
    position: "left-[17%] top-[71%]",
  },
  {
    title: "IT",
    subtitle: "Solutions",
    icon: Server,
    position: "left-[17%] top-[29%]",
  },
] as const;

export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[560px]"
    >
      <div className="relative isolate aspect-square">

        {/* Background Glow */}
        <div className="absolute inset-[10%] rounded-full bg-primary/40 blur-[70px]" />

        {/* Decorative Dot Grid */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.25) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Technology Network */}
        <svg
          viewBox="0 0 500 500"
          className="absolute inset-0 size-full"
          fill="none"
        >
          {/* Network Rings */}
          {[85, 140, 195].map((radius) => (
            <circle
              key={radius}
              cx="250"
              cy="250"
              r={radius}
              stroke="white"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
          ))}

          {/* Connection Lines */}
          <g
            stroke="#93C5FD"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          >
            <path d="M250 250 L250 50" />
            <path d="M250 250 L415 145" />
            <path d="M250 250 L415 355" />
            <path d="M250 250 L250 450" />
            <path d="M250 250 L85 355" />
            <path d="M250 250 L85 145" />
          </g>

          {/* Decorative Orange Nodes */}
          {[
            [125, 125],
            [375, 125],
            [125, 375],
            [375, 375],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle
                cx={x}
                cy={y}
                r="10"
                stroke="#F58220"
                strokeOpacity="0.35"
              />

              <circle
                cx={x}
                cy={y}
                r="4"
                fill="#F58220"
              />
            </g>
          ))}
        </svg>

        {/* Central Technology Hub */}
        <div className="absolute left-1/2 top-1/2 z-10 flex size-[28%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-[22%] border border-white/30 bg-primary shadow-[0_0_50px_rgba(7,80,165,0.6)]">

          <div className="absolute inset-2 rounded-[18%] border border-white/10" />

          <CodeXml
            strokeWidth={1.5}
            className="relative size-[46%] text-white"
          />

          <span className="relative mt-1 font-heading text-[9px] font-bold tracking-[0.2em] text-white sm:text-sm">
            PRASA
          </span>

          <div className="absolute -right-1 -top-1 size-3 rounded-full bg-accent shadow-[0_0_15px_#F58220]" />

        </div>

        {/* Six Technology Service Nodes */}
        {technologyNodes.map((node) => {
          const Icon = node.icon;

          return (
            <div
              key={node.title}
              className={`absolute z-20 flex w-[29%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-xl border border-white/20 bg-[#104579] px-1 py-2 text-center shadow-lg sm:gap-2 sm:px-2 sm:py-3 ${node.position}`}
            >
              <div className="flex size-7 items-center justify-center rounded-lg bg-white/10 text-blue-200 sm:size-10">

                <Icon
                  strokeWidth={1.7}
                  className="size-4 sm:size-5"
                />

              </div>

              <div>
                <p className="font-heading text-[10px] font-semibold leading-tight text-white sm:text-sm">
                  {node.title}
                </p>

                <p className="mt-0.5 text-[8px] leading-tight text-blue-100 sm:text-[11px]">
                  {node.subtitle}
                </p>
              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
}
