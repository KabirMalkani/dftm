import { useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

export function TrackingModule() {
  const trackVisit = useMutation(api.domains.trackVisit);

  useEffect(() => {
    // Track current domain visit
    const currentDomain = window.location.hostname;
    if (currentDomain && currentDomain !== "localhost") {
      trackVisit({ domain: currentDomain });
    }

    // Listen for navigation events (for SPAs)
    const handleNavigation = () => {
      const domain = window.location.hostname;
      if (domain && domain !== "localhost") {
        trackVisit({ domain });
      }
    };

    // Listen for popstate events (back/forward navigation)
    window.addEventListener("popstate", handleNavigation);

    // For modern SPAs, we could also listen to pushstate/replacestate
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function(...args) {
      originalPushState.apply(history, args);
      setTimeout(handleNavigation, 0);
    };

    history.replaceState = function(...args) {
      originalReplaceState.apply(history, args);
      setTimeout(handleNavigation, 0);
    };

    return () => {
      window.removeEventListener("popstate", handleNavigation);
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }, [trackVisit]);

  return null; // This component doesn't render anything
}
