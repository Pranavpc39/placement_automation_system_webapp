// Who may act on a record. The auth middleware sets req.student, req.guest or
// req.admin to whoever the token belongs to; admins may act on any record.

const sameId = (a, b) => Boolean(a) && Boolean(b) && String(a) === String(b);

export const isSelfOrAdmin = (req, id) =>
  Boolean(req.admin) || sameId(req.student?._id, id) || sameId(req.guest?._id, id);

// Throws 403 unless the signed-in user is the owner of `id` or an admin
export const requireSelfOrAdmin = (req, res, id) => {
  if (!isSelfOrAdmin(req, id)) {
    res.status(403);
    throw new Error("You can only use your own record");
  }
};

// The student a request is about: a student always means themself; an admin
// names the student in the request
export const actingStudentId = (req, idFromRequest) =>
  req.student ? req.student._id : req.admin ? idFromRequest : undefined;
