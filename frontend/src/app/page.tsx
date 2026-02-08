import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between">
      <section className="w-full h-[90vh] flex flex-col items-center justify-center bg-secondary relative overflow-hidden text-center px-4">
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1515562141207-7a88fb0537219')] bg-cover bg-center" />
        
        <div className="z-10 max-w-4xl space-y-6">
          <h1 className="text-5xl md:text-7xl font-bold text-primary tracking-tight font-serif">
            Elegance Redefined
          </h1>
          <p className="text-xl md:text-2xl text-secondary-foreground/80 max-w-2xl mx-auto">
            Discover the finest jewelry with our AI-powered search experience.
          </p>
          <div className="flex gap-4 justify-center pt-8">
            <Link href="/discover">
              <Button variant="luxury" size="lg" className="text-lg px-8 py-6">
                Start Discovering
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent text-secondary-foreground border-primary/50 hover:bg-primary/10 hover:text-primary">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Carousel Section */}
      <section className="w-full py-20 px-4 md:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-primary font-serif">Featured Collections</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Handpicked pieces that define luxury and sophistication.</p>
        </div>
        
        <Carousel items={[
            {
              id: 1,
              title: "The Royal Collection",
              description: "Inspired by the queens of yore, crafted for the queens of today.",
              image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&q=80"
            },
            {
              id: 2,
              title: "Diamond Symphony",
              description: "A melody of light and brilliance in every cut.",
              image: "https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&q=80"
            },
            {
              id: 3,
              title: "Golden Hour",
              description: "Capture the warmth of the sun in stunning gold pieces.",
              image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&q=80"
            }
          ]} 
        />
      </section>
    </main>
  );
}
