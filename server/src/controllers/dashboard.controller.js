import { getDashboardService } from "../services/dashboard.service.js";

export const getDashboardController = async (req, res, next) => {
  try {
    const months = Number(req.query.months ?? 6);
    if (![6, 12].includes(months)) return res.status(400).json({ message: "Months must be 6 or 12" });
    const dashboard = await getDashboardService({ months });
    return res.status(200).json(dashboard);
  } catch (error) { return next(error); }
};
