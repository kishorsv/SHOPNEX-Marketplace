import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Order, OrderStatus } from '../types';
import { fetchOrderById, updateOrderStatus } from '../lib/api';
import { X, CheckCircle2, Clock, Truck, Package, MapPin, Search } from 'lucide-react';

export const OrderTrackingModal: React.FC = () => {
  const { trackingOrderId, isTrackingOpen, closeTracking, addToast } = useShop();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchCode, setSearchCode] = useState('');

  const loadOrder = (id: string) => {
    setLoading(true);
    fetchOrderById(id)
      .then(data => {
        setOrder(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (isTrackingOpen) {
      const id = trackingOrderId || 'NX-8492';
      setSearchCode(id);
      loadOrder(id);
    }
  }, [isTrackingOpen, trackingOrderId]);

  if (!isTrackingOpen) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCode.trim()) {
      loadOrder(searchCode.trim());
    }
  };

  const stages: { status: OrderStatus; label: string; desc: string }[] = [
    { status: 'Ordered', label: 'Order Confirmed', desc: 'Payment verified & order created' },
    { status: 'Processing', label: 'Processing', desc: 'Packed at distribution hub' },
    { status: 'Shipped', label: 'Shipped', desc: 'Carrier transit in progress' },
    { status: 'Out_For_Delivery', label: 'Out for Delivery', desc: 'With local courier driver' },
    { status: 'Delivered', label: 'Delivered', desc: 'Package left at front door / reception' }
  ];

  const getStageIndex = (status?: OrderStatus) => {
    switch (status) {
      case 'Ordered': return 0;
      case 'Processing': return 1;
      case 'Shipped': return 2;
      case 'Out_For_Delivery': return 3;
      case 'Delivered': return 4;
      default: return 0;
    }
  };

  const currentStageIndex = getStageIndex(order?.orderStatus);

  // Allow simulated step progression for testing
  const handleAdvanceStatus = async () => {
    if (!order) return;
    const nextStatuses: OrderStatus[] = ['Ordered', 'Processing', 'Shipped', 'Out_For_Delivery', 'Delivered'];
    const nextIdx = Math.min(nextStatuses.length - 1, currentStageIndex + 1);
    const nextStatus = nextStatuses[nextIdx];

    try {
      const updated = await updateOrderStatus(
        order.id,
        nextStatus,
        `Carrier checkpoint: Status progressed to ${nextStatus.replace(/_/g, ' ')}`
      );
      setOrder(updated);
      addToast('Status Updated', `Order ${order.id} is now ${nextStatus.replace(/_/g, ' ')}`);
    } catch {
      addToast('Update Failed', 'Could not advance status', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-orange-500" />
            <h2 className="text-base font-extrabold text-slate-900">Live Package Tracking</h2>
          </div>
          <button
            onClick={closeTracking}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar for Other Orders */}
        <div className="p-4 bg-slate-100 border-b border-slate-200">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md mx-auto">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchCode}
                onChange={e => setSearchCode(e.target.value)}
                placeholder="Enter Order Code (e.g. NX-8492)"
                className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-orange-500 uppercase"
              />
            </div>
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Track</span>
            </button>
          </form>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-8 flex-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 animate-pulse">
              Locating carrier transit records...
            </div>
          ) : order ? (
            <>
              {/* Order Meta Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[11px] font-mono text-slate-500 block">ORDER ID</span>
                  <span className="text-lg font-black text-slate-900">#{order.id}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">ESTIMATED DELIVERY</span>
                  <span className="text-sm font-bold text-slate-900">{order.estimatedDelivery}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">STATUS</span>
                  <span className="inline-block text-xs font-bold text-orange-600 bg-orange-100 px-2.5 py-0.5 rounded-full">
                    {order.orderStatus.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* 5-Stage Visual Progress Stepper */}
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-6">
                  Shipment Progression
                </h3>

                <div className="relative">
                  {/* Background progress bar */}
                  <div className="hidden sm:block absolute top-4 left-6 right-6 h-0.5 bg-slate-200 z-0" />
                  <div
                    className="hidden sm:block absolute top-4 left-6 h-0.5 bg-orange-500 z-0 transition-all duration-500"
                    style={{ width: `${(currentStageIndex / (stages.length - 1)) * 90}%` }}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
                    {stages.map((stage, idx) => {
                      const isCompleted = idx <= currentStageIndex;
                      const isCurrent = idx === currentStageIndex;

                      return (
                        <div key={stage.status} className="flex sm:flex-col items-start sm:items-center text-left sm:text-center gap-3 sm:gap-2">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all shadow-xs ${
                              isCurrent
                                ? 'bg-orange-500 text-white ring-4 ring-orange-100 scale-110'
                                : isCompleted
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : idx + 1}
                          </div>

                          <div>
                            <h4 className={`text-xs font-bold ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                              {stage.label}
                            </h4>
                            <p className="text-[10px] text-slate-500 hidden sm:block mt-0.5">
                              {stage.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Transit Event Log */}
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Checkpoint Updates
                </h3>
                <div className="space-y-3 text-xs">
                  {order.trackingHistory?.map((event, i) => (
                    <div key={i} className="flex items-start gap-3 border-l-2 border-orange-400 pl-3">
                      <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">{event.note}</p>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Destination Address & Items Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-2">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    <span>Shipping Address</span>
                  </span>
                  <p className="font-semibold text-slate-800">{order.shippingAddress?.fullName}</p>
                  <p className="text-slate-600">{order.shippingAddress?.street}</p>
                  <p className="text-slate-600">{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5 mb-2">
                    <Package className="w-4 h-4 text-orange-500" />
                    <span>Items in Shipment ({order.items?.length})</span>
                  </span>
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-1 border-b border-slate-200 last:border-0">
                      <span className="truncate pr-2">{item.title} (x{item.quantity})</span>
                      <span className="font-bold tabular-nums">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              No order found matching code "{searchCode}". Please verify your order ID.
            </div>
          )}
        </div>

        {/* Footer with Sandbox Demo Step Progression */}
        {order && currentStageIndex < 4 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Testing sandbox: Advance tracking stage in real time
            </span>
            <button
              onClick={handleAdvanceStatus}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Simulate Carrier Advance →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
