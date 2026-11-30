# Rebuild of the 60 CSSE-style papers (30 Nov 2026)

Why: the old papers were too alike. Neighbouring papers shared about two thirds of their question frames (only the numbers changed), and 312 parts were exact copies of a part in another paper.

What the rebuild keeps: the CSSE question order (Q1 written arithmetic, Q2 fractions, Q3 powers, Q4 ordering, Q5 decimals, Q6 units, Q7 percentages and money, Q8 ratio, Q9 reasoning, Q10 sequences, Q11 machines, Q12 angles, Q13 coordinates, Q14 rounding bounds, Q15 charts, Q16 time, Q17 mean, Q18 always/sometimes/never, Q19 perimeter and area, Q20 number puzzles), as in the real papers.

What changes: each slot rotates between question types and stories. Material comes from the old papers (whole questions with their retake twins, or separate parts mixed from different papers) and from new questions made by `gen.py`, which also makes each retake (same question types, new numbers).

Rules in `build2.py`: no question type in the same slot twice within 4–5 papers; a short part may come back only 30 papers later (15 or 5 if there is nothing else); at least 8 questions with a picture or table per paper (59 of 60 papers); 51–55 marks; earlier papers take easier question types and the old papers' earlier questions, later papers harder ones.

Run (from a folder with these files renamed to .py): `python3 build2.py && python3 assemble.py && python3 integrate.py`, then `python3 metrics.py new_papers.json new_twins.json`.
