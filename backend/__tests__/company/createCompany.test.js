import request from "supertest";
import server from "../../server.js"
import Company from "../../models/companyModel.js"

describe("POST /api/company/", () => {
  let savedCompany;

  beforeEach(async () => {
    await Company.deleteMany({});
  });

  afterEach(async () => {
    if (savedCompany) {
      await Company.findByIdAndDelete(savedCompany._id);
      savedCompany = null;
    }
  });

  it("should create a new company", async () => {
    const companyData = { name: "Test Company" };
    const response = await request(server)
      .post("/api/company/")
      .send(companyData)
      .expect(201);

    savedCompany = await Company.findById(response.body);
    expect(savedCompany).toMatchObject(companyData);
  });
});
