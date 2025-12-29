
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Calculator, LoaderCircle, Plus, Equal } from 'lucide-react';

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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { getSum } from '@/app/actions';

const formSchema = z.object({
  num1: z.coerce.number(),
  num2: z.coerce.number(),
});

type FormValues = z.infer<typeof formSchema>;

export function SumCalculator() {
  const { toast } = useToast();
  const [sumResult, setSumResult] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      num1: 0,
      num2: 0,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setSumResult(null);

    const result = await getSum(values);

    if (result.success && result.data) {
      setSumResult(result.data.sum);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'An unknown error occurred.',
      });
    }

    setIsSubmitting(false);
  };

  return (
    <div className="space-y-4">
        <h2 className="text-2xl font-bold">Sum Calculator</h2>
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-6 w-6 text-primary" />
              Sum Function
            </CardTitle>
            <CardDescription>Enter two numbers to calculate their sum using the API.</CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                    <FormField
                      control={form.control}
                      name="num1"
                      render={({ field }) => (
                        <FormItem className="w-full">
                          <FormLabel>Number 1</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Plus className="h-6 w-6 text-muted-foreground mt-8"/>
                     <FormField
                      control={form.control}
                      name="num2"
                      render={({ field }) => (
                        <FormItem className="w-full">
                          <FormLabel>Number 2</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                 {sumResult !== null && (
                  <div className="flex items-center justify-center gap-4 pt-4">
                    <Equal className="h-6 w-6 text-muted-foreground"/>
                    <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        <p className="text-sm text-primary font-semibold mb-1">Result</p>
                        <p className="font-bold text-4xl text-primary">{sumResult}</p>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <>Calculate Sum</>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
    </div>
  );
}
