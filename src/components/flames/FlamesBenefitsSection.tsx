import { MessageCircleHeart, Smartphone, Smile, Sparkles } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const FLAMES_BENEFITS = [
  {
    title: 'Fun to Play',
    description: 'A lighthearted, quick way to pass the time, solo or with friends.',
    Icon: Smile,
  },
  {
    title: 'Great Conversation Starter',
    description: 'Perfect for breaking the ice and sparking playful chats about any love name pair.',
    Icon: MessageCircleHeart,
  },
  {
    title: 'Nostalgic Notebook Fun',
    description: 'Brings back the classic school-notebook FLAMES game in seconds, like a love generator for your favorite memories.',
    Icon: Sparkles,
  },
  {
    title: 'Works Anywhere',
    description: 'Use any two names on mobile, tablet or desktop, with no sign-up needed.',
    Icon: Smartphone,
  },
] as const

/** Fold 6 benefits grid highlighting why people use the online FLAMES Calculator. */
export function FlamesBenefitsSection() {
  return (
    <Section
      id="flames-benefits"
      tag="Benefits of the FLAMES Love Calculator"
      title="Why Use Our FLAMES Love Calculator?"
      subtitle="Our love calculator is more than a quick name check. Here’s why the FLAMES game is fun to play anytime."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {FLAMES_BENEFITS.map(({ title, description, Icon }) => (
          <article
            key={title}
            className="flex items-start gap-4 rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7"
          >
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-pill text-brand">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-ink sm:text-xl">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{description}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  )
}
