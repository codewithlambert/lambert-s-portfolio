import { useState } from "react";

const SEATS = ["you", "the kitchen", "the rider"];
// One order, moved along by whoever's turn it is. Each row: who acts, their button, then what all three screens say.
const STEPS: { who: number; button: string; says: [string, string, string] }[] = [
  { who: 0, button: "order the jollof, ₦5,000", says: ["you're hungry.", "no orders yet.", "no trips yet."] },
  { who: 1, button: "accept it", says: ["waiting for the kitchen to say yes.", "party jollof, for you.", "no trips yet."] },
  { who: 1, button: "it's ready", says: ["they're cooking.", "on the fire.", "a trip is coming up."] },
  { who: 2, button: "pick it up", says: ["your food is packed.", "waiting for the rider.", "one bag, ready at the kitchen."] },
  { who: 2, button: "hand it over", says: ["it's on the way to your gate.", "it has left.", "drive to the gate."] },
  { who: 0, button: "do it again", says: ["it's here. eat.", "sold. ₦4,500 of the ₦5,000 is yours.", "delivered."] },
];

export function OrderDemo() {
  const [at, setAt] = useState(0);
  const step = STEPS[at];
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3" aria-live="polite">
        {SEATS.map((seat, i) => {
          const turn = step.who === i;
          return (
            <div key={seat} className={`flex min-h-[10.5rem] flex-col rounded-3xl p-5 transition-colors duration-300 sm:min-h-[21rem] lg:p-7 ${turn ? "bg-[#ffcf8f] text-[#3a0d04]" : "bg-[#3a0d04] text-[#ffe3bd]"}`}>
              <p className="font-semibold opacity-80">{seat}</p>
              <p className="mt-3 text-2xl font-bold leading-[1.08] tracking-[-0.035em] lg:text-[2rem]">{step.says[i]}</p>
              {turn && (
                <button type="button" onClick={() => setAt((at + 1) % STEPS.length)} className="mt-auto w-full rounded-full bg-[#3a0d04] px-4 py-3.5 font-semibold text-white hover:bg-black">
                  {step.button}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-5 text-sm opacity-85">how an order moves on cha chow, in small. nobody gets charged here.</p>
    </div>
  );
}
