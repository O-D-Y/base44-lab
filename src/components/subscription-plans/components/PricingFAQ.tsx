"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { FAQItem } from "../types/types"
import { cn } from "@/lib/utils"

interface PricingFAQProps {
  items?: FAQItem[]
  className?: string
}

const defaultFAQs: FAQItem[] = [
  {
    id: "switch-plans",
    question: "Can I switch plans at any time?",
    answer:
      "Yes, you can upgrade or downgrade your plan at any time. When upgrading, the new plan takes effect immediately and you'll be charged the prorated difference. When downgrading, the change will take effect at the end of your current billing period.",
  },
  {
    id: "billing",
    question: "How does billing work?",
    answer:
      "You'll be billed at the start of each billing period (monthly or annually). We accept all major credit cards and PayPal. Annual plans are billed upfront for the full year at a discounted rate.",
  },
  {
    id: "trial",
    question: "What happens when my trial ends?",
    answer:
      "When your trial ends, you'll automatically be subscribed to the plan you selected. You can cancel anytime before the trial ends to avoid being charged. We'll send you a reminder email 3 days before your trial expires.",
  },
  {
    id: "cancel",
    question: "Can I cancel my subscription?",
    answer:
      "Yes, you can cancel your subscription at any time from your account settings. After cancellation, you'll continue to have access to your current plan until the end of your billing period. We don't offer prorated refunds for partial months.",
  },
  {
    id: "enterprise",
    question: "Do you offer custom enterprise plans?",
    answer:
      "Yes! Our Enterprise plan is fully customizable to meet your organization's needs. Contact our sales team to discuss custom pricing, dedicated support, SLAs, and additional features like SSO, on-premise deployment, and custom integrations.",
  },
  {
    id: "payment-methods",
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers for annual Enterprise plans. All payments are processed securely through Stripe.",
  },
]

export function PricingFAQ({ items = defaultFAQs, className }: PricingFAQProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Frequently asked questions
        </h2>
        <p className="mt-2 text-muted-foreground">
          Everything you need to know about our pricing and plans.
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full">
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger className="text-left">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
