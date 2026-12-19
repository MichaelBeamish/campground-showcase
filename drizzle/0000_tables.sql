CREATE TABLE "demos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guests" (
	"demo_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"city" text NOT NULL,
	"camper_length" integer,
	"notes" text DEFAULT '' NOT NULL,
	CONSTRAINT "guests_demo_id_id_pk" PRIMARY KEY("demo_id","id")
);
--> statement-breakpoint
CREATE TABLE "reservations" (
	"demo_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"code" text NOT NULL,
	"guest_id" uuid NOT NULL,
	"site_id" text NOT NULL,
	"arrive" date NOT NULL,
	"depart" date NOT NULL,
	"status" text DEFAULT 'booked' NOT NULL,
	"total" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_demo_id_id_pk" PRIMARY KEY("demo_id","id"),
	CONSTRAINT "reservations_dates" CHECK ("reservations"."depart" > "reservations"."arrive"),
	CONSTRAINT "reservations_status" CHECK ("reservations"."status" in ('booked', 'checked-in', 'checked-out', 'cancelled'))
);
--> statement-breakpoint
ALTER TABLE "guests" ADD CONSTRAINT "guests_demo_id_demos_id_fk" FOREIGN KEY ("demo_id") REFERENCES "public"."demos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_demo_id_demos_id_fk" FOREIGN KEY ("demo_id") REFERENCES "public"."demos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_demo_id_guest_id_guests_demo_id_id_fk" FOREIGN KEY ("demo_id","guest_id") REFERENCES "public"."guests"("demo_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "demos_created_at_index" ON "demos" USING btree ("created_at");