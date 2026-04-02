import Card from '../ui/Card';

function CalculatorLayout({ title, description, children, sideContent }) {
  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">{description}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>{children}</Card>
        <Card>{sideContent}</Card>
      </div>
    </section>
  );
}

export default CalculatorLayout;
