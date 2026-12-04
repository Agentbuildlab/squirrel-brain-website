import Link from "next/link";
import AppStoreButton from "@/components/AppStoreButton";

export default function Footer() {
  return (
    <footer className="bg-bg border-t border-border mt-24" role="contentinfo">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand column */}
          <div>
            <p className="font-display font-bold text-base text-ink mb-2">
              Squirrel <span className="text-accent">Brain</span>
            </p>
            <p className="text-sm text-muted leading-relaxed max-w-xs">
              Your second brain that actually reminds you. Voice notes, photos,
              and screenshots turned into alarms and calendar events — and a real
              phone call for the one thing you can&rsquo;t miss.
            </p>
          </div>

          {/* Links column */}
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-muted mb-4">
              Product
            </p>
            <nav className="flex flex-col gap-2.5" aria-label="Product links">
              <Link href="/work" className="text-sm text-muted hover:text-ink transition-colors">
                For Work
              </Link>
              <Link href="/family" className="text-sm text-muted hover:text-ink transition-colors">
                For Family
              </Link>
              <Link href="/demos" className="text-sm text-muted hover:text-ink transition-colors">
                Demos
              </Link>
              <Link href="/pricing" className="text-sm text-muted hover:text-ink transition-colors">
                Pricing
              </Link>
              <Link href="/mcp" className="text-sm text-muted hover:text-ink transition-colors">
                For AI Agents
              </Link>
              <Link href="/ai-agent-calendar" className="text-sm text-muted hover:text-ink transition-colors">
                AI agent calendar
              </Link>
              <Link href="/skills" className="text-sm text-muted hover:text-ink transition-colors">
                Agent Skills
              </Link>
            </nav>

            <p className="text-xs font-bold tracking-widest uppercase text-muted mt-6 mb-4">
              By use case
            </p>
            <nav className="flex flex-col gap-2.5" aria-label="Use-case links">
              <Link href="/ai-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                AI reminder app
              </Link>
              <Link href="/screenshot-to-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                Turn screenshots into reminders
              </Link>
              <Link href="/voice-note-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                Turn voice notes into reminders
              </Link>
              <Link href="/photo-to-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                Turn photos into reminders
              </Link>
              <Link href="/loud-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                Loud reminder app
              </Link>
              <Link href="/second-brain-app" className="text-sm text-muted hover:text-ink transition-colors">
                Second brain app
              </Link>
              <Link href="/reminder-app-that-calls-you" className="text-sm text-muted hover:text-ink transition-colors">
                Reminder app that calls you
              </Link>
              <Link href="/squirrel-brain-vs-reminder-call-apps" className="text-sm text-muted hover:text-ink transition-colors">
                Vs reminder-call apps
              </Link>
              <Link href="/adhd-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                ADHD reminders that call you
              </Link>
              <Link href="/live-call-assistant-reminders" className="text-sm text-muted hover:text-ink transition-colors">
                Live call assistant for reminders
              </Link>
              <Link href="/talking-reminder-app" className="text-sm text-muted hover:text-ink transition-colors">
                Talking reminder app
              </Link>
              <Link href="/daily-pep-talk-call-app" className="text-sm text-muted hover:text-ink transition-colors">
                Daily pep-talk &amp; encouragement calls
              </Link>
              <Link href="/daily-bible-verse-call" className="text-sm text-muted hover:text-ink transition-colors">
                A daily Bible verse by phone call
              </Link>
              <Link href="/can-chatgpt-set-iphone-reminder" className="text-sm text-muted hover:text-ink transition-colors">
                Can ChatGPT set a reminder?
              </Link>
              <Link href="/iphone-reminders-you-cant-miss" className="text-sm text-muted hover:text-ink transition-colors">
                iPhone reminders you can&apos;t miss
              </Link>
            </nav>
          </div>

          {/* Download + legal column */}
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-accent mb-4">
              Download the app
            </p>
            <p className="text-sm text-muted mb-3">
              Available now for iPhone.
            </p>
            <AppStoreButton />

            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/legal/privacy-policy"
                className="text-xs text-muted hover:text-ink transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/legal/terms-of-use"
                className="text-xs text-muted hover:text-ink transition-colors"
              >
                Terms of Use
              </Link>
              <Link
                href="/support"
                className="text-xs text-muted hover:text-ink transition-colors"
              >
                Support
              </Link>
              <Link
                href="/mcp-docs"
                className="text-xs text-muted hover:text-ink transition-colors"
              >
                MCP / API
              </Link>
              <Link
                href="/skills"
                className="text-xs text-muted hover:text-ink transition-colors"
              >
                Skills
              </Link>
              <Link
                href="/knowledge"
                className="text-xs text-muted hover:text-ink transition-colors"
              >
                Knowledge Hub
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted">
            &copy; {new Date().getFullYear()} Squirrel Brain. Made for people with too much to remember.
          </p>
          <p className="text-xs text-muted">Available now for iPhone</p>
        </div>
      </div>
    </footer>
  );
}
