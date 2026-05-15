# SFS-BE

cmd - run  
npm run dev
npm start

autho run- cmd
nodemon server.js

first run
npm install dotenv
npm install -g nodemon
npm install msnodesqlv8
npm install bcrypt

npm install cors

'database changes

''Main company Data Base
CREATE DATABASE "DbCompany"
Create TABLE tbCompany (CompanyID int IDENTITY ,CompanyName varchar(255),PrintName varchar(255) ,Address1 varchar(255),Address2 varchar(255),Address3 varchar(255) ,City varchar(255),State varchar(255),StartDate DateTime ,CONSTRAINT PK_Company PRIMARY KEY (CompanyID))

'Insert Value in table
insert into tbCompany (CompanyName,PrintName,Address1,Address2,Address3,City,[State],StartDate) values('Demo Company2','Demo Company2','Demo Address1','Demo Address2','Demo Address3','Mohali','Punjab','2024-04-01 00:00:00.000')

CREATE DATABASE "Comp1"
Create TABLE tbUsers (UserID int IDENTITY ,UserName varchar(255),Pwd varchar(255) ,Enabled Bit ,CONSTRAINT PK_Users PRIMARY KEY (UserID))
' insert value
insert into tbUsers(UserName,pwd,Enabled) values('Admin','Admin',1)

create Table tbCity (CityID Int IDENTITY ,CityName Varchar(255))
insert into tbCity (CityName) values('N/A')

create Table tbCast (CastID Int IDENTITY ,CastName Varchar(255))
insert into tbCity (CastName) values('N/A')

Create TABLE tbLedgers (LedgerID int IDENTITY ,LedgerName varchar(255),Address1 varchar(255), LedgerStatusID int ,GSTNO varchar(100),City varchar(255),OpeningAmt float ,ModeID int, CONSTRAINT PK_Ledgers PRIMARY KEY (LedgerID))

login:
http://localhost:8800/auth/login
{
"companyId":2,
"userName":"C",
"password":"123456"
}
