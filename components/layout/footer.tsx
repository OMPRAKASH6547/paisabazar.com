import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-navy-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm text-white/70">{siteConfig.tagline}</p>
          <p className="mt-3 max-w-lg text-xs leading-5 text-white/50">{siteConfig.legal.notAWallet}</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Product</p>
          <div className="space-y-2 text-sm text-white/70">
            <Link className="block hover:text-white" href="/how-it-works">
              How it works
            </Link>
            <Link className="block hover:text-white" href="/become-a-provider">
              Become a provider
            </Link>
            <Link className="block hover:text-white" href="/faq">
              FAQs
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Trust</p>
          <div className="space-y-2 text-sm text-white/70">
            <Link className="block hover:text-white" href="/privacy">
              Privacy policy
            </Link>
            <Link className="block hover:text-white" href="/terms">
              Terms of use
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
        © {new Date().getFullYear()} MyPaisa.com · Discovery marketplace, not a bank or wallet.
      </div>
    </footer>
  );
}
