-- Sample data: university club funding (thematically consistent)

INSERT INTO "User" (user_id, name, email, password_hash, is_admin) VALUES
  (1, 'Avery Chen', 'avery.chen@university.edu', 'pbkdf2_sha256$260000$adminseed$skc8ethe8QMGkfOfH64xEliuMPfv/Va6oHe6zyMUlVo=', TRUE),
  (2, 'Jordan Mills', 'jordan.mills@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (3, 'Sam Rivera', 'sam.rivera@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (4, 'Riley Patel', 'riley.patel@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (5, 'Casey Nguyen', 'casey.nguyen@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (6, 'Morgan Brooks', 'morgan.brooks@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (7, 'Taylor Singh', 'taylor.singh@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (8, 'Quinn Foster', 'quinn.foster@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (9, 'Jamie Ortiz', 'jamie.ortiz@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (10, 'Reese Walters', 'reese.walters@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (11, 'Dakota Hayes', 'dakota.hayes@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (12, 'Skyler Kim', 'skyler.kim@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (13, 'Blake Morrison', 'blake.morrison@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (14, 'Cameron Lee', 'cameron.lee@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (15, 'Parker Diaz', 'parker.diaz@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (16, 'Rowan Gupta', 'rowan.gupta@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (17, 'Emery Shah', 'emery.shah@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (18, 'Finley Carter', 'finley.carter@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (19, 'Harper Reed', 'harper.reed@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (20, 'Logan Price', 'logan.price@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (21, 'Sydney Bennett', 'sydney.bennett@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (22, 'Alex Murphy', 'alex.murphy@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (23, 'Riley Cooper', 'riley.cooper@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (24, 'Drew Coleman', 'drew.coleman@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE),
  (25, 'Jesse Morgan', 'jesse.morgan@university.edu', 'pbkdf2_sha256$260000$userseed$/8rZVheRQUxOcro0+DeJ5i37xZJcSOqBxRzH8CJTJNU=', FALSE);

SELECT setval(pg_get_serial_sequence('"User"', 'user_id'), (SELECT MAX(user_id) FROM "User"));

INSERT INTO Club (club_id, name, status) VALUES
  (1, 'Engineering Student Council', 'active'),
  (2, 'Robotics Competition Team', 'active'),
  (3, 'Debate Society', 'active'),
  (4, 'Environmental Action Coalition', 'active'),
  (5, 'Women in Computer Science', 'active'),
  (6, 'A Cappella — The Treblemakers', 'active'),
  (7, 'International Students Association', 'active'),
  (8, 'Pre-Med Society', 'active'),
  (9, 'Film Production Club', 'active'),
  (10, 'Outdoors Club', 'active'),
  (11, 'Chess & Strategy Club', 'active'),
  (12, 'Student Government Finance Committee', 'active'),
  (13, 'Hackathon League', 'active'),
  (14, 'Campus Newspaper — The Quad', 'active'),
  (15, 'Volunteer Corps', 'active'),
  (16, 'Dance Collective', 'active'),
  (17, 'Economics Forum', 'active'),
  (18, 'Photography Guild', 'active'),
  (19, 'Astronomy & Physics Club', 'active'),
  (20, 'Entrepreneurship Hub', 'active'),
  (21, 'Theatre Guild', 'active'),
  (22, 'Club Sports — Ultimate Frisbee', 'inactive');

SELECT setval(pg_get_serial_sequence('club', 'club_id'), (SELECT MAX(club_id) FROM Club));

INSERT INTO Category (category_id, category_name) VALUES
  (1, 'Food'),
  (2, 'Travel'),
  (3, 'Supplies'),
  (4, 'Equipment'),
  (5, 'Marketing');

SELECT setval(pg_get_serial_sequence('category', 'category_id'), (SELECT MAX(category_id) FROM Category));

INSERT INTO ClubMembership (membership_id, user_id, club_id, role, status) VALUES
  (1, 1, 2, 'president', 'active'),
  (2, 2, 2, 'treasurer', 'active'),
  (3, 3, 3, 'captain', 'active'),
  (4, 4, 3, 'member', 'active'),
  (5, 5, 5, 'president', 'active'),
  (6, 6, 5, 'member', 'active'),
  (7, 7, 1, 'vice_president', 'active'),
  (8, 8, 4, 'president', 'active'),
  (9, 9, 6, 'music_director', 'active'),
  (10, 10, 7, 'secretary', 'active'),
  (11, 11, 8, 'member', 'active'),
  (12, 12, 9, 'director', 'active'),
  (13, 13, 10, 'trip_lead', 'active'),
  (14, 14, 11, 'president', 'active'),
  (15, 15, 12, 'chair', 'active'),
  (16, 16, 13, 'organizer', 'active'),
  (17, 17, 14, 'editor_in_chief', 'active'),
  (18, 18, 15, 'coordinator', 'active'),
  (19, 19, 16, 'choreographer', 'active'),
  (20, 20, 17, 'member', 'active'),
  (21, 21, 18, 'president', 'active'),
  (22, 22, 19, 'officer', 'active'),
  (23, 23, 20, 'founder', 'active'),
  (24, 24, 21, 'director', 'active'),
  (25, 25, 22, 'captain', 'active');

SELECT setval(pg_get_serial_sequence('clubmembership', 'membership_id'), (SELECT MAX(membership_id) FROM ClubMembership));

INSERT INTO Budget (budget_id, club_id, term, year, allocated_amount) VALUES
  (1, 2, 'Spring', 2026, 15000.00),
  (2, 3, 'Spring', 2026, 8000.00),
  (3, 5, 'Spring', 2026, 12000.00),
  (4, 9, 'Spring', 2026, 6000.00),
  (5, 13, 'Spring', 2026, 9000.00),
  (6, 14, 'Spring', 2026, 4500.00),
  (7, 16, 'Spring', 2026, 7000.00),
  (8, 20, 'Spring', 2026, 5000.00);

SELECT setval(pg_get_serial_sequence('budget', 'budget_id'), (SELECT MAX(budget_id) FROM Budget));

INSERT INTO BudgetCategory (budget_id, category_id, allocated_amount, spent_amount) VALUES
  (1, 4, 7000.00, 2100.00),
  (1, 3, 2500.00, 800.00),
  (1, 2, 3500.00, 1200.00),
  (1, 5, 2000.00, 400.00),
  (2, 2, 3000.00, 1100.00),
  (2, 1, 2000.00, 600.00),
  (2, 5, 1500.00, 300.00),
  (3, 5, 4000.00, 900.00),
  (3, 1, 3500.00, 1200.00),
  (3, 3, 2500.00, 700.00),
  (4, 4, 2500.00, 800.00),
  (4, 3, 2000.00, 500.00),
  (5, 2, 4000.00, 1500.00),
  (5, 1, 2500.00, 900.00),
  (6, 3, 1500.00, 400.00),
  (6, 5, 1500.00, 350.00),
  (7, 1, 2000.00, 700.00),
  (7, 4, 3000.00, 900.00),
  (8, 5, 2000.00, 500.00),
  (8, 3, 1500.00, 400.00);

INSERT INTO FundingRequest (request_id, membership_id, category_id, title, amount_requested, date_submitted, status) VALUES
  (1, 1, 4, 'Competition robot chassis upgrade', 3200.00, '2026-01-10', 'approved'),
  (2, 2, 3, 'Soldering supplies for workshops', 450.00, '2026-01-12', 'approved'),
  (3, 3, 2, 'Regional debate tournament travel', 2800.00, '2026-01-15', 'pending'),
  (4, 4, 1, 'Team dinner after qualifiers', 380.00, '2026-01-18', 'approved'),
  (5, 5, 5, 'WiCS hack night posters and flyers', 220.00, '2026-01-20', 'approved'),
  (6, 6, 3, 'Whiteboard markers and sticky notes', 95.00, '2026-01-22', 'approved'),
  (7, 7, 1, 'ESC leadership retreat catering', 600.00, '2026-01-25', 'pending'),
  (8, 8, 4, 'Recycling bins for campus cleanup', 750.00, '2026-01-28', 'approved'),
  (9, 9, 1, 'Recording session snacks', 200.00, '2026-02-01', 'approved'),
  (10, 10, 2, 'ISA cultural night venue shuttle', 1500.00, '2026-02-03', 'pending'),
  (11, 11, 3, 'Anatomy flashcards bulk order', 180.00, '2026-02-05', 'approved'),
  (12, 12, 4, 'LED panel rental for short film', 1200.00, '2026-02-08', 'approved'),
  (13, 13, 2, 'Weekend hiking trip gas stipend', 900.00, '2026-02-10', 'approved'),
  (14, 14, 3, 'Chess clocks replacement', 340.00, '2026-02-12', 'rejected'),
  (15, 15, 1, 'Finance committee working lunch', 420.00, '2026-02-14', 'approved'),
  (16, 16, 5, 'Spring hackathon social media ads', 800.00, '2026-02-16', 'pending'),
  (17, 17, 3, 'Newsprint for special edition', 1100.00, '2026-02-18', 'approved'),
  (18, 18, 2, 'Volunteer day bus rental', 2100.00, '2026-02-20', 'approved'),
  (19, 19, 4, 'Portable dance floor panels', 4500.00, '2026-02-22', 'pending'),
  (20, 20, 1, 'Economics forum keynote reception', 950.00, '2026-02-24', 'approved'),
  (21, 21, 5, 'Gallery opening postcards', 175.00, '2026-02-26', 'approved'),
  (22, 22, 4, 'Telescope eyepiece set', 680.00, '2026-02-28', 'approved'),
  (23, 23, 3, 'Pitch night flip charts', 120.00, '2026-03-01', 'approved'),
  (24, 24, 2, 'Theatre props transport', 550.00, '2026-03-03', 'rejected'),
  (25, 25, 1, 'Ultimate Frisbee tournament snacks', 300.00, '2026-03-05', 'pending');

SELECT setval(pg_get_serial_sequence('fundingrequest', 'request_id'), (SELECT MAX(request_id) FROM FundingRequest));

INSERT INTO Approval (approval_id, request_id, reviewer_user_id, decision, decision_date, notes) VALUES
  (1, 1, 15, 'approved', '2026-01-11', 'Within robotics cap; aligns with competition schedule.'),
  (2, 2, 15, 'approved', '2026-01-13', 'Reasonable workshop materials.'),
  (3, 4, 15, 'approved', '2026-01-19', 'Per diem policy met.'),
  (4, 5, 12, 'approved', '2026-01-21', 'Marketing line item ok.'),
  (5, 6, 12, 'approved', '2026-01-23', 'Small supplies under threshold.'),
  (6, 8, 7, 'approved', '2026-01-29', 'Environmental initiative supported.'),
  (7, 9, 9, 'approved', '2026-02-02', 'Food under event limit.'),
  (8, 11, 8, 'approved', '2026-02-06', 'Educational materials approved.'),
  (9, 12, 17, 'approved', '2026-02-09', 'Equipment rental documented.'),
  (10, 13, 7, 'approved', '2026-02-11', 'Travel matches outing roster.'),
  (11, 14, 15, 'rejected', '2026-02-13', 'Replace clocks next fiscal year.'),
  (12, 15, 7, 'approved', '2026-02-15', 'Committee meal policy satisfied.'),
  (13, 17, 17, 'approved', '2026-02-19', 'Printing costs verified.'),
  (14, 18, 18, 'approved', '2026-02-21', 'Charter quote attached.'),
  (15, 20, 20, 'approved', '2026-02-25', 'Catering within forum budget.'),
  (16, 21, 21, 'approved', '2026-02-27', 'Marketing materials approved.'),
  (17, 22, 22, 'approved', '2026-03-01', 'Lab equipment pre-approved by faculty.'),
  (18, 23, 23, 'approved', '2026-03-02', 'Office supplies.'),
  (19, 3, 15, 'pending', '2026-01-16', 'Awaiting tournament roster.'),
  (20, 7, 7, 'pending', '2026-01-26', 'Need attendee list.'),
  (21, 10, 10, 'pending', '2026-02-04', 'Venue contract pending.'),
  (22, 16, 16, 'pending', '2026-02-17', 'Ad copy under review.'),
  (23, 19, 19, 'pending', '2026-02-23', 'Requires facilities sign-off.'),
  (24, 25, 25, 'pending', '2026-03-06', 'Club inactive — hold.'),
  (25, 24, 24, 'rejected', '2026-03-04', 'Use departmental truck request instead.');

SELECT setval(pg_get_serial_sequence('approval', 'approval_id'), (SELECT MAX(approval_id) FROM Approval));

INSERT INTO Expense (expense_id, request_id, amount_spent, expense_date, notes) VALUES
  (1, 1, 3050.00, '2026-01-20', 'Vendor: MechParts Co — partial chassis'),
  (2, 2, 448.50, '2026-01-25', 'Electronics supply store'),
  (3, 4, 372.10, '2026-01-30', 'Catering invoice #4412'),
  (4, 5, 215.00, '2026-01-28', 'Print shop on campus'),
  (5, 6, 92.40, '2026-02-01', 'Bookstore purchase'),
  (6, 8, 720.00, '2026-02-05', 'Facilities surplus sale'),
  (7, 9, 198.00, '2026-02-06', 'Grocery receipt'),
  (8, 11, 175.00, '2026-02-08', 'Online order'),
  (9, 12, 1180.00, '2026-02-15', 'AV rental deposit'),
  (10, 13, 885.00, '2026-02-18', 'Fuel receipts attached'),
  (11, 15, 410.00, '2026-02-16', 'Cafe on campus'),
  (12, 17, 1080.00, '2026-02-22', 'Printer invoice'),
  (13, 18, 2050.00, '2026-02-25', 'Charter bus paid in full'),
  (14, 20, 930.00, '2026-02-27', 'Catering — half paid from dept match'),
  (15, 21, 170.00, '2026-03-01', 'Postcards printed'),
  (16, 22, 660.00, '2026-03-02', 'Optics supplier'),
  (17, 23, 115.00, '2026-03-04', 'Office depot'),
  (18, 1, 150.00, '2026-01-21', 'Shipping fee follow-up'),
  (19, 12, 20.00, '2026-02-16', 'Cable adapters'),
  (20, 13, 15.00, '2026-02-19', 'Park entry fees'),
  (21, 18, 50.00, '2026-02-26', 'Driver tip'),
  (22, 4, 5.00, '2026-01-31', 'Rounding adjustment'),
  (23, 5, 5.00, '2026-01-29', 'Tape and clips'),
  (24, 20, 20.00, '2026-02-28', 'Name tags'),
  (25, 22, 20.00, '2026-03-03', 'Tax on order');

SELECT setval(pg_get_serial_sequence('expense', 'expense_id'), (SELECT MAX(expense_id) FROM Expense));

INSERT INTO Receipt (receipt_id, expense_id, receipt_file_path, receipt_amount, date_uploaded) VALUES
  (1, 1, '/uploads/receipts/2026/robot_chassis_inv.pdf', 3050.00, '2026-01-21'),
  (2, 3, '/uploads/receipts/2026/team_dinner.pdf', 372.10, '2026-01-31'),
  (3, 9, '/uploads/receipts/2026/led_rental.pdf', 1180.00, '2026-02-16'),
  (4, 13, '/uploads/receipts/2026/bus_charter.pdf', 2050.00, '2026-02-26'),
  (5, 16, '/uploads/receipts/2026/eyepiece_optics.png', 660.00, '2026-03-03'),
  (6, 10, '/uploads/receipts/2026/gas_hiking.jpg', 885.00, '2026-02-19');

SELECT setval(pg_get_serial_sequence('receipt', 'receipt_id'), (SELECT MAX(receipt_id) FROM Receipt));
