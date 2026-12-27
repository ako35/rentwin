const prisma = require("../../lib/prisma");
const HttpError = require("../../lib/http-error");
const { hashPassword, comparePassword, assertUsablePassword } = require("../../lib/password");
const { signToken, renewToken } = require("../../lib/jwt");
const asyncHandler = require("../../middleware/async-handler");

const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phoneNumber, address, zipCode, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    throw new HttpError(400, "Missing required fields.");
  }
  assertUsablePassword(password);

  const existing = await prisma.user.findFirst({ where: { email } });
  if (existing) {
    throw new HttpError(409, "An account with this email already exists.");
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      phoneNumber,
      address,
      zipCode: zipCode == null ? "" : String(zipCode),
      passwordHash,
      roles: ["Customer"],
      builtIn: false,
    },
  });

  res.status(201).json({ message: "Registration successful." });
});

const login = asyncHandler(async (req, res) => {
  const { email, password, remember } = req.body;

  // Email is no longer unique (admin-created customers may share one). Log in
  // whichever account with this email the supplied password actually matches.
  const candidates = await prisma.user.findMany({
    where: { email },
    orderBy: { createdAt: "asc" },
  });

  let user = null;
  for (const candidate of candidates) {
    if (await comparePassword(password || "", candidate.passwordHash)) {
      user = candidate;
      break;
    }
  }
  if (!user) {
    throw new HttpError(401, "Invalid email or password.");
  }

  res.json({ token: signToken(user, { remember: remember === true }) });
});

// Answers { token: null } for sessions opened without "Beni hatırla".
const renewSession = asyncHandler(async (req, res) => {
  res.json({ token: renewToken(req.tokenPayload) });
});

module.exports = { register, login, renewSession };
