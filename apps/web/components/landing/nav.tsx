import Link from "next/link";
import { features } from "@deepinterview/ee";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button";

export function Nav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-paper/80 backdrop-blur-md">
      <Container className="flex h-[66px] items-center justify-between">
        <a
          href="#top"
          className="text-[17px] font-semibold tracking-[-0.01em]"
        >
          Havins Technology
        </a>

        <div className="flex items-center gap-3.5">
          {features.auth ? (
            <Link
              href="/login"
              className="text-[14.5px] text-ink-soft hover:text-ink"
            >
              Sign in
            </Link>
          ) : null}
          <Link href="/setup" className={buttonClasses()}>
            Start free
          </Link>
        </div>
      </Container>
    </nav>
  );
}
