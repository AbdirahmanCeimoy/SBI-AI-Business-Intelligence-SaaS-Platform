const ok = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, data });

const created = (res, data) => ok(res, data, 201);

const paginated = (res, { data, total, page, limit }) =>
  res.status(200).json({
    success: true,
    data,
    pagination: { total, page, pages: Math.ceil(total / limit), limit },
  });

const fail = (res, message, statusCode = 400) =>
  res.status(statusCode).json({ success: false, message });

module.exports = { ok, created, paginated, fail };
