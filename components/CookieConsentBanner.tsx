"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent } from "@/lib/consent";

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [marketingChecked, setMarketingChecked] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === null);

    function open() {
      setMarketingChecked(readConsent()?.marketing === true);
      setCustomizing(true);
      setVisible(true);
    }
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  function decide(marketing: boolean) {
    saveConsent(marketing);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Kakor"
      aria-modal="false"
      data-print-hide
      className="fixed inset-x-0 bottom-0 z-[60] border-t-2 border-kol bg-white"
    >
      <div className="yta py-4 lg:flex lg:items-center lg:justify-between lg:gap-8">
        <div className="max-w-[720px] text-liten">
          <p>
            Vi använder kakor som krävs för varukorg och kassa. Säger du ja använder vi också kakor för
            statistik (Google Analytics) och marknadsföring.{" "}
            <Link href="/integritetspolicy" className="lank">
              Läs mer
            </Link>
            {!customizing && (
              <>
                {" eller "}
                <button type="button" onClick={() => setCustomizing(true)} className="lank">
                  välj själv
                </button>
              </>
            )}
            .
          </p>
          {customizing && (
            <div className="mt-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked disabled className="h-4 w-4 accent-tegel" />
                Nödvändiga: varukorg och kassa
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={marketingChecked}
                  onChange={(e) => setMarketingChecked(e.target.checked)}
                  className="h-4 w-4 accent-tegel"
                />
                Statistik och vilken kampanj du kom ifrån
              </label>
            </div>
          )}
        </div>
        <div className="mt-4 grid shrink-0 auto-cols-fr grid-flow-col gap-2 lg:mt-0">
          {customizing ? (
            <button type="button" onClick={() => decide(marketingChecked)} className="knapp px-4">
              Spara val
            </button>
          ) : (
            <>
              <button type="button" onClick={() => decide(false)} className="knapp px-2 lg:px-4">
                Endast nödvändiga
              </button>
              <button type="button" onClick={() => decide(true)} className="knapp px-2 lg:px-4">
                Acceptera alla
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
