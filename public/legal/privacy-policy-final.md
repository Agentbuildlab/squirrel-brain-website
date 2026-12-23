# Privacy Policy — Squirrel Brain

Effective Date: October 4, 2026
Last Updated: January 1, 2027
Version: 3.5

---

## 1. Introduction

Welcome to Squirrel Brain ("we," "us," or "our"). Squirrel Brain is an AI-powered iOS personal productivity application. We built it to be a trusted personal assistant — a place where you can capture voice memos, photos, notes, and tasks without worrying about what happens to your information.

This Privacy Policy explains what personal information we collect, why we collect it, who we share it with, how long we keep it, your rights over it, and how we protect it. Please read it carefully.

This app processes voice recordings, photographs, and GPS location data using AI systems operated by third parties. By using Squirrel Brain, you acknowledge this processing and agree to the practices described here.

If you are located in the European Economic Area (EEA), United Kingdom, or Switzerland, Section 12 contains additional disclosures required by the General Data Protection Regulation (GDPR), including your right to lodge a complaint with a supervisory authority.

If you are a California resident, Section 13 contains additional disclosures required by the California Consumer Privacy Act (CCPA) and the California Privacy Rights Act (CPRA).

If you are a resident of Illinois, Washington State, or Texas, Section 14 contains additional disclosures required by those states' biometric and health data privacy laws, which are directly relevant to voice recordings and photographic data processed by this app.

Data Controller and Contact for Privacy Matters:

Squirrel Brain / Acorn Labs LLC, Knoxville, Tennessee, USA
Email: hello@squirrelbrainapp.com
Website: https://squirrelbrainapp.com

We respond to all privacy inquiries within 30 days.

---

## 2. Who This Policy Applies To

This Privacy Policy applies to:

- All users of the Squirrel Brain iOS application, which is free to download on the Apple App Store, with optional Plus at $14.99 per month and a 1-week free trial for new subscribers
- Visitors to squirrelbrainapp.com

Age restriction. Squirrel Brain is available to users age 13 and older. It is not directed at, marketed to, or intended for use by children under 13. Users aged 13–17 use the service with parent or guardian permission where required by law. We do not knowingly collect personal information from children under 13, and we will delete it promptly upon notice. If you believe a child under 13 has provided us personal information, contact us immediately at hello@squirrelbrainapp.com and we will delete it. See our Terms of Use Section 2.1 for the full eligibility requirement.

Minor & Parent/Guardian Protections (Ages 13–17). We do not knowingly sell, share for cross-context behavioral advertising, use for targeted advertising, or build marketing or behavioral profiles from the personal information of users under 18, consistent with Sections 6, 10.9, and 13. Optional sensitive features — voice and meeting recordings (Sections 3.1 and 3.1a), precise GPS location (Section 3.4), and connecting outside AI assistants via API keys or OAuth (Section 3.1e) — are opt-in and controlled on the user's device and account, including iOS device permissions and Screen Time controls. Outside AI assistants process data under their own terms and age requirements. A parent or legal guardian of a user aged 13–17 may contact hello@squirrelbrainapp.com, subject to reasonable identity and relationship verification, to review or request deletion of the minor's personal information, request account closure, or revoke permissions or withdraw consent where applicable. Users under 18, including California residents under 18, may delete any saved content directly in the app or email hello@squirrelbrainapp.com to request removal. Squirrel Brain notes and photos are private to the user's account and are not posted publicly. If you are aged 13–17 and located in the EEA, the United Kingdom, or another jurisdiction with a higher digital age of consent (up to 16), parent or guardian consent is required where applicable under local law.

---

## 3. Information We Collect

### 3.1 Voice Recordings

When you use the microphone feature, the app records your voice on-device. The audio is sent through our servers to our AI providers (see Section 5) to turn your speech into text and structure it into notes, tasks, and reminders. Short voice recordings are not backed up: we keep the text, not the audio, on our servers. (Meeting Mode recordings are different and are backed up; see Section 3.1a.)

What this means: Your voice is captured, sent over the internet to our AI providers (see Section 5) for transcription and structuring, and the resulting text is stored in your account.

Important notice regarding voice data and biometric laws: Voice recordings may constitute biometric identifiers under Illinois law (BIPA), Washington State law (My Health MY Data Act), and Texas law (CUBI). If you are a resident of those states, see Section 14 for important additional rights and consent requirements. We process voice data solely to provide the transcription and note-structuring features you request; we do not use voice data for speaker identification, authentication, or any biometric purpose.

### 3.1a Meeting Recordings

When you use Meeting Mode, the app records continuous audio in short segments (about five minutes each) for the duration of the meeting. Each segment is saved on your device and backed up to our secure cloud storage (Supabase, see Section 5) so you can replay the recording later and so it survives loss of your device. The audio is transmitted to our AI providers (see Section 5) to produce a transcript with speaker labels and to reconcile it into a structured summary, action items, and follow-up notes. Retention and deletion of meeting audio follow the same schedule as other voice recordings (see the "Voice recordings (audio files)" row in Section 8): kept until you delete the recording or your account, and deleted within 30 days of account deletion.

Meeting-recording consent. Because a meeting recording necessarily captures the voices of everyone present, not just yours, you are solely responsible for obtaining the consent of every participant before you begin recording. You are the one who controls when a meeting recording starts and who is in the room; we process the resulting audio only as your service provider, at your direction, to give you the transcript and summary you asked for. See our Terms of Use Section 4.1 for your legal responsibility to obtain all required consents, which varies by jurisdiction (some states and countries require every participant's consent, not just one party's).

### 3.1b The Pip AI Assistant

Squirrel Brain includes an in-app conversational assistant, "Pip." Messages you send Pip, and the conversation history needed to understand your request, are processed by our AI providers (see Section 5). Pip can take actions in the app on your behalf — creating reminders, searching your saved items, scheduling a call — and, when useful, can search the public web to answer a question; when it does, your search words are sent to one of our AI providers and, through it, to the underlying search provider. See Section 5 for the list of AI providers.

### 3.1c Live Calls

If you turn on "Call me" for a reminder, or ask Pip to call you, Pip can call you through the iPhone call screen (no phone number or carrier minutes are used). Apple delivers the call alert. When you answer, your voice is sent to our AI providers (see Section 5) so Pip can talk with you, and Pip can read and change your reminders, events and notes during the call, just as it can in the chat. Your voice goes to OpenAI so Pip can talk with you, and what you ask Pip to look up or change goes to Anthropic.

### 3.1d Contacts

With your permission, the app adds one "Squirrel" contact so its picture shows when it calls you. To find that contact, the app searches the contacts on your phone, on your phone only. We do not upload your contacts, and the app does not change any other contact.

### 3.1e API Keys, OAuth, and Outside AI Apps

