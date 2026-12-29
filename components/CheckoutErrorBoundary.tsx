"use client";

import { Component, type ReactNode } from "react";

// ---------------------------------------------------------------------------
// Error boundary specifikt runt kassaflödet (se app/kassa/page.tsx). Ett
// oväntat fel i ett enskilt steg (t.ex. Stripe Elements som kastar under
// rendering) ska visa ett hanterat felmeddelande i kassans egen yta, inte
// krascha hela sidan upp till Next.js app/error.tsx (som skulle ta bort
// header/footer/varukorg också).
//
// Måste vara en klasskomponent — React har ingen hook-motsvarighet till
// error boundaries (getDerivedStateFromError/componentDidCatch).
// ---------------------------------------------------------------------------

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class CheckoutErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    console.error("[checkout-error-boundary]", error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="border-2 border-tegel p-4 lg:p-8">
          <p className="text-bas font-bold">Något gick fel i kassan</p>
          <p className="mt-2 text-bas">Dina varor ligger kvar i varukorgen. Försök igen om en stund.</p>
          <button type="button" onClick={this.handleRetry} className="knapp mt-4">
            Försök igen
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
