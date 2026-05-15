-- Create Main Company Database
CREATE DATABASE DbCompany;

USE DbCompany;

-- Create Company Table
CREATE TABLE tbCompany (
    CompanyID INT IDENTITY(1,1) PRIMARY KEY,
    CompanyName VARCHAR(255) NOT NULL,
    PrintName VARCHAR(255),
    Address1 VARCHAR(255),
    Address2 VARCHAR(255),
    Address3 VARCHAR(255),
    City VARCHAR(255),
    State VARCHAR(255),
    StartDate DATETIME DEFAULT GETDATE()
);

-- Insert Sample Data into Company Table
INSERT INTO tbCompany (CompanyName, PrintName, Address1, Address2, Address3, City, State, StartDate)
VALUES 
('Demo Company', 'Demo Print Name', 'Address1', 'Address2', 'Address3', 'Mohali', 'Punjab', GETDATE()),
('XYZ Ltd', 'XYZ Ltd Print', 'XYZ Address1', 'XYZ Address2', NULL, 'Delhi', 'Delhi', GETDATE());


-- Create Dynamic Company Databases
CREATE DATABASE Comp1;
CREATE DATABASE Comp2;


-- Switch to a Company Database (Example: Comp1)
USE Comp1;


-- Create Users Table for Authentication
CREATE TABLE tbUsers (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    UserName VARCHAR(255) UNIQUE NOT NULL,
    Pwd VARCHAR(255) NOT NULL, -- Store hashed password for security
    Role VARCHAR(50) CHECK (Role IN ('admin', 'manager', 'user')) DEFAULT 'user', -- Role validation
    Enabled BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);


-- Insert Sample Users (Passwords should be hashed in the backend)
INSERT INTO tbUsers (UserName, Pwd, Role, Enabled)
VALUES 
('Admin', 'AdminHashedPasswordHere', 'admin', 1),
('Manager1', 'ManagerHashedPasswordHere', 'manager', 1),
('User1', 'UserHashedPasswordHere', 'user', 1);


-- Create Table for Managing Cities
CREATE TABLE tbEIMSStudentCity (
    CityID INT IDENTITY(1,1) PRIMARY KEY,
    CityName VARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS UNIQUE NOT NULL
);


-- Insert Sample City Data
INSERT INTO tbEIMSStudentCity (CityName) 
VALUES 
('Chandigarh'), 
('Delhi'), 
('Mumbai'), 
('Kolkata'), 
('Bangalore');

create Table tbCast (CastID Int IDENTITY (1,1) PRIMARY KEY ,
CastName Varchar(255))
INSERT INTO tbCast (CastName) values('N/A')
