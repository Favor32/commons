import Link from "next/link";
import { Mark } from "./mark";
import { SignInButton } from "./sign-in-button";
import { WalletConnectButton } from "./wallet-connect-button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-paper/95 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-12">
        <Link href="/" className="flex items-center gap-2.5">
          <Mark />
          <span className="font-serif text-2xl font-semibold tracking-tight text-amethyst sm:text-3xl">
            commons
          </span>
        </Link>
        <nav className="hidden gap-8 text-sm text-ink/70 md:flex">
          <Link href="/#parts" className="hover:text-amethyst">The five parts</Link>
          <Link href="/market" className="hover:text-amethyst">Market</Link>
          <Link href="/orders" className="hover:text-amethyst">Orders</Link>
          <Link href="/learn" className="hover:text-amethyst">Learn</Link>
          <Link href="/profile" className="hover:text-amethyst">Profile</Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <SignInButton />
          <WalletConnectButton />
        </div>
      </div>
    </header>
  );
}