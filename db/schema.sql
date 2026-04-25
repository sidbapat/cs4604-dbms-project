-- Club Funding Management — PostgreSQL schema (FK order, CASCADE where appropriate)

CREATE TABLE "User" (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE UserSession (
  session_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE Club (
  club_id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(50)
);

CREATE TABLE ClubMembership (
  membership_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
  club_id INT NOT NULL REFERENCES Club(club_id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,
  status VARCHAR(50),
  UNIQUE (user_id, club_id)
);

CREATE TABLE Category (
  category_id SERIAL PRIMARY KEY,
  category_name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE Budget (
  budget_id SERIAL PRIMARY KEY,
  club_id INT NOT NULL REFERENCES Club(club_id) ON DELETE CASCADE,
  term VARCHAR(20) NOT NULL,
  year INT NOT NULL,
  allocated_amount DECIMAL(12, 2) NOT NULL
);

CREATE TABLE BudgetCategory (
  budget_id INT NOT NULL REFERENCES Budget(budget_id) ON DELETE CASCADE,
  category_id INT NOT NULL REFERENCES Category(category_id) ON DELETE CASCADE,
  allocated_amount DECIMAL(12, 2) NOT NULL,
  spent_amount DECIMAL(12, 2),
  PRIMARY KEY (budget_id, category_id)
);

CREATE TABLE FundingRequest (
  request_id SERIAL PRIMARY KEY,
  membership_id INT NOT NULL REFERENCES ClubMembership(membership_id) ON DELETE CASCADE,
  category_id INT NOT NULL REFERENCES Category(category_id) ON DELETE RESTRICT,
  title VARCHAR(255) NOT NULL,
  amount_requested DECIMAL(12, 2) NOT NULL,
  date_submitted DATE NOT NULL,
  status VARCHAR(50) NOT NULL
);

CREATE TABLE Approval (
  approval_id SERIAL PRIMARY KEY,
  request_id INT NOT NULL REFERENCES FundingRequest(request_id) ON DELETE CASCADE,
  reviewer_user_id INT NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
  decision VARCHAR(50) NOT NULL,
  decision_date DATE NOT NULL,
  notes VARCHAR(500),
  UNIQUE (request_id, reviewer_user_id)
);

CREATE TABLE Expense (
  expense_id SERIAL PRIMARY KEY,
  request_id INT NOT NULL REFERENCES FundingRequest(request_id) ON DELETE CASCADE,
  amount_spent DECIMAL(12, 2) NOT NULL,
  expense_date DATE NOT NULL,
  notes VARCHAR(500)
);

CREATE TABLE Receipt (
  receipt_id SERIAL PRIMARY KEY,
  expense_id INT NOT NULL REFERENCES Expense(expense_id) ON DELETE CASCADE,
  receipt_file_path VARCHAR(500) NOT NULL,
  receipt_amount DECIMAL(12, 2) NOT NULL,
  date_uploaded DATE NOT NULL
);
