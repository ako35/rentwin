const prisma = require("../../lib/prisma");
const { deletePrivateFile } = require("../../lib/storage");
const HttpError = require("../../lib/http-error");
const {
  hashPassword,
  comparePassword,
  assertUsablePassword,
  DEFAULT_CUSTOMER_PASSWORD,
} = require("../../lib/password");
const { serializeUser, serializeSelf } = require("../../lib/serializers");
const { parsePageParams, buildPageResponse } = require("../../lib/pagination");
const asyncHandler = require("../../middleware/async-handler");
const { summarizeCustomerReturns } = require("./customer-score");
const {
  nextCustomerCode,
  applyCustomerFields,
  assertNationalId,
  assertAuthorizedNationalId,
  customerTotals,
} = require("./customer-fields");

const ALLOWED_SORT_FIELDS = ["id", "firstName", "lastName", "email", "createdAt"];

const getCurrentUser = asyncHandler(async (req, res) => {
  res.json(serializeSelf(req.user));
});

const updateCurrentUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phoneNumber, address, zipCode } = req.body;

  // A field left out of the request stays as it is (Prisma skips undefined).
  // The old String(zipCode) saved the text "undefined" when it was missing.
  const text = (value) => (value == null ? undefined : String(value).trim());
  const data = {
    firstName: text(firstName),
    lastName: text(lastName),
    email: text(email),
    phoneNumber: text(phoneNumber),
    address: text(address),
    zipCode: text(zipCode),
  };
  if (data.firstName === "" || data.lastName === "" || data.email === "") {
    throw new HttpError(400, "Ad, soyad ve e-posta boş bırakılamaz.");
  }

  const user = await prisma.user.update({ where: { id: req.user.id }, data });

  res.json(serializeSelf(user));
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  assertUsablePassword(newPassword);

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const valid = await comparePassword(oldPassword || "", user.passwordHash);
  if (!valid) {
    throw new HttpError(400, "Current password is incorrect.");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(newPassword) },
  });

  res.json({ message: "Password updated." });
});

const getUserAdmin = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new HttpError(404, "User not found.");
  res.json(serializeUser(user));
});

const getCustomerScoreAdmin = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id: true },
  });
  if (!user) throw new HttpError(404, "User not found.");

  const contracts = await prisma.contract.findMany({
    where: { userId: user.id },
    select: { status: true, dropOffTime: true, returnedAt: true },
  });

  res.json(summarizeCustomerReturns(contracts));
});

const getUsersByPageAdmin = asyncHandler(async (req, res) => {
  const { page, size, direction, sortField } = parsePageParams(req.query, {
    defaultSize: 20,
    allowedSortFields: ALLOWED_SORT_FIELDS,
  });

  const { role, q } = req.query;
  const where = {
    ...(role ? { roles: { has: role } } : {}),
    ...(q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { companyTitle: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { nationalId: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [content, totalElements] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: page * size,
      take: size,
      orderBy: { [sortField]: direction },
    }),
    prisma.user.count({ where }),
  ]);

  const totals = await customerTotals(content.map((u) => u.id));

  res.json(
    buildPageResponse({
      content: content.map((u) => {
        const t = totals[u.id] || { debit: 0, credit: 0 };
        return { ...serializeUser(u), debit: t.debit, credit: t.credit, balance: t.credit - t.debit };
      }),
      totalElements,
      page,
      size,
      sortField,
    })
  );
});

