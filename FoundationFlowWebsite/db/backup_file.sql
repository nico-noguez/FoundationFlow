-- MySQL dump 10.13  Distrib 9.6.0, for macos15 (arm64)
--
-- Host: localhost    Database: FoundationFlow
-- ------------------------------------------------------
-- Server version	9.6.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'e574fee0-fbb9-11f0-84b2-44a984976844:1-55';

--
-- Table structure for table `DOCUMENTS`
--

DROP TABLE IF EXISTS `DOCUMENTS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `DOCUMENTS` (
  `document_id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `document_type` enum('pdf','image','word_doc','spreadsheet','text','archive') DEFAULT NULL,
  `title` varchar(100) DEFAULT NULL,
  `url` varchar(255) NOT NULL,
  `uploaded_by` int NOT NULL,
  PRIMARY KEY (`document_id`),
  KEY `project_id` (`project_id`),
  KEY `uploaded_by` (`uploaded_by`),
  CONSTRAINT `documents_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `PROJECTS` (`project_id`),
  CONSTRAINT `documents_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `USERS` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `DOCUMENTS`
--

LOCK TABLES `DOCUMENTS` WRITE;
/*!40000 ALTER TABLE `DOCUMENTS` DISABLE KEYS */;
INSERT INTO `DOCUMENTS` VALUES (1,1,'pdf','Deck Contract','https://affordable-decks.com/wp-content/uploads/2016/08/Sample-Deck-Contract.pdf',2),(2,2,'pdf','Kitchen Contract','https://hazletonkitchen.org/wp-content/uploads/2022/07/HAL-KITCHEN-RENTAL-AGREEMENT-2022.pdf',5),(3,2,'image','Kitchen remodel image','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvZZX-Rk_W_cKrHZTG7ha8zBjBKNbDgM2mgA&s',5),(4,4,'pdf','Mulch Contract','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvZZX-Rk_W_cKrHZTG7ha8zBjBKNbDgM2mgA&s',3),(5,5,'pdf','Mulch Contract','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvZZX-Rk_W_cKrHZTG7ha8zBjBKNbDgM2mgA&s',3);
/*!40000 ALTER TABLE `DOCUMENTS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `MESSAGES`
--

DROP TABLE IF EXISTS `MESSAGES`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `MESSAGES` (
  `message_id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `sender_id` int NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `sent_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`message_id`),
  KEY `project_id` (`project_id`),
  KEY `sender_id` (`sender_id`),
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `PROJECTS` (`project_id`),
  CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `USERS` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `MESSAGES`
--

LOCK TABLES `MESSAGES` WRITE;
/*!40000 ALTER TABLE `MESSAGES` DISABLE KEYS */;
INSERT INTO `MESSAGES` VALUES (1,1,2,'Hey Ryan, What sort of polish do you want for the wood?',0,'2026-03-19 00:15:06'),(2,1,1,'Hey Jay, I would love a nice dark brown polish, whatever you guys got!',0,'2026-03-19 00:15:33'),(3,1,1,'Quick Question, how long do you think this project will take?',0,'2026-03-19 00:15:53'),(4,1,2,'Should only be a few days work, I\'ll estimate in 5 days as the longest.',0,'2026-03-19 00:16:10'),(5,1,1,'Great Jay, I appreciate you!',0,'2026-03-19 00:16:17');
/*!40000 ALTER TABLE `MESSAGES` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `NOTIFICATIONS`
--

DROP TABLE IF EXISTS `NOTIFICATIONS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `NOTIFICATIONS` (
  `notification_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `notification_type` enum('alert','message','reminder','update','billing') NOT NULL,
  `title` varchar(100) NOT NULL,
  `message` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notification_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `USERS` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `NOTIFICATIONS`
--

LOCK TABLES `NOTIFICATIONS` WRITE;
/*!40000 ALTER TABLE `NOTIFICATIONS` DISABLE KEYS */;
INSERT INTO `NOTIFICATIONS` VALUES (1,1,'update','New Log Update','Wood has been set and nailed','2026-03-19 00:26:07'),(2,1,'update','New Log Update','Paint has been set','2026-03-19 00:26:17'),(3,1,'update','New Log Update','Polish has been applied','2026-03-19 00:26:24'),(4,1,'update','Your project is finished!','Completed work. Come check it out!','2026-03-19 00:26:53'),(5,4,'update','New Log Update','Laying dark mulch on bushes and under trees.','2026-03-19 00:27:17');
/*!40000 ALTER TABLE `NOTIFICATIONS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `PROJECTPHOTOS`
--

DROP TABLE IF EXISTS `PROJECTPHOTOS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PROJECTPHOTOS` (
  `photo_id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `uploaded_by` int NOT NULL,
  `url` varchar(255) NOT NULL,
  `caption` varchar(100) DEFAULT NULL,
  `photo_category` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`photo_id`),
  KEY `project_id` (`project_id`),
  KEY `uploaded_by` (`uploaded_by`),
  CONSTRAINT `projectphotos_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `PROJECTS` (`project_id`),
  CONSTRAINT `projectphotos_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `USERS` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PROJECTPHOTOS`
--

LOCK TABLES `PROJECTPHOTOS` WRITE;
/*!40000 ALTER TABLE `PROJECTPHOTOS` DISABLE KEYS */;
INSERT INTO `PROJECTPHOTOS` VALUES (1,1,2,'https://www.decksdirect.com/media/catalog/product/s/i/signaturedeckinglifestyle1.jpg?quality=80&fit=bounds&height=700&width=700&canvas=700:700','Finished Laying wood',''),(2,1,4,'https://www.decksdirect.com/media/catalog/product/s/i/signaturedeckinglifestyle1.jpg?quality=80&fit=bounds&height=700&width=700&canvas=700:700','Layed out mulch','Update'),(3,1,5,'https://www.decksdirect.com/media/catalog/product/s/i/signaturedeckinglifestyle1.jpg?quality=80&fit=bounds&height=700&width=700&canvas=700:700','Layed out mulch','Finished'),(4,1,3,'https://www.decksdirect.com/media/catalog/product/s/i/signaturedeckinglifestyle1.jpg?quality=80&fit=bounds&height=700&width=700&canvas=700:700','Bathroom sink replaced','Finished'),(5,1,3,'https://www.decksdirect.com/media/catalog/product/s/i/signaturedeckinglifestyle1.jpg?quality=80&fit=bounds&height=700&width=700&canvas=700:700','Full bathroom photo','Finished');
/*!40000 ALTER TABLE `PROJECTPHOTOS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `PROJECTS`
--

DROP TABLE IF EXISTS `PROJECTS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PROJECTS` (
  `project_id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `street_address` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state_province` varchar(100) DEFAULT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  `country_code` char(2) DEFAULT NULL,
  `project_type` varchar(100) DEFAULT NULL,
  `start_date` date NOT NULL,
  `estimated_end_date` date DEFAULT NULL,
  `contractor_id` int NOT NULL,
  PRIMARY KEY (`project_id`),
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `projects_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `USERS` (`user_id`),
  CONSTRAINT `chk_dates` CHECK ((`estimated_end_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PROJECTS`
--

LOCK TABLES `PROJECTS` WRITE;
/*!40000 ALTER TABLE `PROJECTS` DISABLE KEYS */;
INSERT INTO `PROJECTS` VALUES (1,1,'Deck Painting','Painting new deck','1720 Moultrie Terrace NE','Leesburg','VA','20176','US','remodeling','2026-03-18','2026-04-05',0),(2,4,'Kitchen Demolition','Breaking up kitchen for remodeling','123 whistling straits','Blacksburg','VA','24060','US','Demolition','2026-03-18','2026-04-05',0),(3,4,'Bathroom Sink Replacing','Replacing bathroom sink with new material','123 whistling straits','Blacksburg','VA','24060','US','Demolition','2026-03-18','2026-04-05',0),(4,4,'Mulch Work','Mulching around bushes and trees','123 whistling straits','Blacksburg','VA','24060','US','Landwork','2026-03-18','2026-04-05',0),(5,1,'Mulch Work','Mulching around bushes and trees, for second address','1458 Golf Road','Ashburn','VA','20147','US','Landwork','2026-03-18','2026-04-05',0);
/*!40000 ALTER TABLE `PROJECTS` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `PROJECTUPDATES`
--

DROP TABLE IF EXISTS `PROJECTUPDATES`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PROJECTUPDATES` (
  `update_id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `created_by` int NOT NULL,
  `message` text NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`update_id`),
  KEY `project_id` (`project_id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `projectupdates_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `PROJECTS` (`project_id`),
  CONSTRAINT `projectupdates_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `USERS` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PROJECTUPDATES`
--

LOCK TABLES `PROJECTUPDATES` WRITE;
/*!40000 ALTER TABLE `PROJECTUPDATES` DISABLE KEYS */;
INSERT INTO `PROJECTUPDATES` VALUES (1,1,2,'Finished up laying and sealing wood on the deck.','2026-03-19 00:19:46'),(2,1,2,'Added polish to the wood.','2026-03-19 00:20:04'),(3,1,2,'Adding clear coat on top of polish','2026-03-19 00:20:12'),(4,1,2,'Making final adjustments to wood, nails, paint, etc.','2026-03-19 00:20:30'),(5,1,2,'Finished project!','2026-03-19 00:20:37');
/*!40000 ALTER TABLE `PROJECTUPDATES` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `USERS`
--

DROP TABLE IF EXISTS `USERS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `USERS` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `hashed_password` varchar(255) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` varchar(50) DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `USERS`
--

LOCK TABLES `USERS` WRITE;
/*!40000 ALTER TABLE `USERS` DISABLE KEYS */;
INSERT INTO `USERS` VALUES (1,'ryanlee05@vt.edu','asdfhasdflkwejasd','Ryan Lee','5712588209','Client','2026-03-18 22:20:12'),(2,'jayfoti57@vt.edu','asdfasfdasse','Jay Foti','123492834','Contractor','2026-03-18 22:20:52'),(3,'aleksey@vt.edu','PASSWORD','Aleksey Konstantinov','1111111111','Worker','2026-03-18 22:21:38'),(4,'niconoguez@vt.edu','123456','Nico Noguez','1234234','Client','2026-03-18 22:22:08'),(5,'random@vt.edu','************','Nacho Man','1234567890','Contractor','2026-03-18 22:22:47'),(6,'kami@vt.edu','woahhhh','Kami Graf','1234123412334','client','2026-04-02 19:59:44');
/*!40000 ALTER TABLE `USERS` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-02 18:03:58
