import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function App() {
  return (
    <div className="p-6">
      <Card>
        <CardContent className="p-6 space-x-2">
          <Button>Works</Button>
          <Button variant="secondary">Secondary</Button>
        </CardContent>
      </Card>
    </div>
  )
}
