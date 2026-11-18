type WordmarkProps = {
  className?: string;
};

export function Wordmark({ className = "" }: WordmarkProps) {
  return (
    <span className={`font-display font-bold tracking-tight text-foreground ${className}`}>
      Valore<span className="text-primary">Pay</span>
    </span>
  );
}