const createUserAdmin = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phoneNumber, address, zipCode, roles, password, customerType } = req.body;

  // A plain "Yönetici Ekle" account (Ayarlar > Yönetici Hesapları) is a login
  // for the admin panel, not a rental customer — none of the CRM identity
  // fields (TC/VKN, unvan, adres…) apply to it, so it skips that validation
  // entirely rather than being asked for a TC kimlik numarası it has no use for.
  // Saha elemanı ("Staff") hesapları da aynı: yalnızca uygulama girişi.
  const isAdminOnly = Array.isArray(roles) && roles.some((r) => r === "Administrator" || r === "Staff");

  if (isAdminOnly) {
    if (!String(firstName || "").trim() || !String(lastName || "").trim() || !String(email || "").trim()) {
      throw new HttpError(400, "Lütfen tüm zorunlu alanları doldurun.");
    }
  } else {
    const isCorporate = customerType === "Kurumsal";
    // Kurumsal: all contact fields mandatory. Bireysel: name + email.
    const requiredFields = isCorporate
      ? ["companyTitle", "firstName", "lastName", "taxOffice", "phoneNumber", "email", "address", "city", "district"]
      : ["firstName", "lastName", "email"];
    if (requiredFields.some((f) => !String(req.body[f] || "").trim())) {
      throw new HttpError(400, "Lütfen tüm zorunlu alanları doldurun.");
    }

    await assertNationalId(req.body);
    assertAuthorizedNationalId(req.body);
  }

  // Email is intentionally not unique for admin-created customers: the same
  // address may belong to several customer records.
  if (password) assertUsablePassword(password);
  const passwordHash = await hashPassword(password || DEFAULT_CUSTOMER_PASSWORD);

  const data = {
    firstName: firstName || "",
    lastName: lastName || "",
    email,
    phoneNumber: phoneNumber || "",
    address: address || "",
    zipCode: zipCode ? String(zipCode) : "",
    passwordHash,
    roles: Array.isArray(roles) && roles.length ? roles : ["Customer"],
    builtIn: false,
  };
  applyCustomerFields(req.body, data);

  // Customer code is always auto-assigned; ignore any value sent by the client.
  // Retry on the rare race where two customers are created at the same instant.
  let user;
  for (let attempt = 0; ; attempt += 1) {
    data.customerCode = await nextCustomerCode();
    try {
      user = await prisma.user.create({ data });
      break;
    } catch (err) {
      const dupCode = err.code === "P2002" && String(err.meta?.target ?? "").includes("customerCode");
      if (dupCode && attempt < 5) continue;
      throw err;
    }
  }
  res.status(201).json(serializeUser(user));
});

const updateUserAdmin = asyncHandler(async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new HttpError(404, "User not found.");
  if (target.builtIn) throw new HttpError(403, "This user cannot be modified.");

  const { firstName, lastName, email, phoneNumber, address, zipCode, roles, password } = req.body;

  if ("nationalId" in req.body || "customerType" in req.body) {
    await assertNationalId(
      { customerType: req.body.customerType ?? target.customerType, nationalId: req.body.nationalId ?? target.nationalId },
      target.id
    );
  }
  if ("authorizedNationalId" in req.body || "customerType" in req.body) {
    assertAuthorizedNationalId({
      customerType: req.body.customerType ?? target.customerType,
      authorizedNationalId: req.body.authorizedNationalId ?? target.authorizedNationalId,
    });
  }

  const data = {
    firstName, lastName, email, phoneNumber, address, roles,
    zipCode: zipCode == null ? "" : String(zipCode),
  };
  if (password) {
    assertUsablePassword(password);
    data.passwordHash = await hashPassword(password);
  }
  applyCustomerFields(req.body, data);

  const user = await prisma.user.update({ where: { id: target.id }, data });
  res.json(serializeUser(user));
});

const deleteUserAdmin = asyncHandler(async (req, res) => {
  const target = await prisma.user.findUnique({
    where: { id: req.params.id },
    include: { documents: { select: { pathname: true } } },
  });
  if (!target) throw new HttpError(404, "User not found.");
  if (target.builtIn) throw new HttpError(403, "This user cannot be deleted.");

  await prisma.user.delete({ where: { id: target.id } });
  await Promise.all(
    target.documents
      .map((document) => document.pathname)
      .filter(Boolean)
      .map((pathname) => deletePrivateFile(pathname).catch(() => {}))
  );
  res.json({ message: "User deleted." });
});

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  changePassword,
  getUserAdmin,
  getCustomerScoreAdmin,
  getUsersByPageAdmin,
  createUserAdmin,
  updateUserAdmin,
  deleteUserAdmin,
};
