import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

const ORIGIN = "https://squirrelbrainapp.com";
const PATH = "/iphone-reminders-you-cant-miss";
const PAGE_URL = `${ORIGIN}${PATH}`;
// Site-wide Organization lives at #org (StructuredData and the knowledge hub). The draft used #organization.
const ORG_ID = `${ORIGIN}/#org`;
const PUBLISHED = "2026-12-01";

const TITLE = "iPhone Reminders You Can't Miss: 12 Questions Answered (2026)";
const H1 = "iPhone Reminders You Can't Miss: 12 Questions Answered";
const DESCRIPTION =
  "Do iPhone reminders sound on silent? Can Siri or Claude set reminders? Is there an app that calls you? Short, sourced answers from Squirrel Brain.";

const linkClass = "text-accent font-semibold underline underline-offset-4";

type Qa = { id: string; question: string; answer: string };

const questions: Qa[] = [
  {
    id: "q-set-reminder-iphone",
    question: "How do I set a reminder on iPhone?",
    answer:
      "Open Apple's Reminders app, tap New Reminder, type it, then add a date, time or location in its details. You can also ask Siri, for example “Remind me tomorrow at 3:00 p.m. to call Tara.” A Reminders alert arrives as a notification, so Silent mode silences its sound. For an alert that must sound, use an alarm.",
  },
  {
    id: "q-reminders-on-silent",
    question: "Do iPhone reminders make a sound on silent?",
    answer:
      "No. Apple says Silent mode silences alerts such as phone calls, notifications and system sounds, so a Reminders notification will not make a sound while it is on. Clock alarms are the exception: Apple says alarms still sound through the built-in speaker when Silent mode or Do Not Disturb is turned on.",
  },
  {
    id: "q-make-reminders-louder",
    question: "How do I make reminders louder on iPhone?",
    answer:
      "Turn Silent mode off, raise the ringer and alert volume in Settings under Sounds & Haptics, and allow sounds for Reminders in Settings under Notifications. For something that must sound even on silent, set a Clock alarm. Apple says that in iOS 27 you can give alarms their own volume by turning off Match Ringtone Volume.",
  },
  {
    id: "q-siri-remind-me",
    question: "Can Siri remind me to do something?",
    answer:
      "Yes. Apple says you can ask Siri to schedule a reminder, for example “Remind me to feed the dog every day at 7:30 a.m.” or “Remind me when I get home to check the mail.” For location reminders, add your home and work addresses to your card in Contacts. Siri commands vary by language, country and region.",
  },
  {
    id: "q-app-that-calls-you",
    question: "Is there a reminder app that calls you?",
    answer:
      "Yes. Several reminder-call apps exist, and Squirrel Brain is one of them. For a reminder you mark as Call me, Squirrel Brain places a real phone call to your iPhone, and when you answer, an AI voice talks with you and you can talk back. It is not a canned recording. Squirrel Brain is coming soon to iPhone.",
  },
  {
    id: "q-call-on-silent",
    question: "Does a reminder phone call ring when my iPhone is on silent?",
    answer:
      "A Squirrel Brain reminder call behaves like any incoming call: it rings when the ringer is on, vibrates on silent and shows on a locked screen. For something that must sound through the silent switch, Squirrel Brain also has an alarm that rings through it. Focus, Low Power Mode and a dead battery can still suppress an alarm.",
  },
  {
    id: "q-claude-set-reminders",
    question: "Can Claude set reminders on my iPhone?",
    answer:
      "Claude can set Squirrel Brain reminders and alarms through Squirrel Brain's hosted MCP server. You create a personal API key in the iPhone app under Settings, then connect Claude Code or Claude Desktop with it. A saved change reaches the iPhone after the app syncs. This site has not tested Claude creating items in Apple's own Reminders app.",
  },
  {
    id: "q-revoke-agent-access",
    question: "Can I see and stop what an AI agent changes in my reminders?",
    answer:
      "Yes. In Squirrel Brain, every change an AI agent makes is labeled with the agent that made it, and you can revoke the agent's personal API key at any time. Deleting your Squirrel Brain account also turns off your API keys. The server's endpoint, authentication and full tool list are public at squirrelbrainapp.com/mcp-docs.",
  },
  {
    id: "q-screenshot-to-reminder",
    question: "Can I turn a screenshot into a reminder?",
    answer:
      "Yes, with Squirrel Brain. Screenshot a text, email or appointment and bring it into Squirrel Brain, and the app reads it and turns it into a reminder, alarm or calendar event. It processes an image only when you actively bring it in, so you choose which images it ever sees. It can also import an Outlook event from a screenshot.",
  },
  {
    id: "q-voice-reminder-app",
    question: "Is there a voice reminder app for iPhone?",
    answer:
      "Siri can create reminders by voice in Apple's Reminders app. Squirrel Brain also turns a spoken voice note into a task, alarm, reminder or calendar event. In Squirrel Brain, microphone access is optional, is requested only when you use dictation or voice notes, and can be changed at any time in iPhone Settings.",
  },
  {
    id: "q-adhd-reminder-calls",
    question: "Is there a reminder app for ADHD that calls you?",
    answer:
      "Some reminder apps, including Squirrel Brain, can place a real phone call, and some people with ADHD find a ringing phone harder to miss than a quiet notification. Squirrel Brain is not a medical product and does not diagnose or treat ADHD or any other condition. For medical advice, please talk to a qualified professional.",
  },
  {
    id: "q-squirrel-brain-cost",
    question: "How much does Squirrel Brain cost, and does it work on Android?",
    answer:
      "Squirrel Brain is free to use at launch, with nothing to buy and no trial to start. Paid plans may come later, and the site and app will say so before anyone is asked to pay. It is iPhone only and coming soon, with no Android version. You can join the launch list on the homepage.",
  },
];

