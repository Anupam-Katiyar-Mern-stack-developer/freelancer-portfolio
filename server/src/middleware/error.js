export function notFound(req, res) { res.status(404).json({ message: "Route not found" }); }

export function errorHandler(err, req, res, next) {
  if (err.code === "23505") return res.status(409).json({ message: "A record with this value already exists" });
  if (["23502", "23514", "22P02"].includes(err.code)) return res.status(400).json({ message: "Invalid or missing field value" });
  if (err.code === "23503") return res.status(409).json({ message: "The related record is missing or still in use" });
  const status = err.statusCode || err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Something went wrong" : err.message, ...(process.env.NODE_ENV !== "production" && { error: err.message }) });
}
