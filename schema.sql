-- SQL Schema Script for EmailAutomate Database (MS SQL Server)

-- 1.) Create Leads Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Leads')
BEGIN
    CREATE TABLE Leads ( 
        LeadId BIGINT IDENTITY(1,1) PRIMARY KEY, 
        Title NVARCHAR(255) NOT NULL, 
        Email NVARCHAR(255) NOT NULL UNIQUE, 
        FirstName NVARCHAR(100), 
        LastName NVARCHAR(100), 
        CompanyName NVARCHAR(255), 
        Department NVARCHAR(150), 
        CompanyPhone NVARCHAR(50), 
        Employees INT, 
        Industry NVARCHAR(150), 
        Website NVARCHAR(500), 
        PersonLinkedIn NVARCHAR(500), 
        CompanyLinkedIn NVARCHAR(500), 
        Facebook NVARCHAR(500), 
        Twitter NVARCHAR(500), 
        City NVARCHAR(100), 
        State NVARCHAR(100), 
        Country NVARCHAR(100), 
        CompanyAddress NVARCHAR(500), 
        CorporatePhone NVARCHAR(50), 
        ProcessingStatus NVARCHAR(30) NOT NULL 
            CONSTRAINT DF_Leads_Status DEFAULT 'New' 
            CHECK (ProcessingStatus IN ( 
                'New', 
                'IntroSent', 
                'Followup1Sent', 
                'Followup2Sent', 
                'Replied', 
                'Unsubscribed', 
                'Failed' 
            )), 
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(), 
        UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME() 
    );
END;

-- 2.) Create LeadsEmail Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LeadsEmail')
BEGIN
    CREATE TABLE LeadsEmail ( 
        EmailId BIGINT IDENTITY(1,1) PRIMARY KEY, 
        LeadId BIGINT NOT NULL, 
        LeadEmail NVARCHAR(255) NOT NULL, 
        Sequence INT NOT NULL, 
        Status NVARCHAR(30) NOT NULL 
            CONSTRAINT DF_Email_Status DEFAULT 'Pending' 
            CHECK (Status IN ( 
                'Pending', 
                'Sent', 
                'Opened', 
                'Clicked', 
                'Replied', 
                'Unsubscribed', 
                'Failed' 
            )), 
        EmailType NVARCHAR(30) NOT NULL 
            CHECK (EmailType IN ( 
                'Introduction', 
                'Followup1', 
                'Followup2' 
            )), 
        EmailContent NVARCHAR(1000), 
        TrackingToken UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
        RetryCount INT NOT NULL DEFAULT 0, 
        ErrorMessage NVARCHAR(1000), 
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(), 
        CONSTRAINT FK_LeadsEmail_Lead 
            FOREIGN KEY (LeadId) 
            REFERENCES Leads(LeadId) 
            ON DELETE CASCADE 
    );
END;
