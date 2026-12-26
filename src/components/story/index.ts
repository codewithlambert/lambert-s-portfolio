import type { StoryData } from "./Story";
import { ada } from "./ada";
import { bahdel } from "./bahdel";
import { chachow } from "./chachow";
import { haise } from "./haise";
import { lynktern } from "./lynktern";
import { pidgin } from "./pidgin";
import { aesthura, classiq, logbook, nxlstchz, shipixa } from "./small";

/** By project slug. */
export const STORIES: Record<string, StoryData> = {
  lynktern,
  "naija-pidgin-lm": pidgin,
  haise,
  "cha-chow": chachow,
  "ada-atelier": ada,
  bahdel,
  "ai-siwes-logbook-generator": logbook,
  aesthura,
  shipixa,
  "classiq-store": classiq,
  nxlstchz,
};
