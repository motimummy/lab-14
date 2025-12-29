import { PricePilotDashboard } from '@/components/price-pilot-dashboard';
import { Ticket } from 'lucide-react';

export default function Home() {
  return (
    <main className="bg-background min-h-screen">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <header className="mb-8 flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-3 rounded-lg shadow-md">
            <Ticket className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-headline text-foreground">
              Price Pilot
            </h1>
            <p className="text-muted-foreground">
              Dynamic ticket pricing powered by AI
            </p>
          </div>
        </header>
        <PricePilotDashboard />
      </div>
    </main>
  );
}
