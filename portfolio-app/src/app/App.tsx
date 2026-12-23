/*
 * App.tsx — the COMPOSITION ROOT (the app shell).
 *
 * Its only job is to wire the pieces together:
 *   - decide the current route (useHashRoute) and set up all motion
 *     (useInteractions),
 *   - render the persistent chrome: background effects, navbar, ticker, footer,
 *   - render the current page from the route registry, inside an ErrorBoundary,
 *   - show the intro loader on first load.
 *
 * Everything with real logic lives elsewhere (hooks/, components/, features/).
 */
import React from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import { portfolioData, navItems } from 'content/portfolio';
import { RouteKey } from 'types';
import { useHashRoute } from 'hooks/useHashRoute';
import { useInteractions } from 'hooks/useInteractions';
import { useTheme } from 'hooks/useTheme';
import { prefersReducedMotion } from 'lib/env';
import { pageRenderers } from 'app/routes';
import ErrorBoundary from 'components/ErrorBoundary';
import Intro, { IntroVariant } from 'components/effects/Intro';
import PageScan from 'components/effects/PageScan';
import BackgroundFx from 'components/effects/BackgroundFx';
import HeroTicker from 'components/effects/HeroTicker';
import Navbar from 'components/layout/Navbar';
import Footer from 'components/layout/Footer';
import PageTransition from 'components/effects/PageTransition';
import CompanionCharacter from 'components/effects/CompanionCharacter';
import { CompanionProvider } from 'hooks/interactions/CompanionContext';
import { useCompanionBehavior } from 'hooks/interactions/useCompanionBehavior';
import { applyCompanionSizeCssVar } from 'lib/companionConfig';

// The FULL intro plays once per browser session; later reloads in the same
// session get the QUICK version. No intro at all under reduced-motion.
const initialIntroVariant = (): IntroVariant | null => {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return null;
  }
  try {
    return sessionStorage.getItem('introSeen') ? 'quick' : 'full';
  } catch {
    return 'full';
  }
};

// index.html's title — what Home keeps; other pages get "<Page> — <name>".
const HOME_TITLE = typeof document === 'undefined' ? '' : document.title;

// Pages that get the scan effect — on first load AND when navigated to.
const SCAN_ROUTES: RouteKey[] = ['home', 'skills', 'contact'];

// One scan run: `id` keys the overlay so each navigation restarts it fresh;
// `running` is false while the initial-load scan waits for the intro curtains.
type ScanRun = { id: number; variant: IntroVariant; running: boolean };

/** Reads the roaming companion's state machine and renders it. Split out so
 * AppShell's existing responsibilities stay uncluttered; needs to be inside
 * CompanionProvider (see the App wrapper below) to read the talking handoff.
 * Takes no route prop — route-travel theming is cut, and context beats are
 * wired per-page via CompanionContext, not through this component. */
const CompanionRoamer: React.FC = () => {
  const { enabled, behavior, gait, idleSub, x, y, facing, walkArcRef, rootRef, perchScaleRef } =
    useCompanionBehavior();
  React.useEffect(() => {
    if (!enabled) return;
    return applyCompanionSizeCssVar(); // returns the resize-listener unsubscribe
  }, [enabled]);

  if (!enabled) return null;
  return (
    <CompanionCharacter
      behavior={behavior}
      gait={gait}
      idleSub={idleSub}
      x={x}
      y={y}
      facing={facing}
      walkArcRef={walkArcRef}
      rootRef={rootRef}
      perchScaleRef={perchScaleRef}
    />
  );
};

