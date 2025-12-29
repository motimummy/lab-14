'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Clock,
  DollarSign,
  Info,
  LoaderCircle,
  Sparkles,
  TrendingUp,
  Users,
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getAISuggestion } from '@/app/actions';
import { type SuggestReasoningMultiplierOutput } from '@/ai/flows/suggest-reasoning-multiplier';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  basePrice: z.coerce.number().min(0, 'Base price must be positive.'),
  fees: z.coerce.number().min(0, 'Fees must be positive.'),
  marketTrends: z
    .string()
    .min(20, 'Please provide more detail on market trends (at least 20 characters).')
    .max(500, 'Market trends description is too long.'),
});

type FormValues = z.infer<typeof formSchema>;

export function PricePilotDashboard() {
  const { toast } = useToast();
  const [demand, setDemand] = useState(50);
  const [timing, setTiming] = useState(50);
  const [aiResult, setAiResult] = useState<SuggestReasoningMultiplierOutput | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      basePrice: 100,
      fees: 15,
      marketTrends: '',
    },
  });

  const { basePrice, fees } = form.watch();

  const baselinePrice = useMemo(() => (basePrice || 0) + (fees || 0), [basePrice, fees]);
  const finalPrice = useMemo(() => {
    if (!aiResult) return null;
    return baselinePrice * aiResult.suggestedMultiplier;
  }, [baselinePrice, aiResult]);

  const getFactorDescription = (value: number) => {
    if (value < 34) return 'Low';
    if (value < 67) return 'Medium';
    return 'High';
  };

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setAiResult(null);

    const aiInput = {
      marketTrends: values.marketTrends,
      eventDemand: getFactorDescription(demand),
      timingFactors: getFactorDescription(timing),
    };

    const result = await getAISuggestion(aiInput);

    if (result.success && result.data) {
      setAiResult(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'An unknown error occurred.',
      });
    }

    setIsSubmitting(false);
  };

  const formatCurrency = (value: number | null | undefined) => {
    if (value === null || value === undefined) return '$--.--';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full h-8 w-8 flex items-center justify-center font-bold text-sm">1</span>
                  Set Baseline Price
                </CardTitle>
                <CardDescription>Enter the core price components for your ticket.</CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="basePrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base Price</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input type="number" placeholder="100.00" className="pl-8" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fees"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Fees</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input type="number" placeholder="15.00" className="pl-8" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                   <span className="bg-primary text-primary-foreground rounded-full h-8 w-8 flex items-center justify-center font-bold text-sm">2</span>
                  Define Market Conditions
                </CardTitle>
                <CardDescription>Adjust factors that influence dynamic pricing and describe market sentiment.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-2">
                <div className="space-y-2">
                  <FormLabel className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Event Demand</FormLabel>
                  <div className="flex items-center gap-4">
                    <Slider value={[demand]} onValueChange={(v) => setDemand(v[0])} max={100} step={1} />
                    <span className="font-semibold text-primary w-16 text-center">{getFactorDescription(demand)}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <FormLabel className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Timing Factor</FormLabel>
                   <div className="flex items-center gap-4">
                    <Slider value={[timing]} onValueChange={(v) => setTiming(v[0])} max={100} step={1} />
                    <span className="font-semibold text-primary w-16 text-center">{getFactorDescription(timing)}</span>
                  </div>
                </div>
                <FormField
                  control={form.control}
                  name="marketTrends"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /> Market Trends</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., A major headliner was just announced, increasing hype. A competing festival was recently cancelled..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <Sparkles />
                    )}
                    Suggest Optimal Price
                  </Button>
              </CardFooter>
            </Card>

          </div>

          <div className="space-y-8 lg:sticky top-8">
            <Card className="bg-gradient-to-br from-card to-secondary/30">
              <CardHeader>
                <CardTitle>Price Summary</CardTitle>
                <CardDescription>Review the calculated price based on your inputs.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg border">
                  <p className="text-muted-foreground">Baseline Price</p>
                  <p className="font-bold text-lg">{formatCurrency(baselinePrice)}</p>
                </div>
                {aiResult && finalPrice !== null && (
                  <>
                  <div className="flex justify-between items-center p-3 rounded-lg border">
                    <p className="text-muted-foreground">AI Multiplier</p>
                    <p className="font-bold text-lg text-primary">{aiResult.suggestedMultiplier.toFixed(2)}x</p>
                  </div>
                  <Separator />
                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                    <p className="text-sm text-primary font-semibold mb-1">Final Suggested Price</p>
                    <p className="font-bold text-4xl text-primary">{formatCurrency(finalPrice)}</p>
                  </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary"/>AI-Powered Reasoning</CardTitle>
              </CardHeader>
              <CardContent className="min-h-[150px]">
                {isSubmitting ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                ) : aiResult ? (
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap">{aiResult.reasoning}</p>
                ) : (
                  <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                    <Info className="h-8 w-8 mb-2" />
                    <p>Your AI-powered pricing analysis will appear here after you request a suggestion.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </Form>
  );
}
