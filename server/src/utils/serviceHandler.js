import { asyncHandler } from "./asyncHandler.js";
export const serviceHandler = service => asyncHandler(async (req, res) => {
  if (typeof service !== "function") {
    return res.status(501).json({ message: "This feature has not been implemented yet" });
  }
  const response = await service({ body: req.body ?? {}, params: req.params, query: req.query, admin: req.admin, file: req.file, headers: req.headers });
  if (response.headers) res.set(response.headers);
  res.status(response.status).send(response.body);
});
