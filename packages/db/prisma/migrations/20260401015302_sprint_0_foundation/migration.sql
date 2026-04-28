-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMINISTRATOR', 'RESIDENT', 'BOARD_MEMBER', 'SECURITY_GUARD');

-- CreateEnum
CREATE TYPE "UnitResidentRole" AS ENUM ('OWNER', 'RENTER');

-- CreateEnum
CREATE TYPE "ModuleSlug" AS ENUM ('AUTH', 'COMMUNICATIONS', 'RESERVATIONS', 'ASSEMBLY', 'FINANCIAL', 'DOCUMENT_LIBRARY', 'MAINTENANCE', 'VISITOR_AUTH', 'ONBOARDING');

-- CreateEnum
CREATE TYPE "SubscriptionTier" AS ENUM ('ESSENTIAL', 'BASIC', 'STANDARD', 'COMPLETE');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "supabase_auth_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "consent_given_at" TIMESTAMP(3),
    "consent_version" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conjuntos" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "total_units" INTEGER NOT NULL,
    "administrator_id" UUID NOT NULL,
    "subscription_tier" "SubscriptionTier" NOT NULL DEFAULT 'ESSENTIAL',
    "trial_ends_at" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "waba_id" TEXT,
    "phone_number_id" TEXT,
    "whatsapp_access_token" TEXT,
    "ai_message_validation_enabled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "conjuntos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conjunto_modules" (
    "id" UUID NOT NULL,
    "conjunto_id" UUID NOT NULL,
    "module_slug" "ModuleSlug" NOT NULL,
    "enabled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conjunto_modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "units" (
    "id" UUID NOT NULL,
    "conjunto_id" UUID NOT NULL,
    "unit_number" TEXT NOT NULL,
    "floor" TEXT,
    "tower" TEXT,
    "coeficiente" DECIMAL(10,6) NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'residential',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unit_residents" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "role" "UnitResidentRole" NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "unit_residents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_supabase_auth_id_key" ON "users"("supabase_auth_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "conjunto_modules_conjunto_id_module_slug_key" ON "conjunto_modules"("conjunto_id", "module_slug");

-- CreateIndex
CREATE UNIQUE INDEX "units_conjunto_id_unit_number_key" ON "units"("conjunto_id", "unit_number");

-- CreateIndex
CREATE UNIQUE INDEX "unit_residents_user_id_unit_id_key" ON "unit_residents"("user_id", "unit_id");

-- AddForeignKey
ALTER TABLE "conjuntos" ADD CONSTRAINT "conjuntos_administrator_id_fkey" FOREIGN KEY ("administrator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conjunto_modules" ADD CONSTRAINT "conjunto_modules_conjunto_id_fkey" FOREIGN KEY ("conjunto_id") REFERENCES "conjuntos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "units" ADD CONSTRAINT "units_conjunto_id_fkey" FOREIGN KEY ("conjunto_id") REFERENCES "conjuntos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unit_residents" ADD CONSTRAINT "unit_residents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unit_residents" ADD CONSTRAINT "unit_residents_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE CASCADE ON UPDATE CASCADE;
