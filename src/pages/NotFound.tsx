import { Clock3 } from "lucide-react";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <Clock3 className="size-8 text-muted-foreground" />
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        That page doesn't exist. Try one of our tax calculators instead.
      </p>
      <div className="flex gap-3 text-sm font-medium">
        <Link to="/" className="text-primary underline-offset-4 hover:underline">
          Bonus Tax Calculator
        </Link>
        <span className="text-muted-foreground">·</span>
        <Link
          to="/overtime-tax-calculator"
          className="text-primary underline-offset-4 hover:underline"
        >
          Overtime Tax Calculator
        </Link>
      </div>
    </div>
  );
}
