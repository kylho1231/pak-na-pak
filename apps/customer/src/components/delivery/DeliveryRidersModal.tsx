"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Bike,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  MapPin,
  Sparkles,
  AlertCircle,
  Phone,
  Navigation,
  CheckCircle2,
  Eye,
  EyeOff,
  Package,
  Lightbulb,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useCart, DeliveryLiveLocation } from "@/context/CartContext";
import { DELIVERY_PARTNERS, STORE_INFO, SUGO_PACKAGING_FEE } from "@/data/storeData";
import { useModalAccessibility } from "@/lib/useModalAccessibility";
import LiveLocationPicker from "@/components/delivery/LiveLocationPicker";

const POPULAR_ANTIQUE_LANDMARKS = [
  "EBJ Freedom Park, San Jose",
  "Antique Provincial Capitol",
  "Funda-Dalipe, San Jose",
  "San Jose Public Market",
  "Sibalom Town Center",
];

export default function DeliveryRidersModal() {
  const { isDeliveryModalOpen, closeDeliveryModal, deliveryPayload } = useCart();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useModalAccessibility({
    isOpen: isDeliveryModalOpen,
    onClose: closeDeliveryModal,
    dialogRef,
    initialFocusRef: closeBtnRef,
  });
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [landmarkNotes, setLandmarkNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [copySuccessToast, setCopySuccessToast] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);

  // Live GPS Location State
  const [liveLocation, setLiveLocation] = useState<DeliveryLiveLocation | null>(null);

  // SUGO delivery packaging container fee
  const sugoFee =
    deliveryPayload?.packagingFee !== undefined
      ? deliveryPayload.packagingFee
      : SUGO_PACKAGING_FEE;
  const foodTotal = deliveryPayload?.total ?? 0;
  const totalAmountToPayAtStore = foodTotal > 0 ? foodTotal + sugoFee : 0;

  // Sync payload if passed from Order Drawer
  useEffect(() => {
    if (deliveryPayload) {
      if (deliveryPayload.liveLocation) {
        setLiveLocation(deliveryPayload.liveLocation);
      }
      if (deliveryPayload.customerAddress) {
        setDeliveryAddress(deliveryPayload.customerAddress);
      }
      if (deliveryPayload.notes) {
        setLandmarkNotes(deliveryPayload.notes);
      }
    }
  }, [deliveryPayload]);

  if (!isDeliveryModalOpen) return null;

  const handleModalLocationChange = (nextLocation: DeliveryLiveLocation | null) => {
    const prevText = liveLocation?.addressText;
    setLiveLocation(nextLocation);
    if (
      nextLocation &&
      (!deliveryAddress.trim() || (prevText && deliveryAddress === prevText))
    ) {
      setDeliveryAddress(nextLocation.addressText);
    }
  };

  // Build the complete pabili text with live Google Maps pin
  const buildPabiliText = (riderName = "Delivery Rider") => {
    let msg = `🛵 PABILI / DELIVERY REQUEST FOR ${riderName.toUpperCase()}\n`;
    msg += `📍 STORE TO BUY FROM: Pak na Pak Restaurant\n`;
    msg += `📍 STORE LOCATION: San Jose de Buenavista, Antique (Near EBJ Freedom Park)\n`;
    msg += `📞 STORE HOTLINE: ${STORE_INFO.contactNumber}\n\n`;

    if (deliveryPayload?.customerName) {
      msg += `👤 CUSTOMER NAME: ${deliveryPayload.customerName}\n`;
    }
    if (deliveryPayload?.customerPhone) {
      msg += `📱 CUSTOMER CONTACT: ${deliveryPayload.customerPhone}\n\n`;
    }

    if (deliveryPayload && deliveryPayload.items.length > 0) {
      msg += `📋 ITEMS TO BUY:\n`;
      deliveryPayload.items.forEach((item) => {
        msg += `• ${item.quantity}x ${item.name}${
          item.details ? ` [${item.details}]` : ""
        } - ₱${item.price * item.quantity}\n`;
      });
      msg += `• 🥡 1x SUGO Delivery Food Container - ₱${sugoFee} (Pang-lagay ng pagkain para sa delivery)\n`;
      msg += `\n💰 ESTIMATED AMOUNT TO PAY AT PAK NA PAK: ₱${totalAmountToPayAtStore} (Food: ₱${foodTotal} + ₱${sugoFee} SUGO container)\n`;
      msg += `*(Note: Delivery fee is separate and paid directly to rider upon arrival)*\n\n`;
    } else {
      msg += `📋 ITEM TO BUY: (Please refer to Pak na Pak menu)\n`;
      msg += `• 🥡 1x SUGO Delivery Food Container - ₱${sugoFee} (Pang-lagay ng pagkain)\n\n`;
    }

    msg += `🏠 DELIVER TO (CUSTOMER LOCATION):\n`;
    if (liveLocation) {
      msg += `📍 EXACT LIVE GOOGLE MAPS PIN: ${liveLocation.mapUrl}\n`;
      msg += `📌 PINNED AREA: ${liveLocation.addressText}\n`;
      msg +=
        liveLocation.source === "manual-barangay"
          ? `🎯 PIN SOURCE: Verified Antique Barangay Pin\n`
          : `🎯 GPS ACCURACY: ±${liveLocation.accuracy} meters\n`;
      if (landmarkNotes.trim()) {
        msg += `🏠 HOUSE / LANDMARK NOTES: ${landmarkNotes.trim()}\n`;
      } else if (deliveryAddress.trim() && deliveryAddress !== liveLocation.addressText) {
        msg += `🏠 HOUSE / LANDMARK NOTES: ${deliveryAddress.trim()}\n`;
      }
    } else if (deliveryAddress.trim()) {
      msg += `🏠 Delivery Address / Landmark: ${deliveryAddress.trim()}\n`;
      if (landmarkNotes.trim()) {
        msg += `📌 Additional Notes: ${landmarkNotes.trim()}\n`;
      }
    } else {
      msg += `🏠 Delivery Address: [Please provide your Antique address / landmark]\n`;
    }

    msg += `\n👋 Paki-pabili po sa Pak na Pak Restaurant Antique at paki-deliver sa live Google Maps pin sa taas. Maraming salamat!`;
    return msg;
  };

  const currentPabiliMessage = buildPabiliText("Delivery Rider");

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(currentPabiliMessage);
    setCopied(true);
    setCopySuccessToast("Pabili details & Google Maps live location pin copied to clipboard!");
    setTimeout(() => {
      setCopied(false);
      setCopySuccessToast(null);
    }, 4000);
  };

  const handleSelectRider = (partner: (typeof DELIVERY_PARTNERS)[0]) => {
    try {
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.6 },
        colors: ["#FFC700", "#111111", "#2563EB"],
      });
    } catch {
      // Ignore
    }

    // Auto-copy order details with live location pin for the rider
    const text = buildPabiliText(partner.name);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setCopySuccessToast(
      `Order details & Live Google Maps Pin copied! Opening ${partner.name} on Facebook—just paste the message in your chat!`
    );

    // Open rider page in a new window
    window.open(partner.facebookUrl, "_blank");

    setTimeout(() => {
      setCopied(false);
      setCopySuccessToast(null);
    }, 6000);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDeliveryModal();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fadeIn overscroll-contain"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-xl bg-pak-cream rounded-3xl shadow-2xl flex flex-col border border-zinc-300 overflow-hidden max-h-[92dvh] sm:max-h-[90dvh] overscroll-contain focus:outline-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-modal-title"
      >
        {/* Modal Header */}
        <div className="bg-pak-black text-white p-4 sm:p-5 flex items-center justify-between border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-pak-yellow flex items-center justify-center text-pak-black shadow-md">
              <Bike className="w-6 h-6 stroke-[2.2]" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delivery-modal-title"
                className="font-display font-black text-lg sm:text-xl text-white tracking-tight"
              >
                Order via Antique Delivery Riders
              </h2>
              <p className="text-xs text-pak-yellow font-semibold">
                Direct pabili & door-to-door delivery with live GPS pin
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeDeliveryModal}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
            aria-label="Close delivery modal"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Floating Success Toast */}
        {copySuccessToast && (
          <div className="bg-emerald-600 text-white px-4 py-3 text-xs font-bold flex items-center justify-between gap-2 shadow-lg animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
              <span>{copySuccessToast}</span>
            </div>
            <button
              onClick={() => setCopySuccessToast(null)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Order Snapshot Box */}
          {deliveryPayload && deliveryPayload.items.length > 0 ? (
            <div className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Items for Rider to Buy
                </span>
                <span className="text-xs font-bold text-zinc-500">
                  Food Subtotal: ₱{foodTotal}
                </span>
              </div>

              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {deliveryPayload.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs text-zinc-700"
                  >
                    <span>
                      <strong className="text-pak-black">{item.quantity}x</strong> {item.name}
                      {item.details && (
                        <span className="text-zinc-500 text-[11px] block sm:inline sm:ml-1">
                          [{item.details}]
                        </span>
                      )}
                    </span>
                    <span className="font-bold text-zinc-900 shrink-0">
                      ₱{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* SUGO Packaging Container Add-on */}
              <div className="flex items-center justify-between text-xs bg-amber-50/90 -mx-1 px-3 py-2 rounded-xl border border-amber-200">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-200 flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4 text-amber-900" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-amber-950">SUGO Food Packaging Container</span>
                      <span className="text-[10px] bg-pak-yellow text-pak-black font-extrabold px-1.5 py-0.5 rounded">Add-on</span>
                    </div>
                    <span className="text-[10px] text-zinc-600 block">Puts food in secure takeout containers for delivery</span>
                  </div>
                </div>
                <span className="font-black text-amber-950 font-display text-sm shrink-0">+₱{sugoFee}</span>
              </div>

              {/* Total to Pay at Store */}
              <div className="border-t border-zinc-200 pt-2 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-zinc-600 block">Estimated Amount to Pay at Store</span>
                  <span className="text-[10px] text-emerald-700 font-semibold">(Food ₱{foodTotal} + ₱{sugoFee} SUGO container)</span>
                </div>
                <span className="font-display font-black text-xl text-pak-black">
                  ₱{totalAmountToPayAtStore}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-200 flex items-center justify-center shrink-0">
                <Package className="w-4 h-4 text-amber-900" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <strong className="block font-bold text-amber-950">SUGO Delivery Container Add-on: ₱5</strong>
                  <span className="text-[10px] bg-pak-yellow text-pak-black font-extrabold px-1.5 py-0.5 rounded">Add-on</span>
                </div>
                <p className="text-zinc-700 mt-0.5">
                  Pak na Pak securely puts your order in clean takeout boxes for the delivery rider for only 5 pesos! Choose your rider below to dispatch.
                </p>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* LIVE GPS LOCATION PIN SECTION                              */}
          {/* ========================================================= */}
          <div className="bg-white rounded-2xl p-4 border-2 border-zinc-300 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-black uppercase tracking-wider text-zinc-900">
                  Step 1: Your Delivery Location
                </span>
              </div>

              {liveLocation && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live GPS Pinned
                </span>
              )}
            </div>

            {/* GPS Detection, Live Map Preview & Barangay Correction */}
            <LiveLocationPicker
              liveLocation={liveLocation}
              onChangeLocation={handleModalLocationChange}
              variant="full"
            />

            {/* Delivery Landmark / House Notes */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-bold text-zinc-700 block">
                {liveLocation
                  ? "House #, Landmark or Notes for Rider (Optional):"
                  : "Or type your Delivery Address / Landmark in Antique:"}
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Near green gate, beside pharmacy, Purok 3..."
                  value={liveLocation ? landmarkNotes : deliveryAddress}
                  onChange={(e) => {
                    if (liveLocation) {
                      setLandmarkNotes(e.target.value);
                    } else {
                      setDeliveryAddress(e.target.value);
                    }
                  }}
                  className="w-full text-xs pl-8 pr-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pak-yellow text-zinc-900"
                />
              </div>

              {/* Quick Antique Landmarks Chips */}
              {!liveLocation && (
                <div className="flex flex-wrap gap-1 pt-1">
                  <span className="text-[10px] text-zinc-400 font-semibold mr-1">Quick picks:</span>
                  {POPULAR_ANTIQUE_LANDMARKS.map((landmark) => (
                    <button
                      key={landmark}
                      type="button"
                      onClick={() => setDeliveryAddress(landmark)}
                      className="text-[10px] bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-2 py-0.5 rounded-md border border-zinc-200 cursor-pointer font-medium"
                    >
                      {landmark}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ========================================================= */}
          {/* STEP 2: LIVE MESSAGE PREVIEW FOR THE RIDER                */}
          {/* ========================================================= */}
          <div className="bg-white rounded-2xl p-4 border border-zinc-300 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
                Step 2: Message to Send on Facebook
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="text-[11px] text-zinc-500 hover:text-zinc-800 flex items-center gap-1 cursor-pointer font-semibold"
              >
                {showPreview ? (
                  <>
                    <EyeOff className="w-3 h-3" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>

            {showPreview && (
              <div className="space-y-2 animate-fadeIn">
                <div className="bg-zinc-900 text-zinc-200 rounded-xl p-3 font-mono text-[11px] leading-relaxed max-h-44 overflow-y-auto whitespace-pre-wrap select-all border border-zinc-800">
                  {currentPabiliMessage}
                </div>

                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="w-full inline-flex items-center justify-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-extrabold text-xs py-2.5 px-3 rounded-xl transition-colors cursor-pointer min-h-[44px]"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700 stroke-[3]" />
                      <span className="text-emerald-800 font-black">
                        Copied with Live Location Pin!
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-amber-800" />
                      <span>Copy Pabili Order Details with Live Pin</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* STEP 3: CHOOSE DELIVERY RIDER ON FACEBOOK                 */}
          {/* ========================================================= */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider text-zinc-900 block">
                Step 3: Choose Rider to Open on Facebook:
              </label>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Auto-copies live pin
              </span>
            </div>

            {DELIVERY_PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className="bg-white rounded-2xl p-4 border border-zinc-200 shadow-sm hover:shadow-md hover:border-pak-yellow transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <h3 className="font-display font-black text-base text-pak-black group-hover:text-amber-600 transition-colors">
                      {partner.name}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                      {partner.badge}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {partner.tagline}
                  </p>
                  <span className="text-[11px] font-semibold text-emerald-700 block">
                    ✓ {partner.serviceType}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleSelectRider(partner)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black font-extrabold text-xs py-2.5 px-4 rounded-xl shadow cursor-pointer transition-transform active:scale-95 min-h-[44px]"
                  >
                    <MessageCircle className="w-4 h-4 fill-pak-black shrink-0" />
                    <span>Send Order on Facebook</span>
                    <ExternalLink className="w-3 h-3 text-zinc-800 ml-0.5 shrink-0" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* How Delivery Works Card */}
          <div className="bg-zinc-100 rounded-2xl p-4 border border-zinc-200 text-xs text-zinc-600 space-y-1.5">
            <span className="font-black text-zinc-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
              <span>How Live Location Pabili Works in Antique:</span>
            </span>
            <ol className="list-decimal list-inside space-y-1 text-zinc-700">
              <li>Click <strong>&quot;Turn On GPS / Pin My Exact Location&quot;</strong> to get your exact Google Maps pin.</li>
              <li>Tap your chosen rider (Mr. Cartman, SUGO, or ErrandPro) to copy the pabili details and open Facebook Messenger.</li>
              <li>Paste the message into the chat—your rider gets the order list and direct Google Maps link to your door!</li>
            </ol>
            <p className="text-[10px] text-zinc-500 pt-1">
              *Delivery fee is paid directly to your chosen rider upon arrival.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-white border-t border-zinc-200 text-center text-xs text-zinc-500 shrink-0 flex items-center justify-between px-5">
          <span>Need help? Call store directly:</span>
          <a
            href={`tel:${STORE_INFO.contactNumber}`}
            className="font-bold text-amber-700 hover:underline flex items-center gap-1"
          >
            <Phone className="w-3 h-3" />
            <span>{STORE_INFO.contactNumber}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
