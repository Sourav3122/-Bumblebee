
'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from '@/components/ui/progress';
import { ThemeSwitcher } from '@/components/theme-switcher';
import Link from 'next/link';
import { Shield, Home } from 'lucide-react';
import { BumblebeeLogo } from '@/components/icons';
import { TooltipProvider } from '@/components/ui/tooltip';


const data = [
  { name: 'Jan', 'Symptom Checks': 4000, 'User Queries': 2400 },
  { name: 'Feb', 'Symptom Checks': 3000, 'User Queries': 1398 },
  { name: 'Mar', 'Symptom Checks': 2000, 'User Queries': 9800 },
  { name: 'Apr', 'Symptom Checks': 2780, 'User Queries': 3908 },
  { name: 'May', 'Symptom Checks': 1890, 'User Queries': 4800 },
  { name: 'Jun', 'Symptom Checks': 2390, 'User Queries': 3800 },
];

export default function AdminDashboardPage() {
  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <div className="flex items-center gap-3">
              <BumblebeeLogo className="h-8 w-8" />
              <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">Bumblebee</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <ThemeSwitcher />
              <Button variant="ghost" size="icon" asChild>
                  <Link href="/">
                    <Home />
                    <span className="sr-only">Home</span>
                  </Link>
                </Button>
            </div>
          </header>
        <main className="flex-1 space-y-8 p-4 md:p-8">
          <div className="flex items-center justify-between space-y-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
              <p className="text-muted-foreground">
                Overview of the Bumblebee agent's performance.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">10,234</div>
                <p className="text-xs text-muted-foreground">+5% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Interactions</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">54,321</div>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">92.5%</div>
                <Progress value={92.5} className="mt-2 h-2" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Response Time</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1.2s</div>
                <p className="text-xs text-muted-foreground">-0.1s from last month</p>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Usage Statistics</CardTitle>
                <CardDescription>A summary of user interactions and queries.</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                          background: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: 'var(--radius)',
                        }}
                    />
                    <Legend />
                    <Bar dataKey="Symptom Checks" fill="hsl(var(--primary))" />
                    <Bar dataKey="User Queries" fill="hsl(var(--secondary))" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
