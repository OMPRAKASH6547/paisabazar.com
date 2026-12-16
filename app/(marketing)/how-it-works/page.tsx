export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-navy">How MyPaisa works</h1>
      <p className="mt-4 text-muted">
        MyPaisa helps you find nearby cash or digital availability and send a booking request. It does not
        operate a wallet or move money.
      </p>
      <ol className="mt-8 space-y-4 text-sm leading-6 text-muted">
        <li>
          <strong className="text-navy">1. Discover.</strong> Share location when you search. Eligible
          providers with active subscriptions appear on a list and map.
        </li>
        <li>
          <strong className="text-navy">2. Book.</strong> Choose amount, cash or online, pickup or delivery.
          The provider accepts or declines.
        </li>
        <li>
          <strong className="text-navy">3. Complete together.</strong> Both parties confirm. Status is not
          proof that a payment happened.
        </li>
        <li>
          <strong className="text-navy">4. Provide.</strong> Individuals and businesses apply, complete
          verification, wait for authorization, then subscribe to appear in search.
        </li>
      </ol>
    </div>
  );
}
