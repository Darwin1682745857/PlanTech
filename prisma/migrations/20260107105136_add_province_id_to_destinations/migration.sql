-- AlterTable
ALTER TABLE `admin_users` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `blogs` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `bookings` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `destinations` ADD COLUMN `provinceId` INTEGER NULL,
    MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `experiences` ADD COLUMN `mapLink` VARCHAR(500) NULL,
    ADD COLUMN `provinceId` INTEGER NULL,
    MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `faqs` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `gallery` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `payments` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `reviews` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `tours` ADD COLUMN `mapLink` VARCHAR(500) NULL,
    ADD COLUMN `provinceId` INTEGER NULL,
    MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `guests` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `firstName` VARCHAR(100) NOT NULL,
    `lastName` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `nationality` VARCHAR(100) NULL,
    `passportNumber` VARCHAR(50) NULL,
    `dateOfBirth` DATETIME(3) NULL,
    `gender` VARCHAR(20) NULL,
    `address` VARCHAR(500) NULL,
    `city` VARCHAR(100) NULL,
    `country` VARCHAR(100) NULL,
    `specialRequests` TEXT NULL,
    `dietaryNeeds` VARCHAR(255) NULL,
    `emergencyName` VARCHAR(100) NULL,
    `emergencyPhone` VARCHAR(50) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `guests_email_idx`(`email`),
    INDEX `guests_phone_idx`(`phone`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `facilities` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `icon` VARCHAR(100) NULL,
    `description` TEXT NULL,
    `category` VARCHAR(100) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `order` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `facilities_category_idx`(`category`),
    INDEX `facilities_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tour_facilities` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tourId` INTEGER NOT NULL,
    `facilityId` INTEGER NOT NULL,
    `isIncluded` BOOLEAN NOT NULL DEFAULT true,
    `additionalCost` DECIMAL(10, 2) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `tour_facilities_tourId_idx`(`tourId`),
    INDEX `tour_facilities_facilityId_idx`(`facilityId`),
    UNIQUE INDEX `tour_facilities_tourId_facilityId_key`(`tourId`, `facilityId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `slug` VARCHAR(50) NOT NULL,
    `description` VARCHAR(255) NULL,
    `level` INTEGER NOT NULL DEFAULT 1,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_name_key`(`name`),
    UNIQUE INDEX `roles_slug_key`(`slug`),
    INDEX `roles_slug_idx`(`slug`),
    INDEX `roles_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permissions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `module` VARCHAR(50) NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `description` VARCHAR(255) NULL,
    `action` VARCHAR(50) NOT NULL,
    `resource` VARCHAR(50) NOT NULL,
    `level` INTEGER NOT NULL DEFAULT 1,
    `parentId` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `permissions_name_key`(`name`),
    UNIQUE INDEX `permissions_slug_key`(`slug`),
    INDEX `permissions_module_idx`(`module`),
    INDEX `permissions_slug_idx`(`slug`),
    INDEX `permissions_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_permissions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `roleId` INTEGER NOT NULL,
    `permissionId` INTEGER NOT NULL,
    `canCreate` BOOLEAN NOT NULL DEFAULT false,
    `canRead` BOOLEAN NOT NULL DEFAULT false,
    `canUpdate` BOOLEAN NOT NULL DEFAULT false,
    `canDelete` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `role_permissions_roleId_idx`(`roleId`),
    INDEX `role_permissions_permissionId_idx`(`permissionId`),
    UNIQUE INDEX `role_permissions_roleId_permissionId_key`(`roleId`, `permissionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `about_us` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL,
    `subtitle` VARCHAR(500) NULL,
    `description` LONGTEXT NOT NULL,
    `mission` TEXT NULL,
    `vision` TEXT NULL,
    `values` JSON NULL,
    `heroImage` VARCHAR(500) NULL,
    `videoUrl` VARCHAR(500) NULL,
    `gallery` JSON NULL,
    `teamTitle` VARCHAR(255) NULL,
    `teamDescription` TEXT NULL,
    `yearsOfExperience` INTEGER NULL,
    `happyCustomers` INTEGER NULL,
    `toursConducted` INTEGER NULL,
    `countriesCovered` INTEGER NULL,
    `metaTitle` VARCHAR(255) NULL,
    `metaDescription` VARCHAR(500) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `publishedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `createdBy` INTEGER NULL,

    INDEX `about_us_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_details` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `companyName` VARCHAR(255) NOT NULL,
    `tagline` VARCHAR(500) NULL,
    `email` VARCHAR(255) NOT NULL,
    `supportEmail` VARCHAR(255) NULL,
    `salesEmail` VARCHAR(255) NULL,
    `phone` VARCHAR(50) NOT NULL,
    `mobilePhone` VARCHAR(50) NULL,
    `whatsapp` VARCHAR(50) NULL,
    `fax` VARCHAR(50) NULL,
    `addressLine1` VARCHAR(500) NOT NULL,
    `addressLine2` VARCHAR(500) NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(100) NULL,
    `country` VARCHAR(100) NOT NULL,
    `postalCode` VARCHAR(20) NOT NULL,
    `latitude` DOUBLE NULL,
    `longitude` DOUBLE NULL,
    `facebook` VARCHAR(255) NULL,
    `instagram` VARCHAR(255) NULL,
    `twitter` VARCHAR(255) NULL,
    `youtube` VARCHAR(255) NULL,
    `linkedin` VARCHAR(255) NULL,
    `tiktok` VARCHAR(255) NULL,
    `businessHours` JSON NULL,
    `timezone` VARCHAR(50) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` INTEGER NULL,

    INDEX `contact_details_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `banners` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(255) NOT NULL,
    `subtitle` VARCHAR(500) NULL,
    `description` TEXT NULL,
    `imageUrl` VARCHAR(500) NOT NULL,
    `mobileImage` VARCHAR(500) NULL,
    `linkUrl` VARCHAR(500) NULL,
    `linkText` VARCHAR(100) NULL,
    `position` VARCHAR(50) NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `clicks` INTEGER NOT NULL DEFAULT 0,
    `views` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `createdBy` INTEGER NULL,

    INDEX `banners_position_idx`(`position`),
    INDEX `banners_type_idx`(`type`),
    INDEX `banners_isActive_idx`(`isActive`),
    INDEX `banners_order_idx`(`order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tour_packages` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `packageName` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `packageCode` VARCHAR(50) NULL,
    `shortDescription` VARCHAR(500) NOT NULL,
    `longDescription` LONGTEXT NOT NULL,
    `duration` VARCHAR(100) NOT NULL,
    `totalDays` INTEGER NOT NULL,
    `totalNights` INTEGER NOT NULL,
    `basePrice` DECIMAL(10, 2) NOT NULL,
    `discountedPrice` DECIMAL(10, 2) NULL,
    `pricePerPerson` BOOLEAN NOT NULL DEFAULT true,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'USD',
    `minGroupSize` INTEGER NOT NULL DEFAULT 1,
    `maxGroupSize` INTEGER NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `packageType` VARCHAR(50) NOT NULL,
    `featuredImage` VARCHAR(500) NULL,
    `thumbnailImage` VARCHAR(500) NULL,
    `highlights` JSON NULL,
    `included` JSON NULL,
    `excluded` JSON NULL,
    `itinerary` JSON NULL,
    `tourIds` JSON NULL,
    `destinations` JSON NULL,
    `startLocation` VARCHAR(100) NULL,
    `endLocation` VARCHAR(100) NULL,
    `availableFrom` DATETIME(3) NULL,
    `availableTo` DATETIME(3) NULL,
    `seasonType` VARCHAR(50) NULL,
    `difficulty` VARCHAR(50) NULL,
    `suitableFor` JSON NULL,
    `ageRestriction` VARCHAR(100) NULL,
    `cancellationPolicy` TEXT NULL,
    `refundPolicy` TEXT NULL,
    `refundable` BOOLEAN NOT NULL DEFAULT true,
    `rating` DOUBLE NULL DEFAULT 0,
    `totalReviews` INTEGER NOT NULL DEFAULT 0,
    `totalBookings` INTEGER NOT NULL DEFAULT 0,
    `featured` BOOLEAN NOT NULL DEFAULT false,
    `isPopular` BOOLEAN NOT NULL DEFAULT false,
    `isBestSeller` BOOLEAN NOT NULL DEFAULT false,
    `tags` JSON NULL,
    `metaTitle` VARCHAR(255) NULL,
    `metaDescription` VARCHAR(500) NULL,
    `metaKeywords` VARCHAR(500) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `publishedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `createdBy` INTEGER NULL,
    `updatedBy` INTEGER NULL,

    UNIQUE INDEX `tour_packages_slug_key`(`slug`),
    UNIQUE INDEX `tour_packages_packageCode_key`(`packageCode`),
    INDEX `tour_packages_slug_idx`(`slug`),
    INDEX `tour_packages_category_idx`(`category`),
    INDEX `tour_packages_packageType_idx`(`packageType`),
    INDEX `tour_packages_featured_idx`(`featured`),
    INDEX `tour_packages_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tour_package_images` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `packageId` INTEGER NOT NULL,
    `imageUrl` VARCHAR(500) NOT NULL,
    `title` VARCHAR(255) NULL,
    `alt` VARCHAR(255) NULL,
    `description` TEXT NULL,
    `imageType` VARCHAR(50) NOT NULL,
    `imageSize` INTEGER NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `order` INTEGER NOT NULL DEFAULT 0,
    `dayNumber` INTEGER NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `uploadedBy` INTEGER NULL,

    INDEX `tour_package_images_packageId_idx`(`packageId`),
    INDEX `tour_package_images_isPrimary_idx`(`isPrimary`),
    INDEX `tour_package_images_imageType_idx`(`imageType`),
    INDEX `tour_package_images_isPublished_idx`(`isPublished`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `package_bookings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `packageId` INTEGER NOT NULL,
    `userId` INTEGER NULL,
    `guestId` INTEGER NULL,
    `firstName` VARCHAR(100) NOT NULL,
    `lastName` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `guests` INTEGER NOT NULL DEFAULT 1,
    `adults` INTEGER NOT NULL DEFAULT 1,
    `children` INTEGER NOT NULL DEFAULT 0,
    `infants` INTEGER NOT NULL DEFAULT 0,
    `totalPrice` DECIMAL(10, 2) NOT NULL,
    `discountAmount` DECIMAL(10, 2) NULL,
    `promoCode` VARCHAR(50) NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
    `paymentStatus` VARCHAR(50) NOT NULL DEFAULT 'unpaid',
    `specialRequests` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `createdBy` INTEGER NULL,

    INDEX `package_bookings_packageId_idx`(`packageId`),
    INDEX `package_bookings_userId_idx`(`userId`),
    INDEX `package_bookings_email_idx`(`email`),
    INDEX `package_bookings_status_idx`(`status`),
    INDEX `package_bookings_paymentStatus_idx`(`paymentStatus`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `package_payments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `packageBookingId` INTEGER NOT NULL,
    `userId` INTEGER NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'USD',
    `paymentMethod` VARCHAR(50) NOT NULL,
    `transactionId` VARCHAR(255) NULL,
    `status` VARCHAR(50) NOT NULL,
    `paidAt` DATETIME(3) NULL,
    `refundedAt` DATETIME(3) NULL,
    `refundAmount` DECIMAL(10, 2) NULL,
    `billingName` VARCHAR(255) NULL,
    `billingEmail` VARCHAR(255) NULL,
    `billingAddress` JSON NULL,
    `gatewayResponse` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `package_payments_packageBookingId_key`(`packageBookingId`),
    UNIQUE INDEX `package_payments_transactionId_key`(`transactionId`),
    INDEX `package_payments_status_idx`(`status`),
    INDEX `package_payments_transactionId_idx`(`transactionId`),
    INDEX `package_payments_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `settings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `category` VARCHAR(100) NOT NULL,
    `key` VARCHAR(100) NOT NULL,
    `value` TEXT NOT NULL,
    `valueType` VARCHAR(50) NOT NULL,
    `label` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `group` VARCHAR(100) NULL,
    `inputType` VARCHAR(50) NOT NULL,
    `options` JSON NULL,
    `validation` JSON NULL,
    `defaultValue` TEXT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `isPublic` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isEditable` BOOLEAN NOT NULL DEFAULT true,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` INTEGER NULL,

    UNIQUE INDEX `settings_key_key`(`key`),
    INDEX `settings_category_idx`(`category`),
    INDEX `settings_key_idx`(`key`),
    INDEX `settings_isActive_idx`(`isActive`),
    UNIQUE INDEX `settings_category_key_key`(`category`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `provinces` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `provinceCode` VARCHAR(10) NOT NULL,
    `provinceKh` VARCHAR(100) NOT NULL,
    `provinceEn` VARCHAR(100) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `provinces_provinceCode_key`(`provinceCode`),
    INDEX `provinces_provinceCode_idx`(`provinceCode`),
    INDEX `provinces_provinceEn_idx`(`provinceEn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `promo_banners` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(200) NOT NULL,
    `subtitle` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,
    `image` VARCHAR(500) NOT NULL,
    `buttonText` VARCHAR(100) NOT NULL,
    `buttonLink` VARCHAR(500) NOT NULL,
    `promoCode` VARCHAR(50) NULL,
    `discount` VARCHAR(50) NULL,
    `bgColor` VARCHAR(100) NOT NULL DEFAULT 'from-cambodia-500 to-heritage-500',
    `active` BOOLEAN NOT NULL DEFAULT true,
    `order` INTEGER NOT NULL DEFAULT 0,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `promo_banners_active_idx`(`active`),
    INDEX `promo_banners_order_idx`(`order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `destinations_provinceId_idx` ON `destinations`(`provinceId`);

-- CreateIndex
CREATE INDEX `experiences_provinceId_idx` ON `experiences`(`provinceId`);

-- CreateIndex
CREATE INDEX `tours_provinceId_idx` ON `tours`(`provinceId`);

-- AddForeignKey
ALTER TABLE `destinations` ADD CONSTRAINT `destinations_provinceId_fkey` FOREIGN KEY (`provinceId`) REFERENCES `provinces`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `experiences` ADD CONSTRAINT `experiences_provinceId_fkey` FOREIGN KEY (`provinceId`) REFERENCES `provinces`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tours` ADD CONSTRAINT `tours_provinceId_fkey` FOREIGN KEY (`provinceId`) REFERENCES `provinces`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tour_facilities` ADD CONSTRAINT `tour_facilities_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `tours`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tour_facilities` ADD CONSTRAINT `tour_facilities_facilityId_fkey` FOREIGN KEY (`facilityId`) REFERENCES `facilities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `permissions` ADD CONSTRAINT `permissions_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `permissions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tour_package_images` ADD CONSTRAINT `tour_package_images_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `tour_packages`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package_bookings` ADD CONSTRAINT `package_bookings_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `tour_packages`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package_bookings` ADD CONSTRAINT `package_bookings_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package_payments` ADD CONSTRAINT `package_payments_packageBookingId_fkey` FOREIGN KEY (`packageBookingId`) REFERENCES `package_bookings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package_payments` ADD CONSTRAINT `package_payments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
