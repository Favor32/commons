import { WalletConnectButton } from "./components/wallet-connect-button";
import { SignInButton } from "./components/sign-in-button";
import { Mark } from "./components/mark";
import { SiteHeader } from "./components/site-header";

const pillars = [
  {
    n: "01",
    name: "Wallet",
    line: "Hold, send and receive money you can actually see.",
    points: ["SOL and USDC balances", "Send and receive with QR", "Clear receipts for every payment"],
    tone: "bg-amethyst text-paper",
    sub: "text-paper/75",
    rule: "border-paper/25",
  },
  {
    n: "02",
    name: "Marketplace",
    line: "Hire people you trust, or offer what you do.",
    points: ["Bakers, designers, tutors, repairs", "Agree price and currency up front", "Payment held safely until delivery"],
    tone: "bg-saffron text-ink",
    sub: "text-ink/75",
    rule: "border-ink/20",
  },
  {
    n: "03",
    name: "Communities",
    line: "Organise with the people around you.",
    points: ["Create and join communities", "Discussions and events", "Proposals and simple voting"],
    tone: "bg-lilac text-ink",
    sub: "text-ink/75",
    rule: "border-ink/20",
  },
  {
    n: "04",
    name: "Projects",
    line: "Fund things together, in the open.",
    points: ["Set a funding target", "Every contribution on record", "Clear rules on who can withdraw"],
    tone: "bg-plum text-paper",
    sub: "text-paper/75",
    rule: "border-paper/25",
  },
  {
    n: "05",
    name: "Identity and reputation",
    line: "A track record that belongs to you.",
    points: ["A public profile", "Completed work and contributions", "Credentials anyone can verify"],
    tone: "bg-sand text-ink",
    sub: "text-ink/75",
    rule: "border-ink/20",
  },
];

export default function Home() {
  return (
    <>
            <SiteHeader />

      <main className="flex-1">
        {/* HERO */}
        <section className="grid gap-12 px-6 py-16 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-24">
          <div className="lg:col-span-7">
            <p className="mb-6 text-xs uppercase tracking-widest text-saffron">
              Community. Work. Money.
            </p>
            <h1 className="text-6xl font-medium leading-[0.95] text-amethyst sm:text-8xl lg:text-9xl">
              Your community.
              <br />
              Your opportunities.
              <br />
              <span className="text-saffron">Your money.</span>
            </h1>
            <p className="mt-10 max-w-xl text-lg leading-8 text-ink/75">
              One place to pay, get paid, hire people you trust and build things
              together, without needing to know anything about crypto.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#parts"
                className="rounded-[10px] bg-amethyst px-7 py-3.5 text-sm font-medium text-paper transition-colors hover:bg-plum"
              >
                Explore the five parts
              </a>
              <a
                href="#trust"
                className="rounded-[10px] border border-amethyst px-7 py-3.5 text-sm font-medium text-amethyst transition-colors hover:bg-lilac"
              >
                How payments stay safe
              </a>
            </div>
          </div>

          {/* Sample confirm-payment screen */}
          <div className="lg:col-span-5 lg:pt-10">
            <div className="rounded-[14px] bg-amethyst p-8 text-paper">
              <p className="text-xs uppercase tracking-widest text-saffron">
                Sample screen
              </p>
              <h2 className="mt-2 text-3xl">Confirm payment</h2>
              <p className="money mt-8 font-serif text-6xl">
                25.00 <span className="text-2xl text-paper/70">USDC</span>
              </p>
              <dl className="mt-8 divide-y divide-paper/20 border-y border-paper/20 text-sm">
                {[
                  ["To", "Adaeze, home baker"],
                  ["For", "Two-tier cake"],
                  ["Network", "Solana Devnet"],
                  ["Held until", "You approve delivery"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-3">
                    <dt className="text-paper/70">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm leading-6 text-paper/75">
                You will always see exactly what you are approving, and the
                network fee, before anything happens.
              </p>
            </div>
          </div>
        </section>

        {/* FIVE PARTS */}
        <div id="parts">
          {pillars.map((p) => (
            <section key={p.n} className={p.tone}>
              <div className="grid gap-8 px-6 py-14 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-20">
                <div className="lg:col-span-4">
                  <span className="money font-serif text-xl opacity-70">{p.n}</span>
                  <h2 className="mt-2 text-5xl font-medium leading-none lg:text-6xl">
                    {p.name}
                  </h2>
                </div>
                <p className="font-serif text-3xl leading-tight lg:col-span-5 lg:text-4xl">
                  {p.line}
                </p>
                <ul className={`divide-y border-y lg:col-span-3 ${p.rule} ${p.rule.replace("border", "divide")}`}>
                  {p.points.map((pt) => (
                    <li key={pt} className={`py-3 text-sm ${p.sub}`}>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>

        {/* TRUST */}
        <section id="trust" className="px-6 py-16 lg:px-12 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <h2 className="text-5xl font-medium leading-none text-amethyst lg:col-span-4 lg:text-6xl">
              How payments stay safe
            </h2>
            <p className="text-lg leading-8 text-ink/75 lg:col-span-5">
              When you hire someone, your payment is held in a protected account
              that neither of you can touch alone. It is released to the seller
              only when you approve the work, and it comes back to you if the job
              is not delivered. We never ask for your secret words or keys.
            </p>
          </div>
        </section>
      </main>

      <footer className="bg-plum text-paper">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-8 lg:px-12">
          <div className="flex items-center gap-2.5">
            <Mark light />
            <span className="font-serif text-2xl">commons</span>
          </div>
          <p className="text-sm text-paper/70">
            In early development. Nothing here moves real money yet.
          </p>
        </div>
      </footer>
    </>
  );
}