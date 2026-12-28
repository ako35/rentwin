import { lazy } from "react";

// Every deploy replaces the hashed page chunks, so a tab still running the
// previous build asks for a file that no longer exists as soon as it opens a
// page it hasn't loaded yet. Fetch the current build by reloading, once: the
// mark lives in this history entry, so a chunk that keeps failing surfaces as
// an error instead of a reload loop. Crawlers drop such state between loads
// and would loop, so they never reload.
const MARK = "rentwinChunkReload";
const CRAWLER = /bot|crawl|spider/i;

export const reloadOnce = (win = window) => {
  if (CRAWLER.test(win.navigator.userAgent) || win.history.state?.[MARK]) return false;
  win.history.replaceState({ ...win.history.state, [MARK]: true }, "");
  win.location.reload();
  return true;
};

// React.lazy for a route's page. While the reload is on its way the promise
// stays pending, so the visitor keeps seeing the loading screen.
export const lazyPage = (load) =>
  lazy(() =>
    load().catch((error) => {
      if (reloadOnce()) return new Promise(() => {});
      throw error;
    })
  );
