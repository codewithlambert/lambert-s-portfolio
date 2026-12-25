import { renderToString } from "react-dom/server";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { getRouter } from "./router";
import { PROJECTS } from "./lib/projects";

export const PATHS = [
  "/",
  "/work",
  "/motion",
  "/services",
  "/about",
  "/resume",
  "/contact",
  ...PROJECTS.map((p) => `/work/${p.slug}`),
];

/** Renders one page to HTML at build time, with the title and description its route declares. */
export async function render(path: string) {
  const router = getRouter();
  router.update({ ...router.options, history: createMemoryHistory({ initialEntries: [path] }) });
  await router.load();

  const html = renderToString(<RouterProvider router={router} />);
  const meta = router.state.matches.flatMap((m) => (m.meta ?? []) as Record<string, string>[]);
  const last = (test: (m: Record<string, string>) => boolean) => [...meta].reverse().find((m) => m && test(m));
  return {
    html,
    title: last((m) => "title" in m)?.title,
    description: last((m) => m.name === "description")?.content,
  };
}
