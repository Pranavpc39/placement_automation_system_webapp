import request from ('supertest');
import server from "../../server.js"
import Company from "../../models/companyModel.js"
import mongoose from "mongoose";

describe('Create Company', () => {
    // Connect to the test database before each test case
    beforeAll(async () => {
      await mongoose.connect('mongodb://localhost/testdb', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    });
  
    // Disconnect from the test database after each test case
    afterAll(async () => {
      await mongoose.disconnect();
    });
  
    it('creates a company with valid input', async () => {
      // Set up a mock company object with valid input
      const mockCompany = {
        name: 'Test Company',
        email: 'testcompany@example.com',
        overview: 'A test company',
        feedback: 'Positive feedback',
        logo: 'http://www.example.com/testlogo.png',
        jobLocation: ['New York', 'San Francisco', 'London'],
      };
  
      // Create the company using the Company model and the mock data
      const createdCompany = await Company.create(mockCompany);
  
      // Verify that the created company has the correct fields and values
      expect(createdCompany.name).toEqual(mockCompany.name);
      expect(createdCompany.email).toEqual(mockCompany.email);
      expect(createdCompany.overview).toEqual(mockCompany.overview);
      expect(createdCompany.feedback).toEqual(mockCompany.feedback);
      expect(createdCompany.logo).toEqual(mockCompany.logo);
      expect(createdCompany.jobLocation).toEqual(mockCompany.jobLocation);
    });
  
    it('throws an error when creating a company with missing required fields', async () => {
      // Set up a mock company object with missing required fields
      const mockCompany = {
        email: 'testcompany@example.com',
        overview: 'A test company',
        feedback: 'Positive feedback',
        logo: 'http://www.example.com/testlogo.png',
        jobLocation: ['New York', 'San Francisco', 'London'],
      };
  
      // Attempt to create the company using the Company model and the mock data
      await expect(Company.create(mockCompany)).rejects.toThrow();
    });
  
    it('throws an error when creating a company with a duplicate email', async () => {
      // Set up a mock company object with a duplicate email
      const mockCompany1 = {
        name: 'Test Company 1',
        email: 'testcompany@example.com',
        overview: 'A test company',
        feedback: 'Positive feedback',
        logo: 'http://www.example.com/testlogo.png',
        jobLocation: ['New York', 'San Francisco', 'London'],
      };
  
      // Set up another mock company object with the same email as the first
      const mockCompany2 = {
        name: 'Test Company 2',
        email: 'testcompany@example.com',
        overview: 'Another test company',
        feedback: 'Negative feedback',
        logo: 'http://www.example.com/anotherlogo.png',
        jobLocation: ['Los Angeles', 'Paris', 'Tokyo'],
      };
  
      // Create the first company using the Company model and the mock data
      await Company.create(mockCompany1);
  
      // Attempt to create the second company with the same email using the Company model and the mock data
      await expect(Company.create(mockCompany2)).rejects.toThrow();
  
      // Remove the first company from the database after the test
      await Company.findOneAndDelete({ email: mockCompany1.email });
    });
  });