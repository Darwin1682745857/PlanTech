-- AlterTable
ALTER TABLE `destinations` ADD COLUMN `bestTime` VARCHAR(255) NULL,
    ADD COLUMN `googleMapsUrl` VARCHAR(1000) NULL,
    ADD COLUMN `images` JSON NULL;
