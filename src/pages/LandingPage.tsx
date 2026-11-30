import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { APP_NAME, APP_TAGLINE } from '@/constants/branding';
import {
  Home,
  Sun,
  Moon,
  ArrowRight,
  Shield,
  ExternalLink,
  ChevronUp,
  Menu,
  X,
} from 'lucide-react';

interface FeatureSection {
  badge: string;
  title: string;
  sentences: string[];
  screenshotLightWebp: string;
  screenshotDarkWebp: string;
  screenshotLightPng: string;
  screenshotDarkPng: string;
  altText: string;
}

const FEATURE_SECTIONS: FeatureSection[] = [
  {
    badge: 'Rooms & Devices',
    title: 'Organize appliances by household living zones',
    sentences: [
      'Group smart devices across living rooms, bedrooms, kitchens, and patios with clear visual hierarchy.',
      'Filter by category or search instantly to monitor power draw and online connection health.',
      'Diagnostic indicators explain offline devices without vague warning symbols.',
    ],
    screenshotLightWebp: '/screenshots/rooms-1440-light.webp',
    screenshotDarkWebp: '/screenshots/rooms-1440-dark.webp',
    screenshotLightPng: '/screenshots/rooms-1440-light.png',
    screenshotDarkPng: '/screenshots/rooms-1440-dark.png',
    altText: 'Rooms and devices management view displaying organized household rooms and live device cards',
  },
  {
    badge: 'Interactive Controls',
    title: 'Responsive dials, sliders, and toggle switches',
    sentences: [
      'Adjust thermostat target temperatures, dim living room lighting fixtures, and toggle smart door locks with immediate visual feedback.',
      'Every control updates its target state instantly while simulating real-world confirmation latency.',
      'If simulated network delivery fails, controls roll back cleanly with a clear status notice.',
    ],
    screenshotLightWebp: '/screenshots/controls-1440-light.webp',
    screenshotDarkWebp: '/screenshots/controls-1440-dark.webp',
    screenshotLightPng: '/screenshots/controls-1440-light.png',
    screenshotDarkPng: '/screenshots/controls-1440-dark.png',
    altText: 'Interactive smart home controls dashboard showcasing thermostat arc dial and device sliders',
  },
  {
    badge: 'Energy Analytics',
    title: 'Track power consumption and identify spikes',
    sentences: [
      'Monitor instantaneous wattage and cumulative energy demand across hourly, daily, and weekly timeframes.',
      'Built-in statistical analysis highlights abnormal power surges and unexpected consumption spikes with detailed markers.',
      'An accessible tabular view is available for screen readers and keyboard users.',
    ],
    screenshotLightWebp: '/screenshots/energy-1440-light.webp',
    screenshotDarkWebp: '/screenshots/energy-1440-dark.webp',
    screenshotLightPng: '/screenshots/energy-1440-light.png',
    screenshotDarkPng: '/screenshots/energy-1440-dark.png',
    altText: 'Energy analytics graphs displaying power draw curves, cumulative consumption, and anomaly highlights',
  },
  {
    badge: 'Automations & Schedules',
    title: 'Construct multi-condition rules with dry-run verification',
    sentences: [
      'Build custom triggers using natural sentences with combined time, motion, and sensor conditions.',
      'Test rules safely in an isolated dry-run sandbox that deep-freezes telemetry to verify actions without touching live devices.',
      'Inspect scheduled timers to see exact execution timestamps and past run outcomes.',
    ],
    screenshotLightWebp: '/screenshots/automations-1440-light.webp',
    screenshotDarkWebp: '/screenshots/automations-1440-dark.webp',
    screenshotLightPng: '/screenshots/automations-1440-light.png',
    screenshotDarkPng: '/screenshots/automations-1440-dark.png',
    altText: 'Automation builder interface featuring condition builder modal and dry-run evaluation engine',
  },
  {
    badge: 'History & Alerts',
    title: 'Audit 10,000+ events and receive prioritized notices',
    sentences: [
      'Browse a virtualized 10,000-event audit log with sub-millisecond filtering across severity levels and event types.',
      'A slide-out notification drawer organizes incoming security notices and device alerts into today, yesterday, and older groups.',
      'Every event can be inspected in detail with full JSON telemetry payloads.',
    ],
    screenshotLightWebp: '/screenshots/history-1440-light.webp',
    screenshotDarkWebp: '/screenshots/history-1440-dark.webp',
    screenshotLightPng: '/screenshots/history-1440-light.png',
    screenshotDarkPng: '/screenshots/history-1440-dark.png',
    altText: 'Event history table displaying virtualized telemetry log rows and notification drawer drawer',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <div className="min-h-screen bg-outerCanvas text-text flex flex-col selection:bg-accent/20 antialiased">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-surface transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-ring rounded-md py-1 px-1.5 -ml-1.5"
            aria-label={`${APP_NAME} home`}
          >
            <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center text-white dark:text-[#181816]">
              <Home className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-text leading-tight">
                {APP_NAME}
              </span>
              <span className="text-[10px] text-text-muted font-medium uppercase tracking-wider">
                Simulated Space
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Landing page navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-text transition-colors focus-ring rounded-md px-2 py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-md text-text-muted hover:text-text hover:bg-surface-elevated transition-colors focus-ring border border-border-subtle"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-warning" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-text-muted" aria-hidden="true" />
              )}
            </button>

            {/* Open the Demo Primary CTA */}
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-md bg-accent text-white dark:text-[#181816] hover:bg-accent-hover transition-all focus-ring active:translate-y-px"
            >
              <span>Open the demo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-md text-text-muted hover:text-text hover:bg-surface-elevated focus-ring border border-border-subtle"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border-subtle bg-surface px-4 py-4 space-y-3">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium text-text-muted hover:text-text px-2 py-1.5 rounded-md focus-ring"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-border-subtle flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/app');
                }}
                className="w-full text-center text-xs font-semibold px-3 py-2.5 rounded-md bg-accent text-white dark:text-[#181816] hover:bg-accent-hover focus-ring"
              >
                Open the demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Landing Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-12 sm:pt-20 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-accent-subtle/40 border border-accent/20 text-accent text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Frontend-Only Interactive Simulation</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text leading-[1.12]">
            Modern Smart Home Control,{' '}
            <span className="text-accent">
              Beautifully Simulated
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base lg:text-lg text-text-muted leading-relaxed">
            Experience a responsive smart home dashboard with room-based device controls,
            real-time energy analytics, custom automation rules, and live telemetry audit logs—running entirely in your browser.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-semibold px-6 py-3 rounded-md bg-accent text-white dark:text-[#181816] hover:bg-accent-hover transition-all focus-ring active:translate-y-px"
            >
              <span>Open the demo</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-semibold px-6 py-3 rounded-md border border-border-subtle bg-surface text-text hover:bg-surface-elevated transition-all focus-ring"
            >
              <span>See how it works</span>
            </a>
          </div>

          {/* Hero Note (Exact wording once) */}
          <div className="flex items-center justify-center gap-2 text-xs text-text-muted pt-1">
            <span>The demo runs on sample home data, no hardware needed.</span>
          </div>
        </section>

        {/* Product Preview Section */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-16 sm:pb-24">
          <div className="rounded-xl border border-border-subtle bg-surface-card p-2 sm:p-3">
            <div className="relative rounded-lg overflow-hidden border border-border-subtle bg-surface aspect-[16/10]">
              <picture>
                <source
                  srcSet={
                    theme === 'dark'
                      ? '/screenshots/overview-1440-dark.webp'
                      : '/screenshots/overview-1440-light.webp'
                  }
                  type="image/webp"
                />
                <img
                  src={
                    theme === 'dark'
                      ? '/screenshots/overview-1440-dark.png'
                      : '/screenshots/overview-1440-light.png'
                  }
                  alt="Homie SmartSpace Dashboard Overview showing device status cards, energy telemetry, and environment gauges"
                  loading="lazy"
                  width={1440}
                  height={900}
                  className="w-full h-full object-cover object-top"
                />
              </picture>
            </div>
          </div>
        </section>

        {/* Five Screenshot Feature Sections (Alternating Left & Right) */}
        <section
          id="features"
          className="scroll-mt-20 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-border-subtle"
        >
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-16 sm:mb-20">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
              Engineered for Complete IoT Clarity
            </h2>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Explore the five core feature modules designed for responsive smart home control and real-time telemetry observation.
            </p>
          </div>

          <div className="space-y-16 sm:space-y-24">
            {FEATURE_SECTIONS.map((section, index) => {
              const isEven = index % 2 === 1;
              return (
                <div
                  key={section.badge}
                  className={`flex flex-col ${
                    isEven ? 'lg:flex-row-reverse' : 'lg:flex-row'
                  } items-center gap-8 lg:gap-12`}
                >
                  {/* Screenshot Container */}
                  <div className="flex-1 w-full rounded-xl border border-border-subtle bg-surface-card p-2 sm:p-3">
                    <div className="relative rounded-lg overflow-hidden border border-border-subtle bg-surface aspect-[16/10]">
                      <picture>
                        <source
                          srcSet={
                            theme === 'dark'
                              ? section.screenshotDarkWebp
                              : section.screenshotLightWebp
                          }
                          type="image/webp"
                        />
                        <img
                          src={
                            theme === 'dark'
                              ? section.screenshotDarkPng
                              : section.screenshotLightPng
                          }
                          alt={section.altText}
                          loading="lazy"
                          width={1440}
                          height={900}
                          className="w-full h-full object-cover object-top"
                        />
                      </picture>
                    </div>
                  </div>

                  {/* Descriptive Text (2 or 3 plain sentences) */}
                  <div className="flex-1 space-y-3">
                    <span className="inline-block text-xs font-semibold uppercase tracking-wider text-accent px-2.5 py-1 rounded bg-accent-subtle/40 border border-accent/20">
                      {section.badge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-text">
                      {section.title}
                    </h3>
                    <div className="space-y-2 text-xs sm:text-sm text-text-muted leading-relaxed">
                      {section.sentences.map((sentence, sIdx) => (
                        <p key={sIdx}>{sentence}</p>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="scroll-mt-20 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto border-t border-border-subtle"
        >
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
              How the Simulation Works
            </h2>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Everything runs locally in your browser with zero server setup or friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg border border-border-subtle bg-surface space-y-4">
              <div className="w-7 h-7 rounded-md bg-surface-elevated border border-border-subtle text-accent font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="font-semibold text-sm text-text">Launch the Demo</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Start instantly with a single click. No credit card, no registration, and no external API keys required.
              </p>
            </div>

            <div className="p-6 rounded-lg border border-border-subtle bg-surface space-y-4">
              <div className="w-7 h-7 rounded-md bg-surface-elevated border border-border-subtle text-accent font-bold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="font-semibold text-sm text-text">Control & Automate</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Toggle lighting fixtures, adjust thermostat targets, and test dry-run automations with optimistic feedback.
              </p>
            </div>

            <div className="p-6 rounded-lg border border-border-subtle bg-surface space-y-4">
              <div className="w-7 h-7 rounded-md bg-surface-elevated border border-border-subtle text-accent font-bold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="font-semibold text-sm text-text">Inspect Real-Time Logs</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Watch simulated wattage react to device states, review power anomalies, and audit thousands of virtual log entries.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="scroll-mt-20 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-border-subtle"
        >
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Clear answers regarding hardware compatibility, simulation mechanics, and data storage.
            </p>
          </div>

          <div className="space-y-4">
            <details className="group rounded-lg border border-border-subtle bg-surface p-5 transition-colors [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-sm text-text focus-ring rounded-md">
                <span>What is Homie SmartSpace?</span>
                <span className="ml-4 shrink-0 text-text-muted transition-transform group-open:rotate-180">
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-3 text-xs text-text-muted leading-relaxed border-t border-border-subtle/60 pt-3">
                Homie SmartSpace is a modern smart home and IoT control dashboard built with React, TypeScript,
                and Tailwind CSS. It demonstrates real-time telemetry processing, deterministic state transitions,
                responsive device controls, and energy analytics entirely in the browser.
              </p>
            </details>

            {/* Exact Required FAQ 1 */}
            <details className="group rounded-lg border border-border-subtle bg-surface p-5 transition-colors [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-sm text-text focus-ring rounded-md">
                <span>Does it control real devices?</span>
                <span className="ml-4 shrink-0 text-text-muted transition-transform group-open:rotate-180">
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-3 text-xs text-text-muted leading-relaxed border-t border-border-subtle/60 pt-3">
                Not yet. This version runs on sample home data so you can try every control. Connecting real hardware is not part of this build.
              </p>
            </details>

            {/* Exact Required FAQ 2 */}
            <details className="group rounded-lg border border-border-subtle bg-surface p-5 transition-colors [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-sm text-text focus-ring rounded-md">
                <span>Do I need an account?</span>
                <span className="ml-4 shrink-0 text-text-muted transition-transform group-open:rotate-180">
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-3 text-xs text-text-muted leading-relaxed border-t border-border-subtle/60 pt-3">
                No. Open the demo and everything works in your browser.
              </p>
            </details>

            <details className="group rounded-lg border border-border-subtle bg-surface p-5 transition-colors [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-sm text-text focus-ring rounded-md">
                <span>Where is my configuration stored?</span>
                <span className="ml-4 shrink-0 text-text-muted transition-transform group-open:rotate-180">
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-3 text-xs text-text-muted leading-relaxed border-t border-border-subtle/60 pt-3">
                Settings are saved in this browser only. All customized automation rules, scheduled timers, device state updates, and user preferences are
                saved locally using standard LocalStorage and never leave your computer.
              </p>
            </details>

            <details className="group rounded-lg border border-border-subtle bg-surface p-5 transition-colors [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-sm text-text focus-ring rounded-md">
                <span>Which browsers and viewports are supported?</span>
                <span className="ml-4 shrink-0 text-text-muted transition-transform group-open:rotate-180">
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-3 text-xs text-text-muted leading-relaxed border-t border-border-subtle/60 pt-3">
                Homie SmartSpace is fully responsive and tested across mobile (375px+), tablet (768px+), and desktop (1440px+).
                It is supported on all modern evergreen browsers including Chrome, Edge, Safari, and Firefox.
              </p>
            </details>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
          <div className="p-8 sm:p-10 rounded-xl bg-surface border border-border-subtle text-center space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
              Ready to explore Homie SmartSpace?
            </h2>
            <p className="max-w-xl mx-auto text-xs sm:text-sm text-text-muted leading-relaxed">
              Jump straight into the live interactive dashboard or explore the source repository on GitHub.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/app')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold px-6 py-3 rounded-md bg-accent text-white dark:text-[#181816] hover:bg-accent-hover transition-all focus-ring active:translate-y-px"
              >
                <span>Open the demo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="https://github.com/shalinireddy67/Homie-SmartSpace"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold px-6 py-3 rounded-md border border-border-subtle bg-surface-card text-text hover:bg-surface-elevated transition-colors focus-ring"
              >
                <span>View on GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-surface py-10 px-4 sm:px-6 lg:px-8 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-text-muted">
          {/* Brand & Distinct Footer Disclosure Line */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span className="font-semibold text-text">{APP_NAME}</span>
            <span className="hidden sm:inline text-border-subtle">•</span>
            <span>{APP_TAGLINE}</span>
            <span className="hidden sm:inline text-border-subtle">•</span>
            <span className="text-[11px]">Homie SmartSpace is a sample-data smart home dashboard.</span>
          </div>

          {/* Links & Back to top */}
          <div className="flex items-center gap-6">
            <a
              href="https://github.com/shalinireddy67/Homie-SmartSpace"
              target="_blank"
              rel="noreferrer"
              className="hover:text-text transition-colors inline-flex items-center gap-1.5 focus-ring rounded-lg px-2 py-1"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="hover:text-text transition-colors inline-flex items-center gap-1 focus-ring rounded-lg px-2 py-1"
              aria-label="Back to top of page"
            >
              <span>Back to top</span>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-6 pt-6 border-t border-border-subtle/50 text-center text-[11px] text-text-muted/70">
          © {new Date().getFullYear()} {APP_NAME}. Built with React, TypeScript, and Tailwind CSS.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