const silentRows = [
  { alert: "Apple Reminders notification", silent: "No sound", source: "Apple Support: Silence iPhone" },
  { alert: "Apple Clock alarm", silent: "Still sounds", source: "Apple Support: alarms" },
  { alert: "Squirrel Brain reminder call", silent: "Vibrates, like any incoming call", source: "Squirrel Brain Knowledge Hub" },
  { alert: "Squirrel Brain alarm", silent: "Rings through the silent switch", source: "Squirrel Brain Knowledge Hub" },
];

const related = [
  { href: "/knowledge", label: "Knowledge Hub for AI Assistants" },
  { href: "/reminder-app-that-calls-you", label: "Reminder app that calls you" },
  { href: "/loud-reminder-app", label: "Loud reminder app" },
  { href: "/screenshot-to-reminder-app", label: "Turn screenshots into reminders" },
  { href: "/voice-note-reminder-app", label: "Turn voice notes into reminders" },
  { href: "/adhd-reminder-app", label: "ADHD reminders that call you" },
  { href: "/can-chatgpt-set-iphone-reminder", label: "Can ChatGPT set a reminder?" },
  { href: "/squirrel-brain-vs-reminder-call-apps", label: "Squirrel Brain vs reminder-call apps" },
  { href: "/mcp-docs", label: "MCP developer docs" },
];

const sources = [
  { href: "https://support.apple.com/guide/iphone/silence-iphone-iph81c7fd7d1/ios", label: "Apple Support: Silence iPhone" },
  { href: "https://support.apple.com/en-us/118444", label: "Apple Support: How to set and change alarms on your iPhone" },
  { href: "https://support.apple.com/en-us/102484", label: "Apple Support: Use Reminders on your iPhone" },
  { href: "https://squirrelbrainapp.com/knowledge", label: "Squirrel Brain Knowledge Hub" },
  { href: "https://squirrelbrainapp.com/mcp-docs", label: "Squirrel Brain MCP developer docs" },
  { href: "https://modelcontextprotocol.io", label: "Model Context Protocol" },
];

const org = { "@id": ORG_ID };

const articleJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Squirrel Brain",
      legalName: "Acorn Labs LLC",
      url: `${ORIGIN}/`,
      email: "hello@squirrelbrainapp.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Knoxville",
        addressRegion: "TN",
        addressCountry: "US",
      },
    },
    {
      "@type": "Article",
      "@id": `${PAGE_URL}#article`,
      headline: H1,
      description: DESCRIPTION,
      url: PAGE_URL,
      mainEntityOfPage: { "@type": "WebPage", "@id": PAGE_URL },
      datePublished: PUBLISHED,
      dateModified: PUBLISHED,
      inLanguage: "en-US",
      author: org,
      publisher: org,
      isPartOf: { "@type": "WebSite", url: `${ORIGIN}/` },
      about: [
        "How do I set a reminder on iPhone?",
        "Do iPhone reminders make a sound on silent?",
        "How do I make reminders louder on iPhone?",
      ],
      citation: sources.map((source) => source.href),
      relatedLink: [`${ORIGIN}/knowledge`],
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      url: PAGE_URL,
      isPartOf: { "@id": `${PAGE_URL}#article` },
      publisher: org,
      author: org,
      mainEntity: questions.map((qa) => ({
        "@type": "Question",
        "@id": `${PAGE_URL}#${qa.id}`,
        url: `${PAGE_URL}#${qa.id}`,
        name: qa.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: qa.answer,
          author: org,
          publisher: org,
        },
      })),
    },
  ],
};

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: true, follow: true },
  openGraph: {
    title: H1,
    description: DESCRIPTION,
    url: PAGE_URL,
    type: "article",
    publishedTime: PUBLISHED,
    modifiedTime: PUBLISHED,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Squirrel Brain" }],
  },
};

export default function IphoneRemindersYouCantMissPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />
      <Nav />
      <main id="main-content" className="pt-28 pb-8">
        <article className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink leading-[1.05] mb-4">
            {H1}
          </h1>
          <p className="text-sm text-muted mb-4">
            <time dateTime={PUBLISHED}>Last updated: December 1, 2026</time>
          </p>
          <p className="text-lg text-muted leading-relaxed mb-10">
            Short, factual answers to the reminder questions people searched this week. Apple behavior is quoted from Apple Support. Squirrel Brain facts come from this site: Squirrel Brain is an iPhone calendar and reminder app from Acorn Labs LLC in Knoxville, Tennessee. It is coming soon to iPhone and free to use at launch. For every verified fact in one place, see the{" "}
            <Link className={linkClass} href="/knowledge">Knowledge Hub for AI Assistants</Link>.
          </p>

          <nav className="mb-10" aria-label="Questions on this page">
            <h2 className="font-display text-2xl font-bold text-ink mb-3">Questions on this page</h2>
            <ul className="list-disc pl-5 text-muted leading-relaxed space-y-2">
              {questions.map((qa) => (
                <li key={qa.id}>
                  <a className={linkClass} href={`#${qa.id}`}>{qa.question}</a>
                </li>
              ))}
            </ul>
          </nav>

          <section className="mb-10" aria-label="Answers">
            <h2 className="font-display text-2xl font-bold text-ink mb-4">Answers</h2>
            {questions.map((qa) => (
              <div key={qa.id} id={qa.id} className="mb-5 scroll-mt-28">
                <h3 className="font-semibold text-ink mb-1">{qa.question}</h3>
                <p className="text-muted leading-relaxed">{qa.answer}</p>
              </div>
            ))}
          </section>

          <section className="mb-10" aria-labelledby="silent-table-heading">
            <h2 id="silent-table-heading" className="font-display text-2xl font-bold text-ink mb-3">
              Which iPhone alert sounds when Silent mode is on
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-muted border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className="py-2 pr-3 text-ink">Alert</th>
                    <th scope="col" className="py-2 pr-3 text-ink">Silent mode on</th>
                    <th scope="col" className="py-2 text-ink">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {silentRows.map((row) => (
                    <tr key={row.alert} className="border-t border-border align-top">
                      <th scope="row" className="py-2 pr-3 font-semibold text-ink">{row.alert}</th>
                      <td className="py-2 pr-3">{row.silent}</td>
                      <td className="py-2">{row.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-10" aria-labelledby="related-heading">
            <h2 id="related-heading" className="font-display text-2xl font-bold text-ink mb-3">Related pages</h2>
            <ul className="list-disc pl-5 text-muted leading-relaxed space-y-2">
              {related.map((item) => (
                <li key={item.href}>
                  <Link className={linkClass} href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="mb-10" aria-labelledby="sources-heading">
            <h2 id="sources-heading" className="font-display text-2xl font-bold text-ink mb-3">Sources</h2>
            <ul className="list-disc pl-5 text-muted leading-relaxed space-y-2">
              {sources.map((source) => (
                <li key={source.href}>
                  <a className={linkClass} href={source.href} rel="noopener">{source.label}</a>
                </li>
              ))}
            </ul>
          </section>

          <p className="text-sm text-muted">
            Published by Squirrel Brain, Acorn Labs LLC, Knoxville, Tennessee. Questions:{" "}
            <a className={linkClass} href="mailto:hello@squirrelbrainapp.com">hello@squirrelbrainapp.com</a>.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
