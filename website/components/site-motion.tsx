import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useRouter } from "next/router";
import { useContext, useEffect, useLayoutEffect, useRef } from "react";

import { HamburgerMenuContext } from "../context/hamburger-menu-context";

gsap.registerPlugin(ScrollTrigger);

const MotionAllowed = "(prefers-reduced-motion: no-preference)";

// The server has no layout to measure, and React warns about useLayoutEffect there.
const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// Anything marked data-reveal, and the items of a list marked data-reveal-group.
const RevealTargets = "[data-reveal], [data-reveal-group] > *";

const ease = "expo.out";

let current: Lenis | null = null;

// Scrolls to the top: glides with smooth scrolling on, jumps with reduced motion.
export const scrollToTop = () => {
  if (current) {
    current.scrollTo(0, { duration: 1.2, easing: gsap.parseEase("power3.inOut") });
  } else {
    window.scrollTo(0, 0);
  }
};

// Smooth scrolling and the scroll reveals for the whole site. Renders nothing:
// every page is complete without it, and it stays off for visitors who ask for
// reduced motion. Page intros rise in with CSS (globals.css), so they never
// wait for this script.
const SiteMotion = () => {
  const { asPath } = useRouter();
  const route = asPath.split("#")[0];
  const { isOpen } = useContext(HamburgerMenuContext);
  const lenis = useRef<Lenis | null>(null);

  // Eased wheel scrolling, on GSAP's clock so scroll and animation never drift
  // apart. Touch keeps the device's own scrolling.
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(MotionAllowed, () => {
      const instance = new Lenis({ lerp: 0.1 });
      lenis.current = current = instance;
      instance.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        instance.destroy();
        lenis.current = current = null;
      };
    });
    return () => media.revert();
  }, []);

  // The phone menu locks the page while it is open.
  useEffect(() => {
    if (isOpen) lenis.current?.stop();
    else lenis.current?.start();
  }, [isOpen]);

  // Links within the page you are on: jump links, and the logo, which goes to the top.
  useEffect(() => {
    // Runs before Next.js handles the click, which then leaves it alone.
    const onClick = (event: MouseEvent) => {
      if (
        !lenis.current ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank") return;
      if (link.origin !== location.origin || link.pathname !== location.pathname) return;
      if (link.search !== location.search) return;
      const target = link.hash
        ? document.getElementById(decodeURIComponent(link.hash.slice(1)))
        : null;
      if (link.hash && !target) return;
      event.preventDefault();
      if (link.hash !== location.hash)
        history.pushState(history.state, "", link.pathname + link.search + link.hash);
      // Keyboard and screen reader users continue from there.
      if (target && !target.matches("a, button, input, select, textarea, [tabindex]"))
        target.setAttribute("tabindex", "-1");
      lenis.current.scrollTo(target ?? 0, {
        duration: 1.2,
        easing: gsap.parseEase("power3.inOut"),
        onComplete: () => target?.focus({ preventScroll: true }),
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Each page. A layout effect, so hidden starting states are set before it paints.
  useBrowserLayoutEffect(() => {
    // Drop any leftover glide so it does not carry into the new page.
    lenis.current?.stop();
    if (!isOpen) lenis.current?.start();

    const main = document.querySelector("main");
    const media = gsap.matchMedia();
    media.add(MotionAllowed, () => {
      const hidden = new Set<HTMLElement>();

      const isBelow = (element: Element) =>
        element.getBoundingClientRect().top >= window.innerHeight;

      // Only what is still below the screen is hidden, then eased in as it
      // arrives. Opacity, not visibility, so the keyboard can still reach it.
      const hideBelow = (elements: HTMLElement[]) => {
        const below = elements.filter(
          (element) =>
            isBelow(element) &&
            !elements.some((other) => other !== element && other.contains(element))
        );
        if (!below.length) return;
        below.forEach((element) => hidden.add(element));
        gsap.set(below, { opacity: 0, y: 28 });
        ScrollTrigger.batch(below, {
          start: "top 92%",
          once: true,
          onEnter: (entered) => {
            entered.forEach((element) => hidden.delete(element as HTMLElement));
            gsap.to(entered, {
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease,
              stagger: 0.08,
              overwrite: true,
              clearProps: "opacity,transform",
            });
          },
        });
      };

      hideBelow(gsap.utils.toArray<HTMLElement>(RevealTargets));

      // Results that arrive later (filters, search, infinite scroll): what lands
      // on screen rises in at once, the rest waits for the scroll.
      const observer = new MutationObserver((records) => {
        const added: HTMLElement[] = [];
        records.forEach((record) =>
          record.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return;
            if (node.matches(RevealTargets)) added.push(node);
            else added.push(...node.querySelectorAll<HTMLElement>(RevealTargets));
          })
        );
        if (!added.length) return;
        const inView = added.filter((element) => !isBelow(element));
        if (inView.length)
          gsap.fromTo(
            inView,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease,
              stagger: 0.06,
              clearProps: "opacity,transform",
            }
          );
        hideBelow(added);
        ScrollTrigger.refresh();
      });
      if (main) observer.observe(main, { childList: true, subtree: true });

      // A focused element that is still hidden shows at once.
      const onFocus = (event: FocusEvent) => {
        const element = [...hidden].find((item) => item.contains(event.target as Node));
        if (!element) return;
        hidden.delete(element);
        gsap.to(element, {
          opacity: 1,
          y: 0,
          duration: 0.3,
          overwrite: true,
          clearProps: "opacity,transform",
        });
      };
      document.addEventListener("focusin", onFocus);

      // Fonts and images can move things after the first measure.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh, { once: true });

      return () => {
        observer.disconnect();
        document.removeEventListener("focusin", onFocus);
        window.removeEventListener("load", refresh);
      };
    });

    return () => media.revert();
    // isOpen is read only to keep a locked page locked; it should not rebuild.
  }, [route]);

  return null;
};

export default SiteMotion;
