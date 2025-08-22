ALTER TABLE "stores" ALTER COLUMN "id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "name" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "address" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "description" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE "stores" ALTER COLUMN "updated_at" SET NOT NULL;