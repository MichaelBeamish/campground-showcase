-- Two stays on one site may not share a night, within one demo copy. Postgres checks this itself, so it holds
-- even when two people book at the same moment. A date range leaves out its last day, so one guest can
-- arrive on the day another departs. Cancelled stays don't count.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_no_double_booking"
	EXCLUDE USING gist ("demo_id" WITH =, "site_id" WITH =, daterange("arrive", "depart") WITH &&)
	WHERE ("status" <> 'cancelled');
