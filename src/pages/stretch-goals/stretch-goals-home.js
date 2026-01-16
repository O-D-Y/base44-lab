import "../styles/globals.css";

import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, TrendingUp, Calendar, Sparkles, Lock, Zap } from "lucide-react";

export default function StretchGoalsHomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center space-y-6 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-primary/5 text-primary text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            For creators building in public
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Stretch Goals
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A beautiful, local-first goal tracking system that keeps you focused on 
            <span className="font-semibold text-foreground"> one active goal</span> at a time, 
            while celebrating wins and keeping your next milestones visible.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Button asChild size="lg" className="rounded-full">
              <Link to={createPageUrl("StretchGoals")}>
                <Target className="h-5 w-5 mr-2" />
                View Your Goals
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link to={createPageUrl("StretchGoalsLab")}>
                Manage Goals
              </Link>
            </Button>
          </div>
        </div>

        {/* What It Is */}
        <div className="mb-16">
          <Card className="rounded-2xl shadow-lg border-2">
            <CardContent className="p-8 md:p-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold">What are Stretch Goals?</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Stretch Goals is a focused goal-tracking system designed for creators, makers, and 
                    builders who work in public. Instead of overwhelming you with dozens of goals, 
                    it keeps exactly <span className="font-semibold text-foreground">one goal active</span> at a time.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Track your progress, celebrate completed milestones, and always know what's next. 
                    Perfect for YouTubers tracking subscribers, newsletter writers growing their list, 
                    or any creator with measurable milestones.
                  </p>
                </div>
                
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-8 border">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-background rounded-xl border">
                      <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                        <span className="text-emerald-600 font-bold text-sm">✓</span>
                      </div>
                      <div className="text-sm">
                        <div className="font-medium">100 subscribers</div>
                        <div className="text-xs text-muted-foreground">Completed</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-xl border-2 border-primary/30">
                      <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                        <Target className="h-5 w-5 text-primary-foreground" />
                      </div>
                      <div className="text-sm">
                        <div className="font-semibold">1,000 subscribers</div>
                        <div className="text-xs text-muted-foreground">Active - 73% complete</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl border opacity-60">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-muted-foreground text-sm">→</span>
                      </div>
                      <div className="text-sm">
                        <div className="font-medium">10,000 subscribers</div>
                        <div className="text-xs text-muted-foreground">Upcoming</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Key Features */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-3">Key Features</h2>
            <p className="text-muted-foreground">Everything you need to track and celebrate your progress</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">One Active Goal</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Stay focused with exactly one active goal at a time. When completed, 
                the next goal is automatically promoted to keep you moving forward.
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-3">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Linked Metrics</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Connect goals to real metrics (like subscribers or revenue). Progress 
                updates automatically based on your actual numbers.
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-3">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">Standalone Goals</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Create custom goals that aren't tied to metrics. Perfect for 
                one-off milestones like "Launch product" or "Write 10 posts".
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-3">
                  <Zap className="h-6 w-6 text-emerald-600" />
                </div>
                <CardTitle className="text-lg">Auto-Completion</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Goals automatically mark as completed when you hit the target. 
                Celebrate wins without manual updates.
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center mb-3">
                  <Lock className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="text-lg">Local-First</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                All data is stored in your browser's localStorage. No server needed, 
                instant loading, and works offline.
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center mb-3">
                  <Sparkles className="h-6 w-6 text-pink-600" />
                </div>
                <CardTitle className="text-lg">Bento Design</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Premium SaaS aesthetic with soft shadows, rounded cards, and clean 
                typography. Beautiful by default.
              </CardContent>
            </Card>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <Card className="rounded-2xl shadow-lg">
            <CardHeader className="text-center border-b">
              <CardTitle className="text-2xl">How It Works</CardTitle>
              <p className="text-sm text-muted-foreground">Simple workflow, powerful results</p>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold">
                    1
                  </div>
                  <h3 className="font-semibold">Create Goals</h3>
                  <p className="text-sm text-muted-foreground">
                    Head to the Editor and create your goals. Choose to link them to metrics 
                    (auto-progress) or make them standalone (manual tracking).
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold">
                    2
                  </div>
                  <h3 className="font-semibold">Set One Active</h3>
                  <p className="text-sm text-muted-foreground">
                    Pick your current focus goal. The system enforces exactly one active goal, 
                    keeping you laser-focused on what matters now.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold">
                    3
                  </div>
                  <h3 className="font-semibold">Track & Celebrate</h3>
                  <p className="text-sm text-muted-foreground">
                    Watch your progress on the main page. When you hit the target, the goal 
                    auto-completes and the next one becomes active.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started */}
        <div className="mb-16">
          <Card className="rounded-2xl shadow-lg border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="p-8 md:p-12">
              <div className="max-w-3xl mx-auto text-center space-y-6">
                <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
                <p className="text-lg text-muted-foreground">
                  Your first goals are already loaded as samples. Check them out on the main page, 
                  or jump into the Editor to customize everything.
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                  <Button asChild size="lg" className="rounded-full w-full sm:w-auto">
                    <Link to={createPageUrl("StretchGoals")}>
                      <Target className="h-5 w-5 mr-2" />
                      View Your Goals
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="rounded-full w-full sm:w-auto">
                    <Link to={createPageUrl("StretchGoalsLab")}>
                      Open Editor
                    </Link>
                  </Button>
                </div>

                <div className="pt-6 border-t">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Pro tip:</span> Toggle "Admin mode" 
                    in the Editor to unlock full editing capabilities. The demo comes with local role 
                    switching via localStorage.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Use Cases */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-3">Perfect For</h2>
            <p className="text-muted-foreground">Creators, makers, and builders of all kinds</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Content Creators</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>Track subscriber milestones, view counts, or follower growth.</p>
                <p className="text-xs">Example: "Hit 1K subscribers → 10K → 100K"</p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Newsletter Writers</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>Grow your email list with clear, achievable targets.</p>
                <p className="text-xs">Example: "Reach 500 subscribers → 2K → 10K"</p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Indie Hackers</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>Track MRR, user signups, or product launches.</p>
                <p className="text-xs">Example: "$1K MRR → $5K → $10K"</p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Open Source Maintainers</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>Set goals for stars, contributors, or issues closed.</p>
                <p className="text-xs">Example: "100 GitHub stars → 1K → 10K"</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Built with React, Tailwind CSS, and shadcn/ui. Data stored locally in your browser.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <Link to={createPageUrl("StretchGoals")} className="hover:text-foreground transition-colors">
              View Goals
            </Link>
            <Link to={createPageUrl("StretchGoalsLab")} className="hover:text-foreground transition-colors">
              Editor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}