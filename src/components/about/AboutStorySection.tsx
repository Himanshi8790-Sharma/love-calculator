import { CONTAINER_CLASS } from "@/data/content";

/** Fold 2 Our Story section featuring left editorial illustration and right narrative. */
export function AboutStorySection() {
  return (
    <section id="about-story" className="bg-surface-page py-14 sm:py-20">
      <div
        className={`${CONTAINER_CLASS} grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14`}
      >
        {/* Left Image / Custom Editorial Illustration */}
        <div className="min-w-0">
          <div className="rounded-[28px] border border-border-soft bg-[linear-gradient(145deg,#fff5f8,#fcecf2)] p-5 shadow-calculator sm:p-8">
            <svg
              viewBox="0 0 440 340"
              className="mx-auto w-full max-w-[440px]"
              role="img"
              aria-label="Illustrated story card showing two names connecting inside LoveCalculator with a 94 percent compatibility glow"
            >
              <defs>
                <linearGradient
                  id="storyCardGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#fff7fa" />
                </linearGradient>
                <linearGradient
                  id="storyHeartGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#a12651" />
                  <stop offset="100%" stopColor="#761738" />
                </linearGradient>
              </defs>

              <circle cx="82" cy="70" r="46" fill="#fae5ed" opacity="0.7" />
              <circle cx="364" cy="268" r="54" fill="#fae5ed" opacity="0.65" />

              <rect
                x="44"
                y="34"
                width="352"
                height="272"
                rx="26"
                fill="url(#storyCardGrad)"
                stroke="#eed8e0"
                strokeWidth="2"
              />

              <rect
                x="76"
                y="64"
                width="124"
                height="44"
                rx="14"
                fill="#fff1f6"
                stroke="#edc6d4"
              />
              <text
                x="138"
                y="91"
                textAnchor="middle"
                fill="#391b29"
                fontSize="15"
                fontWeight="700"
              >
                Ananya
              </text>

              <rect
                x="240"
                y="64"
                width="124"
                height="44"
                rx="14"
                fill="#fff1f6"
                stroke="#edc6d4"
              />
              <text
                x="302"
                y="91"
                textAnchor="middle"
                fill="#391b29"
                fontSize="15"
                fontWeight="700"
              >
                Kabir
              </text>

              <line
                x1="204"
                y1="86"
                x2="236"
                y2="86"
                stroke="#861b41"
                strokeWidth="2"
                strokeDasharray="4 3"
              />

              <circle
                cx="220"
                cy="176"
                r="54"
                fill="#fcecf2"
                stroke="#edc6d4"
                strokeWidth="2"
              />
              <path
                d="M220 206 C220 206 184 183 184 159 C184 147 193 139 204 139 C211 139 217 143 220 148 C223 143 229 139 236 139 C247 139 256 147 256 159 C256 183 220 206 220 206 Z"
                fill="url(#storyHeartGrad)"
              />
              <text
                x="220"
                y="174"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="16"
                fontWeight="800"
              >
                94%
              </text>

              <rect
                x="96"
                y="246"
                width="248"
                height="36"
                rx="18"
                fill="#861b41"
              />
              <text
                x="220"
                y="269"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontWeight="700"
              >
                Made of Magic · Just for Fun
              </text>
            </svg>
          </div>
        </div>

        {/* Right Story Content */}
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            OUR LOVE CALCULATOR STORY
          </p>
          <h2 className="mt-2.5 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            How the LoveCalculator Love Calculator Started With One Simple Idea?
          </h2>

          <div className="mt-5 space-y-4 text-base leading-relaxed text-ink-muted">
            <p>
              Remember writing two names in the corner of a school notebook and
              crossing out matching letters to play FLAMES with friends? While
              searching for a modern love calculator, there were many love
              calculators with pop-ups, random numbers that changed with each
              click, or they were broken.
            </p>
            <p>
              <strong className="font-semibold text-ink">LoveCalculator</strong>{" "}
              was created to reintroduce this light-hearted magic, not in an
              overwhelming way, but in a relaxed and clean manner. Each love
              name comparison is known only to your own browser session and
              always provides exactly the same &ldquo;repeatable&rdquo; score
              when you swap the two names. It&apos;s a straightforward love
              maker for crushes, couples and pals, and functions perfectly on
              mobile and desktop devices. Whether it&apos;s a little calculator
              love or a true love calculator soulmate check, it&apos;s intended
              to be enjoyable initially.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-border-soft bg-surface-card p-3.5 text-center shadow-card sm:p-4">
              <p className="text-xl font-extrabold text-brand sm:text-2xl">0</p>
              <p className="mt-1 text-xs font-medium text-ink-muted sm:text-sm">
                Data Saved
              </p>
            </div>
            <div className="rounded-2xl border border-border-soft bg-surface-card p-3.5 text-center shadow-card sm:p-4">
              <p className="text-xl font-extrabold text-brand sm:text-2xl">
                &lt;1s
              </p>
              <p className="mt-1 text-xs font-medium text-ink-muted sm:text-sm">
                Instant Match
              </p>
            </div>
            <div className="rounded-2xl border border-border-soft bg-surface-card p-3.5 text-center shadow-card sm:p-4">
              <p className="text-xl font-extrabold text-brand sm:text-2xl">
                100%
              </p>
              <p className="mt-1 text-xs font-medium text-ink-muted sm:text-sm">
                Repeatable
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