If you create an API key and connect an outside AI app, that app can read and change your Squirrel Brain items as you allow. It handles them under its own terms. You can revoke the key at any time, and deleting your account revokes all keys.

If you connect an OAuth 2.0 AI assistant — such as Claude, ChatGPT, Grok, or another MCP client — to https://squirrelbrainapp.com/mcp, you sign in and approve the consent screen. After you approve, the connected assistant receives scoped access (`sb.read` / `sb.write`) to your Squirrel Brain items, reminders, and notes, only as requested. That assistant handles the information under its own terms. You can revoke access or disconnect the assistant at any time.

### 3.2 Photos and Images (PixNote)

You choose which images Squirrel Brain ever sees. The app processes an image only when you actively bring it in — by taking a photo in the app, selecting specific photos from your library, sharing a photo or screenshot to Squirrel Brain through the iOS share sheet, or — only if you turn this option on — automatically importing your new screenshots. When you bring in an image, it is transmitted to our AI providers (see Section 5) for analysis, text extraction, and date extraction, and to decide which board or category the item belongs in and to keep your PixNotes organized. The extracted data is stored in Supabase as structured notes. A copy of the picture itself (the thumbnail shown on your PixNote) is also saved on your device and backed up to our secure, private cloud storage (Supabase, see Section 5), so your pictures survive loss of your device, a reinstall, or your phone automatically clearing the local copy. This image backup is locked to your account, is never made public, and is deleted when you delete the item or your account (see the photo/image retention row in Section 8). To let you search your saved items by meaning, not just exact words, we send a short text summary of each item (never the picture itself) to Google's Gemini service. Gemini turns it into a search code, which is stored with your account on our servers (Supabase), not on your device. We only do this if you've allowed AI features in the app. When you search, your search words are sent to Google the same way. If you tap "Find the source" on a photo, the photo is sent to Google Gemini with Google Search turned on so it can find the original web page. For that feature, Google keeps the request for up to 30 days to run and fix its search service.

We never access your whole camera roll. Squirrel Brain does not scan, browse, index, or upload your entire photo library. Photos you do not bring in are never seen by us or by our AI providers. The optional automatic screenshot import reads only your device's Screenshots album, only after you enable it, and you can turn it off at any time. We process only the specific images you choose to add — nothing else.

What this means: Images you bring into Squirrel Brain — including photos that may depict people, faces, documents, locations, or health-related information — are sent to our AI providers (see Section 5) over the internet, for those images and only those.

Important notice regarding photographic data: Photos that include faces may result in facial geometry data being processed by our AI providers' vision systems (see Section 5). This may constitute biometric data under Illinois BIPA, Washington State My Health MY Data Act, and Texas CUBI. See Section 14. We do not intentionally collect facial geometry, and we do not retain or use any biometric data derived from faces for identification purposes.

Photos may also inadvertently capture health-related information (e.g., prescription labels, medical records, health apps). Such data is processed only to the extent necessary to extract the notes and tasks you request.

### 3.3 Typed and Written Notes

Text you type directly is processed by our AI providers (see Section 5) to extract tasks, dates, and actionable items. Your original text and the extracted data are stored in Supabase. You retain full ownership of your note content.

### 3.4 Location Data (GPS)

With your explicit permission, Squirrel Brain optionally tags notes with your GPS coordinates at the time of capture. Your location is also used to show weather and air quality and to work out which city you are in for your Daily Brief and for Pip (see Section 5.11). This constitutes precise geolocation data, which is a sensitive category under CPRA (California) and other state laws. Location data is stored as note metadata in Supabase.

You can revoke location access at any time in iOS Settings > Privacy & Security > Location Services. Revoking permission prevents future location tagging but does not automatically delete previously stored location data. To delete past location tags, delete the associated notes or request account deletion.

### 3.5 Calendar Data

With your explicit permission, Squirrel Brain reads from and writes to your Apple Calendar via Apple's EventKit framework (on-device) to:

- Create new calendar events from AI-extracted dates and times
- Read existing calendar events to compile your Daily Brief

We do not upload your full calendar to our servers. Calendar data read for the Daily Brief is processed transiently and is not permanently stored independently of the notes and events you create through the app. Calendar event content summarized in the Daily Brief email may be processed by AI to generate that summary.

### 3.6 Push Notification Tokens

Your device's Apple Push Notification Service (APNs) token is stored in Supabase solely to deliver alarm and reminder notifications you configure. This token is a technical device identifier; it does not identify you by name. It is deleted when you sign out or delete your account.

### 3.7 Email Address

We collect your email address when you:

- Sign in with Apple (Apple may provide your actual address or a privacy relay address)
- Enable the Daily Brief feature (morning summary, 4 PM nudge, and all-clear emails)

We use Resend to deliver all transactional and Daily Brief emails. Your email address is shared with Resend for this purpose. See Section 5.6.

### 3.8 Authentication Data (Sign In with Apple)

We use Apple's Sign In with Apple for authentication. Apple provides us with a unique anonymous user identifier and, at your option, your name and your email address. We store your first name so the app and Pip can greet you by name; you can change it in the app. We do not receive your Apple ID password. Your Apple Sign In credentials are managed by Apple under Apple's Privacy Policy.

### 3.8a Sign-In Log

When you sign in, sign out, or ask to delete your account, our server records a short entry in a sign-in log. Each entry contains only your account's user ID, your device identifier, which of those three events happened, and your app's build number — never your email, your name, or any note, photo, or recording content. We use this log to keep your account secure and to diagnose sign-in problems. Entries are automatically deleted after 30 days, whether or not your account is still active.

### 3.9 Analytics Data

The app sends anonymous usage events to PostHog (see Section 5.8) so we can see which features are used and where the app breaks. Each event carries:

- the event name (for example, that a note was saved, an alarm rang, or a call was answered) and simple counts, timings and option names;
- a random ID created by the analytics software on your device. It is not your account ID, Apple ID, email or name, and it is never linked to them;
- the app version, device model, operating system, language and time zone;
- for an app crash, the type of error and where in the app's code it happened (file, function and line). The error message itself is not sent.

Analytics events never include your notes, voice recordings or transcripts, photos or the text read from them, calendar events, AI questions or answers, your name, email address, phone number, or location. The app removes these before anything is sent. Session recording, tap tracking, heatmaps and surveys are turned off.

### 3.10 Technical and Device Data

We automatically collect:

- Device type and model
- Operating system version
- App version
- Crash reports and error logs (sent to Sentry, our crash-reporting service; see Section 5.9), used only to find and fix crashes
- Performance traces (sent to Sentry): how long screens and actions take, and which screen or button started a slow action, used only to find and fix slow parts of the app

This information is used to maintain, improve, and debug the app. We do not link crash reports to your notes or voice recordings. Crash logs are retained for approximately 90 days.

### 3.11 Website Data (squirrelbrainapp.com)

When you visit squirrelbrainapp.com:

- Standard web server logs (IP address, browser type, referrer, page visited, timestamp) may be collected by our hosting provider (Vercel)
- Ahrefs Web Analytics is active on squirrelbrainapp.com. It counts page views and traffic sources without cookies and without collecting personal information beyond what any web request carries (such as IP address and browser type).
- PostHog analytics are active on squirrelbrainapp.com (activated May 27, 2026). PostHog collects anonymized usage events — pages visited, button clicks, session data. PostHog is configured to build profiles only for identified users, meaning anonymous visitors are not profiled. No note content, voice recordings, or personal account data is collected via the website analytics. See Section 5.8 for more on PostHog data practices.

Before PostHog is configured to set cookies or device identifiers for visitors in the EEA, UK, or Switzerland, squirrelbrainapp.com will present a cookie/tracking consent banner offering those visitors the choice to accept or decline non-essential analytics cookies, consistent with the ePrivacy Directive and GDPR. Today, PostHog on the website is configured to identified-only profiles and does not set cross-site advertising cookies.


### 3.12 How This Policy Matches Our App Store Privacy Label

Our App Store privacy label lists the data types below. All of them except Product Interaction are linked to your account (Product Interaction, and the crash types sent to PostHog, are anonymous and not linked to you), none are used to track you across other companies' apps or websites, and none are sold. Unless the table says otherwise, each is used only for App Functionality.