const AppShell: React.FC = () => {
  const [route, navigate] = useHashRoute('home');
  const [introVariant, setIntroVariant] = React.useState(initialIntroVariant);
  // Initial-load scan: armed (but not sweeping yet) when an intro plays and
  // the visitor lands on a scan-enabled page.
  const [scan, setScan] = React.useState<ScanRun | null>(() =>
    introVariant && SCAN_ROUTES.includes(route)
      ? { id: 0, variant: introVariant, running: false }
      : null
  );
  const scanIdRef = React.useRef(0);
  const { hero } = portfolioData;
  const { theme, toggle: toggleTheme } = useTheme();

  useInteractions(route);

  // Remember that this session has seen an intro, so the next load is quick.
  React.useEffect(() => {
    try {
      sessionStorage.setItem('introSeen', '1');
    } catch {
      /* private mode etc. — the full scan just plays again */
    }
  }, []);

  // Navigating INSIDE the site: entering a scan-enabled page plays a quick
  // scan over the freshly mounted content. Guarded by comparing the previous
  // route VALUE (not a run-once flag) so it skips the initial route — which
  // the intro-coupled scan above handles — and survives StrictMode's
  // double-invoked effects in development.
  const prevRoute = React.useRef(route);
  React.useEffect(() => {
    if (prevRoute.current === route) return;
    prevRoute.current = route;
    if (SCAN_ROUTES.includes(route) && !prefersReducedMotion()) {
      scanIdRef.current += 1;
      setScan({ id: scanIdRef.current, variant: 'quick', running: true });
    } else {
      setScan(null);
    }
  }, [route]);

  // As the intro curtains open: unpause the hero text and start the de-scan
  // sweep over the (still scanned-looking) page content.
  const releaseHero = React.useCallback(() => {
    document.documentElement.classList.remove('intro-active');
    setScan((s) => (s && !s.running ? { ...s, running: true } : s));
  }, []);

  const handleIntroDone = React.useCallback(() => {
    releaseHero();
    setIntroVariant(null);
  }, [releaseHero]);

  const handleScanDone = React.useCallback(() => setScan(null), []);

  // Safety net: never leave the hero paused if the intro doesn't unmount.
  React.useEffect(() => {
    if (!introVariant) document.documentElement.classList.remove('intro-active');
  }, [introVariant]);

  // On RELOAD, always start at the very top. Browsers default to
  // scrollRestoration:'auto', which restores the last scroll position on
  // reload — with the pinned cinematic intro that drops you mid-animation and
  // looks broken. Take manual control and jump to top once at mount.
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    } catch {
      /* older browsers: nothing to do */
    }
    window.scrollTo(0, 0);

    // The React bundle has booted — cancel index.html's "force-reveal all
    // content" safety net (it exists only for a stalled/failed JS boot). Left
    // running, its fixed timer would fire while the visitor is still in the
    // pinned cinematic intro and slap `reveal-fallback` on the root, which
    // `opacity:1 !important; transform:none !important`s EVERY [data-reveal] and
    // kills the scroll-in pop animations on all the cards below the fold.
    const w = window as Window & { __revealFallbackTimer?: number };
    if (w.__revealFallbackTimer !== undefined) {
      clearTimeout(w.__revealFallbackTimer);
      w.__revealFallbackTimer = undefined;
    }
  }, []);

  // Scroll to the top on every route change.
  React.useEffect(() => {
    if (typeof window.scrollTo !== 'function') return;
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  }, [route]);

  const isHome = route === 'home';
  const pageLabel = navItems.find((item) => item.route === route)?.label ?? '';

  // Hash routes all share index.html's <title>; name the tab after the page.
  React.useEffect(() => {
    document.title = isHome ? HOME_TITLE : `${pageLabel} — ${hero.name}`;
  }, [isHome, pageLabel, hero.name]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="app">
        {/* Keyboard users skip the nav. A button, not href="#main" — the hash
            IS the router, so a hash link would navigate Home. */}
        <button
          type="button"
          className="skip-link visually-hidden-focusable"
          onClick={() => document.getElementById('main')?.focus()}
        >
          Skip to content
        </button>
        {/* The load sequence: the brand intro plays; on scan-enabled pages the
            content behind it is veiled in a "scanned" look (PageScan), and as the
            curtains open a beam sweeps down resolving it to normal. Navigating to
            a scan-enabled page replays a quick scan (keyed by scan.id). */}
        {introVariant ? (
          <Intro variant={introVariant} onExitStart={releaseHero} onDone={handleIntroDone} />
        ) : null}
        {scan ? (
          <PageScan key={scan.id} variant={scan.variant} running={scan.running} onDone={handleScanDone} />
        ) : null}

        <BackgroundFx />

        <Navbar
          items={navItems}
          active={route}
          onNavigate={navigate}
          heroName={hero.name}
          theme={theme}
          onToggleTheme={toggleTheme}
          resumeUrl={hero.cvUrl}
          resumeFileName={hero.cvFileName}
        />

        {isHome ? <HeroTicker /> : null}

        <main id="main" className="page-shell" tabIndex={-1}>
          {/* Home's <h1> is the hero name; the standalone pages open with an h2
              section title, so give each one a real (screen-reader) h1. */}
          {isHome ? null : <h1 className="visually-hidden">{`${pageLabel} — ${hero.name}`}</h1>}
          <PageTransition route={route}>
            <ErrorBoundary key={route}>
              {pageRenderers[route]({ data: portfolioData, navigate })}
            </ErrorBoundary>
          </PageTransition>
        </main>

        {isHome ? <HeroTicker footer /> : null}

        <Footer name={hero.name} socials={portfolioData.socialMedia} variant={isHome ? 'landing' : 'normal'} />

        <CompanionRoamer />
      </div>
    </LazyMotion>
  );
};

const App: React.FC = () => (
  <CompanionProvider>
    <AppShell />
  </CompanionProvider>
);

export default App;
