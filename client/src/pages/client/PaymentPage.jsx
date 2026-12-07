import { useEffect,useState } from "react";import { useParams } from "react-router-dom";import { LockKeyhole, CheckCircle2, ShieldCheck } from "lucide-react";import useReduxQuery from "../../hooks/useReduxQuery.js";import useReduxAction from "../../hooks/useReduxAction.js";import { fetchPayment, createPaymentOrder, verifyPayment } from "../../store/thunks/payments.thunks.js";import Logo from "../../components/common/Logo.jsx";import Button from "../../components/common/Button.jsx";import Loading from "../../components/common/Loading.jsx";
function loadRazorpay(){return new Promise(resolve=>{if(window.Razorpay)return resolve(true);const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=()=>resolve(true);s.onerror=()=>resolve(false);document.body.appendChild(s)})}
export default function PaymentPage() {
  const { token } = useParams();
  const query = useReduxQuery("payments", fetchPayment, token);
  const orderAction = useReduxAction("payments", createPaymentOrder);
  const verifyAction = useReduxAction("payments", verifyPayment);
  const payment = query.data?.payment;
  const [checkout, setCheckout] = useState({ paying: false, error: "", done: false });
  useEffect(() => { setCheckout({ paying: false, error: "", done: false }); }, [token]);
  const state = {
    loading: query.loading,
    paying: checkout.paying || orderAction.loading || verifyAction.loading,
    error: checkout.error || verifyAction.error || orderAction.error || query.error,
    done: checkout.done || payment?.status === "paid",
  };

  async function pay() {
    setCheckout({ paying: true, error: "", done: false });
    orderAction.clearError();
    verifyAction.clearError();
    try {
      if (!await loadRazorpay()) throw new Error("Could not load secure payment checkout");
      const order = await orderAction.execute(token);
      if (!order.ok) { setCheckout(previous => ({ ...previous, paying: false })); return; }
      const data = order.data;
      const razorpay = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: data.name,
        description: data.description,
        order_id: data.orderId,
        prefill: { name: data.client.name, email: data.client.email },
        theme: { color: "#0b6cff" },
        modal: { ondismiss: () => setCheckout(previous => ({ ...previous, paying: false })) },
        handler: async response => {
          const verified = await verifyAction.execute({ token, data: response });
          setCheckout({ paying: false, error: "", done: verified.ok });
        },
      });
      razorpay.on("payment.failed", () => setCheckout({ paying: false, error: "Payment was not completed. You can try again.", done: false }));
      razorpay.open();
    } catch (error) {
      setCheckout({ paying: false, error: error.message, done: false });
    }
  }
if(state.loading)return <Loading/>;if(state.error&&!payment)return <State title="Payment link unavailable" text={state.error}/>;if(state.done)return <State success title="Payment verified" text="Your payment has been securely verified by the backend and recorded. The studio can now see your payment status."/>;return <div className="grid min-h-screen place-items-center bg-[#f5f8fd] p-4"><div className="card w-full max-w-xl overflow-hidden"><div className="bg-[#071633] p-7 text-white"><Logo className="h-12 w-auto brightness-0 invert"/><div className="mt-5 text-xs font-bold uppercase tracking-widest text-blue-300">Secure project payment</div><h1 className="mt-2 text-2xl font-black">{payment.label}</h1><p className="mt-2 text-sm text-blue-100/80">Reference: {payment.projectRef}</p></div><div className="p-7"><div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5"><div><div className="text-sm text-slate-500">Client</div><div className="font-black text-[#071633]">{payment.client.name}</div><div className="text-sm text-slate-500">{payment.client.businessName}</div></div><div className="text-right"><div className="text-sm text-slate-500">Amount due</div><div className="text-3xl font-black text-[#071633]">₹{Number(payment.amount).toLocaleString('en-IN')}</div></div></div><div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-950"><div className="flex gap-3"><ShieldCheck className="shrink-0 text-blue-600"/><div><strong>Backend verified payment.</strong><br/>The project payment is marked paid only after Razorpay signature, order, amount, currency and gateway payment status are verified by the server.</div></div></div>{state.error&&<p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>}<Button onClick={pay} disabled={state.paying} className="mt-6 w-full">{state.paying?'Opening checkout…':<><LockKeyhole size={17}/> Pay securely</>}</Button><p className="mt-4 text-center text-xs leading-5 text-slate-500">Your card/UPI credentials are handled by Razorpay checkout and are not stored by Anukode Studio.</p></div></div></div>}
function State({title,text,success}){return <div className="grid min-h-screen place-items-center bg-[#f5f8fd] p-5"><div className="card max-w-lg p-8 text-center">{success&&<CheckCircle2 className="mx-auto text-emerald-600" size={44}/>}<Logo className="mx-auto mt-4 h-12"/><h1 className="mt-5 text-2xl font-black text-[#071633]">{title}</h1><p className="mt-3 leading-7 text-slate-600">{text}</p></div></div>}
