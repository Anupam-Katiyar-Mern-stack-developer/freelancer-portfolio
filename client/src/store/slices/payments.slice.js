import * as thunks from "../thunks/payments.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const paymentsSlice = createResourceSlice("payments", thunks, ["fetchPayments","fetchPayment"]);

export const { clearMutation } = paymentsSlice.actions;
export default paymentsSlice.reducer;
