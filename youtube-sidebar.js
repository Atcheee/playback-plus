(() => {
  "use strict";

  const settingsContext = PlaybackPlusSettings;
  if (settingsContext.install && !settingsContext.install("youtube-sidebar")) return;

  const ROOTS = "ytd-mini-guide-renderer, ytd-guide-renderer";
  const ENTRIES = "ytd-mini-guide-entry-renderer, ytd-guide-entry-renderer, yt-guide-entry-view-model";
  const COLLAPSIBLE = "ytd-guide-collapsible-section-entry-renderer";
  const HIDDEN = "playback-plus-sidebar-hidden";
  const LARGE_ICONS = "playback-plus-large-icons";
  const SHORTCUT = "playback-plus-watch-later";
  const HEADINGS = 'h2, h3, [role="heading"], #header, #guide-section-title';
  let enabled = false;
  let hideShorts = false;
  let moveWatchLater = false;
  let queued = false;

  function destination(link) {
    try {
      const url = new URL(link.getAttribute("href"), location.href);
      return url.origin === location.origin ? url : null;
    } catch { return null; }
  }

  function setHidden(entry, hidden) {
    if (entry.classList.contains(HIDDEN) !== hidden) entry.classList.toggle(HIDDEN, hidden);
  }

  function createShortcut(compact, label) {
    // A plain link avoids cloning Polymer elements and their private renderer data.
    const link = document.createElement("a");
    link.className = SHORTCUT;
    link.classList.toggle("playback-plus-watch-later-compact", compact);
    link.href = "/playlist?list=WL";
    link.title = label;
    link.setAttribute("aria-label", label);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", "M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 110 18.001A9 9 0 0112 3Zm0 3a1 1 0 00-1 1v5.565l.485.292 3.33 2a1 1 0 001.03-1.714L13 11.435V7a1 1 0 00-1-1Z");
    svg.appendChild(path);
    const text = document.createElement("span");
    text.textContent = label;
    link.append(svg, text);
    return link;
  }

  function updateSidebar() {
    if (settingsContext.isActive?.() === false) return;
    queued = false;
    const entries = [...document.querySelectorAll(ENTRIES)];
    const watchLater = entries.filter(entry => [...entry.querySelectorAll("a[href]")].some(link =>
      destination(link)?.pathname === "/playlist" && destination(link)?.searchParams.get("list") === "WL"));
    const sourceLink = watchLater[0]?.querySelector("a[href]");
    const label = sourceLink?.getAttribute("title") || sourceLink?.getAttribute("aria-label") ||
      watchLater[0]?.querySelector(".title, yt-formatted-string")?.textContent.trim() || "Watch later";
    let hasShortcut = false;

    for (const root of document.querySelectorAll(ROOTS)) {
      if (root.matches("ytd-mini-guide-renderer") && root.classList.contains(LARGE_ICONS) !== enabled) {
        root.classList.toggle(LARGE_ICONS, enabled);
      }
      const subscriptions = [...root.querySelectorAll("a[href]")].filter(link => destination(link)?.pathname === "/feed/subscriptions");
      // Expanded guides can link to Subscriptions from a section heading. That
      // heading is a horizontal row, not a container for navigation shortcuts.
      const subscription = subscriptions.find(link => !link.closest(HEADINGS)) || subscriptions[0];
      const entry = subscription?.closest(ENTRIES);
      // Current guides keep every row in one #items list and wrap
      // Subscriptions in a collapsible block whose header is that row.
      const collapsible = subscription?.closest(COLLAPSIBLE);
      const isCollapsibleHeader = collapsible && subscription.closest("#header")?.parentElement === collapsible;
      const heading = !isCollapsibleHeader && subscription?.closest(HEADINGS);
      const section = heading && subscription.closest("ytd-guide-section-renderer");
      const anchor = isCollapsibleHeader ? collapsible : heading ? section || heading : entry;
      // Older guides: join the section above the Subscriptions heading (after
      // Home and Shorts) so the row shares its padding and sits above the divider.
      const previous = section?.previousElementSibling;
      const host = previous?.matches("ytd-guide-section-renderer") && previous.querySelector("#items");
      let shortcut = root.querySelector(`.${SHORTCUT}`);
      if (!enabled || !moveWatchLater || !anchor?.parentElement) {
        shortcut?.remove();
        continue;
      }
      if (!shortcut) shortcut = createShortcut(root.matches("ytd-mini-guide-renderer"), label);
      if (host) {
        if (host.lastElementChild !== shortcut) host.append(shortcut);
      } else if (anchor.previousElementSibling !== shortcut) anchor.before(shortcut);
      if (shortcut.title !== label) {
        shortcut.title = label;
        shortcut.setAttribute("aria-label", label);
        shortcut.querySelector("span").textContent = label;
      }
      if (location.pathname === "/playlist" && new URL(location.href).searchParams.get("list") === "WL") {
        if (shortcut.getAttribute("aria-current") !== "page") shortcut.setAttribute("aria-current", "page");
      } else shortcut.removeAttribute("aria-current");
      hasShortcut = true;
    }

    // The expanded guide's Shorts row navigates via script and has no href, so
    // recognise it by the label the mini guide's /shorts/ link uses.
    const isShortsLink = link => /^\/shorts(?:\/|$)/.test(destination(link)?.pathname || "");
    const shortsLabels = new Set(["Shorts"]);
    for (const link of document.querySelectorAll(`:is(${ROOTS}) a[href]`)) {
      if (isShortsLink(link)) shortsLabels.add(link.getAttribute("title") || link.getAttribute("aria-label"));
    }
    for (const entry of entries) {
      const shorts = entry.closest(ROOTS) && [...entry.querySelectorAll("a")].some(link => link.hasAttribute("href")
        ? isShortsLink(link) : shortsLabels.has(link.getAttribute("title")));
      setHidden(entry, Boolean(enabled && ((hideShorts && shorts) || (hasShortcut && watchLater.includes(entry)))));
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    queueMicrotask(updateSidebar);
  }

  function init() {
    PlaybackPlusSettings.subscribe(settings => {
      enabled = settings.extensionEnabled && settings.youtubeEnabled;
      hideShorts = settings.hideShortsEnabled;
      moveWatchLater = settings.youtubeWatchLaterShortcutEnabled;
      schedule();
    });
    new MutationObserver(mutations => {
      if (mutations.some(mutation => {
        const target = mutation.target instanceof Element ? mutation.target : mutation.target.parentElement;
        return target?.closest(`${ROOTS}, ${ENTRIES}`) || [...mutation.addedNodes].some(node =>
          node instanceof Element && (node.matches(`${ROOTS}, ${ENTRIES}`) || node.querySelector(`${ROOTS}, ${ENTRIES}`)));
      })) schedule();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["href", "title", "aria-label"] });
    document.addEventListener("yt-navigate-finish", schedule);
    window.addEventListener("popstate", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
