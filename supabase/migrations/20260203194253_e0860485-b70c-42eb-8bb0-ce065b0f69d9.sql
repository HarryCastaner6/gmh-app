-- Fix the membership pricing on the test circles
UPDATE circles 
SET price_cents = 2900
WHERE id = '2db72d9d-f9d8-4cc0-aadf-696914ca5c2d';

-- Also fix the other one if needed
UPDATE circles 
SET price_cents = 2900
WHERE id = '2b07dad0-de47-4687-ab9d-0221f5264233';