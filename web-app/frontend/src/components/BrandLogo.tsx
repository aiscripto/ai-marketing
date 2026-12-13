export function BrandLogo({ className = '' }: { className?: string }) {
  return <div className={`brand-lockup ${className}`.trim()}>
    <span className="brand-image">
      <img className="brand-logo brand-logo-light" src="/brand/aiscripto-light.png" alt="AIScripto" />
      <img className="brand-logo brand-logo-dark" src="/brand/aiscripto-dark.png" alt="AIScripto" />
    </span>
  </div>
}