| App Store data type | What it is in Squirrel Brain | Used for | Where it is explained |
|---|---|---|---|
| Name | The name Sign in with Apple shares with us, if you allow it | App Functionality; Product Personalization (greeting you by name) | Section 3.8 |
| Email Address | Your email from Sign in with Apple; used for account and Daily Brief emails | App Functionality | Sections 3.7, 3.8 |
| Emails or Text Messages | Messages you send Pip in the chat, and messages exchanged with outside AI apps you connect | App Functionality | Sections 3.1b, 3.1e |
| Photos or Videos | Photos and screenshots you bring in, and saved video links | App Functionality | Section 3.2 |
| Audio Data | Voice you dictate (sent to be transcribed, not kept as audio), meeting recordings, and your voice on live calls | App Functionality | Sections 3.1, 3.1a, 3.1c |
| Precise Location | Your location, only if you allow it, to tag notes and show weather and your city | App Functionality | Sections 3.4, 5.11 |
| Other User Content | Your notes, reminders, events, saved links, boards, and the "About you" text | App Functionality; Product Personalization (Pip's answers and your Daily Brief) | Sections 3.3, 3.5, 4 |
| Search History | Searches you run in the app and web searches you ask Pip to make | App Functionality | Sections 3.1b, 5.4 |
| User ID | Your account ID and the anonymous Apple user identifier | App Functionality | Sections 3.8, 3.8a |
| Device ID | Your device identifier and push token | App Functionality | Sections 3.6, 3.8a |
| Purchase History | Your subscription and purchase status from the App Store, through RevenueCat | App Functionality | Section 5.10 |
| Product Interaction | Anonymous usage events sent to PostHog (which features are used, counts and timings) | Analytics | Sections 3.9, 5.8 |
| Other Usage Data | Your settings and the records the app needs to work, such as the sign-in log | App Functionality | Sections 3.8a, 3.10 |
| Crash Data | Crash reports sent to Sentry, and anonymous crash types and code locations sent to PostHog | App Functionality | Sections 3.9, 3.10, 5.8, 5.9 |
| Performance Data | Performance traces sent to Sentry (how long screens and actions take) | App Functionality; Analytics (finding slow parts of the app) | Sections 3.10, 5.9 |
| Other Diagnostic Data | Error logs, app version, device model and iOS version | App Functionality | Sections 3.10, 5.9 |

---

## 4. How We Use Your Information

| Purpose | Data Used | Legal Basis (GDPR) |
|---|---|---|
| Core app functionality — transcribing voice, structuring notes, extracting tasks and dates | Voice, photos, notes | Performance of contract (Art. 6(1)(b)) |
| Location tagging of notes | GPS location | Consent (Art. 6(1)(a)) |
| Daily Brief emails and notification emails | Email, calendar data, notes summary | Performance of contract + Consent (Art. 6(1)(a)/(b)) |
| Push notifications and alarms | Push token, alarm settings | Performance of contract (Art. 6(1)(b)) |
| Authentication and account management | Apple user ID, email | Performance of contract (Art. 6(1)(b)) |
| Calendar event creation | Calendar access, extracted dates | Performance of contract + Consent (Art. 6(1)(a)/(b)) |
| App quality improvement | Aggregated/anonymized patterns, crash logs | Legitimate interests (Art. 6(1)(f)) |
| Optional Plus subscription status | App user ID and purchase status from Apple | Performance of contract (Art. 6(1)(b)) |
| Analytics | Anonymous usage events | Legitimate interests / Consent (Art. 6(1)(a)/(f)) |
| Legal compliance and fraud prevention | As required | Legal obligation (Art. 6(1)(c)) |

We do not use your personal information for any purpose incompatible with the purposes listed above. If we wish to use your data for a new purpose, we will update this policy and, where required, seek your consent.

Data minimization. In accordance with GDPR Article 5(1)(c) and the principle of data minimization, we collect only the data necessary for the specific purpose listed. For example, location data is only collected if you allow location access, and is used to tag notes and to show weather and your city (Section 5.11); calendar data is only read when you use the Daily Brief feature; photos are only processed when you use the PixNote feature.

---

## 5. Third-Party Services That Receive Your Data

We share your data with the following third-party services solely to operate the app features described in this policy. We do not authorize these services to use your data for their own advertising or marketing purposes.

Squirrel Brain uses four AI companies to run its features: OpenAI, Anthropic, Google, and xAI. Depending on the feature you use, your voice, photos, screenshots, typed notes, and questions may be sent to one or more of them. We send each one only what that feature needs. We use each company's paid business service, and under those business terms none of them may use your content to train their AI models. Each may keep content for a limited time for safety and legal reasons, as described below. Each company processes your data under its data processing terms.

### 5.1 OpenAI

What we send: your voice when you record a note, and meeting audio when our main meeting transcriber can't handle it, to turn speech into text. During a live call with Pip, your voice and Pip's spoken replies. Text that Pip reads aloud. Messages you type to Pip, which are checked by OpenAI's safety filter. We never send your photos or images to OpenAI. Our OpenAI account has Zero Data Retention turned on: OpenAI does not keep this content in its logs and does not use it to train its models. Two limits apply: audio replies may be held for up to one hour to keep a conversation going, and OpenAI may keep content where the law requires it.
Why: AI processing to power app features.
Data processing location: United States
OpenAI Privacy Policy: https://openai.com/policies/privacy-policy
OpenAI API Terms: https://openai.com/policies/terms-of-use

### 5.2 Anthropic (Claude)

What we send: what you type or say to Pip, including during a live call when Pip looks up or changes your reminders, events and notes. Your notes, so they can be sorted into tasks and reminders. Your morning Daily Brief details (first name, city, and today's tasks and events). And sometimes a photo or screenshot itself, when our main photo reader can't read it. Anthropic's business terms say it may not train its models on this content, and it handles the content under its Data Processing Addendum, which is part of those terms.
Why: AI processing to power app features.
Data processing location: United States
Anthropic Privacy Policy: https://www.anthropic.com/legal/privacy
Anthropic Commercial Terms of Service: https://www.anthropic.com/legal/commercial-terms

### 5.3 Google (Gemini AI)

What we send: photos and screenshots you bring in (Gemini is our main photo reader), Meeting Mode audio (to tell speakers apart), photos you ask us to find the source for, and short text summaries of your items and your search words (to power search by meaning). We use Google's paid Gemini API. Under Google's paid terms, Google does not use this content to improve its products or train its models, and it processes the content as our data processor. Google keeps requests for a limited time, only to catch misuse and meet legal requirements. Find-the-source requests are kept for 30 days. Where it's processed: the United States and other countries where Google has facilities.
Why: AI processing to power app features.
Google Privacy Policy: https://policies.google.com/privacy
Google Data Processing Addendum (Products Where Google is a Data Processor): https://cloud.google.com/terms/data-processing-addendum
Gemini API Additional Terms of Service: https://ai.google.dev/gemini-api/terms

### 5.4 xAI (Grok)

Company: SpaceX Super Intelligence LLC (xAI), maker of Grok. What we send: your search words when Pip searches the web for you. This may include your city and state, but never your exact location. We send every request to xAI with storage turned off (store: false). Under xAI's API terms, xAI does not train its models on this content. xAI may keep requests for a limited time for safety and legal reasons.
Why: AI processing to power app features.
Data processing location: United States
xAI Privacy Policy: https://x.ai/legal/privacy-policy
xAI Enterprise Terms of Service (covers the API): https://x.ai/legal/terms-of-service-enterprise

### 5.5 Supabase

What we share: All user-generated content — notes, voice audio files, PixNote image metadata, structured task lists, location tags, alarm settings, push notification tokens, email addresses, Apple user identifiers, and device information.
Why: Cloud database and file storage infrastructure.
Supabase Privacy Policy: https://supabase.com/privacy
Supabase DPA: https://supabase.com/legal/dpa

Our Supabase project is hosted in the United States and uses encryption at rest and in transit. Supabase offers a Data Processing Agreement under GDPR Article 28, which we are in the process of executing. If we expand to a significant EU user base, we will evaluate hosting a region-local database to reduce cross-border transfers.

### 5.6 Resend

What we share: Your email address and the content of Daily Brief emails and notification emails.
Why: Transactional email delivery service (Daily Brief, 4 PM nudge, all-clear notifications).
Resend Privacy Policy: https://resend.com/legal/privacy-policy

Resend offers a Data Processing Agreement, which we are in the process of executing. Resend's stated retention period for delivery logs is available in its Privacy Policy, linked above.

### 5.7 Apple

What we share: Apple anonymous user identifier (Sign In with Apple authentication), notification payloads (delivered via Apple Push Notification Service / APNs). Calendar data is accessed on-device through EventKit and does not flow through our servers except as described in Section 3.5.
Why: Authentication, push notification delivery, on-device calendar access.
Apple Privacy Policy: https://www.apple.com/legal/privacy/

Note: Apple's Sign In with Apple and APNs operate under Apple's Developer Program agreements and Privacy Policy. Apple is a data controller for its own processing of your Apple ID and APNs delivery.

### 5.8 PostHog (Analytics)

What we share: Anonymous usage events from the app, as described in Section 3.9: event names, counts, timings and option names; a random ID created on your device (not linked to your account, name or email); the app version, device model, operating system, language and time zone; and, for crashes, the error type and code location only. No note content, voice recordings or transcripts, photos, calendar events, AI conversations, names, email addresses, phone numbers or GPS coordinates.
Why: Product analytics to understand how features are used, find crashes and improve the app.
Where: PostHog US Cloud (United States).
IP addresses: PostHog receives the IP address of each request, as any internet service does. The app tells PostHog not to look up a location from it, and we do not use it to identify you.
Retention: up to 12 months.
PostHog is also active on our website (see Section 3.11).
PostHog Privacy Policy: https://posthog.com/privacy

### 5.9 Sentry (Crash and Performance Reports)

What we share: Crash reports and error logs, performance traces, the app version, device model and operating system version, and a random app identifier. We do not intend for these reports to contain your notes, voice recordings, photos, or location.
Why: To find and fix crashes and slowdowns.
Data processing location: United States
Sentry Privacy Policy: https://sentry.io/privacy/

### 5.10 RevenueCat (Subscription Status)

What we share: A random app user ID and your purchase and subscription status as reported by the App Store. We never see your payment card details; Apple handles payment.
Why: To know which plan, if any, is active on your account and to restore purchases.
Data processing location: United States
RevenueCat Privacy Policy: https://www.revenuecat.com/privacy

### 5.11 Open-Meteo and OpenStreetMap

What we share: If you allow location access, Squirrel Brain sends your location coordinates to Open-Meteo (for weather and air quality) and to OpenStreetMap (to work out which city you are in), so it can show weather and your city in your Daily Brief and to Pip. If you ask about the weather somewhere else, the place name you say is sent to Open-Meteo. These services receive coordinates or a place name only — never your notes, recordings, or photos. When your phone requests weather or looks up your city directly, Open-Meteo and OpenStreetMap also see your device's IP address.
Why: To show current weather and air quality and to label your notes and brief with your city.
Open-Meteo Terms and Privacy: https://open-meteo.com/en/terms
OpenStreetMap Foundation Privacy Policy: https://osmfoundation.org/wiki/Privacy_Policy

### 5.12 Expo (Push Delivery and App Updates)

What we share: Your device's push token and the text of the notification being sent; when the app checks for an update, your app version and device type.
Why: To deliver notifications to your iPhone and to deliver app updates.
Data processing location: United States
Expo Privacy Policy: https://expo.dev/privacy

### 5.13 Link Previews

When you save a link, our servers first fetch that page (and, for YouTube links, YouTube's API) to show a title and thumbnail, so in that step the site receives a request from our server, not from your phone. For some links the app fetches the page from your phone instead: for a YouTube video, the app loads the video page and its captions directly from YouTube so it can summarize the video, and that transcript is sent to our AI providers (see Section 5); for a few shopping sites such as Amazon, your phone may fetch the page when our server cannot. The thumbnail image is loaded from the linked site or its image service. No note content is sent to the linked site.

---

## 6. What We Do Not Do

We believe in being explicit about what we do not do with your data:

- We do not sell your personal information to third parties, data brokers, or advertisers.
- We do not share your personal information for cross-context behavioral advertising.
- We do not use your data for advertising targeting on any platform.
- We do not share your data with other Squirrel Brain users. All data is private to your account.
- We do not share your data with data brokers or marketing companies.
- We do not collect payment card information. In-app purchases and subscriptions are processed exclusively by Apple's App Store and governed by Apple's payment terms. Our subscription provider, RevenueCat, receives only your app user ID and your purchase status (see Section 5.10).
- We do not use your voice recordings, photos, or note content for any purpose other than providing the app features you request and, only in aggregated, anonymized form, improving those features.
- We do not use your voice recordings or photos to create biometric profiles, train facial recognition systems, or identify you by voice or facial geometry.
- We do not retain biometric identifiers (voice patterns, facial geometry) beyond the period necessary to complete the specific AI processing transaction you initiated.

---

## 7. AI Processing Disclosure

Squirrel Brain is fundamentally AI-powered. A substantial portion of your personal information — voice recordings, photos, typed notes, and your conversations with the Pip assistant — is processed by four third-party AI systems: OpenAI, Anthropic, Google, and xAI (see Section 5 for what each one handles).

Nothing is sent to an AI provider until you tap Allow AI. You can turn this off in Settings > Privacy & AI.

Key disclosures:

- Automated decision-making and structuring: The app uses AI to automatically structure your voice, images, and text into tasks, reminders, calendar events, and notes. These are organizational tools you can always review, edit, and delete. We do not consider these to constitute high-stakes "automated decisions" under GDPR Article 22 because they do not produce legally significant or similarly significant effects on you.
- Accuracy: AI transcription and data extraction is not perfect. Always review AI-generated tasks, dates, and calendar events before relying on them for time-sensitive matters.
- Third-party AI models: Your content is processed by OpenAI's, Anthropic's, Google's, and xAI's AI models (see Section 5 for which one handles what). While we have contractual data processing terms with these providers, we are not the operators of their underlying AI systems.
- No high-stakes profiling: We do not use AI to make determinations about your creditworthiness, employment status, insurance eligibility, legal status, health diagnoses, or any other significant life determination.
- AI-generated content is a tool, not authoritative: Squirrel Brain does not provide medical, legal, financial, or professional advice. AI-extracted information from your notes is a personal organizational aid only.

EU AI Act Notice: The EU AI Act (Regulation 2024/1689) becomes fully applicable in August 2026. We are assessing our features against the Act's obligations for providers and deployers of AI systems.

We monitor the EU AI Act's phased obligations and have assessed that Squirrel Brain's features do not fall into the Act's prohibited or high-risk categories: the App does not make consequential decisions about credit, employment, insurance, law enforcement, or access to essential services, and every AI-generated task, reminder, or note is a suggestion you review and can edit or delete before it takes effect. As a limited-risk AI system, we satisfy the Act's transparency obligation through this AI Processing Disclosure. We will reassess this classification, and update this section, as the Act's guidance and our feature set evolve.

---

## 8. Data Retention

We retain personal information only as long as necessary for the purposes described in this policy.

| Data Type | Active Account Retention | Post-Deletion Retention |
|---|---|---|
| Notes, tasks, structured data | Until you delete the item or account | Deleted/anonymized within 30 days of account deletion |
| Voice recordings | Short recordings: the audio is not kept on our servers (only the text). Meeting Mode audio: until you delete the recording or account | Deleted/anonymized within 30 days of account deletion |
| Photos / image data | Until you delete the item or account | Deleted/anonymized within 30 days of account deletion |
| Location tags | Until you delete the associated note or account | Deleted/anonymized within 30 days of account deletion |
| Push notification tokens | Until you sign out or delete account | Deleted immediately on sign-out/deletion |
| Email address | Until account deletion | Deleted/anonymized within 30 days of account deletion |
| Calendar data | Not stored independently; transient cache cleared on logout | N/A |
| Account identifiers (Apple user ID) | Until account deletion | Deleted within 30 days; may be retained longer if required by applicable law |
| Analytics data | Up to 12 months | Not linked to your account, name or email, so it cannot be matched to an account deletion |
| Crash logs | 90 days from generation | N/A |
| Sign-in log (user ID, device ID, event type, app build) | 30 days from the event | Entries older than 30 days are removed automatically, whether or not the account is still active |
| AI provider processing logs | Subject to OpenAI/Anthropic/Google/xAI API terms — see Section 5 | Per each provider's API terms |

We keep the titles of deleted items for about 30 days and then erase them, or remove them sooner when you delete your account.

We maintain an internal Records of Processing Activities documenting the business justification for the retention periods above, consistent with GDPR Article 5(1)(e) and Article 30.

---

## 9. Data Security

We implement industry-standard security measures to protect your personal information:

- In transit: TLS/HTTPS encryption for all data transmissions between the app, our servers, and third-party services
- At rest: Encryption at rest in Supabase (AES-256 or equivalent)
- Access controls: Row-level security (RLS) in Supabase restricts each user's data to their account; team member access to user data is limited to what is necessary
- Credential management: API keys stored as environment variables, not in application code
- Minimal data access: We practice least-privilege access for internal systems

No method of transmission or storage is 100% secure. If you discover a security vulnerability, please contact us responsibly at: hello@squirrelbrainapp.com

Data breach notification. In the event of a data breach that poses a risk to your rights and freedoms, we will:

- Notify the relevant supervisory authority within 72 hours of becoming aware of the breach (GDPR Article 33; UK GDPR; applicable EU member state laws)
- Notify affected users without undue delay when the breach is likely to result in a high risk to your rights (GDPR Article 34)
- Comply with US state breach notification laws, which vary by state but generally require notification without unreasonable delay and within specific statutory windows (e.g., 30 days in California, 45 days in Florida, 60 days in many other states)

We maintain an internal incident response process covering breach detection and classification, an escalation path to meet the 72-hour supervisory-authority notification window, a user-notification template, and a breach log for GDPR Article 33(5) recordkeeping. Our agreements with Supabase, OpenAI, Anthropic, Google, and xAI are expected to require them to notify us of a security incident affecting your data without undue delay so we can meet our own notification obligations.

---

## 10. Your Rights and Choices

You have the following rights with respect to your personal information. To exercise any right, contact us at hello@squirrelbrainapp.com. We will respond within 30 days (with a possible 60-day extension for complex requests, with notice to you). We will not discriminate against you for exercising these rights.

### 10.1 Right of Access

Request a copy of the personal information we hold about you. We will provide this in a commonly used electronic format.

### 10.2 Right to Deletion (Right to Erasure)

Request deletion of your personal information. You can delete your account and all associated data at any time.

To delete your account in-app: Open Settings, scroll to the bottom, tap Delete account, and confirm twice. This permanently deletes your account and queues your personal data for deletion within 30 days. (Required per Apple App Store Guidelines Section 5.1.1(v).)

You may also request deletion by emailing hello@squirrelbrainapp.com. Note that we may retain certain data where required by law or to comply with legal obligations.

### 10.3 Right to Correction (Rectification)

Correct inaccurate personal information by editing within the app or contacting us.

### 10.4 Right to Data Portability

Request an export of your personal data in a machine-readable format (e.g., JSON or CSV) by contacting hello@squirrelbrainapp.com. We will provide your notes, tasks, and account data in a portable format within 30 days.

### 10.5 Right to Restrict Processing

In certain circumstances (e.g., while disputing the accuracy of data, or pending a deletion request), you may request that we restrict processing of your data rather than delete it.

### 10.6 Right to Object

You may object to processing based on legitimate interests at any time. We will cease processing unless we can demonstrate compelling legitimate grounds that override your interests.

### 10.7 Opt Out of Emails

Unsubscribe from Daily Brief and nudge emails via:

- The unsubscribe link in any email we send
- App notification settings
- Direct request at hello@squirrelbrainapp.com

We will process unsubscribe requests within 10 business days.

### 10.8 Revoke Device Permissions

Revoke location, microphone, camera, photo library, calendar, or notification permissions at any time in: iOS Settings > Privacy & Security. Revoking a permission does not delete previously collected data; use account deletion or the contact methods above for data deletion.

### 10.9 Do Not Sell or Share (California and applicable US states)

We do not sell or share your personal information. This right is therefore automatically honored. If you wish to confirm or document this, contact us.

### 10.10 Analytics Choices

App analytics are anonymous: the random analytics ID is not linked to your account, name or email, so we cannot look up one person's events. Deleting the app removes that ID from your device; a reinstall starts a new one. The app does not have an analytics switch yet. If you object to app analytics, contact us.

---

## 11. Data Transfers

Squirrel Brain is operated from the United States. Your personal information is processed and stored in the US by us and by our third-party service providers (OpenAI, Anthropic, Google, xAI, Supabase, Resend, Sentry, RevenueCat, Expo). If you are located outside the United States, your data will be transferred to and processed in the US.

For EEA, UK, and Swiss users: Data transfers to the United States must be made under a valid transfer mechanism under GDPR Chapter V. The specific mechanisms applicable to each of our providers are as follows:

| Service Provider | Transfer Mechanism |
|---|---|
| OpenAI | Standard Contractual Clauses (SCCs); OpenAI, L.L.C. is also self-certified under the EU-US Data Privacy Framework |
| Google (Gemini) | Google's data processing terms, which include Standard Contractual Clauses; Google LLC is certified under the EU-US Data Privacy Framework. |
| Supabase | Standard Contractual Clauses via Supabase's underlying AWS infrastructure |
| Resend | Standard Contractual Clauses (per Resend's Data Processing Agreement) |
| Anthropic | Anthropic's Data Processing Addendum, part of its business terms. |
| xAI | Relying on xAI's published terms today; Standard Contractual Clauses through the Data Processing Agreement in progress |
| Sentry | Relying on Sentry's published terms today; Standard Contractual Clauses through its Data Processing Addendum |
| RevenueCat | Relying on RevenueCat's published terms today; Standard Contractual Clauses through its Data Processing Addendum |
| Expo | Relying on Expo's published terms today; Standard Contractual Clauses through its Data Processing Addendum |
| PostHog | Relying on PostHog's published terms today; Standard Contractual Clauses through its Data Processing Addendum |

We are executing GDPR Article 28 Data Processing Agreements with each processor named in Section 5 that may handle EU personal data, relying on Standard Contractual Clauses or an applicable adequacy/Data Privacy Framework certification as the transfer mechanism, and we have performed a preliminary Transfer Impact Assessment for our US-based processors.

---

## 12. Additional Rights for EEA, UK, and Swiss Users (GDPR)

### 12.1 Data Controller Identity

For GDPR purposes, the data controller is:

Acorn Labs LLC, Knoxville, Tennessee, USA
Country of establishment: United States
Email: hello@squirrelbrainapp.com

Data Protection Officer (DPO):

We have assessed that Squirrel Brain's processing does not currently trigger the mandatory Data Protection Officer requirement under GDPR Article 37: we are not a public authority, we do not carry out large-scale systematic monitoring, and our processing of voice and photo data — while it may touch special-category-adjacent content — is not, at our current user volume, "large-scale" processing of special category data. We will re-assess this conclusion, and appoint a DPO if required, as our EU user base grows. Privacy questions in the meantime should be directed to hello@squirrelbrainapp.com.

EU Representative (if applicable):

We are in the process of designating an EU Representative under GDPR Article 27 (and a UK Representative under UK GDPR Article 27) ahead of any significant EU/UK user base; their contact details will be published here once appointed. Until then, EU and UK users should direct all privacy inquiries to hello@squirrelbrainapp.com, and we will respond as though those representatives were already in place.

### 12.2 Legal Basis for Processing

| Processing Activity | Legal Basis | GDPR Article |
|---|---|---|
| Core app features — voice transcription, note structuring, task extraction | Performance of contract | Art. 6(1)(b) |
| PixNote / photo processing | Performance of contract | Art. 6(1)(b) |
| Location tagging (optional) | Consent | Art. 6(1)(a) |
| Calendar reading for Daily Brief | Consent | Art. 6(1)(a) |
| Calendar event creation | Consent / Performance of contract | Art. 6(1)(a)/(b) |
| Daily Brief emails | Consent | Art. 6(1)(a) |
| Push notifications and alarms you configure | Performance of contract | Art. 6(1)(b) |
| Analytics | Legitimate interests / Consent | Art. 6(1)(a)/(f) |
| Security and fraud prevention | Legitimate interests | Art. 6(1)(f) |
| Legal compliance | Legal obligation | Art. 6(1)(c) |

Special Category Data (GDPR Article 9):

Voice recordings may constitute biometric data under GDPR Article 4(14) and Article 9 if processed "for the purpose of uniquely identifying a natural person." While our processing is for transcription — not identification — this is a contested and evolving legal question.

Our intent is transcription and text/image extraction, not identification, and we do not use voice or photo data to build a biometric identification system. Because voiceprints and facial geometry can nonetheless fall within GDPR Article 9's special categories depending on how they are processed, we treat your affirmative action of using the voice or PixNote features (a clear, separate, opt-in action for each feature, distinct from merely accepting these policies) as explicit consent under Article 9(2)(a) to that specific processing. We have assessed that a full Data Protection Impact Assessment is not currently required given our processing scale and purpose, and will revisit that assessment, per Article 35, as usage grows.

Legitimate Interests Assessment (LIA): Where we rely on legitimate interests as our legal basis, we have assessed that our interests do not override your fundamental rights and freedoms. You may request a copy of our LIA for any specific processing activity by contacting hello@squirrelbrainapp.com.

### 12.3 Your GDPR Rights

You have the following rights under GDPR:

- Right of access (Article 15) — obtain confirmation and a copy of personal data we hold about you
- Right to rectification (Article 16) — correct inaccurate data
- Right to erasure (Article 17) — "right to be forgotten"
- Right to restrict processing (Article 18) — pause processing in certain circumstances
- Right to data portability (Article 20) — receive your data in a structured, commonly used, machine-readable format
- Right to object (Article 21) — object to processing based on legitimate interests
- Rights related to automated decision-making (Article 22) — not to be subject to solely automated decisions producing significant effects; request human review if applicable

Contact us at hello@squirrelbrainapp.com to exercise these rights. We respond within 30 days (extendable by up to 60 days for complex requests, with written notice to you within the first 30 days).

Right to Lodge a Complaint: If you believe we have violated your data protection rights, you have the right to lodge a complaint with your local supervisory authority. Find your authority at: https://edpb.europa.eu/about-edpb/about-edpb/members_en

For UK residents, the relevant authority is the Information Commissioner's Office (ICO): https://ico.org.uk

---

## 13. Additional Rights for California Residents (CCPA/CPRA)

### 13.1 Categories of Personal Information Collected in the Last 12 Months

| CPRA Category | Specific Examples | Collected? | Sources | Business Purpose |
|---|---|---|---|---|
| Identifiers | Email address, Apple user ID, device identifier, push token | Yes | User, Apple | Authentication, notifications, emails |
| Audio, electronic, visual, or similar information | Voice recordings, photographs | Yes | User (microphone/camera) | AI transcription, PixNote |
| Geolocation data (precise) | GPS coordinates at note capture | Yes (optional) | Device GPS | Note tagging |
| Internet or other electronic network activity | App feature usage, crash logs | Yes | App automatically | App improvement |
| Inferences drawn from personal information | AI-extracted tasks, dates, priorities | Yes | Derived from above | Note structuring |
| Sensitive Personal Information — Voice/audio recordings | Voice memos | Yes | User (microphone) | Core feature: AI transcription |
| Sensitive Personal Information — Precise geolocation | GPS coordinates | Yes (optional) | Device GPS | Note tagging |
| Sensitive Personal Information — Contents of communications | Note text, email content | Yes | User input | Core feature, email delivery |

### 13.2 Sensitive Personal Information — Disclosure and Limitation

Under CPRA, voice recordings and precise geolocation constitute Sensitive Personal Information (SPI). Our use of SPI is limited to the specific purposes described in this policy (providing the AI transcription feature and note-tagging feature respectively). We do not use SPI for:

- Inferring characteristics about you
- Advertising
- Building consumer profiles beyond what is necessary for the features you use
- Any purpose not disclosed in this policy

You have the right to limit our use of your Sensitive Personal Information to the uses necessary to provide the services you request. Because our current use is already limited to service provision, this right is inherently honored. If you wish to confirm this in writing, contact hello@squirrelbrainapp.com.

### 13.3 Your California Rights

- Right to Know: Request disclosure of categories and specific pieces of personal information collected, the sources, the business/commercial purposes for collection, and the categories of third parties with whom we share it (Categories and sources listed in Section 13.1 above; third parties listed in Section 5)
- Right to Delete: Request deletion of your personal information, subject to exceptions (see Section 10.2)
- Right to Correct: Request correction of inaccurate personal information
- Right to Opt-Out of Sale or Sharing: We do not sell or share (as defined by CPRA) personal information. This right is automatically honored.
- Right to Limit Sensitive PI: Our use is already limited to service provision; see Section 13.2
- Right to Non-Discrimination: We will not deny services, charge higher prices, or provide lower quality services because you exercised a privacy right

To exercise California rights, contact hello@squirrelbrainapp.com. Response within 45 days (extendable by 45 days with notice). We will verify your identity before processing requests.

Authorized Agent Requests: California residents may designate an authorized agent to make requests. The agent must provide written authorization signed by you, or a power of attorney. We may verify the request directly with you.

We voluntarily extend the rights in this Section 13 to all California users regardless of whether Squirrel Brain currently meets CCPA/CPRA's applicability thresholds, given the sensitivity of the voice and photo data the App processes. If required by CPRA, a "Do Not Sell or Share My Personal Information" notice and a Privacy Notice at Collection will be presented at or before the relevant point of collection.

---

## 14. Biometric and Health Data — Illinois, Washington State, and Texas Residents

This section contains specific disclosures and legal notices required by state laws that cover biometric and health-related data. These laws are directly relevant because Squirrel Brain processes voice recordings and photographs.

### 14.1 Illinois Residents — Biometric Information Privacy Act (BIPA) (740 ILCS 14/)

This section constitutes a formal written policy required by BIPA Section 15(a).

What constitutes biometric data. Under BIPA, "biometric identifiers" include voiceprints and retina or iris scans, and "biometric information" includes any information based on a biometric identifier regardless of how it is captured or stored.

Our processing of voice data. Squirrel Brain captures voice recordings and transmits them to our AI providers (see Section 5) for transcription. While our intent is transcription only (not speaker identification), the audio may constitute a "voiceprint" or be used to generate one under BIPA's broad definition.

Our processing of photographic data. Images you submit via PixNote or Share Extension may include faces. While our intent is text and date extraction only (not facial recognition), our AI providers' vision systems (see Section 5) process facial geometry as part of image analysis. This may implicate BIPA's provisions regarding face geometry.

Written Consent for Illinois Residents. By using Squirrel Brain's voice recording feature or PixNote/photo feature as an Illinois resident, you are providing written consent to our collection, use, and transmission to the third-party AI providers listed in Section 5 of any biometric identifiers or biometric information in your voice recordings and photographs. If you do not consent, do not use these features.

Consistent with BIPA's written-consent requirement, this Section 14.1 discloses that biometric identifiers may be collected, the specific purpose (transcription or vision AI), the retention period above, and the third parties named in Section 5 that will process the data — a disclosure that, together with your affirmative choice to enable and use the microphone or camera/PixNote feature described above, we treat as satisfying BIPA's written-consent requirement. BIPA has a private right of action with statutory damages of $1,000 per negligent violation and $5,000 per intentional/reckless violation.

Retention and Destruction of Biometric Data.

In accordance with BIPA Section 15(a), our retention and destruction schedule for biometric data is as follows:

- Voice recordings: Retained in Supabase until you delete the recording or delete your account. Following account deletion, voice audio files are deleted within 30 days. We do not retain voice recordings beyond this period except as required by applicable law.
- Photographic data: Image files processed by our AI providers (see Section 5) are not stored by us on a permanent basis beyond your active account. Image files are retained until you delete the associated note or delete your account. Following account deletion, image data is deleted within 30 days.
- Third-party processing: For OpenAI, our Zero Data Retention agreement means it does not store this content in its logs (see Section 5.1). Anthropic, Google, and xAI process your data under their standard API terms, which do not use API inputs to train their models by default. See Section 5.
- Destruction: We permanently delete (not merely anonymize) biometric data in our custody upon account deletion within the 30-day window above.

No sale or profit from biometric data. In accordance with BIPA Section 15(c), we do not sell, lease, trade, or otherwise profit from users' biometric identifiers or biometric information.

No disclosure to third parties beyond service providers. In accordance with BIPA Section 15(d), we do not disclose biometric data to third parties other than the AI providers listed in Section 5 (for voice transcription and image vision analysis), as described in this policy and as necessary to complete the service. These disclosures require completion of the service and are not made for independent commercial purposes.

### 14.2 Washington State Residents — My Health MY Data Act (MHMD Act)

The Washington My Health MY Data Act (SB 5351, effective March 31, 2024 for regulated entities; June 30, 2024 for small businesses) broadly defines "consumer health data" to include data that identifies an attempt to obtain a health service, and data that could reasonably be linked to a consumer's health condition.

Voice data. Voice recordings may contain inadvertent disclosures of health information (e.g., references to symptoms, medications, or medical appointments). We process voice data only to the extent necessary to provide transcription services.

Photographic data. Photos may include health-related information (e.g., prescription bottles, medical forms, health tracking app screenshots). Such data is processed only to extract text and structured information you are affirmatively seeking to capture.

Your Washington State rights include:

- Right to confirm whether we collect, share, or sell your consumer health data
- Right to access your consumer health data
- Right to withdraw consent to our collection and sharing of consumer health data
- Right to have your consumer health data deleted
- Right not to be subject to geofencing around healthcare facilities (This app does not use geofencing.)

To exercise these rights, contact hello@squirrelbrainapp.com.

We treat any consumer health data inadvertently captured in a voice recording or photo (see above) as within the scope of this policy's health-data disclosures, and we do not sell consumer health data or use it for any purpose beyond providing the feature you requested. This Section 14.2, together with Sections 3, 5, 6, 8, and 10.9 of this policy, is intended to satisfy the Act's requirement for a consumer health data privacy policy. We obtain your consent to this processing through your affirmative, opt-in use of the voice and PixNote features described in Sections 3.1 and 3.2.

### 14.3 Texas Residents — Capture or Use of Biometric Identifier (CUBI) Act (Tex. Bus. & Com. Code §503.001)

The Texas CUBI Act prohibits capturing biometric identifiers of an individual for commercial purposes without first: (a) informing the individual; and (b) receiving their consent.

Biometric identifiers under CUBI include retina or iris scans, fingerprints, voiceprints, and records of hand or face geometry.

Voice recordings. Squirrel Brain captures voice recordings that may constitute voiceprints under CUBI. By using the voice recording feature as a Texas resident, you consent to our capture and transmission to our AI providers (see Section 5) of any voiceprints contained in your recordings for the purpose of transcription.

Photographic data. Images submitted via PixNote may contain face geometry. By using the PixNote or Share Extension feature as a Texas resident, you consent to our transmission to our AI providers (see Section 5) of any face geometry data in your images for the purpose of AI vision analysis and text extraction.

We do not sell biometric identifiers. In accordance with CUBI, we do not sell, lease, or otherwise profit from biometric identifiers.

Consistent with CUBI's before-capture consent requirement, your affirmative choice to enable and use the microphone or camera/PixNote feature — together with the disclosures in this Section and in Section 14.1 — is the basis on which we treat CUBI's before-capture consent requirement as satisfied, rather than relying solely on acceptance of this policy.

---

## 15. Changes to This Privacy Policy

We may update this Privacy Policy from time to time to reflect changes in our practices, features, or applicable law. When we make changes:

- We will update the "Last Updated" date at the top of this policy
- For material changes, we will notify you in the app or by email before the change takes effect, and ask for your consent where the law requires it
- For non-material changes (e.g., clarifications, typo corrections), we will update the date without separate notice

Continued use of the app after the effective date of an updated policy constitutes your acknowledgment of the changes. For material changes affecting how we process your data, we will seek fresh consent where legally required.

---

## 16. Contact Us

If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices:

Acorn Labs LLC, Knoxville, Tennessee, USA
Email: hello@squirrelbrainapp.com
Website: https://squirrelbrainapp.com

EU Representative: to be appointed under GDPR Article 27 — see Section 12.1. In the meantime, direct EU inquiries to hello@squirrelbrainapp.com.
UK Representative: to be appointed under UK GDPR Article 27 — see Section 12.1. In the meantime, direct UK inquiries to hello@squirrelbrainapp.com.

We respond to all privacy inquiries within 30 days.

---

 Appendix A: Third-Party Data Processors Summary

| Service | Purpose | Data Received | DPA Executed? | Privacy Policy |
|---|---|---|---|---|
| OpenAI | AI processing | Your content, as needed for the features you use | In progress | openai.com/policies/privacy-policy |
| Anthropic (Claude) | AI processing | Your content, as needed for the features you use | Included in business terms | anthropic.com/legal/privacy |
| Google (Gemini) | AI processing | Your content, as needed for the features you use | Included in business terms | policies.google.com/privacy |
| xAI (Grok) | AI processing | Your content, as needed for the features you use | In progress | x.ai/legal/privacy-policy |
| Supabase | Cloud database / storage | All user data | In progress | supabase.com/privacy |
| Resend | Email delivery | Email address, email content | In progress | resend.com/legal/privacy-policy |
| Apple | Auth, push notifications | Apple user ID, notification payloads | N/A (Apple Developer Agreement) | apple.com/legal/privacy |
| PostHog | Analytics | Anonymous usage events and crash types | Relying on published terms | posthog.com/privacy |
| Sentry | Crash and performance reports | Crash logs, device and OS info, random app ID | Relying on published terms | sentry.io/privacy |
| RevenueCat | Subscription status | Random app user ID, purchase and subscription status | Relying on published terms | revenuecat.com/privacy |
| Open-Meteo | Weather and air quality | Location coordinates or a place name; device IP address | Relying on published terms | open-meteo.com/en/terms |
| OpenStreetMap | City name from location | Location coordinates | Relying on published terms | osmfoundation.org/wiki/Privacy_Policy |
| Expo | Push delivery and app updates | Push token, notification text, app version, device type | Relying on published terms | expo.dev/privacy |

---

 Appendix B: GDPR Records of Processing Activities (Internal Reference)

Our internal Records of Processing Activities is maintained outside this public-facing policy and documents, for each processing activity: controller identity, purposes, data categories, data subject categories, recipients, international transfers and safeguards, retention periods, and security measures, consistent with GDPR Article 30.

---
