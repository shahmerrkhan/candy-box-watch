import { Catches } from '../landing/Catches';
import { Closing } from '../landing/Closing';
import { Hero } from '../landing/Hero';
import { HowItWorks } from '../landing/HowItWorks';

export function Landing() {
  return (
    <main className="landing">
      <Hero />
      <HowItWorks />
      <Catches />
      <Closing />
    </main>
  );
}
