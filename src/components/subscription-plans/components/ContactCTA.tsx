import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { MessageCircle, Mail } from "lucide-react"
import { cn } from "@/lib/utils"

interface ContactCTAProps {
  className?: string
  variant?: "default" | "minimal"
}

export function ContactCTA({ className, variant = "default" }: ContactCTAProps) {
  if (variant === "minimal") {
    return (
      <div className={cn("text-center", className)}>
        <p className="text-sm text-muted-foreground">
          Need help choosing?{" "}
          <a
            href="mailto:sales@example.com"
            className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Talk to our team
          </a>
        </p>
      </div>
    )
  }

  return (
    <Card className={cn("bg-muted/30", className)}>
      <CardContent className="flex flex-col items-center gap-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <MessageCircle className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">Need help choosing a plan?</h3>
            <p className="text-sm text-muted-foreground">
              Our team is here to help you find the perfect fit for your needs.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" asChild>
            <a href="mailto:sales@example.com">
              <Mail className="mr-2 h-4 w-4" />
              Email us
            </a>
          </Button>
          <Button asChild>
            <a href="/contact">
              <MessageCircle className="mr-2 h-4 w-4" />
              Schedule a call
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
