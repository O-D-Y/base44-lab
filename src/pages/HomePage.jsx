import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  const modules = [
    {
      title: "Stretch Goals",
      description: "Goal tracking with hero cards, rails, and admin editor",
      status: "Ready",
      links: [
        { label: "Preview", href: "/stretch-goals" },
        { label: "Editor", href: "/stretch-goals/editor" },
      ],
    },
    {
      title: "Subscription Plans",
      description: "Pricing cards, account management, and admin interface",
      status: "Ready",
      links: [
        { label: "Pricing", href: "/subscription-plans/pricing" },
        { label: "Account", href: "/subscription-plans/account" },
        { label: "Admin", href: "/subscription-plans/admin" },
      ],
    },
    {
      title: "Particle Canvas",
      description: "Interactive particle effects with text and image sampling",
      status: "WIP",
      links: [
        { label: "Demo", href: "/particle-canvas" },
      ],
    },
    {
      title: "Eyes Follow Cursor",
      description: "Animated eyes that track mouse movement",
      status: "WIP",
      links: [
        { label: "Demo", href: "/eyes" },
      ],
    },
    {
      title: "Scratch Off",
      description: "Scratch card interaction with canvas",
      status: "WIP",
      links: [
        { label: "Demo", href: "/scratch-off" },
      ],
    },
    {
      title: "Coin Flip",
      description: "Realistic coin flip animation with physics",
      status: "WIP",
      links: [
        { label: "Demo", href: "/coin-flip" },
      ],
    },
  ];

  return (
    <div className="container mx-auto max-w-6xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Base44 Lab</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          React component playground for prototyping modules before importing into Base44
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <Card key={module.title}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle>{module.title}</CardTitle>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                    module.status === "Ready"
                      ? "bg-green-500/10 text-green-700 dark:text-green-300"
                      : "bg-yellow-500/10 text-yellow-700 dark:text-yellow-300"
                  }`}
                >
                  {module.status}
                </span>
              </div>
              <CardDescription>{module.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {module.links.map((link) => (
                  <Button key={link.href} asChild variant="outline" size="sm">
                    <Link to={link.href}>
                      {link.label}
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Module Architecture</CardTitle>
          <CardDescription>
            All modules follow Base44's structure with core/tooling separation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold">Core Components</h3>
              <p className="text-muted-foreground">
                Embeddable UI exported from <code className="rounded bg-muted px-1">components/&#123;module&#125;/index.js</code>
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Tooling Layer</h3>
              <p className="text-muted-foreground">
                Admin/editor tools in <code className="rounded bg-muted px-1">components/&#123;module&#125;/tooling/</code>
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Demo Pages</h3>
              <p className="text-muted-foreground">
                Preview screens in <code className="rounded bg-muted px-1">pages/</code> for testing and screenshots
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
