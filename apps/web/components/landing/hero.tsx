import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";
import { buttonClasses } from "@/components/ui/button";
import { HeroMock } from "@/components/landing/hero-mock";

export function Hero() {
  return (
    <header id="top" className="border-b border-line">
      <Container className="grid items-center gap-11 pt-[84px] pb-16 min-[920px]:grid-cols-[1.04fr_0.96fr] min-[920px]:gap-14">
        <div>
          <Eyebrow>AI interviewer</Eyebrow>
          <h1 className="serif mt-[18px] mb-[22px] text-[44px] text-ink min-[920px]:text-[60px]">
            Practice the interview{" "}
            <em className="italic text-accent">out loud.</em>
            <br />
            Then pass the real one.
          </h1>
          <p className="mb-7 max-w-[520px] text-lg text-ink-soft">
            Upload your CV and Havins Technology runs a real voice mock
            interview based on it — then shows you exactly what to fix.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/setup" className={buttonClasses()}>
              Start free
            </Link>
          </div>
        </div>

        <Reveal>
          <HeroMock />
        </Reveal>
      </Container>
    </header>
  );
}
